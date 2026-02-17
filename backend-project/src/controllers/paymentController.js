const pool = require("../db");

async function addPayment(req, res) {
  const { AmountPaid, PaymentDate, RecordNumber } = req.body;

  if (AmountPaid === undefined || !PaymentDate || !RecordNumber) {
    return res.status(400).json({ message: "AmountPaid, PaymentDate, and RecordNumber are required" });
  }

  const numericAmount = Number(AmountPaid);
  if (Number.isNaN(numericAmount) || numericAmount < 0) {
    return res.status(400).json({ message: "AmountPaid must be a valid positive number" });
  }

  try {
    await pool.execute(
      `INSERT INTO Payment (AmountPaid, PaymentDate, RecordNumber)
       VALUES (?, ?, ?)`,
      [numericAmount, PaymentDate, RecordNumber]
    );

    return res.status(201).json({ message: "Payment added successfully" });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Service package record does not exist" });
    }

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "A payment for this record already exists" });
    }

    return res.status(500).json({ message: "Failed to add payment", error: error.message });
  }
}

async function getOutstandingByPlate(req, res) {
  const { plateNumber } = req.query;

  if (!plateNumber) {
    return res.status(400).json({ message: "plateNumber query parameter is required" });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT sp.RecordNumber, sp.ServiceDate, sp.PlateNumber,
              p.PackageName, p.PackageDescription, p.PackagePrice
       FROM ServicePackage sp
       INNER JOIN \`Package\` p ON p.PackageNumber = sp.PackageNumber
       LEFT JOIN Payment py ON py.RecordNumber = sp.RecordNumber
       WHERE UPPER(sp.PlateNumber) = UPPER(?) AND py.RecordNumber IS NULL
       ORDER BY sp.ServiceDate ASC, sp.RecordNumber ASC`,
      [plateNumber]
    );

    const totalDue = rows.reduce((sum, row) => sum + Number(row.PackagePrice), 0);

    return res.json({
      PlateNumber: plateNumber,
      Services: rows,
      TotalDue: totalDue,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch outstanding services", error: error.message });
  }
}

async function addPaymentsByPlate(req, res) {
  const { PlateNumber, PaymentDate } = req.body;

  if (!PlateNumber || !PaymentDate) {
    return res.status(400).json({ message: "PlateNumber and PaymentDate are required" });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT sp.RecordNumber, p.PackagePrice
       FROM ServicePackage sp
       INNER JOIN \`Package\` p ON p.PackageNumber = sp.PackageNumber
       LEFT JOIN Payment py ON py.RecordNumber = sp.RecordNumber
       WHERE UPPER(sp.PlateNumber) = UPPER(?) AND py.RecordNumber IS NULL
       ORDER BY sp.ServiceDate ASC, sp.RecordNumber ASC
       FOR UPDATE`,
      [PlateNumber]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(400).json({ message: "No unpaid services found for this plate number" });
    }

    for (const row of rows) {
      await connection.execute(
        `INSERT INTO Payment (AmountPaid, PaymentDate, RecordNumber)
         VALUES (?, ?, ?)`,
        [Number(row.PackagePrice), PaymentDate, row.RecordNumber]
      );
    }

    await connection.commit();

    const totalAmountPaid = rows.reduce((sum, row) => sum + Number(row.PackagePrice), 0);

    return res.status(201).json({
      message: "Payments added successfully",
      PlateNumber,
      PaidServices: rows.length,
      TotalAmountPaid: totalAmountPaid,
      RecordNumbers: rows.map((row) => row.RecordNumber),
    });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ message: "Failed to add payments", error: error.message });
  } finally {
    connection.release();
  }
}

module.exports = {
  addPayment,
  getOutstandingByPlate,
  addPaymentsByPlate,
};

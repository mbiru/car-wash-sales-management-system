const pool = require("../db");

async function getBillByRecord(req, res) {
  const { recordNumber } = req.params;

  try {
    // Bill joins service, car, package, and payment into a single printable row.
    const [rows] = await pool.execute(
      `SELECT sp.RecordNumber, c.DriverName, c.PlateNumber,
              p.PackageName, p.PackageDescription, p.PackagePrice,
              py.AmountPaid, py.PaymentDate
       FROM ServicePackage sp
       INNER JOIN Car c ON c.PlateNumber = sp.PlateNumber
       INNER JOIN \`Package\` p ON p.PackageNumber = sp.PackageNumber
       INNER JOIN Payment py ON py.RecordNumber = sp.RecordNumber
       WHERE sp.RecordNumber = ?`,
      [recordNumber]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Bill not found for the provided record number" });
    }

    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to generate bill", error: error.message });
  }
}

async function getBillByPlate(req, res) {
  const { plateNumber } = req.query;

  if (!plateNumber) {
    return res.status(400).json({ message: "plateNumber query parameter is required" });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT sp.RecordNumber, c.DriverName, c.PlateNumber,
              sp.ServiceDate, p.PackageName, p.PackageDescription, p.PackagePrice,
              py.AmountPaid, py.PaymentDate
       FROM ServicePackage sp
       INNER JOIN Car c ON c.PlateNumber = sp.PlateNumber
       INNER JOIN \`Package\` p ON p.PackageNumber = sp.PackageNumber
       INNER JOIN Payment py ON py.RecordNumber = sp.RecordNumber
       WHERE UPPER(c.PlateNumber) = UPPER(?)
       ORDER BY py.PaymentDate DESC, sp.RecordNumber DESC`,
      [plateNumber]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Bill not found for the provided plate number" });
    }

    const totalAmountPaid = rows.reduce((sum, row) => sum + Number(row.AmountPaid), 0);
    const totalPackagePrice = rows.reduce((sum, row) => sum + Number(row.PackagePrice), 0);

    return res.json({
      PlateNumber: rows[0].PlateNumber,
      DriverName: rows[0].DriverName,
      Services: rows.map((row) => ({
        RecordNumber: row.RecordNumber,
        ServiceDate: row.ServiceDate,
        PackageName: row.PackageName,
        PackageDescription: row.PackageDescription,
        PackagePrice: row.PackagePrice,
        AmountPaid: row.AmountPaid,
        PaymentDate: row.PaymentDate,
      })),
      TotalPackagePrice: totalPackagePrice,
      TotalAmountPaid: totalAmountPaid,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to generate bill", error: error.message });
  }
}

async function getDailyReport(req, res) {
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ message: "date query parameter is required" });
  }

  try {
    // Daily report is keyed by payment date to reflect completed transactions.
    const [rows] = await pool.execute(
      `SELECT c.PlateNumber,
              p.PackageName,
              p.PackageDescription,
              py.AmountPaid,
              py.PaymentDate
       FROM Payment py
       INNER JOIN ServicePackage sp ON sp.RecordNumber = py.RecordNumber
       INNER JOIN Car c ON c.PlateNumber = sp.PlateNumber
       INNER JOIN \`Package\` p ON p.PackageNumber = sp.PackageNumber
       WHERE py.PaymentDate = ?
       ORDER BY c.PlateNumber ASC`,
      [date]
    );

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to generate daily report", error: error.message });
  }
}

module.exports = {
  getBillByRecord,
  getBillByPlate,
  getDailyReport,
};

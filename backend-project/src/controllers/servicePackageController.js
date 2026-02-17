const pool = require("../db");

async function addServicePackage(req, res) {
  const { ServiceDate, PlateNumber, PackageNumber } = req.body;

  if (!ServiceDate || !PlateNumber || !PackageNumber) {
    return res.status(400).json({ message: "ServiceDate, PlateNumber, and PackageNumber are required" });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO ServicePackage (ServiceDate, PlateNumber, PackageNumber)
       VALUES (?, ?, ?)`,
      [ServiceDate, PlateNumber, PackageNumber]
    );

    return res.status(201).json({
      message: "Service package record added successfully",
      RecordNumber: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Invalid plate number or package number" });
    }

    return res.status(500).json({ message: "Failed to add service package", error: error.message });
  }
}

async function getServicePackages(_req, res) {
  try {
    const [rows] = await pool.execute(
      `SELECT sp.RecordNumber, sp.ServiceDate, sp.PlateNumber, sp.PackageNumber,
              p.PackageName, p.PackageDescription, p.PackagePrice
       FROM ServicePackage sp
       INNER JOIN \`Package\` p ON p.PackageNumber = sp.PackageNumber
       ORDER BY sp.RecordNumber DESC`
    );

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch service package records", error: error.message });
  }
}

async function getServicePackageById(req, res) {
  const { recordNumber } = req.params;

  try {
    const [rows] = await pool.execute(
      `SELECT RecordNumber, ServiceDate, PlateNumber, PackageNumber
       FROM ServicePackage
       WHERE RecordNumber = ?`,
      [recordNumber]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Service package record not found" });
    }

    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch service package record", error: error.message });
  }
}

async function updateServicePackage(req, res) {
  const { recordNumber } = req.params;
  const { ServiceDate, PlateNumber, PackageNumber } = req.body;

  if (!ServiceDate || !PlateNumber || !PackageNumber) {
    return res.status(400).json({ message: "ServiceDate, PlateNumber, and PackageNumber are required" });
  }

  try {
    const [result] = await pool.execute(
      `UPDATE ServicePackage
       SET ServiceDate = ?, PlateNumber = ?, PackageNumber = ?
       WHERE RecordNumber = ?`,
      [ServiceDate, PlateNumber, PackageNumber, recordNumber]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Service package record not found" });
    }

    return res.json({ message: "Service package record updated successfully" });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Invalid plate number or package number" });
    }

    return res.status(500).json({ message: "Failed to update service package record", error: error.message });
  }
}

async function deleteServicePackage(req, res) {
  const { recordNumber } = req.params;

  try {
    const [result] = await pool.execute(
      "DELETE FROM ServicePackage WHERE RecordNumber = ?",
      [recordNumber]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Service package record not found" });
    }

    return res.json({ message: "Service package record deleted successfully" });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({ message: "Cannot delete record with an existing payment" });
    }

    return res.status(500).json({ message: "Failed to delete service package record", error: error.message });
  }
}

module.exports = {
  addServicePackage,
  getServicePackages,
  getServicePackageById,
  updateServicePackage,
  deleteServicePackage,
};

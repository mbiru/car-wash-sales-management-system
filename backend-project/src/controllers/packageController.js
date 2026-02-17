const pool = require("../db");

async function addPackage(req, res) {
  const { PackageName, PackageDescription, PackagePrice } = req.body;

  if (!PackageName || !PackageDescription || PackagePrice === undefined) {
    return res.status(400).json({ message: "All package fields are required" });
  }

  const numericPrice = Number(PackagePrice);
  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    return res.status(400).json({ message: "PackagePrice must be a valid positive number" });
  }

  try {
    await pool.execute(
      `INSERT INTO \`Package\` (PackageName, PackageDescription, PackagePrice)
       VALUES (?, ?, ?)`,
      [PackageName, PackageDescription, numericPrice]
    );

    return res.status(201).json({ message: "Package added successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to add package", error: error.message });
  }
}

async function listPackages(_req, res) {
  try {
    const [rows] = await pool.execute("SELECT * FROM `Package` ORDER BY PackagePrice ASC");
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch packages", error: error.message });
  }
}

module.exports = {
  addPackage,
  listPackages,
};

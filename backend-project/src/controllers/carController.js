const pool = require("../db");

async function addCar(req, res) {
  const { PlateNumber, CarType, CarSize, DriverName, PhoneNumber } = req.body;

  if (!PlateNumber || !CarType || !CarSize || !DriverName || !PhoneNumber) {
    return res.status(400).json({ message: "All car fields are required" });
  }

  try {
    await pool.execute(
      `INSERT INTO Car (PlateNumber, CarType, CarSize, DriverName, PhoneNumber)
       VALUES (?, ?, ?, ?, ?)`,
      [PlateNumber, CarType, CarSize, DriverName, PhoneNumber]
    );

    return res.status(201).json({ message: "Car added successfully" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Car with this plate number already exists" });
    }

    return res.status(500).json({ message: "Failed to add car", error: error.message });
  }
}

async function listCars(_req, res) {
  try {
    const [rows] = await pool.execute("SELECT * FROM Car ORDER BY DriverName ASC");
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch cars", error: error.message });
  }
}

module.exports = {
  addCar,
  listCars,
};

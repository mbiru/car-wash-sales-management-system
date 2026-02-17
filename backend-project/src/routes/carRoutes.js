const express = require("express");
const { addCar, listCars } = require("../controllers/carController");

const router = express.Router();

router.post("/", addCar);
router.get("/", listCars);

module.exports = router;

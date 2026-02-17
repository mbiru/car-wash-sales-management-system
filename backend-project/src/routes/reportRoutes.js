const express = require("express");
const { getBillByRecord, getBillByPlate, getDailyReport } = require("../controllers/reportController");

const router = express.Router();

router.get("/bill", getBillByPlate);
router.get("/bill/:recordNumber", getBillByRecord);
router.get("/daily", getDailyReport);

module.exports = router;

const express = require("express");
const { addPayment, getOutstandingByPlate, addPaymentsByPlate } = require("../controllers/paymentController");

const router = express.Router();

router.get("/outstanding", getOutstandingByPlate);
router.post("/plate", addPaymentsByPlate);
router.post("/", addPayment);

module.exports = router;

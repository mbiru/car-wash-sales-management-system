const express = require("express");
const { addPackage, listPackages } = require("../controllers/packageController");

const router = express.Router();

router.post("/", addPackage);
router.get("/", listPackages);

module.exports = router;

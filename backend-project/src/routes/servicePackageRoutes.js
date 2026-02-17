const express = require("express");
const {
  addServicePackage,
  getServicePackages,
  getServicePackageById,
  updateServicePackage,
  deleteServicePackage,
} = require("../controllers/servicePackageController");

const router = express.Router();

router.post("/", addServicePackage);
router.get("/", getServicePackages);
router.get("/:recordNumber", getServicePackageById);
router.put("/:recordNumber", updateServicePackage);
router.delete("/:recordNumber", deleteServicePackage);

module.exports = router;

const express = require("express");
const { login, logout, sessionStatus } = require("../controllers/authController");
const requireAuth = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", login);
router.post("/logout", requireAuth, logout);
router.get("/session", requireAuth, sessionStatus);

module.exports = router;

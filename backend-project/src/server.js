require("dotenv").config();

const express = require("express");
const session = require("express-session");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const carRoutes = require("./routes/carRoutes");
const packageRoutes = require("./routes/packageRoutes");
const servicePackageRoutes = require("./routes/servicePackageRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reportRoutes = require("./routes/reportRoutes");
const requireAuth = require("./middleware/authMiddleware");

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "unsafe_default_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.get("/api/health", (_req, res) => {
  res.json({ message: "CWSMS backend is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/cars", requireAuth, carRoutes);
app.use("/api/packages", requireAuth, packageRoutes);
app.use("/api/service-packages", requireAuth, servicePackageRoutes);
app.use("/api/payments", requireAuth, paymentRoutes);
app.use("/api/reports", requireAuth, reportRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error" });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

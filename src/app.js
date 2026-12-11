const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const walletRoutes = require("./routes/walletRoutes");
const beneficiaryRoutes = require("./routes/beneficiaryRoutes");
const allocationRuleRoutes = require("./routes/allocationRuleRoutes");
const allocationRoutes = require("./routes/allocationRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const simulatedPayinRoutes = require("./routes/simulatedPayinRoutes");
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to PaySplit API",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "PaySplit API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/beneficiaries", beneficiaryRoutes);
app.use("/api/allocation-rules", allocationRuleRoutes);app.use("/api/allocations", allocationRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dev/simulated-payins", simulatedPayinRoutes);
module.exports = app;


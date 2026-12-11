const express = require("express");
const router = express.Router();

const {
  createAllocation,
  getTransactions,
  getLedgerEntries,
} = require("../controllers/transactionController");

const { protect } = require("../middlewares/authMiddleware");

router.use(protect);

router.get("/", getTransactions);
router.get("/ledger", getLedgerEntries);
router.post("/simulate-allocation", createAllocation);

module.exports = router;

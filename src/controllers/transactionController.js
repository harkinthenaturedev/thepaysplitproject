
const { z } = require("zod");

const Transaction = require("../models/Transaction");
const Ledger = require("../models/Ledger");

const {
  recordSimulatedAllocation,
} = require("../services/transactionService");

const allocationSchema = z.object({
  amountKobo: z.number().int().positive().safe(),
  idempotencyKey: z.string().min(8).max(100),
});

// Create a simulated wallet allocation.
const createAllocation = async (req, res) => {
  try {
    const validation = allocationSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid allocation details",
        errors: validation.error.issues,
      });
    }

    const result = await recordSimulatedAllocation({
      userId: req.user._id,
      amountKobo: validation.data.amountKobo,
      idempotencyKey: validation.data.idempotencyKey,
    });

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "This allocation was already processed"
        : "Simulated allocation recorded successfully",
      transaction: {
        id: result.transaction._id,
        reference: result.transaction.reference,
        amountKobo: result.transaction.amount,
        currency: result.transaction.currency,
        status: result.transaction.status,
      },
      duplicate: result.duplicate,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get authenticated user's transaction history.
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve transactions",
    });
  }
};

// Get authenticated user's ledger entries.
const getLedgerEntries = async (req, res) => {
  try {
    const entries = await Ledger.find({
      user: req.user._id,
    })
      .populate("transaction", "reference type status")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: entries.length,
      entries,
    });
  } catch (error) {
    console.error("Ledger retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve ledger entries",
    });
  }
};

module.exports = {
  createAllocation,
  getTransactions,
  getLedgerEntries,
};

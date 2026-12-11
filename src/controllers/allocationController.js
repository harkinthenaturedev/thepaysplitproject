
const AllocationRule = require("../models/AllocationRule");
const { calculateAllocations } = require("../services/allocationService");
const {
  executeAllocations,
} = require("../services/allocationExecutionService");

// Preview allocation without changing the wallet.
const previewAllocations = async (req, res) => {
  try {
    const { incomeAmountKobo } = req.body;

    if (
      !Number.isSafeInteger(incomeAmountKobo) ||
      incomeAmountKobo <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Income must be a positive integer in kobo",
      });
    }

    const rules = await AllocationRule.find({
      user: req.user._id,
      isActive: true,
    }).sort({ priority: 1 });

    const result = calculateAllocations(incomeAmountKobo, rules);

    return res.status(200).json({
      success: true,
      message: "Allocation preview calculated successfully",
      preview: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Execute allocation against a successful simulated pay-in.
const executeAllocation = async (req, res) => {
  try {
    const { payinTransactionId, idempotencyKey } = req.body;

    if (
      typeof payinTransactionId !== "string" ||
      !/^[a-f\d]{24}$/i.test(payinTransactionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid pay-in transaction ID is required",
      });
    }

    if (
      typeof idempotencyKey !== "string" ||
      idempotencyKey.trim().length < 8 ||
      idempotencyKey.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid idempotency key is required",
      });
    }

    const result = await executeAllocations({
      userId: req.user._id,
      payinTransactionId,
      idempotencyKey: idempotencyKey.trim(),
    });

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "Allocation was already executed"
        : "Allocation executed successfully",
      duplicate: result.duplicate,
      transaction: {
        id: result.transaction._id,
        reference: result.transaction.reference,
        amountKobo: result.transaction.amount,
        status: result.transaction.status,
      },
      allocations: result.allocations || [],
      totalAllocatedKobo: result.totalAllocatedKobo,
      remainingBalanceKobo: result.remainingBalanceKobo,
    });
  } catch (error) {
    console.error("Allocation execution error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Allocation execution failed",
    });
  }
};

module.exports = {
  previewAllocations,
  executeAllocation,
};

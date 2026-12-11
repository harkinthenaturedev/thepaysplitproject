
const { z } = require("zod");
const {
  recordSimulatedPayin,
} = require("../services/simulatedPayinService");

const payinSchema = z.object({
  amountKobo: z.number().int().positive().safe(),
  idempotencyKey: z.string().min(8).max(100),
});

const createSimulatedPayin = async (req, res) => {
  try {
    const validation = payinSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid simulated pay-in details",
        errors: validation.error.issues,
      });
    }

    const result = await recordSimulatedPayin({
      userId: req.user._id,
      ...validation.data,
    });

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "This simulated pay-in was already recorded"
        : "Simulated pay-in recorded successfully",
      duplicate: result.duplicate,
      transaction: {
        id: result.transaction._id,
        reference: result.transaction.reference,
        amountKobo: result.transaction.amount,
        status: result.transaction.status,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { createSimulatedPayin };

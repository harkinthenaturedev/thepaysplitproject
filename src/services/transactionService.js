
const mongoose = require("mongoose");
const crypto = require("crypto");

const Transaction = require("../models/Transaction");
const Ledger = require("../models/Ledger");
const Wallet = require("../models/Wallet");

const recordSimulatedAllocation = async ({
  userId,
  amountKobo,
  idempotencyKey,
}) => {
  if (!Number.isSafeInteger(amountKobo) || amountKobo <= 0) {
    throw new Error("Amount must be a positive integer in kobo");
  }

  if (
    typeof idempotencyKey !== "string" ||
    idempotencyKey.trim().length < 8
  ) {
    throw new Error("A valid idempotency key is required");
  }

  // Return the previous result if this request was already processed.
  const existingTransaction = await Transaction.findOne({
    user: userId,
    idempotencyKey: idempotencyKey.trim(),
  });

  if (existingTransaction) {
    return {
      transaction: existingTransaction,
      duplicate: true,
    };
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const wallet = await Wallet.findOneAndUpdate(
        {
          user: userId,
          availableBalance: { $gte: amountKobo },
        },
        {
          $inc: {
            availableBalance: -amountKobo,
            totalAllocated: amountKobo,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!wallet) {
        throw new Error("Insufficient wallet balance");
      }

      const reference = `ALLOC-${crypto.randomUUID()}`;

      const [transaction] = await Transaction.create(
        [
          {
            user: userId,
            type: "allocation",
            amount: amountKobo,
            currency: "NGN",
            status: "successful",
            reference,
            idempotencyKey: idempotencyKey.trim(),
            description: "Simulated wallet-to-savings allocation",
          },
        ],
        { session }
      );

      await Ledger.create(
        [
          {
            transaction: transaction._id,
            user: userId,
            entryType: "debit",
            accountType: "user_wallet",
            amount: amountKobo,
            currency: "NGN",
            description: "Simulated wallet debit",
          },
          {
            transaction: transaction._id,
            user: userId,
            entryType: "credit",
            accountType: "savings",
            amount: amountKobo,
            currency: "NGN",
            description: "Simulated savings credit",
          },
        ],
        { session }
      );

      result = {
        transaction,
        duplicate: false,
      };
    });

    return result;
  } catch (error) {
    // Handle a repeated idempotency key safely.
    if (error.code === 11000) {
      const previous = await Transaction.findOne({
        user: userId,
        idempotencyKey: idempotencyKey.trim(),
      });

      if (previous) {
        return {
          transaction: previous,
          duplicate: true,
        };
      }
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

module.exports = { recordSimulatedAllocation };

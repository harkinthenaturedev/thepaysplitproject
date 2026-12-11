const mongoose = require("mongoose");
const crypto = require("crypto");

const Transaction = require("../models/Transaction");
const Ledger = require("../models/Ledger");
const Wallet = require("../models/Wallet");

const recordSimulatedPayin = async ({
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

  const key = idempotencyKey.trim();

  const existing = await Transaction.findOne({
    user: userId,
    idempotencyKey: key,
  });

  if (existing) {
    return { transaction: existing, duplicate: true };
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const [transaction] = await Transaction.create(
        [
          {
            user: userId,
            type: "payin",
            amount: amountKobo,
            currency: "NGN",
            status: "successful",
            reference: `TEST-PAYIN-${crypto.randomUUID()}`,
            idempotencyKey: key,
            description: "Sandbox-only simulated pay-in",
          },
        ],
        { session }
      );

      const wallet = await Wallet.findOneAndUpdate(
        { user: userId },
        {
          $inc: {
            availableBalance: amountKobo,
            totalReceived: amountKobo,
          },
        },
        { new: true, session }
      );

      if (!wallet) {
        throw new Error("Wallet not found");
      }

      await Ledger.create(
        [
          {
            transaction: transaction._id,
            user: userId,
            entryType: "debit",
            accountType: "clearing",
            amount: amountKobo,
            currency: "NGN",
            description: "Simulated pay-in clearing entry",
          },
          {
            transaction: transaction._id,
            user: userId,
            entryType: "credit",
            accountType: "user_wallet",
            amount: amountKobo,
            currency: "NGN",
            description: "Simulated wallet credit",
          },
        ],
        { session,
            ordered: true
         }
      );

      result = { transaction, duplicate: false };
    });

    return result;
  } catch (error) {
    if (error.code === 11000) {
      const previous = await Transaction.findOne({
        user: userId,
        idempotencyKey: key,
      });

      if (previous) {
        return { transaction: previous, duplicate: true };
      }
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

module.exports = { recordSimulatedPayin };

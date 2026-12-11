
const mongoose = require("mongoose");

const Transaction = require("../models/Transaction");
const Ledger = require("../models/Ledger");
const Wallet = require("../models/Wallet");
const AllocationRule = require("../models/AllocationRule");

const { calculateAllocations } = require("./allocationService");

const executeAllocations = async ({
  userId,
  payinTransactionId,
  idempotencyKey,
}) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new Error("Invalid user ID");
  }

  if (!mongoose.isValidObjectId(payinTransactionId)) {
    throw new Error("Invalid pay-in transaction ID");
  }
const payinObjectId = new mongoose.Types.ObjectId(
  payinTransactionId
);
  if (
    typeof idempotencyKey !== "string" ||
    idempotencyKey.trim().length < 8
  ) {
    throw new Error("A valid idempotency key is required");
  }

  const key = idempotencyKey.trim();

  // Check whether this pay-in has already been allocated.
  const previousAllocation = await Transaction.findOne({
    user: userId,
    type: "allocation",
    "metadata.sourcePayinId": payinObjectId,
  });

  if (previousAllocation) {
    return {
      transaction: previousAllocation,
      duplicate: true,
    };
  }

  // Prevent an idempotency key from being reused for another pay-in.
  const previousKey = await Transaction.findOne({
    user: userId,
    type: "allocation",
    idempotencyKey: key,
  });

  if (previousKey) {
    throw new Error(
      "This idempotency key has already been used for another allocation"
    );
  }

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      // 1. Find and validate the original pay-in.
      const payin = await Transaction.findOne({
        _id: payinTransactionId,
        user: userId,
        type: "payin",
        status: "successful",
      }).session(session);

      if (!payin) {
        throw new Error(
          "Successful pay-in transaction not found"
        );
      }

      // 2. Retrieve the user's active allocation rules.
      const rules = await AllocationRule.find({
        user: userId,
        isActive: true,
      }).session(session);

      if (rules.length === 0) {
        throw new Error("No active allocation rules found");
      }

      // 3. Calculate allocations using the existing allocation engine.
      const calculation = calculateAllocations(
        payin.amount,
        rules
      );

      const allocations = calculation.allocations.filter(
        (allocation) => allocation.amountKobo > 0
      );

      const totalAllocatedKobo = allocations.reduce(
        (total, allocation) => total + allocation.amountKobo,
        0
      );

      if (totalAllocatedKobo <= 0) {
        throw new Error("No positive allocation amounts were calculated");
      }

      // 4. Create the allocation transaction.
      const [allocationTransaction] = await Transaction.create(
        [
          {
            user: userId,
            type: "allocation",
            amount: totalAllocatedKobo,
            currency: "NGN",
            status: "successful",
            reference: `TEST-ALLOCATION-${payin._id}`,
            idempotencyKey: key,
            description: "Sandbox-only automatic allocation",
            metadata: {
              sourcePayinId: payin._id,
              simulationOnly: true,
              allocations: allocations.map((allocation) => ({
                ruleId: allocation.ruleId,
                name: allocation.name,
                destinationType: allocation.destinationType,
                beneficiary: allocation.beneficiary,
                amountKobo: allocation.amountKobo,
              })),
            },
          },
        ],
        { session }
      );

      // 5. Deduct allocated funds from the wallet.
      const wallet = await Wallet.findOneAndUpdate(
        {
          user: userId,
          availableBalance: { $gte: totalAllocatedKobo },
        },
        {
          $inc: {
            availableBalance: -totalAllocatedKobo,
            totalAllocated: totalAllocatedKobo,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!wallet) {
        throw new Error(
          "Insufficient wallet balance or wallet not found"
        );
      }

      // 6. Create balanced ledger entries.
      const ledgerEntries = [
        {
          transaction: allocationTransaction._id,
          user: userId,
          entryType: "debit",
          accountType: "user_wallet",
          amount: totalAllocatedKobo,
          currency: "NGN",
          description: "Wallet debit for automatic allocation",
        },
        ...allocations.map((allocation) => ({
          transaction: allocationTransaction._id,
          user: userId,
          entryType: "credit",
          accountType: allocation.destinationType,
          amount: allocation.amountKobo,
          currency: "NGN",
          description: `Allocation to ${allocation.name}`,
        })),
      ];

      await Ledger.create(ledgerEntries, {
        session,
        ordered: true,
      });

      result = {
        transaction: allocationTransaction,
        allocations,
        totalAllocatedKobo,
        remainingBalanceKobo: wallet.availableBalance,
        duplicate: false,
      };
    });

    return result;
  } catch (error) {
    // Handle concurrent requests protected by unique indexes.
    if (error.code === 11000) {
      const existing = await Transaction.findOne({
        user: userId,
        type: "allocation",
        "metadata.sourcePayinId": payinObjectId,
      });

      if (existing) {
        return {
          transaction: existing,
          duplicate: true,
        };
      }

      throw new Error(
        "Duplicate allocation key or reference. Check the existing transaction."
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

module.exports = { executeAllocations };

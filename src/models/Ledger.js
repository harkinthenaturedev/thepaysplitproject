
const mongoose = require("mongoose");

const ledgerSchema = new mongoose.Schema(
  {
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    entryType: {
      type: String,
      enum: ["debit", "credit"],
      required: true,
    },

    accountType: {
      type: String,
      enum: [
        "user_wallet",
        "savings",
        "beneficiary",
        "clearing",
      ],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Amount must be an integer in kobo",
      },
    },

    currency: {
      type: String,
      default: "NGN",
      enum: ["NGN"],
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

ledgerSchema.index({
  transaction: 1,
  accountType: 1,
  entryType: 1,
});

module.exports = mongoose.model("Ledger", ledgerSchema);

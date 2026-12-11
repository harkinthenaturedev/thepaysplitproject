
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["payin", "allocation", "withdrawal"],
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

    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "successful",
        "failed",
        "reversed",
      ],
      default: "pending",
    },

    reference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    idempotencyKey: {
      type: String,
      trim: true,
      default: null,
    },

    providerReference: {
      type: String,
      default: null,
    },

    description: {
      type: String,
      trim: true,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Idempotency keys are unique per user and transaction type.
transactionSchema.index(
  {
    user: 1,
    type: 1,
    idempotencyKey: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      idempotencyKey: { $type: "string" },
    },
  }
);

// One allocation transaction per source pay-in.
transactionSchema.index(
  {
    user: 1,
    "metadata.sourcePayinId": 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      type: "allocation",
      "metadata.sourcePayinId": { $exists: true },
    },
  }
);

module.exports = mongoose.model(
  "Transaction",
  transactionSchema
);

const mongoose = require("mongoose");
const beneficiarySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
    },

    bankCode: {
      type: String,
    },

    accountNumberLast4: {
      type: String,
      match: /^\d{4}$/,
    },

    providerRecipientId: {
      type: String,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Beneficiary",
  beneficiarySchema
);

const mongoose = require("mongoose");
const walletSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    currency: {
      type: String,
      default: "NGN",
      enum: ["NGN"],
    },

    availableBalance: {
      type: Number,
      default: 0,
      min: 0,
    },

    reservedBalance: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalReceived: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAllocated: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Wallet", walletSchema);

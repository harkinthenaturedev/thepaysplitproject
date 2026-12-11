const mongoose = require("mongoose");
const allocationRuleSchema = new mongoose.Schema(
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
      maxlength: 100,
    },

    destinationType: {
      type: String,
      enum: ["savings", "beneficiary"],
      required: true,
    },

    beneficiary: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Beneficiary",
      default: null,
    },

    allocationType: {
      type: String,
      enum: ["percentage", "fixed"],
      required: true,
    },

    value: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Value must be a safe integer",
      },
    },

    priority: {
      type: Number,
      default: 1,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Priority must be an integer",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

allocationRuleSchema.pre("validate", function () {
  if (
    this.allocationType === "percentage" &&
    this.value > 100
  ) {
    this.invalidate("value", "Percentage cannot exceed 100");
  }

  if (
    this.destinationType === "savings" &&
    this.beneficiary
  ) {
    this.invalidate(
      "beneficiary",
      "Savings rules cannot have a beneficiary"
    );
  }

  if (
    this.destinationType === "beneficiary" &&
    !this.beneficiary
  ) {
    this.invalidate(
      "beneficiary",
      "Beneficiary is required for this destination"
    );
  }
});

module.exports = mongoose.model(
  "AllocationRule",
  allocationRuleSchema
);

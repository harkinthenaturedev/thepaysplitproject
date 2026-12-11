
const AllocationRule = require("../models/AllocationRule");
const Beneficiary = require("../models/Beneficiary");

// CREATE ALLOCATION RULE
const createRule = async (req, res) => {
  try {
    const {
      name,
      destinationType,
      beneficiary,
      allocationType,
      value,
      priority,
    } = req.body;

    if (
      !name ||
      !destinationType ||
      !allocationType ||
      value === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Required fields are missing",
      });
    }

    if (!Number.isSafeInteger(value) || value < 1) {
      return res.status(400).json({
        success: false,
        message: "Value must be a positive integer",
      });
    }

    if (
      allocationType === "percentage" &&
      value > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Percentage cannot exceed 100",
      });
    }

    if (!["percentage", "fixed"].includes(allocationType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid allocation type",
      });
    }

    if (!["savings", "beneficiary"].includes(destinationType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid destination type",
      });
    }

    if (destinationType === "savings" && beneficiary) {
      return res.status(400).json({
        success: false,
        message: "Savings rules cannot have a beneficiary",
      });
    }

    if (destinationType === "beneficiary") {
      if (!beneficiary) {
        return res.status(400).json({
          success: false,
          message: "Beneficiary is required",
        });
      }

      const existingBeneficiary = await Beneficiary.findOne({
        _id: beneficiary,
        user: req.user._id,
        status: "active",
      });

      if (!existingBeneficiary) {
        return res.status(404).json({
          success: false,
          message: "Active beneficiary not found",
        });
      }
    }

    const rule = await AllocationRule.create({
      user: req.user._id,
      name,
      destinationType,
      beneficiary: destinationType === "beneficiary" ? beneficiary : null,
      allocationType,
      value,
      priority: priority || 1,
    });

    return res.status(201).json({
      success: true,
      message: "Allocation rule created successfully",
      rule,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create allocation rule",
    });
  }
};

// GET ALL ALLOCATION RULES
const getRules = async (req, res) => {
  try {
    const rules = await AllocationRule.find({
      user: req.user._id,
    })
      .populate("beneficiary", "name email status")
      .sort({ priority: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: rules.length,
      rules,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve allocation rules",
    });
  }
};

// GET ONE ALLOCATION RULE
const getRule = async (req, res) => {
  try {
    const rule = await AllocationRule.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("beneficiary", "name email status");

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Allocation rule not found",
      });
    }

    return res.status(200).json({
      success: true,
      rule,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid rule ID or request",
    });
  }
};

// UPDATE ALLOCATION RULE
const updateRule = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "destinationType",
      "beneficiary",
      "allocationType",
      "value",
      "priority",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const rule = await AllocationRule.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Allocation rule not found",
      });
    }

    Object.assign(rule, updates);

    if (
      rule.destinationType === "beneficiary"
    ) {
      const existingBeneficiary = await Beneficiary.findOne({
        _id: rule.beneficiary,
        user: req.user._id,
        status: "active",
      });

      if (!existingBeneficiary) {
        return res.status(400).json({
          success: false,
          message: "An active beneficiary is required",
        });
      }
    }

    await rule.save();

    return res.status(200).json({
      success: true,
      message: "Allocation rule updated successfully",
      rule,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Unable to update allocation rule",
    });
  }
};

// ACTIVATE OR DEACTIVATE RULE
const updateRuleStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const rule = await AllocationRule.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      { isActive },
      { new: true, runValidators: true }
    );

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: "Allocation rule not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Allocation rule status updated",
      rule,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Unable to update rule status",
    });
  }
};

module.exports = {
  createRule,
  getRules,
  getRule,
  updateRule,
  updateRuleStatus,
};

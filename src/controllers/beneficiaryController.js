const Beneficiary = require("../models/Beneficiary");

const createBeneficiary = async (req, res) => {
  try {
    const { name, email, bankCode, accountNumber } = req.body;

    if (!name || !email || !bankCode || !accountNumber) {
      return res.status(400).json({
        success: false,
        message: "All beneficiary fields are required",
      });
    }

    if (!/^\d{4}$/.test(accountNumber)) {
      return res.status(400).json({
        success: false,
        message: "Use a four-digit test placeholder only",
      });
    }

    const beneficiary = await Beneficiary.create({
      user: req.user._id,
      name,
      email,
      bankCode,
      accountNumberLast4: accountNumber,
    });

    return res.status(201).json({
      success: true,
      message: "Beneficiary created successfully",
      beneficiary,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create beneficiary",
    });
  }
};

const getBeneficiaries = async (req, res) => {
  try {
    const beneficiaries = await Beneficiary.find({
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      count: beneficiaries.length,
      beneficiaries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve beneficiaries",
    });
  }
};

module.exports = {
  createBeneficiary,
  getBeneficiaries,
};
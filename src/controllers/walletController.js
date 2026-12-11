const Wallet = require("../models/Wallet");

const getWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({
      user: req.user._id,
    });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: "Wallet not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Wallet retrieved successfully",
      wallet: {
        id: wallet._id,
        currency: wallet.currency,
        availableBalance: wallet.availableBalance,
        reservedBalance: wallet.reservedBalance,
        totalReceived: wallet.totalReceived,
        totalAllocated: wallet.totalAllocated,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve wallet",
    });
  }
};

module.exports = { getWallet };

const getProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Profile retrieved successfully",
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      kycStatus: req.user.kycStatus,
      accountStatus: req.user.accountStatus,
      createdAt: req.user.createdAt,
    },
  });
};

module.exports = {
  getProfile,
};

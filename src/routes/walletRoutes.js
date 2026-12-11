const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");
const walletController = require("../controllers/walletController");

router.get("/", protect, walletController.getWallet);

module.exports = router;
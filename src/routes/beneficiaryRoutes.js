
const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");
const beneficiaryController = require("../controllers/beneficiaryController");

router.post("/", protect, beneficiaryController.createBeneficiary);
router.get("/", protect, beneficiaryController.getBeneficiaries);

module.exports = router;

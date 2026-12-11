const express = require("express");
const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");
const allocationController = require("../controllers/allocationController");

router.use(protect);

router.post("/preview", allocationController.previewAllocations);
router.post("/execute", allocationController.executeAllocation);

module.exports = router;

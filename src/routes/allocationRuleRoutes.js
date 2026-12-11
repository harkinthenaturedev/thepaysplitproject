
const express = require("express");
const router = express.Router();

const { protect} = require("../middlewares/authMiddleware");
const allocationRuleController = require("../controllers/allocationRuleController");

router.use(protect);

router.post("/", allocationRuleController.createRule);
router.get("/", allocationRuleController.getRules);
router.get("/:id", allocationRuleController.getRule);
router.patch("/:id", allocationRuleController.updateRule);
router.patch("/:id/status", allocationRuleController.updateRuleStatus);

module.exports = router;

const express = require("express");
const router = express.Router();

const {
  createSimulatedPayin,
} = require("../controllers/simulatedPayinController");

const { protect } = require("../middlewares/authMiddleware");

router.use(protect);

router.post("/", createSimulatedPayin);

module.exports = router;

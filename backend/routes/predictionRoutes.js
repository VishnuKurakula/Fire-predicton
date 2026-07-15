const express = require("express");
const router = express.Router();
const { predict, getHistory } = require("../controllers/predictionController");
const protect = require("../middleware/auth");

router.post("/", protect, predict);
router.get("/history", protect, getHistory);

module.exports = router;

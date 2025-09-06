const express = require("express");
const { scheduleConsultation } = require("../controllers/consultationController");

const router = express.Router();

// POST /api/consultation
router.post("/consultation", scheduleConsultation);

module.exports = router;

const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { explainErrorController } = require("../controllers/explainController");

const router = express.Router();

router.post("/explain", authMiddleware, explainErrorController);

module.exports = router;
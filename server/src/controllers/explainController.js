const { explainError } = require("../services/aiService");

async function explainErrorController(req, res) {
  const { errorMessage, technology } = req.body || {};

  if (
    typeof errorMessage !== "string" ||
    !errorMessage.trim() ||
    typeof technology !== "string" ||
    !technology.trim()
  ) {
    return res.status(400).json({
      message: "errorMessage and technology must be non-empty strings.",
    });
  }

  if (errorMessage.length > 5000) {
    return res.status(400).json({
      message: "errorMessage must be at most 5000 characters.",
    });
  }

  try {
    const explanation = await explainError(errorMessage.trim(), technology.trim());
    return res.json(explanation);
  } catch (error) {
    console.error("AI explain failed:", error.message);
    return res.status(503).json({
      message: "AI is unavailable, please try again or write your own notes.",
    });
  }
}

module.exports = { explainErrorController };
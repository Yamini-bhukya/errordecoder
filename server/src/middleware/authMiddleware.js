const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const match = req.get("Authorization")?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({
      message: "Authorization token is required. Use Bearer <token>.",
    });
  }

  const token = match[1].trim();

  if (!process.env.JWT_SECRET) {
    return next(new Error("JWT_SECRET is not configured"));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (typeof payload !== "object" || payload === null || payload.userId == null) {
      return res.status(401).json({ message: "Invalid token." });
    }

    req.userId = payload.userId;
    return next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: "Token has expired." });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: "Invalid token." });
    }

    return next(error);
  }
}

module.exports = authMiddleware;
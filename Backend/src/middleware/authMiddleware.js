const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Token protection: verifies JWT and attaches user to req
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach minimal user info to req.user
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// Role guard: checks if user has required role
const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({ error: "Forbidden: insufficient role" });
  }
  next();
};

// Ownership or role: checks if user is owner or has required role
const requireSelfOrRole = (role) => (req, res, next) => {
  // Assumes resource owner ID is in req.params.id
  if (req.user.role === role || req.user.id === req.params.id) {
    return next();
  }
  return res.status(403).json({ error: "Forbidden: not owner or role" });
};

module.exports = { protect, requireRole, requireSelfOrRole };

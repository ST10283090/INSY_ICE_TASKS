const express = require("express");
const { register, login, createUserWithRole, updateUserProfile } = require("../controllers/authController");
const { protect, requireRole, requireSelfOrRole } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Admin-only route: create user with specific role
router.post("/admin/create-user", protect, requireRole("admin"), createUserWithRole);

// Example: user updates their own profile or admin can edit
router.put("/users/:id", protect, requireSelfOrRole("admin"), updateUserProfile);

module.exports = router;

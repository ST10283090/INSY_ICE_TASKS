const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Helper to generate token
const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role }, // include role
    process.env.JWT_SECRET,
    { expiresIn: process.env.TOKEN_EXPIRES_IN || "1h" }
  );

// Register user
exports.register = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const userRole = role || "reader";

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already exists" });

    const user = await User.create({ email, password, role: userRole });
    const token = generateToken(user);

    res.status(201).json({ message: "User registered successfully", token });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Admin-only: create user with specific role
exports.createUserWithRole = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { email, password, role } = req.body;
    if (!["admin", "editor", "author", "reader"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const user = await User.create({ email, password, role });
    res.status(201).json({ message: "User created with role" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update user profile (self or admin)
exports.updateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Prevent role change unless admin
    if (updates.role && req.user.role !== "admin") {
      delete updates.role;
    }

    const user = await User.findByIdAndUpdate(id, updates, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "Profile updated successfully", user });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

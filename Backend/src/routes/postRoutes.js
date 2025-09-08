const express = require("express");
const {
  createDraft,
  updateDraft,
  publishPost,
  deletePost,
  listPublishedPosts,
  viewPublishedPost,
} = require("../controllers/postController");

const { protect, requireRole, requireSelfOrRole } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.get("/", listPublishedPosts);          // List all published posts
router.get("/:id", viewPublishedPost);       // View single published post

// Author routes
router.post("/", protect, requireRole("author"), createDraft);  // Create draft
router.put("/:id", protect, requireSelfOrRole("admin"), updateDraft); // Update draft (author or admin)

// Editor/Admin routes
router.put("/:id/publish", protect, requireRole("editor"), publishPost); // Editors publish
router.put("/:id/publish-admin", protect, requireRole("admin"), publishPost); // Admin can also publish

// Admin-only route
router.delete("/:id", protect, requireRole("admin"), deletePost); // Delete post

module.exports = router;

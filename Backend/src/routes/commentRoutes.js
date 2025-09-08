const express = require("express");
const {
  submitComment,
  approveComment,
  listApprovedComments,
} = require("../controllers/commentController");

const { protect, requireRole } = require("../middleware/authMiddleware");

const router = express.Router({ mergeParams: true }); // Important: mergeParams to access postId from parent

// Submit comment → readers (or any logged-in user) can submit
router.post("/", protect, submitComment);

// Approve comment → editors or admins only
router.put("/:id/approve", protect, requireRole("editor"), approveComment);
router.put("/:id/approve-admin", protect, requireRole("admin"), approveComment);

// List approved comments for a specific post → open to all roles
router.get("/", listApprovedComments); // Uses req.params.postId

module.exports = router;

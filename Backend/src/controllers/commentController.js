const Comment = require("../models/Comment");

// Submit comment → readers can submit (defaults to pending)
exports.submitComment = async (req, res) => {
  try {
    const { postId, text } = req.body;

    const comment = await Comment.create({
      post: postId,
      author: req.user.id,
      text,
      status: "pending",
    });

    res.status(201).json({ message: "Comment submitted, pending approval", comment });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Approve comment → editors/admins only
exports.approveComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: "Comment not found" });

    if (!["editor", "admin"].includes(req.user.role)) {
      return res.status(403).json({ error: "Only editors or admins can approve comments" });
    }

    comment.status = "approved";
    await comment.save();

    res.json({ message: "Comment approved", comment });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// List approved comments → visible to everyone
exports.listApprovedComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId, status: "approved" })
      .populate("author", "email role")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const Post = require("../models/Post");

// Create draft → authors only
exports.createDraft = async (req, res) => {
  try {
    if (req.user.role !== "author") {
      return res.status(403).json({ error: "Only authors can create drafts" });
    }

    const { title, body } = req.body;
    const post = await Post.create({
      title,
      body,
      author: req.user.id,
      status: "draft",
    });

    res.status(201).json({ message: "Draft created", post });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Edit draft → only by the author of that draft
exports.updateDraft = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    if (!post.canEdit(req.user)) {
      return res.status(403).json({ error: "Cannot edit this post" });
    }

    const { title, body } = req.body;
    if (title) post.title = title;
    if (body) post.body = body;

    await post.save();
    res.json({ message: "Draft updated", post });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Publish post → editors or admins
exports.publishPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    if (!post.canPublish(req.user)) {
      return res.status(403).json({ error: "Cannot publish this post" });
    }

    post.status = "published";
    await post.save();
    res.json({ message: "Post published", post });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Delete post → admins only
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    if (!post.canDelete(req.user)) {
      return res.status(403).json({ error: "Only admins can delete posts" });
    }

    await post.deleteOne();
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("DELETE POST ERROR:", err); 
    res.status(500).json({ error: "Server error" });
  }
};

// List published posts → open to all roles
exports.listPublishedPosts = async (req, res) => {
  try {
    const posts = await Post.find({ status: "published" })
      .populate("author", "email role")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// View single published post → open to all roles
exports.viewPublishedPost = async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, status: "published" }).populate(
      "author",
      "email role"
    );
    if (!post) return res.status(404).json({ error: "Post not found or not published" });

    res.json(post);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};
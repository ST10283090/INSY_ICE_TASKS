const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    body: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    publishedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Pre-save hook: set publish date automatically when publishing
postSchema.pre("save", function (next) {
  if (this.isModified("status") && this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Methods for checking permissions
postSchema.methods.canEdit = function (user) {
  // Author can edit only if draft
  return this.status === "draft" && this.author.equals(user._id);
};

postSchema.methods.canDelete = function (user) {
  // Only admin can hard-delete
  return user.role === "admin";
};

postSchema.methods.canPublish = function (user) {
  // Editors and admins can intervene
  return ["editor", "admin"].includes(user.role);
};

const Post = mongoose.model("Post", postSchema);

module.exports = Post;

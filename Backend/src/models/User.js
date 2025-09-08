// Import mongoose to define the schema and interact with MongoDB
const mongoose = require("mongoose");

// Import bcrypt to hash and compare passwords securely
const bcrypt = require("bcryptjs");

// Define the schema for User documents in MongoDB
const userSchema = new mongoose.Schema({
  email: {
    type: String,        // User email
    required: true,      // Must be provided
    unique: true,        // No two users can have the same email
    lowercase: true,     // Converts email to lowercase before saving
    trim: true           // Removes spaces before/after the email
  },
  password: {
    type: String,        // Hashed password
    required: true       // Must be provided
  },
  role: {
    type: String,        // User role (permission level)
    enum: ["admin", "editor", "author", "reader"], // Allowed roles
    default: "reader"    // Default role if none is provided
  }
});

// Runs before a user is saved to the database
userSchema.pre("save", async function (next) {
  // If the password wasn't changed, skip hashing
  if (!this.isModified("password")) return next();

  try {
    // Generate a salt with 10 rounds (more rounds = slower but more secure)
    const salt = await bcrypt.genSalt(10);

    // Hash the password with the salt and store the hashed value
    this.password = await bcrypt.hash(this.password, salt);

    // Continue with the save operation
    next();
  } catch (err) {
    next(err);
  }
});

// Method to compare a plain password with the hashed password in DB
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Export the model so it can be used elsewhere in the app
// This creates a 'users' collection in MongoDB
module.exports = mongoose.model("User", userSchema);

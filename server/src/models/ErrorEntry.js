const mongoose = require("mongoose");

const errorEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    errorMessage: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    technology: {
      type: String,
      required: true,
      trim: true,
    },
    explanation: {
      meaning: { type: String, trim: true },
      likelyCause: { type: String, trim: true },
      howToFix: { type: String, trim: true },
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    status: {
      type: String,
      enum: ["Solved", "Not solved"],
      default: "Not solved",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ErrorEntry", errorEntrySchema);
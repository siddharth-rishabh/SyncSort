const mongoose = require("mongoose");

const emailSchema = new mongoose.Schema({
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Gmail message id
    gmailId: {
      type: String,
      required: true,
    },

    // Gmail thread id
    threadId: {
      type: String,
      required: true,
    },

    // Gmail timestamp
    internalDate: {
      type: Number,
      required: true,
      index: true,
    },

    // Gmail labels
    labels: {
      type: [String],
      default: [],
    },

    sender: {
      type: String,
      required: true,
      index: true,
    },

    subject: {
      type: String,
      default: "",
    },

    snippet: {
  type: String,
  default: "",
},



    date: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "Other",
      index: true,
    },

    isTrashed: {
      type: Boolean,
      default: false,
    },

    trashedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

emailSchema.index(
  {
    userId: 1,
    gmailId: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model(
  "Email",
  emailSchema
);
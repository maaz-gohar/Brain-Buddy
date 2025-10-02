const mongoose = require("mongoose")

const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
       enum: ["txt", "pdf", "docx", "pptx"], 
      default: "txt",
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model("Note", noteSchema)

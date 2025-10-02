const mongoose = require("mongoose")

const flashcardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: true,
    },
    noteTitle: {
      type: String,
      required: true,
    },
    cards: [
      {
        front: String,
        back: String,
      },
    ],
  },
  { timestamps: true },
)

module.exports = mongoose.model("Flashcard", flashcardSchema)

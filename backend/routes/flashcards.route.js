const express = require("express")
const auth = require("../middlewares/auth.middleware")
const Flashcard = require("../models/flashcard.model")
const Note = require("../models/note.model")
const { generateFlashcards } = require("../services/ai.service")

const router = express.Router()

// Get all flashcard sets for user
router.get("/", auth, async (req, res) => {
  try {
    const flashcards = await Flashcard.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json({ flashcards })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Generate flashcards from note
// Generate flashcards from note
router.post("/generate", auth, async (req, res) => {
  try {
    const { noteId } = req.body;

    if (!noteId) {
      return res.status(400).json({ message: "Note ID is required" });
    }

    // Get note
    const note = await Note.findOne({ _id: noteId, userId: req.userId });
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    // Generate flashcards
    let cards = await generateFlashcards(note.content, 10);

    // ✅ Guarantee non-empty before saving
    if (!Array.isArray(cards) || cards.length === 0) {
      cards = [
        { front: "Default Front", back: "Default Back" }
      ];
    }

    // Save flashcard set
    const flashcard = new Flashcard({
      userId: req.userId,
      noteId: note._id,
      noteTitle: note.title,
      cards,
    });

    await flashcard.save();

    res.status(201).json({
      message: "Flashcards generated successfully",
      flashcard,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


// Get single flashcard set
router.get("/:id", auth, async (req, res) => {
  try {
    const flashcard = await Flashcard.findOne({ _id: req.params.id, userId: req.userId })

    if (!flashcard) {
      return res.status(404).json({ message: "Flashcard set not found" })
    }

    res.json({ flashcard })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Delete flashcard set
router.delete("/:id", auth, async (req, res) => {
  try {
    const flashcard = await Flashcard.findOneAndDelete({ _id: req.params.id, userId: req.userId })

    if (!flashcard) {
      return res.status(404).json({ message: "Flashcard set not found" })
    }

    res.json({ message: "Flashcard set deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

module.exports = router

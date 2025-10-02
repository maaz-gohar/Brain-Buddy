const express = require("express")
const auth = require("../middlewares/auth.middleware")
const Quiz = require("../models/quiz.model")
const QuizResult = require("../models/quiz-result.model")
const Note = require("../models/note.model")
const { generateMCQs } = require("../services/ai.service")

const router = express.Router()

// Get all quizzes for user
router.get("/", auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json({ quizzes })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Generate quiz from note
router.post("/generate", auth, async (req, res) => {
  try {
    const { noteId } = req.body

    if (!noteId) {
      return res.status(400).json({ message: "Note ID is required" })
    }

    // Get note
    const note = await Note.findOne({ _id: noteId, userId: req.userId })
    if (!note) {
      return res.status(404).json({ message: "Note not found" })
    }

    // Generate MCQs using AI
    const questions = await generateMCQs(note.content, 5)

    // Create quiz
    const quiz = new Quiz({
      userId: req.userId,
      noteId: note._id,
      noteTitle: note.title,
      questions,
    })

    await quiz.save()

    res.status(201).json({
      message: "Quiz generated successfully",
      quiz,
    })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Submit quiz answers
router.post("/submit", auth, async (req, res) => {
  try {
    const { quizId, answers, score } = req.body

    if (!quizId || !answers || score === undefined) {
      return res.status(400).json({ message: "Missing required fields" })
    }

    // Verify quiz exists
    const quiz = await Quiz.findOne({ _id: quizId, userId: req.userId })
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" })
    }

    // Save result
    const result = new QuizResult({
      userId: req.userId,
      quizId,
      answers,
      score,
    })

    await result.save()

    res.status(201).json({
      message: "Quiz submitted successfully",
      result,
    })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// Get quiz results
router.get("/results", auth, async (req, res) => {
  try {
    const results = await QuizResult.find({ userId: req.userId }).populate("quizId").sort({ createdAt: -1 }).limit(10)

    res.json({ results })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

module.exports = router

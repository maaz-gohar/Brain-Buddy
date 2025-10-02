const express = require("express")
const auth = require("../middlewares/auth.middleware")
const Note = require("../models/note.model")
const Quiz = require("../models/quiz.model")
const QuizResult = require("../models/quiz-result.model")
const Flashcard = require("../models/flashcard.model")

const router = express.Router()

// Get user progress and statistics
router.get("/", auth, async (req, res) => {
  try {
    // Get counts
    const [totalNotes, totalQuizzes, totalFlashcards, quizResults] = await Promise.all([
      Note.countDocuments({ userId: req.userId }),
      Quiz.countDocuments({ userId: req.userId }),
      Flashcard.countDocuments({ userId: req.userId }),
      QuizResult.find({ userId: req.userId }).populate("quizId").sort({ createdAt: -1 }),
    ])

    // Calculate average score
    let averageScore = 0
    if (quizResults.length > 0) {
      const totalScore = quizResults.reduce((sum, result) => sum + result.score, 0)
      averageScore = totalScore / quizResults.length
    }

    // Calculate study streak (simplified - days with activity)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    let studyStreak = 0
    const currentDate = new Date(today)

    // Check last 30 days for activity
    for (let i = 0; i < 30; i++) {
      const dayStart = new Date(currentDate)
      const dayEnd = new Date(currentDate)
      dayEnd.setHours(23, 59, 59, 999)

      const hasActivity = await QuizResult.exists({
        userId: req.userId,
        createdAt: { $gte: dayStart, $lte: dayEnd },
      })

      if (hasActivity) {
        studyStreak++
        currentDate.setDate(currentDate.getDate() - 1)
      } else {
        break
      }
    }

    // Get recent results (last 5)
    const recentResults = quizResults.slice(0, 5)

    res.json({
      totalNotes,
      totalQuizzes: quizResults.length,
      totalFlashcards,
      averageScore,
      recentResults,
      studyStreak,
    })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

module.exports = router

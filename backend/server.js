const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
require("dotenv").config()

const authRoutes = require("./routes/auth.route")
const notesRoutes = require("./routes/notes.route")
const quizzesRoutes = require("./routes/quizzes.route")
const flashcardsRoutes = require("./routes/flashcards.route")
const progressRoutes = require("./routes/progress.route")

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/notes", notesRoutes)
app.use("/api/quizzes", quizzesRoutes)
app.use("/api/flashcards", flashcardsRoutes)
app.use("/api/progress", progressRoutes)

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "AI Study Buddy API is running" })
})

// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/ai-study-buddy")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err))

// Start server
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

const express = require("express")
const multer = require("multer")
const pdfParse = require("pdf-parse")
const mammoth = require("mammoth") // ✅ DOCX
const unzipper = require("unzipper") // ✅ PPTX
const { parseStringPromise } = require("xml2js")
const auth = require("../middlewares/auth.middleware")
const Note = require("../models/note.model")
const { summarizeText } = require("../services/ai.service")

const router = express.Router()

// ------------------ Utils ------------------
function cleanText(text) {
  return text
    .replace(/\s+/g, " ") // multiple spaces → single space
    .replace(/(\r\n|\n|\r){2,}/g, "\n\n") // limit newlines
    .trim()
}

// ------------------ Multer ------------------
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "text/plain",
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // docx
      "application/vnd.openxmlformats-officedocument.presentationml.presentation" // pptx
    ]
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error("Only .txt, .pdf, .docx, and .pptx files are allowed"))
    }
  },
})

// ------------------ PPTX Extractor ------------------
async function extractPptxText(buffer) {
  const directory = await unzipper.Open.buffer(buffer)
  let textContent = ""

  for (const file of directory.files) {
    if (file.path.startsWith("ppt/slides/slide")) {
      const content = await file.buffer()
      const xml = content.toString()
      const parsed = await parseStringPromise(xml)

      // Extract <a:t> (text nodes in pptx)
      const texts = []
      const searchText = (node) => {
        if (typeof node === "object") {
          for (const key in node) {
            if (key === "a:t") {
              texts.push(node[key].join(" "))
            }
            searchText(node[key])
          }
        }
      }
      searchText(parsed)
      textContent += texts.join(" ") + "\n"
    }
  }

  return cleanText(textContent)
}

// ---------------- Upload & Summarize ----------------
router.post("/upload", auth, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" })
    }

    let content = ""
    let fileType = "txt"

    // Detect file type
    if (req.file.mimetype === "application/pdf") {
      fileType = "pdf"
      const pdfData = await pdfParse(req.file.buffer)
      content = cleanText(pdfData.text)
    } else if (
      req.file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      fileType = "docx"
      const result = await mammoth.extractRawText({ buffer: req.file.buffer })
      content = cleanText(result.value)
    } else if (
      req.file.mimetype ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ) {
      fileType = "pptx"
      content = await extractPptxText(req.file.buffer)
    } else {
      content = cleanText(req.file.buffer.toString("utf-8"))
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: "File is empty" })
    }

    // --------------- Structured Summary Prompt ---------------
    const summaryPrompt = `
You are an assistant that summarizes study materials into **structured, clear Markdown format**.

Rules:
- Always use headings (**bold**).
- If possible, use tables for commands, topics, comparisons.
- Use bullet points for lists.
- Keep it concise but informative.

Text to summarize:
${content}
    `

    // Summarize with structure
    const summary = await summarizeText(summaryPrompt)

    // Save note
    const note = new Note({
      userId: req.userId,
      title: req.file.originalname.replace(/\.[^/.]+$/, ""),
      content,
      summary,
      fileType,
    })

    await note.save()

    res.status(201).json({
      message: "Note uploaded and summarized successfully",
      note,
    })
  } catch (error) {
    console.error("Upload error:", error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// ---------------- Get all notes ----------------
router.get("/", auth, async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json({ notes })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

// ---------------- Delete Note ----------------
router.delete("/:id", auth, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!note) {
      return res.status(404).json({ message: "Note not found" })
    }
    res.json({ message: "Note deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message })
  }
})

module.exports = router

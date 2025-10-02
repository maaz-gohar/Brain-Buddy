const axios = require("axios");
require("dotenv").config();

const GROQ_API_KEY = process.env.GROQ_API_KEY;
console.log("Groq API Key:", GROQ_API_KEY ? "Configured ✅" : "Not Configured ❌");

// ✅ Correct endpoint for Groq
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// ✅ Recommended Groq model (fast + reliable)
const MODEL = "llama-3.1-8b-instant";

// Utility function: Extract JSON safely
function extractJSON(content) {
  try {
    const match = content.match(/\[.*\]/s);
    if (match) {
      return JSON.parse(match[0]);
    }
    return JSON.parse(content);
  } catch (err) {
    console.error("❌ JSON parse failed:", err.message, "\nRaw content:", content);
    return [];
  }
}

// Summarize text
async function summarizeText(text) {
  try {
    const response = await axios.post(
      GROQ_URL,
      {
        model: MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are a helpful study assistant. Summarize the following study notes in a clear, concise way. Focus on key concepts and important information.",
          },
          { role: "user", content: text },
        ],
        max_tokens: 1000,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error("Groq summarization error:", error.response?.data || error.message);
    return "❌ Failed to generate summary.";
  }
}

// Generate MCQs
async function generateMCQs(text, count = 5) {
  try {
    const response = await axios.post(
      GROQ_URL,
      {
        model: MODEL,
        messages: [
          {
            role: "system",
            content: `Generate ${count} multiple choice questions in pure JSON format ONLY:
            [
              {
                "question": "string",
                "options": ["A", "B", "C", "D"],
                "correctAnswer": 0
              }
            ]`,
          },
          { role: "user", content: text },
        ],
        max_tokens: 1000,
        temperature: 0.8,
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const content = response.data.choices[0].message.content.trim();
    let questions = extractJSON(content);

    if (!Array.isArray(questions) || questions.length === 0) {
      questions = [
        {
          question: "Sample Question?",
          options: ["Option A", "Option B", "Option C", "Option D"],
          correctAnswer: 0,
        },
      ];
    }

    return questions;
  } catch (error) {
    console.error("Groq MCQ error:", error.response?.data || error.message);
    return [
      {
        question: "Backup Question?",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: 0,
      },
    ];
  }
}

// Generate Flashcards
async function generateFlashcards(text, count = 10) {
  try {
    const response = await axios.post(
      GROQ_URL,
      {
        model: MODEL,
        messages: [
          {
            role: "system",
            content: `Generate ${count} flashcards in JSON format:
            [{"front":"term/question","back":"definition/answer"}]`,
          },
          { role: "user", content: text },
        ],
        max_tokens: 1000,
        temperature: 0.8,
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    let content = response.data.choices[0].message.content.trim();
    // remove ```json wrappers if present
    content = content.replace(/```json|```/g, "").trim();
    const flashcards = extractJSON(content);

    let valid = flashcards.filter(
      (c) => c && typeof c.front === "string" && typeof c.back === "string"
    );
    if (valid.length === 0) {
      valid = [{ front: "Default Front", back: "Default Back" }];
    }
    return valid;
  } catch (error) {
    console.error("Groq Flashcard error:", error.response?.data || error.message);
    return [{ front: "Backup Card", back: "This is fallback" }];
  }
}



module.exports = {
  summarizeText,
  generateMCQs,
  generateFlashcards,
};

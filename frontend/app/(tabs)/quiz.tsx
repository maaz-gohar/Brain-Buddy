"use client";

import api from "@/service/api";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from "react-native";

interface Note {
  _id: string;
  title: string;
}

interface Question {
  question: string; // ✅ singular fix
  options: string[];
  correctAnswer: number;
}

interface Quiz {
  _id: string;
  noteId: string;
  noteTitle: string;
  questions: Question[];
  createdAt: string;
}

export default function QuizScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [notesRes, quizzesRes] = await Promise.all([
        api.get("/notes"),
        api.get("/quizzes"),
      ]);
      setNotes(notesRes.data.notes);
      setQuizzes(quizzesRes.data.quizzes);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const generateQuiz = async (noteId: string) => {
    try {
      setGenerating(true);
      await api.post("/quizzes/generate", { noteId });
      Alert.alert("Success", "Quiz generated successfully!");
      fetchData();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to generate quiz");
    } finally {
      setGenerating(false);
    }
  };

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestion(0);
    setSelectedAnswers([]);
    setShowResults(false);
    setScore(0);
  };

  const selectAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (activeQuiz && currentQuestion < activeQuiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    if (!activeQuiz) return;

    let correctCount = 0;
    activeQuiz.questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.correctAnswer) correctCount++;
    });

    const finalScore = Math.round(
      (correctCount / activeQuiz.questions.length) * 100
    );
    setScore(finalScore);
    setShowResults(true);

    try {
      await api.post("/quizzes/submit", {
        quizId: activeQuiz._id,
        answers: selectedAnswers,
        score: finalScore,
      });
    } catch (error) {
      console.log("Failed to save quiz result");
    }
  };

  const closeQuiz = () => {
    setActiveQuiz(null);
    setShowResults(false);
    fetchData();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.title}>Quizzes</Text>

        {quizzes.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Quizzes</Text>
            <View style={styles.quizzesList}>
              {quizzes.map((quiz) => (
                <TouchableOpacity
                  key={quiz._id}
                  style={styles.quizCard}
                  onPress={() => startQuiz(quiz)}
                >
                  <Text style={styles.quizTitle}>{quiz.noteTitle}</Text>
                  <Text style={styles.quizInfo}>
                    {quiz.questions.length} questions
                  </Text>
                  <View style={styles.quizButton}>
                    <Text style={styles.quizButtonText}>Start Quiz</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Generate New Quiz</Text>
          {notes.length === 0 ? (
            <Text style={styles.emptyText}>
              Upload notes first to generate quizzes
            </Text>
          ) : (
            <View style={styles.notesList}>
              {notes.map((note) => (
                <TouchableOpacity
                  key={note._id}
                  style={styles.noteCard}
                  onPress={() => generateQuiz(note._id)}
                  disabled={generating}
                >
                  <Text style={styles.noteTitle}>{note.title}</Text>
                  <Text style={styles.generateText}>
                    {generating ? "Generating..." : "Generate Quiz"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Quiz Modal */}
      <Modal
        visible={activeQuiz !== null && !showResults}
        animationType="slide"
        onRequestClose={closeQuiz}
      >
        {activeQuiz && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{activeQuiz.noteTitle}</Text>
              <Text style={styles.questionCounter}>
                Question {currentQuestion + 1} of {activeQuiz.questions.length}
              </Text>
            </View>

            <ScrollView style={styles.modalContent}>
              <Text style={styles.question}>
                {activeQuiz.questions[currentQuestion].question}
              </Text>

              <View style={styles.optionsList}>
                {activeQuiz.questions[currentQuestion].options.map(
                  (option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.optionCard,
                        selectedAnswers[currentQuestion] === index &&
                          styles.optionSelected,
                      ]}
                      onPress={() => selectAnswer(index)}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          selectedAnswers[currentQuestion] === index &&
                            styles.optionTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={closeQuiz}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.nextButton,
                  selectedAnswers[currentQuestion] === undefined &&
                    styles.nextButtonDisabled,
                ]}
                onPress={nextQuestion}
                disabled={selectedAnswers[currentQuestion] === undefined}
              >
                <Text style={styles.nextButtonText}>
                  {currentQuestion < activeQuiz.questions.length - 1
                    ? "Next"
                    : "Finish"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>

      {/* Results Modal */}
      {/* Results Modal */}
      <Modal
        visible={showResults}
        animationType="fade"
        onRequestClose={closeQuiz}
      >
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsTitle}>Quiz Complete!</Text>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreText}>{score}%</Text>
          </View>
          <Text style={styles.resultsMessage}>
            {score >= 80
              ? "Excellent work!"
              : score >= 60
              ? "Good job!"
              : "Keep studying!"}
          </Text>

          {/* ScrollView Added Here */}
          <ScrollView style={{ flex: 1, width: "100%" }}>
            {activeQuiz && (
              <View style={styles.resultsList}>
                {activeQuiz.questions.map((q, i) => (
                  <View key={i} style={styles.resultCard}>
                    <View style={styles.resultHeader}>
                      <Text style={styles.resultQuestion}>Q{i + 1}</Text>
                      <Text
                        style={[
                          styles.resultBadge,
                          selectedAnswers[i] === q.correctAnswer &&
                            styles.resultCorrect,
                        ]}
                      >
                        {selectedAnswers[i] === q.correctAnswer
                          ? "✓ Correct"
                          : "✗ Wrong"}
                      </Text>
                    </View>
                    <Text style={styles.resultQuestionText}>{q.question}</Text>
                    {selectedAnswers[i] !== q.correctAnswer && (
                      <Text style={styles.correctAnswerText}>
                        Correct: {q.options[q.correctAnswer]}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          <TouchableOpacity style={styles.doneButton} onPress={closeQuiz}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  centerContainer: {
    flex: 1,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 16,
  },
  quizzesList: {
    gap: 12,
  },
  quizCard: {
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#334155",
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 8,
  },
  quizInfo: {
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 16,
  },
  quizButton: {
    backgroundColor: "#6366f1",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  quizButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  notesList: {
    gap: 12,
  },
  noteCard: {
    backgroundColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#334155",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  noteTitle: {
    fontSize: 16,
    color: "#ffffff",
    flex: 1,
  },
  generateText: {
    fontSize: 14,
    color: "#6366f1",
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    paddingVertical: 32,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  modalHeader: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 8,
  },
  questionCounter: {
    fontSize: 14,
    color: "#94a3b8",
  },
  modalContent: {
    flex: 1,
    padding: 24,
  },
  question: {
    fontSize: 20,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 24,
    lineHeight: 28,
  },
  optionsList: {
    gap: 12,
  },
  optionCard: {
    backgroundColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: "#334155",
  },
  optionSelected: {
    borderColor: "#6366f1",
    backgroundColor: "#312e81",
  },
  optionText: {
    fontSize: 16,
    color: "#cbd5e1",
  },
  optionTextSelected: {
    color: "#ffffff",
    fontWeight: "600",
  },
  modalFooter: {
    flexDirection: "row",
    padding: 24,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#334155",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
  },
  cancelButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  nextButton: {
    flex: 1,
    backgroundColor: "#6366f1",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  resultsContainer: {
    flex: 1,
    backgroundColor: "#0f172a",
    padding: 24,
  },
  resultsTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
    marginTop: 48,
    marginBottom: 32,
  },
  scoreCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#1e293b",
    borderWidth: 8,
    borderColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 24,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#6366f1",
  },
  resultsMessage: {
    fontSize: 20,
    color: "#94a3b8",
    textAlign: "center",
    marginBottom: 32,
  },
  resultsList: {
    gap: 12,
    marginBottom: 24,
  },
  resultCard: {
    backgroundColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  resultQuestion: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6366f1",
  },
  resultBadge: {
    fontSize: 12,
    color: "#ef4444",
    fontWeight: "600",
  },
  resultCorrect: {
    color: "#10b981",
  },
  resultQuestionText: {
    fontSize: 14,
    color: "#cbd5e1",
    marginBottom: 4,
  },
  correctAnswerText: {
    fontSize: 12,
    color: "#10b981",
    marginTop: 4,
  },
  doneButton: {
    backgroundColor: "#6366f1",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  doneButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});

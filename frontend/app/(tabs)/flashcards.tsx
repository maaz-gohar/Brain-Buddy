"use client"

import api from "@/service/api"
import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  Animated,
} from "react-native"

interface Note {
  _id: string
  title: string
}

interface Card {
  front: string
  back: string
}

interface FlashcardSet {
  _id: string
  noteId: string
  noteTitle: string
  cards: Card[]
  createdAt: string
}

export default function FlashcardsScreen() {
  const [notes, setNotes] = useState<Note[]>([])
  const [flashcardSets, setFlashcardSets] = useState<FlashcardSet[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [activeSet, setActiveSet] = useState<FlashcardSet | null>(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [flipAnimation] = useState(new Animated.Value(0))

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [notesRes, flashcardsRes] = await Promise.all([api.get("/notes"), api.get("/flashcards")])
      setNotes((notesRes.data as { notes: Note[] }).notes)
      setFlashcardSets((flashcardsRes.data as { flashcards: FlashcardSet[] }).flashcards)
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }

  const generateFlashcards = async (noteId: string) => {
    try {
      setGenerating(true)
      const response = await api.post("/flashcards/generate", { noteId })
      Alert.alert("Success", "Flashcards generated successfully!")
      fetchData()
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to generate flashcards")
    } finally {
      setGenerating(false)
    }
  }

  const startStudying = (set: FlashcardSet) => {
    setActiveSet(set)
    setCurrentCardIndex(0)
    setIsFlipped(false)
    flipAnimation.setValue(0)
  }

  const flipCard = () => {
    if (isFlipped) {
      Animated.spring(flipAnimation, {
        toValue: 0,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start()
    } else {
      Animated.spring(flipAnimation, {
        toValue: 180,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start()
    }
    setIsFlipped(!isFlipped)
  }

  const nextCard = () => {
    if (activeSet && currentCardIndex < activeSet.cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
      setIsFlipped(false)
      flipAnimation.setValue(0)
    }
  }

  const previousCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1)
      setIsFlipped(false)
      flipAnimation.setValue(0)
    }
  }

  const closeStudyMode = () => {
    setActiveSet(null)
    setIsFlipped(false)
    flipAnimation.setValue(0)
  }

  const frontInterpolate = flipAnimation.interpolate({
    inputRange: [0, 180],
    outputRange: ["0deg", "180deg"],
  })

  const backInterpolate = flipAnimation.interpolate({
    inputRange: [0, 180],
    outputRange: ["180deg", "360deg"],
  })

  const frontOpacity = flipAnimation.interpolate({
    inputRange: [0, 90, 90, 180],
    outputRange: [1, 1, 0, 0],
  })

  const backOpacity = flipAnimation.interpolate({
    inputRange: [0, 90, 90, 180],
    outputRange: [0, 0, 1, 1],
  })

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Flashcards</Text>

        {flashcardSets.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Flashcard Sets</Text>
            <View style={styles.setsList}>
              {flashcardSets.map((set) => (
                <TouchableOpacity key={set._id} style={styles.setCard} onPress={() => startStudying(set)}>
                  <Text style={styles.setTitle}>{set.noteTitle}</Text>
                  <Text style={styles.setInfo}>{set.cards.length} cards</Text>
                  <View style={styles.studyButton}>
                    <Text style={styles.studyButtonText}>Study Now</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Generate New Flashcards</Text>
          {notes.length === 0 ? (
            <Text style={styles.emptyText}>Upload notes first to generate flashcards</Text>
          ) : (
            <View style={styles.notesList}>
              {notes.map((note) => (
                <TouchableOpacity
                  key={note._id}
                  style={styles.noteCard}
                  onPress={() => generateFlashcards(note._id)}
                  disabled={generating}
                >
                  <Text style={styles.noteTitle}>{note.title}</Text>
                  <Text style={styles.generateText}>{generating ? "Generating..." : "Generate Flashcards"}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={activeSet !== null} animationType="slide" onRequestClose={closeStudyMode}>
        {activeSet && (
          <View style={styles.studyContainer}>
            <View style={styles.studyHeader}>
              <TouchableOpacity onPress={closeStudyMode}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
              <Text style={styles.studyTitle}>{activeSet.noteTitle}</Text>
              <Text style={styles.cardCounter}>
                {currentCardIndex + 1} / {activeSet.cards.length}
              </Text>
            </View>

            <View style={styles.cardContainer}>
              <TouchableOpacity activeOpacity={1} onPress={flipCard} style={styles.cardTouchable}>
                <Animated.View
                  style={[
                    styles.card,
                    styles.cardFront,
                    {
                      transform: [{ rotateY: frontInterpolate }],
                      opacity: frontOpacity,
                    },
                  ]}
                >
                  <Text style={styles.cardLabel}>Question</Text>
                  <Text style={styles.cardText}>{activeSet.cards[currentCardIndex].front}</Text>
                  <Text style={styles.tapHint}>Tap to flip</Text>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.card,
                    styles.cardBack,
                    {
                      transform: [{ rotateY: backInterpolate }],
                      opacity: backOpacity,
                    },
                  ]}
                >
                  <Text style={styles.cardLabel}>Answer</Text>
                  <Text style={styles.cardText}>{activeSet.cards[currentCardIndex].back}</Text>
                  <Text style={styles.tapHint}>Tap to flip</Text>
                </Animated.View>
              </TouchableOpacity>
            </View>

            <View style={styles.navigationContainer}>
              <TouchableOpacity
                style={[styles.navButton, currentCardIndex === 0 && styles.navButtonDisabled]}
                onPress={previousCard}
                disabled={currentCardIndex === 0}
              >
                <Text style={styles.navButtonText}>← Previous</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.navButton, currentCardIndex === activeSet.cards.length - 1 && styles.navButtonDisabled]}
                onPress={nextCard}
                disabled={currentCardIndex === activeSet.cards.length - 1}
              >
                <Text style={styles.navButtonText}>Next →</Text>
              </TouchableOpacity>
            </View>

            {currentCardIndex === activeSet.cards.length - 1 && (
              <TouchableOpacity style={styles.finishButton} onPress={closeStudyMode}>
                <Text style={styles.finishButtonText}>Finish Studying</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </Modal>
    </View>
  )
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
  setsList: {
    gap: 12,
  },
  setCard: {
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#334155",
  },
  setTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 8,
  },
  setInfo: {
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 16,
  },
  studyButton: {
    backgroundColor: "#6366f1",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  studyButtonText: {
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
  studyContainer: {
    flex: 1,
    backgroundColor: "#0f172a",
    padding: 24,
  },
  studyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  closeButton: {
    fontSize: 24,
    color: "#94a3b8",
    width: 32,
  },
  studyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    flex: 1,
    textAlign: "center",
  },
  cardCounter: {
    fontSize: 14,
    color: "#94a3b8",
    width: 60,
    textAlign: "right",
  },
  cardContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTouchable: {
    width: "100%",
    height: 400,
  },
  card: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "#1e293b",
    borderRadius: 24,
    padding: 32,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#334155",
    backfaceVisibility: "hidden",
  },
  cardFront: {
    backgroundColor: "#1e293b",
  },
  cardBack: {
    backgroundColor: "#312e81",
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6366f1",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 16,
  },
  cardText: {
    fontSize: 24,
    fontWeight: "600",
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 36,
  },
  tapHint: {
    position: "absolute",
    bottom: 24,
    fontSize: 12,
    color: "#64748b",
  },
  navigationContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 32,
  },
  navButton: {
    flex: 1,
    backgroundColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  navButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  finishButton: {
    backgroundColor: "#6366f1",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 16,
  },
  finishButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
})

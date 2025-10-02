"use client"

import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from "react-native"
import { useRouter } from "expo-router"
import { useState, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import api from "@/service/api"

interface QuizResult {
  _id: string
  score: number
  createdAt: string
  quizId: {
    noteTitle: string
  }
}

interface ProgressStats {
  totalNotes: number
  totalQuizzes: number
  totalFlashcards: number
  averageScore: number
  recentResults: QuizResult[]
  studyStreak: number
}

export default function ProfileScreen() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<ProgressStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProgress()
  }, [])

  const fetchProgress = async () => {
    try {
      setLoading(true)
      const response = await api.get("/progress")
      setStats(response.data as ProgressStats)
    } catch (error) {
      console.log("Failed to fetch progress")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout()
          router.replace("/(auth)/login")
        },
      },
    ])
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    )
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {stats && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Study Progress</Text>

              <View style={styles.progressGrid}>
                <View style={styles.progressCard}>
                  <Text style={styles.progressValue}>{stats.totalNotes}</Text>
                  <Text style={styles.progressLabel}>Notes Uploaded</Text>
                </View>
                <View style={styles.progressCard}>
                  <Text style={styles.progressValue}>{stats.totalQuizzes}</Text>
                  <Text style={styles.progressLabel}>Quizzes Taken</Text>
                </View>
                <View style={styles.progressCard}>
                  <Text style={styles.progressValue}>{stats.totalFlashcards}</Text>
                  <Text style={styles.progressLabel}>Flashcard Sets</Text>
                </View>
                <View style={styles.progressCard}>
                  <Text style={styles.progressValue}>{stats.studyStreak}</Text>
                  <Text style={styles.progressLabel}>Day Streak</Text>
                </View>
              </View>
            </View>

            {stats.averageScore > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Performance</Text>
                <View style={styles.scoreCard}>
                  <View style={styles.scoreCircle}>
                    <Text style={styles.scoreText}>{Math.round(stats.averageScore)}%</Text>
                  </View>
                  <View style={styles.scoreInfo}>
                    <Text style={styles.scoreTitle}>Average Quiz Score</Text>
                    <Text style={styles.scoreDescription}>
                      {stats.averageScore >= 80
                        ? "Excellent performance!"
                        : stats.averageScore >= 60
                          ? "Good work, keep it up!"
                          : "Keep studying to improve!"}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {stats.recentResults.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Recent Quiz Results</Text>
                <View style={styles.resultsList}>
                  {stats.recentResults.map((result) => (
                    <View key={result._id} style={styles.resultCard}>
                      <View style={styles.resultHeader}>
                        <Text style={styles.resultTitle}>{result.quizId.noteTitle}</Text>
                        <View
                          style={[
                            styles.resultBadge,
                            result.score >= 80
                              ? styles.resultExcellent
                              : result.score >= 60
                                ? styles.resultGood
                                : styles.resultNeedsWork,
                          ]}
                        >
                          <Text style={styles.resultScore}>{result.score}%</Text>
                        </View>
                      </View>
                      <Text style={styles.resultDate}>
                        {new Date(result.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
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
  content: {
    flex: 1,
    padding: 24,
  },
  profileHeader: {
    alignItems: "center",
    marginBottom: 32,
    marginTop: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: "#94a3b8",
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
  progressGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  progressCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
  },
  progressValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#6366f1",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: "#94a3b8",
    textAlign: "center",
  },
  scoreCard: {
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#334155",
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#0f172a",
    borderWidth: 4,
    borderColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
  },
  scoreText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#6366f1",
  },
  scoreInfo: {
    flex: 1,
  },
  scoreTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 4,
  },
  scoreDescription: {
    fontSize: 14,
    color: "#94a3b8",
  },
  resultsList: {
    gap: 12,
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
  resultTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
    flex: 1,
    marginRight: 12,
  },
  resultBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resultExcellent: {
    backgroundColor: "#10b98120",
  },
  resultGood: {
    backgroundColor: "#6366f120",
  },
  resultNeedsWork: {
    backgroundColor: "#ef444420",
  },
  resultScore: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  resultDate: {
    fontSize: 12,
    color: "#64748b",
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
})

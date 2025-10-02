"use client"

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native"
import { useRouter } from "expo-router"
import { useState, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import api from "@/service/api"

export default function HomeScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({ notesCount: 0, quizzesCount: 0, flashcardsCount: 0 })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [notesResponse, quizResultsResponse, flashcardsResponse] = await Promise.all([
        api.get("/notes"),
        api.get("/quizzes/results"),
        api.get("/flashcards"),
      ])
      setStats({
        notesCount: (notesResponse.data as { notes: any[] }).notes.length,
        quizzesCount: (quizResultsResponse.data as { results: any[] }).results.length,
        flashcardsCount: (flashcardsResponse.data as { flashcards: any[] }).flashcards.length,
      })
    } catch (error) {
      console.log("Failed to fetch stats")
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.greeting}>Hello, {user?.name}!</Text>
        <Text style={styles.subtitle}>Ready to study smarter?</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.notesCount}</Text>
            <Text style={styles.statLabel}>Notes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.quizzesCount}</Text>
            <Text style={styles.statLabel}>Quizzes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.flashcardsCount}</Text>
            <Text style={styles.statLabel}>Flashcards</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionCard} onPress={() => router.push("/(tabs)/notes")}>
              <Text style={styles.actionIcon}>📝</Text>
              <Text style={styles.actionTitle}>Upload Notes</Text>
              <Text style={styles.actionDescription}>Add new study material</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => router.push("/(tabs)/quiz")}>
              <Text style={styles.actionIcon}>🎯</Text>
              <Text style={styles.actionTitle}>Take Quiz</Text>
              <Text style={styles.actionDescription}>Test your knowledge</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} onPress={() => router.push("/(tabs)/flashcards")}>
              <Text style={styles.actionIcon}>🎴</Text>
              <Text style={styles.actionTitle}>Study Flashcards</Text>
              <Text style={styles.actionDescription}>Review key concepts</Text>
            </TouchableOpacity>
          </View>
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
  content: {
    padding: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#94a3b8",
    marginBottom: 32,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#6366f1",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#94a3b8",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 16,
  },
  actionsGrid: {
    gap: 16,
  },
  actionCard: {
    backgroundColor: "#1e293b",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#334155",
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    color: "#94a3b8",
  },
})

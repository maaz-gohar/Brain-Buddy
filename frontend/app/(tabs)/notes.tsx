"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from "react-native"
import * as DocumentPicker from "expo-document-picker"
import * as Print from "expo-print"
import * as Sharing from "expo-sharing"
import api from "@/service/api"

interface Note {
  _id: string
  title: string
  content: string
  summary: string
  createdAt: string
}

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [modalVisible, setModalVisible] = useState(false)

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      setLoading(true)
      const response = await api.get("/notes")
      setNotes((response.data as { notes: Note[] }).notes)
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to fetch notes")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

const handleUpload = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: "*/*", // ✅ allow all file types
      copyToCacheDirectory: true,
    })

    if (result.canceled) return

    const file = result.assets[0]

    setUploading(true)

    const formData = new FormData()
    formData.append("file", {
      uri: file.uri,
      type: file.mimeType || "application/octet-stream", // fallback if mime not found
      name: file.name,
    } as any)

    await api.post("/notes/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })

    Alert.alert("Success", "Note uploaded and summarized successfully!")
    fetchNotes()
  } catch (error: any) {
    Alert.alert("Upload Failed", error.message || "Failed to upload note")
  } finally {
    setUploading(false)
  }
}


  const handleDelete = async (noteId: string) => {
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/notes/${noteId}`)
            setNotes(notes.filter((note) => note._id !== noteId))
            Alert.alert("Success", "Note deleted successfully")
          } catch (error: any) {
            Alert.alert("Error", error.message || "Failed to delete note")
          }
        },
      },
    ])
  }

  const openNoteModal = (note: Note) => {
    setSelectedNote(note)
    setModalVisible(true)
  }

  // 🔥 Helper to format summary for PDF
  const formatSummaryForPDF = (summary: string) => {
    if (summary.includes("- ")) {
      return (
        "<ul>" +
        summary
          .split("\n")
          .map((line) =>
            line.trim().startsWith("-")
              ? `<li>${line.replace("- ", "")}</li>`
              : `<p>${line}</p>`
          )
          .join("") +
        "</ul>"
      )
    }
    return summary.replace(/\n/g, "<br/>")
  }

  const downloadSummaryAsPDF = async () => {
    if (!selectedNote) return
    try {
      const formattedSummary = formatSummaryForPDF(selectedNote.summary)

      const html = `
        <html>
          <head>
            <meta charset="utf-8" />
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; color: #111827; }
              h1 { color: #1f2937; font-size: 24px; margin-bottom: 8px; }
              h3 { color: #374151; margin-top: 20px; }
              p, li { font-size: 14px; line-height: 1.6; margin-bottom: 8px; }
              ul { margin: 0; padding-left: 20px; }
            </style>
          </head>
          <body>
            <h1>${selectedNote.title}</h1>
            <h3>AI Summary</h3>
            <div>${formattedSummary}</div>
            <hr />
            <small>Generated on ${new Date(selectedNote.createdAt).toLocaleDateString()}</small>
          </body>
        </html>
      `

      const { uri } = await Print.printToFileAsync({ html })
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Share or download your summarized note",
        UTI: "com.adobe.pdf",
      })
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to generate PDF")
    }
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchNotes} tintColor="#6366f1" />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>My Notes</Text>
          <TouchableOpacity
            style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
            onPress={handleUpload}
            disabled={uploading}
          >
            <Text style={styles.uploadButtonText}>{uploading ? "Uploading..." : "+ Upload Note"}</Text>
          </TouchableOpacity>
        </View>

        {notes.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyTitle}>No notes yet</Text>
            <Text style={styles.emptyText}>Upload your first note to get AI-powered summaries</Text>
          </View>
        ) : (
          <View style={styles.notesList}>
            {notes.map((note) => (
              <TouchableOpacity key={note._id} onPress={() => openNoteModal(note)}>
                <View style={styles.noteCard}>
                  <View style={styles.noteHeader}>
                    <Text style={styles.noteTitle}>{note.title}</Text>
                    <TouchableOpacity onPress={() => handleDelete(note._id)}>
                      <Text style={styles.deleteButton}>🗑️</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.summarySection}>
                    <Text style={styles.summaryLabel}>AI Summary:</Text>
                    <Text style={styles.summaryText} numberOfLines={2}>
                      {note.summary}
                    </Text>
                  </View>

                  <Text style={styles.noteDate}>
                    {new Date(note.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal for Full Summary */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {selectedNote && (
              <>
                <Text style={styles.modalTitle}>{selectedNote.title}</Text>
                <ScrollView style={styles.modalScroll}>
                  <Text style={styles.modalSummary}>{selectedNote.summary}</Text>
                </ScrollView>
                <View style={styles.modalActions}>
                  <TouchableOpacity style={styles.pdfButton} onPress={downloadSummaryAsPDF}>
                    <Text style={styles.pdfButtonText}>📄 Download PDF</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a" },
  centerContainer: { flex: 1, backgroundColor: "#0f172a", justifyContent: "center", alignItems: "center" },
  scrollView: { flex: 1 },
  scrollContent: { padding: 24 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "bold", color: "#ffffff" },
  uploadButton: { backgroundColor: "#6366f1", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  uploadButtonDisabled: { opacity: 0.6 },
  uploadButtonText: { color: "#ffffff", fontSize: 14, fontWeight: "600" },
  emptyState: { alignItems: "center", paddingVertical: 64 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: "600", color: "#ffffff", marginBottom: 8 },
  emptyText: { fontSize: 14, color: "#94a3b8", textAlign: "center" },
  notesList: { gap: 16 },
  noteCard: { backgroundColor: "#1e293b", borderRadius: 16, padding: 20, borderWidth: 1, borderColor: "#334155" },
  noteHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  noteTitle: { fontSize: 18, fontWeight: "600", color: "#ffffff", flex: 1, marginRight: 12 },
  deleteButton: { fontSize: 20 },
  summarySection: { marginBottom: 12 },
  summaryLabel: { fontSize: 12, fontWeight: "600", color: "#6366f1", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  summaryText: { fontSize: 14, color: "#cbd5e1", lineHeight: 20 },
  noteDate: { fontSize: 12, color: "#64748b" },

  // Modal styles
  modalContainer: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", padding: 20 },
  modalContent: { backgroundColor: "#1e293b", borderRadius: 16, padding: 20, maxHeight: "80%" },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#fff", marginBottom: 12 },
  modalScroll: { marginBottom: 20 },
  modalSummary: { fontSize: 14, color: "#cbd5e1", lineHeight: 22 },
  modalActions: { flexDirection: "row", justifyContent: "space-between" },
  pdfButton: { backgroundColor: "#6366f1", padding: 10, borderRadius: 8 },
  pdfButtonText: { color: "#fff", fontWeight: "600" },
  closeButton: { backgroundColor: "#ef4444", padding: 10, borderRadius: 8 },
  closeButtonText: { color: "#fff", fontWeight: "600" },
})
 
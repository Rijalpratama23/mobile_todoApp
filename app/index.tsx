import Entypo from '@expo/vector-icons/Entypo';
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";
import { Note } from "../types/Note";
import * as authService from "./services/authService";
import * as noteService from "./services/noteService";

export default function Index() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  // State
  const [note, setNote] = useState<string>("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  
  // State baru untuk Edit
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/Auth-screen/Login");
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (user) {
      fetchNotes();
    }
  }, [user]);

  const fetchNotes = async () => {
    try {
      const data = await noteService.fetchNotes();
      setNotes(data);
    } catch (error: any) {
      console.error("Error fetching notes:", error);
      Alert.alert("Error", "Failed to fetch notes");
    }
  };

  // Helper untuk format tanggal
  const formatDate = (timestamp: any) => {
    if (!timestamp) return "";
    // Jika timestamp dari Firebase (memiliki method toDate)
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    
    // Format: DD/MM/YYYY HH:mm
    return date.toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  // Fungsi tunggal untuk Add atau Update
  const handleSaveNote = async () => {
    if (!note.trim()) {
      Alert.alert("Error", "Please enter a note");
      return;
    }
    setLoading(true);
    try {
      if (editingId) {
        // --- LOGIKA EDIT ---
        // Pastikan noteService punya fungsi updateNote
        await noteService.updateNote(editingId, note.trim());
        Alert.alert("Success", "Note updated successfully");
      } else {
        // --- LOGIKA ADD ---
        await noteService.addNote(note.trim());
      }
      
      // Reset form
      setNote("");
      setEditingId(null);
      fetchNotes();
    } catch (error: any) {
      Alert.alert("Error", editingId ? "Failed to update note" : "Failed to add note");
    } finally {
      setLoading(false);
    }
  };

  // Menyiapkan form untuk diedit
  const startEditing = (item: Note) => {
    setNote(item.text); // Isi input dengan teks lama
    setEditingId(item.id); // Set ID yang sedang diedit
  };

  // Batal Edit
  const cancelEditing = () => {
    setNote("");
    setEditingId(null);
  };

  const deleteNote = async (id: string) => {
    Alert.alert(
      "Delete Note",
      "Are you sure you want to delete this note?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await noteService.deleteNote(id);
              // Jika note yang sedang diedit dihapus, reset form
              if (editingId === id) cancelEditing();
              fetchNotes();
            } catch (error: any) {
              Alert.alert("Error", "Failed to delete note");
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await authService.signOut();
            router.replace("/Auth-screen/Login");
          },
        },
      ]
    );
  };

  if (authLoading || !user) return null;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Notes</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
           <Entypo name="log-out" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Input Section */}
      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input}
          placeholder="Write a note..." 
          placeholderTextColor="#999"
          value={note} 
          onChangeText={setNote}
          multiline
        />
        <View style={styles.inputButtons}>
          <TouchableOpacity 
            style={[styles.addButton, loading && styles.addButtonDisabled, editingId ? styles.updateButtonColor : {}]}
            onPress={handleSaveNote}
            disabled={loading}
          >
            <Text style={styles.addButtonText}>
              {loading ? "Saving..." : (editingId ? "Update" : "+ Add")}
            </Text>
          </TouchableOpacity>
          
          {/* Tombol Cancel muncul hanya saat Edit */}
          {editingId && (
            <TouchableOpacity style={styles.cancelButton} onPress={cancelEditing}>
              <Entypo name="cross" size={24} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List Notes */}
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No notes yet</Text>
            <Text style={styles.emptySubtext}>Create your first note above</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.noteCard}>
            <View style={styles.noteContent}>
              <Text style={styles.noteText}>{item.text}</Text>
              {/* Menampilkan Tanggal */}
              <View style={styles.dateContainer}>
                 <Entypo name="clock" size={12} color="#999" style={{marginRight: 4}} />
                 <Text style={styles.dateText}>
                   {/* Pastikan properti ini sesuai dengan data dari backend Anda */}
                   {item.createdAt ? formatDate(item.createdAt) : "Just now"}
                 </Text>
              </View>
            </View>

            <View style={styles.actionButtons}>
              {/* Tombol Edit */}
              <TouchableOpacity 
                style={styles.iconButton}
                onPress={() => startEditing(item)}
              >
                <Entypo name="pencil" size={20} color="#007AFF" />
              </TouchableOpacity>

              {/* Tombol Delete */}
              <TouchableOpacity 
                style={[styles.iconButton, styles.deleteIconBtn]}
                onPress={() => deleteNote(item.id)}
              >
                <Entypo name="trash" size={20} color="#ff3b30" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#A9A9A9",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "black",
  },
  logoutButton: {
    padding: 8,
    backgroundColor: "#ff3b30",
    borderRadius: 8,
  },
  inputContainer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    marginBottom: 8,
    gap: 12,
    alignItems: 'center'
  },
  input: {
    flex: 1,
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    maxHeight: 80,
  },
  inputButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  addButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  updateButtonColor: {
    backgroundColor: "#34C759", // Warna hijau untuk update
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  cancelButton: {
    padding: 8,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  noteCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-start", // Ubah ke flex-start agar rapi jika teks panjang
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  noteContent: {
    flex: 1,
    marginRight: 10,
  },
  noteText: {
    fontSize: 16,
    color: "#333",
    lineHeight: 22,
    marginBottom: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: "#999",
  },
  actionButtons: {
    flexDirection: 'column', // Tombol ditumpuk vertikal atau horizontal sesuai selera
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconButton: {
    padding: 4,
  },
  deleteIconBtn: {
    // Style khusus jika perlu
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    color: "#999",
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#ccc",
    marginTop: 8,
  },
});
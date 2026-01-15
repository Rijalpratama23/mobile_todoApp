import { auth, db } from "@/config/firebase"; // Pastikan path config firebase Anda benar
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    where
} from "firebase/firestore";
import { Note } from "../../types/Note"; // Pastikan path type Note benar

// Collection reference helper
const getNoteCollection = () => collection(db, "notes");

// 1. FETCH NOTES (Dengan urutan tanggal terbaru)
export const fetchNotes = async (): Promise<Note[]> => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  // Query: Ambil punya user ini, urutkan dari yang terbaru (descending)
  const q = query(
    getNoteCollection(), 
    where("userId", "==", user.uid),
    orderBy("createdAt", "desc") 
  );
  
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Note[];
};

// 2. ADD NOTE (Sekarang menyimpan Tanggal!)
export const addNote = async (text: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated");

  await addDoc(getNoteCollection(), {
    text,
    userId: user.uid,
    createdAt: serverTimestamp(), // <--- INI PENTING: Timestamp dari server
  });
};

// 3. UPDATE NOTE (Fungsi Baru!)
export const updateNote = async (id: string, newText: string) => {
  const noteRef = doc(db, "notes", id);
  await updateDoc(noteRef, {
    text: newText,
    updatedAt: serverTimestamp() // Opsional: catat kapan diedit
  });
};

// 4. DELETE NOTE
export const deleteNote = async (id: string) => {
  const noteRef = doc(db, "notes", id);
  await deleteDoc(noteRef);
};
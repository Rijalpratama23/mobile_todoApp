import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB7RUr0cL0uGjrjEwmBu7UrjICUOSTajhM",
  authDomain: "fir-app-3a3a1.firebaseapp.com",
  projectId: "fir-app-3a3a1",
  storageBucket: "fir-app-3a3a1.firebasestorage.app",
  messagingSenderId: "207242763900",
  appId: "1:207242763900:web:3645067e7ae62e1a21f3f9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

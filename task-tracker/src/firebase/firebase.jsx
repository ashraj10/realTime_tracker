import { getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA9MSuQp8wClUuett9WtjLLjr4ET4EfT3E",
  authDomain: "task-board-da428.firebaseapp.com",
  projectId: "task-board-da428",
  storageBucket: "task-board-da428.firebasestorage.app",
  messagingSenderId: "562872284883",
  appId: "1:562872284883:web:c942879df636b343268626"
};

const app = initializeApp(firebaseConfig);

export const storage = getStorage(app);
export const db = getFirestore(app);
export const auth = getAuth(app);

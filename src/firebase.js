import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBIyTimfAZO6e_N5plwF-iUZ72Tay6L4Ys",
  authDomain: "srivenkateswara-stotra-parayna.firebaseapp.com",
  projectId: "srivenkateswara-stotra-parayna",
  storageBucket: "srivenkateswara-stotra-parayna.firebasestorage.app",
  messagingSenderId: "722794606799",
  appId: "1:722794606799:web:9e26f3cb2ad2242dd847ba",
  measurementId: "G-ZBWV9T0E52",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCFMIQ6MNIqwncQCLUYH6tKf1wmfBLPSBQ",
  authDomain: "agrosmart-3d751.firebaseapp.com",
  projectId: "agrosmart-3d751",
  storageBucket: "agrosmart-3d751.firebasestorage.app",
  messagingSenderId: "116415628812",
  appId: "1:116415628812:web:12bb1b05d0a59c49865029"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
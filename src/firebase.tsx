import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCzhJYK6__ekurHGcROBx8xSeiYKpF9uNQ",
  authDomain: "tikapp-86d64.firebaseapp.com",
  projectId: "tikapp-86d64",
  storageBucket: "tikapp-86d64.appspot.com", // Correction de l'URL
  messagingSenderId: "510027089934",
  appId: "1:510027089934:web:d88a8fa4f12b36c43a945f",
  measurementId: "G-CTETK2V9ML"
};

// Initialisation de Firebase
const app = initializeApp(firebaseConfig);

// Export de l'authentification et de la base de données Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

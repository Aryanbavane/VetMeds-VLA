import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBuCpjXNN1e0lWCtUpOiW5Ph9Q3CPMhCh4",
  authDomain: "vetmeds-2fa57.firebaseapp.com",
  projectId: "vetmeds-2fa57",
  storageBucket: "vetmeds-2fa57.firebasestorage.app",
  messagingSenderId: "351960862114",
  appId: "1:351960862114:web:111f6e9e20c8dafa4ef6fb",
  measurementId: "G-YRCTS83NKZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

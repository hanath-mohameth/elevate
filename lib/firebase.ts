import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAUi8LiPUYwcKrywyo8k2u4b4Oa-ppgwkM",
  authDomain: "elevate-12345.firebaseapp.com",
  projectId: "elevate-12345",
  storageBucket: "elevate-12345.firebasestorage.app",
  messagingSenderId: "774050130766",
  appId: "1:774050130766:web:c77791ad41d554fc764c1f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
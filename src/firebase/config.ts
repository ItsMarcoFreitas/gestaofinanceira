import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyACrpcEOckZ9WLVKjrUT56LCvz3TuLyOTE",
  authDomain: "financeiro-8c457.firebaseapp.com",
  projectId: "financeiro-8c457",
  storageBucket: "financeiro-8c457.firebasestorage.app",
  messagingSenderId: "275815755420",
  appId: "1:275815755420:web:c39aa5776976a010a8c759",
  measurementId: "G-F2YYMZFET0",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;

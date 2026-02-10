import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyACrpcEOckZ9WLVKjrUT56LCvz3TuLyOTE",
  authDomain: "financeiro-8c457.firebaseapp.com",
  projectId: "financeiro-8c457",
  storageBucket: "financeiro-8c457.firebasestorage.app",
  messagingSenderId: "275815755420",
  appId: "1:275815755420:web:c39aa5776976a010a8c759",
  measurementId: "G-F2YYMZFET0",
};

try {
  console.log("Testando configuração do Firebase...");
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  console.log("Firebase inicializado com sucesso!");
  console.log("App:", app);
  console.log("Auth:", auth);
} catch (error) {
  console.error("Erro ao inicializar Firebase:", error);
}

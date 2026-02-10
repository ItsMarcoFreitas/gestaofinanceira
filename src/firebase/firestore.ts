import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";
import { Transaction, Category } from "../types";

const TRANSACTIONS_COLLECTION = "transactions";
const CATEGORIES_COLLECTION = "categories";
const INVESTMENTS_COLLECTION = "investments";

export const firestoreService = {
  async addTransaction(
    transaction: Omit<Transaction, "id" | "createdAt"> & {
      userId: string;
      date: string;
    },
  ) {
    const docRef = doc(collection(db, TRANSACTIONS_COLLECTION));
    const newTransaction = {
      ...transaction,
      id: docRef.id,
      createdAt: Timestamp.now(),
      date: Timestamp.fromDate(new Date(transaction.date)),
    };
    await setDoc(docRef, newTransaction);
    return newTransaction;
  },

  async getTransactions(userId: string) {
    const q = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("userId", "==", userId),
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          description: data.description,
          amount: data.amount,
          type: data.type,
          category: data.category,
          date: data.date.toDate().toISOString().split("T")[0],
          createdAt: data.createdAt.toDate().toISOString(),
        } as Transaction;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  async updateTransaction(
    id: string,
    updates: Partial<Transaction> & { date?: string },
  ) {
    const docRef = doc(db, TRANSACTIONS_COLLECTION, id);
    const updateData = {
      ...updates,
      ...(updates.date && { date: Timestamp.fromDate(new Date(updates.date)) }),
    };
    await updateDoc(docRef, updateData);
  },

  async deleteTransaction(id: string) {
    const docRef = doc(db, TRANSACTIONS_COLLECTION, id);
    await deleteDoc(docRef);
  },

  async addCategory(category: Omit<Category, "id"> & { userId: string }) {
    const docRef = doc(collection(db, CATEGORIES_COLLECTION));
    const newCategory = {
      ...category,
      id: docRef.id,
      createdAt: Timestamp.now(),
    };
    await setDoc(docRef, newCategory);
    return newCategory;
  },

  async getCategories(userId: string) {
    const q = query(
      collection(db, CATEGORIES_COLLECTION),
      where("userId", "==", userId),
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        type: data.type,
        color: data.color,
        budget: data.budget,
      } as Category;
    });
  },

  async updateCategory(id: string, updates: Partial<Category>) {
    const docRef = doc(db, CATEGORIES_COLLECTION, id);
    await updateDoc(docRef, updates);
  },

  async deleteCategory(id: string) {
    const docRef = doc(db, CATEGORIES_COLLECTION, id);
    await deleteDoc(docRef);
  },

  // Investment functions
  async addInvestment(investment: any) {
    try {
      const docRef = doc(collection(db, INVESTMENTS_COLLECTION));

      // Limpar dados antes de enviar
      const cleanInvestment = {
        userId: investment.userId,
        name: investment.name,
        type: investment.type,
        amount: Number(investment.amount),
        date: investment.date,
        ...(investment.expectedReturn && {
          expectedReturn: Number(investment.expectedReturn),
        }),
        ...(investment.description && { description: investment.description }),
      };

      const newInvestment = {
        ...cleanInvestment,
        id: docRef.id,
        createdAt: Timestamp.now(),
        date: Timestamp.fromDate(new Date(investment.date)),
      };

      console.log("Dados limpos para Firebase:", newInvestment);
      await setDoc(docRef, newInvestment);
      return newInvestment;
    } catch (error) {
      console.error("Erro em addInvestment:", error);
      throw error;
    }
  },

  async getInvestments(userId: string) {
    const q = query(
      collection(db, INVESTMENTS_COLLECTION),
      where("userId", "==", userId),
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        type: data.type,
        amount: data.amount,
        expectedReturn: data.expectedReturn,
        date: data.date.toDate().toISOString().split("T")[0],
        description: data.description,
        createdAt: data.createdAt.toDate().toISOString(),
      };
    });
  },

  async deleteInvestment(id: string) {
    const docRef = doc(db, INVESTMENTS_COLLECTION, id);
    await deleteDoc(docRef);
  },
};

import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  where,
  orderBy,
  limit as limitFn,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";
import { Transaction, Category, BillReminder, Alert } from "../types";

// Collections
const TRANSACTIONS_COLLECTION = "transactions";
const CATEGORIES_COLLECTION = "categories";
const INVESTMENTS_COLLECTION = "investments";
const BILL_REMINDERS_COLLECTION = "billReminders";
const BUDGET_ALERTS_COLLECTION = "budgetAlerts";
const ALERTS_COLLECTION = "alerts";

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
    try {
      const docRef = doc(collection(db, CATEGORIES_COLLECTION));

      // Limpar e validar dados antes de enviar
      const cleanCategory = {
        userId: category.userId,
        name: category.name.trim(),
        type: category.type,
        color: category.color,
        ...(category.budget &&
          category.budget > 0 && { budget: Number(category.budget) }),
      };

      console.log("Dados limpos para Firebase:", cleanCategory);

      const newCategory = {
        ...cleanCategory,
        id: docRef.id,
        createdAt: Timestamp.now(),
      };

      await setDoc(docRef, newCategory);
      console.log("Categoria salva com sucesso:", newCategory);
      return newCategory;
    } catch (error) {
      console.error("Erro em addCategory:", error);
      throw error;
    }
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
    try {
      const docRef = doc(db, CATEGORIES_COLLECTION, id);

      // Limpar e validar dados antes de enviar
      const cleanUpdates: any = {};

      if (updates.name !== undefined) {
        cleanUpdates.name = updates.name.trim();
      }
      if (updates.type !== undefined) {
        cleanUpdates.type = updates.type;
      }
      if (updates.color !== undefined) {
        cleanUpdates.color = updates.color;
      }
      if (updates.budget !== undefined) {
        if (updates.budget && updates.budget > 0) {
          cleanUpdates.budget = Number(updates.budget);
        } else {
          cleanUpdates.budget = null; // Remove o campo se for 0 ou undefined
        }
      }

      console.log("Dados limpos para atualização:", cleanUpdates);

      await updateDoc(docRef, cleanUpdates);
      console.log("Categoria atualizada com sucesso");
    } catch (error) {
      console.error("Erro em updateCategory:", error);
      throw error;
    }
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

  // Bill Reminder functions
  async addBillReminder(billReminder: Omit<BillReminder, "id" | "createdAt">) {
    try {
      const docRef = doc(collection(db, BILL_REMINDERS_COLLECTION));

      const cleanBillReminder = {
        userId: billReminder.userId,
        name: billReminder.name.trim(),
        description: billReminder.description?.trim() || "",
        amount: Number(billReminder.amount),
        dueDate: billReminder.dueDate,
        category: billReminder.category,
        isRecurring: billReminder.isRecurring,
        ...(billReminder.recurringType && {
          recurringType: billReminder.recurringType,
        }),
        isPaid: billReminder.isPaid,
      };

      const newBillReminder = {
        ...cleanBillReminder,
        id: docRef.id,
        createdAt: Timestamp.now(),
        date: Timestamp.fromDate(new Date(billReminder.dueDate)),
      };

      await setDoc(docRef, newBillReminder);
      return newBillReminder;
    } catch (error) {
      console.error("Erro em addBillReminder:", error);
      throw error;
    }
  },

  async getBillReminders(userId: string) {
    const q = query(
      collection(db, BILL_REMINDERS_COLLECTION),
      where("userId", "==", userId),
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        description: data.description,
        amount: data.amount,
        dueDate: data.date.toDate().toISOString().split("T")[0],
        category: data.category,
        isRecurring: data.isRecurring,
        recurringType: data.recurringType,
        isPaid: data.isPaid,
        userId: data.userId,
        createdAt: data.createdAt.toDate().toISOString(),
      } as BillReminder;
    });
  },

  async updateBillReminder(id: string, updates: Partial<BillReminder>) {
    const docRef = doc(db, BILL_REMINDERS_COLLECTION, id);
    const cleanUpdates: any = {};

    if (updates.name !== undefined) {
      cleanUpdates.name = updates.name.trim();
    }
    if (updates.description !== undefined) {
      cleanUpdates.description = updates.description?.trim() || "";
    }
    if (updates.amount !== undefined) {
      cleanUpdates.amount = Number(updates.amount);
    }
    if (updates.dueDate !== undefined) {
      cleanUpdates.dueDate = Timestamp.fromDate(new Date(updates.dueDate));
    }
    if (updates.category !== undefined) {
      cleanUpdates.category = updates.category;
    }
    if (updates.isRecurring !== undefined) {
      cleanUpdates.isRecurring = updates.isRecurring;
    }
    if (updates.recurringType !== undefined) {
      cleanUpdates.recurringType = updates.recurringType;
    }
    if (updates.isPaid !== undefined) {
      cleanUpdates.isPaid = updates.isPaid;
    }

    await updateDoc(docRef, cleanUpdates);
  },

  async deleteBillReminder(id: string) {
    const docRef = doc(db, BILL_REMINDERS_COLLECTION, id);
    await deleteDoc(docRef);
  },

  // Alert functions
  async addAlert(alert: Omit<Alert, "id" | "createdAt">) {
    try {
      const docRef = doc(collection(db, ALERTS_COLLECTION));

      const cleanAlert = {
        userId: alert.userId,
        type: alert.type,
        title: alert.title.trim(),
        message: alert.message.trim(),
        severity: alert.severity,
        isRead: alert.isRead,
        ...(alert.relatedId && { relatedId: alert.relatedId }),
      };

      const newAlert = {
        ...cleanAlert,
        id: docRef.id,
        createdAt: Timestamp.now(),
      };

      await setDoc(docRef, newAlert);
      return newAlert;
    } catch (error) {
      console.error("Erro em addAlert:", error);
      throw error;
    }
  },

  async getAlerts(userId: string) {
    const q = query(
      collection(db, ALERTS_COLLECTION),
      where("userId", "==", userId),
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          type: data.type,
          title: data.title,
          message: data.message,
          severity: data.severity,
          isRead: data.isRead,
          userId: data.userId,
          createdAt: data.createdAt.toDate().toISOString(),
          relatedId: data.relatedId,
        } as Alert;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  },

  async markAlertAsRead(id: string) {
    const docRef = doc(db, ALERTS_COLLECTION, id);
    await updateDoc(docRef, { isRead: true });
  },

  async deleteAlert(id: string) {
    const docRef = doc(db, ALERTS_COLLECTION, id);
    await deleteDoc(docRef);
  },

  // Budget monitoring function
  async checkBudgetAlerts(
    userId: string,
    categories: Category[],
    transactions: Transaction[],
  ) {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

    const alerts: Omit<Alert, "id" | "createdAt">[] = [];

    for (const category of categories) {
      if (!category.budget || category.type !== "expense") continue;

      // Calculate current spending for this category in current month
      const currentSpent = transactions
        .filter(
          (t) =>
            t.category === category.name &&
            t.type === "expense" &&
            t.date.startsWith(currentMonth),
        )
        .reduce((sum, t) => sum + t.amount, 0);

      const percentage = (currentSpent / category.budget) * 100;

      if (
        percentage >= 100 &&
        !alerts.find((a) => a.relatedId === category.id)
      ) {
        alerts.push({
          userId,
          type: "budget_exceeded",
          title: "Orçamento Ultrapassado!",
          message: `Você ultrapassou 100% do orçamento da categoria "${category.name}". Gasto: R$${currentSpent.toFixed(2)} / R$${category.budget.toFixed(2)}`,
          severity: "high",
          isRead: false,
          relatedId: category.id,
        });
      } else if (
        percentage >= 80 &&
        percentage < 100 &&
        !alerts.find((a) => a.relatedId === category.id)
      ) {
        alerts.push({
          userId,
          type: "budget_warning",
          title: "Atenção: Orçamento Próximo do Limite",
          message: `Você já usou ${percentage.toFixed(1)}% do orçamento da categoria "${category.name}". Gasto: R$${currentSpent.toFixed(2)} / R$${category.budget.toFixed(2)}`,
          severity: "medium",
          isRead: false,
          relatedId: category.id,
        });
      }
    }

    // Add alerts to database
    for (const alert of alerts) {
      await this.addAlert(alert);
    }

    return alerts;
  },
};

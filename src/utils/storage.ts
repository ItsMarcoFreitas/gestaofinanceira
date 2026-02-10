import { Transaction, Category } from "../types";

const STORAGE_KEYS = {
  TRANSACTIONS: "finance_transactions",
  CATEGORIES: "finance_categories",
};

export const storage = {
  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  saveTransactions: (transactions: Transaction[]): void => {
    localStorage.setItem(
      STORAGE_KEYS.TRANSACTIONS,
      JSON.stringify(transactions)
    );
  },

  addTransaction: (transaction: Transaction): void => {
    const transactions = storage.getTransactions();
    transactions.push(transaction);
    storage.saveTransactions(transactions);
  },

  updateTransaction: (id: string, updates: Partial<Transaction>): void => {
    const transactions = storage.getTransactions();
    const index = transactions.findIndex((t) => t.id === id);
    if (index !== -1) {
      transactions[index] = { ...transactions[index], ...updates };
      storage.saveTransactions(transactions);
    }
  },

  deleteTransaction: (id: string): void => {
    const transactions = storage.getTransactions();
    const filtered = transactions.filter((t) => t.id !== id);
    storage.saveTransactions(filtered);
  },

  getCategories: (): Category[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : getDefaultCategories();
  },

  saveCategories: (categories: Category[]): void => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  },

  addCategory: (category: Category): void => {
    const categories = storage.getCategories();
    categories.push(category);
    storage.saveCategories(categories);
  },

  updateCategory: (id: string, updates: Partial<Category>): void => {
    const categories = storage.getCategories();
    const index = categories.findIndex((c) => c.id === id);
    if (index !== -1) {
      categories[index] = { ...categories[index], ...updates };
      storage.saveCategories(categories);
    }
  },

  deleteCategory: (id: string): void => {
    const categories = storage.getCategories();
    const filtered = categories.filter((c) => c.id !== id);
    storage.saveCategories(filtered);
  },
};

function getDefaultCategories(): Category[] {
  return [
    { id: "1", name: "Salário", type: "income", color: "#22c55e" },
    { id: "2", name: "Freelance", type: "income", color: "#3b82f6" },
    { id: "3", name: "Investimentos", type: "income", color: "#8b5cf6" },
    { id: "4", name: "Alimentação", type: "expense", color: "#ef4444" },
    { id: "5", name: "Transporte", type: "expense", color: "#f59e0b" },
    { id: "6", name: "Moradia", type: "expense", color: "#06b6d4" },
    { id: "7", name: "Saúde", type: "expense", color: "#ec4899" },
    { id: "8", name: "Educação", type: "expense", color: "#6366f1" },
    { id: "9", name: "Lazer", type: "expense", color: "#84cc16" },
    { id: "10", name: "Outros", type: "expense", color: "#6b7280" },
  ];
}

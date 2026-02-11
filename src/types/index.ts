export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  color: string;
  budget?: number;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyBalance: number;
  monthlyTransactionCount: number;
}

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryData {
  category: string;
  amount: number;
  percentage: number;
}

export interface BillReminder {
  id: string;
  name: string;
  description?: string;
  amount: number;
  dueDate: string;
  category: string;
  isRecurring: boolean;
  recurringType?: "monthly" | "yearly" | "weekly";
  isPaid: boolean;
  userId: string;
  createdAt: string;
}

export interface BudgetAlert {
  id: string;
  categoryId: string;
  categoryName: string;
  budgetAmount: number;
  currentSpent: number;
  percentage: number;
  alertType: "warning" | "critical" | "exceeded";
  userId: string;
  createdAt: string;
  isRead: boolean;
}

export interface Alert {
  id: string;
  type: "bill_reminder" | "budget_warning" | "budget_exceeded";
  title: string;
  message: string;
  severity: "low" | "medium" | "high";
  isRead: boolean;
  userId: string;
  createdAt: string;
  relatedId?: string; // ID da transação, categoria ou lembrete relacionado
}

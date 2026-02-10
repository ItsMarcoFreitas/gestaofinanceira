// Script para corrigir datas das transações existentes
import { Transaction } from "../types";

const fixTransactionDates = () => {
  const data = localStorage.getItem("finance_transactions");
  if (!data) return;

  const transactions: Transaction[] = JSON.parse(data);
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD local

  // Atualiza todas as transações para hoje (para teste)
  const updatedTransactions = transactions.map((transaction) => ({
    ...transaction,
    date: today,
  }));

  localStorage.setItem(
    "finance_transactions",
    JSON.stringify(updatedTransactions),
  );
};

// Executar no console do navegador
fixTransactionDates();

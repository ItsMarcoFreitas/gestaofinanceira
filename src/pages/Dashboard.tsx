import React, { useState, useEffect } from "react";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Wallet,
  Target,
  Sparkles,
  Bell,
} from "lucide-react";
import { firestoreService } from "../firebase/firestore";
import {
  Transaction,
  FinancialSummary,
  CategoryData,
  Category,
  Alert,
} from "../types";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../hooks/useNotification";
import AlertsList from "../components/AlertsList";
import UpcomingBillsWarning from "../components/UpcomingBillsWarning";
import { useUpcomingBills } from "../hooks/useUpcomingBills";

const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { upcomingBills, refreshUpcomingBills } = useUpcomingBills();
  const [summary, setSummary] = useState<FinancialSummary>({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    transactionCount: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
    monthlyBalance: 0,
    monthlyTransactionCount: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>(
    [],
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);

  useEffect(() => {
    if (!currentUser) return;

    const loadData = async () => {
      try {
        const [transactions, categories] = await Promise.all([
          firestoreService.getTransactions(currentUser.uid),
          firestoreService.getCategories(currentUser.uid),
        ]);

        // Calculate summary
        const income = transactions
          .filter((t) => t.type === "income")
          .reduce((sum, t) => sum + t.amount, 0);
        const expense = transactions
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + t.amount, 0);

        // Calculate monthly data
        const now = new Date();
        const monthStart = startOfMonth(now);
        const monthEnd = endOfMonth(now);

        const monthlyTransactions = transactions.filter((t) => {
          // Criar objeto Date considerando o fuso horário local
          const [year, month, day] = t.date.split("-").map(Number);
          const localDate = new Date(year, month - 1, day);
          return isWithinInterval(localDate, {
            start: monthStart,
            end: monthEnd,
          });
        });

        const monthlyIncome = monthlyTransactions
          .filter((t) => t.type === "income")
          .reduce((sum, t) => sum + t.amount, 0);
        const monthlyExpense = monthlyTransactions
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + t.amount, 0);
        const monthlyTransactionCount = monthlyTransactions.length;

        setSummary({
          totalIncome: income,
          totalExpense: expense,
          balance: income - expense,
          transactionCount: transactions.length,
          monthlyIncome,
          monthlyExpense,
          monthlyBalance: monthlyIncome - monthlyExpense,
          monthlyTransactionCount,
        });

        // Recent transactions (last 5)
        const recent = [...transactions]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .slice(0, 5);
        setRecentTransactions(recent);
        setCategories(categories);

        // Category breakdown for current month
        const categoryExpenses = monthlyTransactions
          .filter((t) => t.type === "expense")
          .reduce(
            (acc, t) => {
              const category = categories.find((c) => c.id === t.category);
              const categoryName = category?.name || "Outros";
              acc[categoryName] = (acc[categoryName] || 0) + t.amount;
              return acc;
            },
            {} as Record<string, number>,
          );

        const totalMonthlyExpense = Object.values(categoryExpenses).reduce(
          (sum, amount) => sum + amount,
          0,
        );
        const categoryBreakdown = Object.entries(categoryExpenses)
          .map(([category, amount]) => ({
            category,
            amount,
            percentage:
              totalMonthlyExpense > 0
                ? (amount / totalMonthlyExpense) * 100
                : 0,
          }))
          .sort((a, b) => b.amount - a.amount)
          .slice(0, 5);

        setCategoryData(categoryBreakdown);
      } catch (error) {
        console.error("Erro ao carregar dados do dashboard:", error);
      }
    };

    loadData();
  }, [currentUser]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    // Criar objeto Date considerando o fuso horário local
    const [year, month, day] = dateString.split("-").map(Number);
    const localDate = new Date(year, month - 1, day); // month-1 porque JS usa 0-11
    return format(localDate, "dd/MM/yyyy");
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-purple-400">
              Dashboard Financeiro
            </h1>
            <p className="text-gray-600 mt-2 dark:text-gray-300">
              Bem-vindo de volta! Aqui está o resumo das suas finanças.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="bg-white bg-opacity-80 backdrop-blur-lg rounded-lg px-4 py-2 border border-white border-opacity-20 dark:bg-gray-800 dark:bg-opacity-80 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  {format(new Date(), "MMMM yyyy", { locale: ptBR }).replace(
                    /^(.)/,
                    (match) => match.toUpperCase(),
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="group relative bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="absolute top-0 right-0 -mt-2 -mr-2">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2">
              <Wallet className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div className="flex items-center space-x-1 text-sm">
              {summary.balance >= 0 ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span className="text-white text-opacity-80">
                {summary.balance >= 0 ? "+" : "-"}
                {Math.abs(
                  (summary.balance / (summary.totalIncome || 1)) * 100,
                ).toFixed(1)}
                %
              </span>
            </div>
          </div>
          <div>
            <p className="text-blue-100 text-sm font-medium mb-1">
              Saldo Total
            </p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(summary.balance)}
            </p>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="absolute top-0 right-0 -mt-2 -mr-2">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              <span className="text-white text-opacity-80">
                {summary.monthlyIncome > 0 ? "+" : ""}
                {(
                  (summary.monthlyIncome / (summary.totalIncome || 1)) *
                  100
                ).toFixed(1)}
                %
              </span>
            </div>
          </div>
          <div>
            <p className="text-green-100 text-sm font-medium mb-1">
              Receitas do Mês
            </p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(summary.monthlyIncome)}
            </p>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="absolute top-0 right-0 -mt-2 -mr-2">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2">
              <TrendingDown className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
              <TrendingDown className="h-6 w-6 text-white" />
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <ArrowDownRight className="w-4 h-4" />
              <span className="text-white text-opacity-80">
                {summary.monthlyExpense > 0 ? "-" : ""}
                {(
                  (summary.monthlyExpense / (summary.totalExpense || 1)) *
                  100
                ).toFixed(1)}
                %
              </span>
            </div>
          </div>
          <div>
            <p className="text-red-100 text-sm font-medium mb-1">
              Despesas do Mês
            </p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(summary.monthlyExpense)}
            </p>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="absolute top-0 right-0 -mt-2 -mr-2">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2">
              <Receipt className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
              <Receipt className="h-6 w-6 text-white" />
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <Sparkles className="w-4 h-4" />
              <span className="text-white text-opacity-80">Total</span>
            </div>
          </div>
          <div>
            <p className="text-purple-100 text-sm font-medium mb-1">
              Transações do Mês
            </p>
            <p className="text-2xl font-bold text-white">
              {summary.monthlyTransactionCount}
            </p>
          </div>
        </div>
      </div>

      {/* Monthly Summary and Categories */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
        <div className="bg-white bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl border border-white border-opacity-20 p-6 dark:bg-gray-800 dark:bg-opacity-80 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Resumo Mensal
            </h3>
            <div className="bg-blue-100 text-blue-600 rounded-lg px-3 py-1 text-sm font-medium dark:bg-blue-900 dark:text-blue-300">
              {format(new Date(), "MMMM", { locale: ptBR }).replace(
                /^(.)/,
                (match) => match.toUpperCase(),
              )}
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200 dark:bg-green-900 dark:bg-opacity-20 dark:border-green-800">
              <div className="flex items-center space-x-3">
                <div className="bg-green-500 rounded-lg p-2">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Receitas do mês
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Entradas
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(summary.monthlyIncome)}
                </p>
                <p className="text-xs text-green-500 dark:text-green-400">
                  +
                  {(
                    (summary.monthlyIncome / (summary.totalIncome || 1)) *
                    100
                  ).toFixed(1)}
                  %
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200 dark:bg-red-900 dark:bg-opacity-20 dark:border-red-800">
              <div className="flex items-center space-x-3">
                <div className="bg-red-500 rounded-lg p-2">
                  <TrendingDown className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Despesas do mês
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Saídas
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(summary.monthlyExpense)}
                </p>
                <p className="text-xs text-red-500 dark:text-red-400">
                  -
                  {(
                    (summary.monthlyExpense / (summary.totalExpense || 1)) *
                    100
                  ).toFixed(1)}
                  %
                </p>
              </div>
            </div>

            <div className="border-t pt-4 border-gray-200 dark:border-gray-600">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg dark:bg-gray-700">
                <div className="flex items-center space-x-3">
                  <div
                    className={`rounded-lg p-2 ${
                      summary.monthlyBalance >= 0
                        ? "bg-blue-500"
                        : "bg-orange-500"
                    }`}
                  >
                    <Wallet className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Saldo do mês
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Líquido
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-lg font-bold ${
                      summary.monthlyBalance >= 0
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-orange-600 dark:text-orange-400"
                    }`}
                  >
                    {formatCurrency(summary.monthlyBalance)}
                  </p>
                  <p
                    className={`text-xs ${
                      summary.monthlyBalance >= 0
                        ? "text-blue-500 dark:text-blue-400"
                        : "text-orange-500 dark:text-orange-400"
                    }`}
                  >
                    {summary.monthlyBalance >= 0 ? "Positivo" : "Negativo"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl border border-white border-opacity-20 p-6 dark:bg-gray-800 dark:bg-opacity-80 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Top Categorias
            </h3>
            <div className="bg-purple-100 text-purple-600 rounded-lg px-3 py-1 text-sm font-medium dark:bg-purple-900 dark:text-purple-300">
              Top 5
            </div>
          </div>
          <div className="space-y-3">
            {categoryData.length > 0 ? (
              categoryData.map((item, index) => (
                <div key={index} className="group">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-semibold text-sm ${
                          index === 0
                            ? "bg-gradient-to-br from-yellow-400 to-orange-500"
                            : index === 1
                              ? "bg-gradient-to-br from-gray-400 to-gray-600"
                              : index === 2
                                ? "bg-gradient-to-br from-orange-400 to-red-500"
                                : index === 3
                                  ? "bg-gradient-to-br from-blue-400 to-indigo-500"
                                  : "bg-gradient-to-br from-purple-400 to-pink-500"
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {item.category}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.percentage.toFixed(1)}% do total
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(item.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-600">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ease-out ${
                          index === 0
                            ? "bg-gradient-to-r from-yellow-400 to-orange-500"
                            : index === 1
                              ? "bg-gradient-to-r from-gray-400 to-gray-600"
                              : index === 2
                                ? "bg-gradient-to-r from-orange-400 to-red-500"
                                : index === 3
                                  ? "bg-gradient-to-r from-blue-400 to-indigo-500"
                                  : "bg-gradient-to-r from-purple-400 to-pink-500"
                        }`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="bg-gray-100 rounded-full p-3 w-12 h-12 mx-auto mb-3 dark:bg-gray-700">
                  <Target className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Nenhuma despesa este mês
                </p>
                <p className="text-xs text-gray-400 mt-1 dark:text-gray-500">
                  Comece a registrar suas despesas
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl border border-white border-opacity-20 p-6 dark:bg-gray-800 dark:bg-opacity-80 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Transações Recentes
          </h3>
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors dark:text-blue-400 dark:hover:text-blue-300">
            Ver todas
          </button>
        </div>
        <div className="overflow-x-auto">
          {recentTransactions.length > 0 ? (
            <div className="space-y-3">
              {recentTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="group flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors dark:bg-gray-700 dark:hover:bg-gray-600"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === "income"
                          ? "bg-green-100 text-green-600 dark:bg-green-900 dark:bg-opacity-20 dark:text-green-400"
                          : "bg-red-100 text-red-600 dark:bg-red-900 dark:bg-opacity-20 dark:text-red-400"
                      }`}
                    >
                      {transaction.type === "income" ? (
                        <ArrowDownRight className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {transaction.description}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDate(transaction.date)}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          •
                        </span>
                        <span className="text-xs px-2 py-1 bg-gray-200 rounded-full text-gray-600 dark:bg-gray-600 dark:text-gray-300">
                          {categories.find((c) => c.id === transaction.category)
                            ?.name || transaction.category}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${
                        transaction.type === "income"
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {transaction.type === "income" ? "Receita" : "Despesa"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="bg-gray-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 dark:bg-gray-700">
                <Receipt className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <p className="text-gray-500 font-medium dark:text-gray-400">
                Nenhuma transação encontrada
              </p>
              <p className="text-gray-400 text-sm mt-1 dark:text-gray-500">
                Comece a registrar suas transações
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Bills Warning */}
      <div className="lg:col-span-3">
        <UpcomingBillsWarning upcomingBills={upcomingBills} />
      </div>

      {/* Alerts Section */}
      <div className="lg:col-span-3">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-500" />
              Alertas e Lembretes
            </h3>
          </div>
          <AlertsList showOnlyUnread={true} maxItems={3} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

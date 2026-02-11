import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { Calendar, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { firestoreService } from "../firebase/firestore";
import { MonthlyData, CategoryData } from "../types";
import {
  format,
  startOfMonth,
  endOfMonth,
  subMonths,
  isWithinInterval,
} from "date-fns";
import { useAuth } from "../contexts/AuthContext";

const Reports: React.FC = () => {
  const { currentUser } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState(6);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, selectedPeriod]);

  const loadData = async () => {
    if (!currentUser) return;

    try {
      const [allTransactions, allCategories] = await Promise.all([
        firestoreService.getTransactions(currentUser.uid),
        firestoreService.getCategories(currentUser.uid),
      ]);

      // Generate monthly data for the selected period
      const monthly: MonthlyData[] = [];
      const now = new Date();

      for (let i = selectedPeriod - 1; i >= 0; i--) {
        const targetDate = subMonths(now, i);
        const monthStart = startOfMonth(targetDate);
        const monthEnd = endOfMonth(targetDate);

        const monthTransactions = allTransactions.filter((t) => {
          // Criar objeto Date considerando o fuso horário local
          const [year, month, day] = t.date.split("-").map(Number);
          const localDate = new Date(year, month - 1, day);
          return isWithinInterval(localDate, {
            start: monthStart,
            end: monthEnd,
          });
        });

        const income = monthTransactions
          .filter((t) => t.type === "income")
          .reduce((sum, t) => sum + t.amount, 0);

        const expense = monthTransactions
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + t.amount, 0);

        monthly.push({
          month: format(targetDate, "MMM/yyyy"),
          income,
          expense,
          balance: income - expense,
        });
      }

      setMonthlyData(monthly);

      // Generate category data for current month
      const currentMonthStart = startOfMonth(now);
      const currentMonthEnd = endOfMonth(now);

      const currentMonthTransactions = allTransactions.filter((t) => {
        // Criar objeto Date considerando o fuso horário local
        const [year, month, day] = t.date.split("-").map(Number);
        const localDate = new Date(year, month - 1, day);
        return isWithinInterval(localDate, {
          start: currentMonthStart,
          end: currentMonthEnd,
        });
      });

      const categoryExpenses = currentMonthTransactions
        .filter((t) => t.type === "expense")
        .reduce(
          (acc, t) => {
            const category = allCategories.find((c) => c.id === t.category);
            const categoryName = category?.name || "Outros";
            acc[categoryName] = (acc[categoryName] || 0) + t.amount;
            return acc;
          },
          {} as Record<string, number>,
        );

      const totalExpense = Object.values(categoryExpenses).reduce(
        (sum, amount) => sum + amount,
        0,
      );
      const categoryBreakdown = Object.entries(categoryExpenses)
        .map(([category, amount]) => ({
          category,
          amount,
          percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
        }))
        .sort((a, b) => b.amount - a.amount);

      setCategoryData(categoryBreakdown);
    } catch (error) {
      console.error("Erro ao carregar dados dos relatórios:", error);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const COLORS = [
    "#3b82f6",
    "#ef4444",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
  ];

  const totalIncome = monthlyData.reduce((sum, data) => sum + data.income, 0);
  const totalExpense = monthlyData.reduce((sum, data) => sum + data.expense, 0);
  const totalBalance = totalIncome - totalExpense;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Relatórios
        </h1>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(parseInt(e.target.value))}
            className="input"
          >
            <option value={3}>Últimos 3 meses</option>
            <option value={6}>Últimos 6 meses</option>
            <option value={12}>Últimos 12 meses</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Saldo Total
              </p>
              <p
                className={`text-2xl font-bold ${
                  totalBalance >= 0 ? "text-success-600" : "text-danger-600"
                }`}
              >
                {formatCurrency(totalBalance)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-6 w-6 text-success-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Receitas Totais
              </p>
              <p className="text-2xl font-bold text-success-600">
                {formatCurrency(totalIncome)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingDown className="h-6 w-6 text-danger-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Despesas Totais
              </p>
              <p className="text-2xl font-bold text-danger-600">
                {formatCurrency(totalExpense)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart className="h-6 w-6 text-primary-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Média Mensal
              </p>
              <p className="text-2xl font-bold text-primary-600">
                {formatCurrency(totalBalance / selectedPeriod)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Evolução Mensal
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Line
                type="monotone"
                dataKey="income"
                stroke="#10b981"
                strokeWidth={2}
                name="Receitas"
              />
              <Line
                type="monotone"
                dataKey="expense"
                stroke="#ef4444"
                strokeWidth={2}
                name="Despesas"
              />
              <Line
                type="monotone"
                dataKey="balance"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Saldo"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Distribuição por Categoria (Mês Atual)
          </h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ category, percentage }) =>
                    `${category} (${percentage.toFixed(1)}%)`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="amount"
                >
                  {categoryData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value as number)}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              Nenhuma despesa registrada este mês
            </div>
          )}
        </div>
      </div>

      {/* Monthly Comparison */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Comparativo Mensal
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => formatCurrency(value as number)} />
            <Bar dataKey="income" fill="#10b981" name="Receitas" />
            <Bar dataKey="expense" fill="#ef4444" name="Despesas" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category Details */}
      {categoryData.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Detalhes por Categoria (Mês Atual)
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Categoria
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Percentual
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {categoryData.map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                        {item.category}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.percentage.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;

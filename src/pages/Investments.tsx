import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  DollarSign,
  Plus,
  Trash2,
  Edit2,
  Wallet,
  Target,
  PiggyBank,
} from "lucide-react";
import { firestoreService } from "../firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { format } from "date-fns";

interface Investment {
  id: string;
  name: string;
  type: "savings" | "investment";
  amount: number;
  expectedReturn?: number;
  date: string;
  description?: string;
  createdAt: string;
}

export default function Investments() {
  const { currentUser } = useAuth();
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [investmentToDelete, setInvestmentToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    type: "savings" as "savings" | "investment",
    amount: "",
    expectedReturn: "",
    description: "",
    date: format(new Date(), "yyyy-MM-dd"),
  });

  useEffect(() => {
    if (!currentUser) return;
    loadInvestments();
  }, [currentUser]);

  const loadInvestments = async () => {
    if (!currentUser) return;
    try {
      const data = await firestoreService.getInvestments(currentUser.uid);
      setInvestments(data);
    } catch (error) {
      console.error("Erro ao carregar investimentos:", error);
    }
  };

  const handleDeleteInvestment = async (id: string, name: string) => {
    if (!window.confirm(`Tem certeza que deseja remover "${name}"?`)) {
      return;
    }

    try {
      await firestoreService.deleteInvestment(id);
      loadInvestments();
      alert("Investimento removido com sucesso!");
    } catch (error) {
      console.error("Erro ao remover investimento:", error);
      alert("Erro ao remover investimento. Tente novamente.");
    }
  };

  const deleteInvestment = handleDeleteInvestment;

  const handleDeleteClick = (id: string, name: string) => {
    setInvestmentToDelete({ id, name });
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!investmentToDelete) return;

    try {
      await firestoreService.deleteInvestment(investmentToDelete.id);
      loadInvestments();
      setShowDeleteModal(false);
      setInvestmentToDelete(null);
      setSuccessMessage("Investimento removido com sucesso!");
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error) {
      console.error("Erro ao remover investimento:", error);
      setSuccessMessage("Erro ao remover investimento. Tente novamente.");
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      alert("Você precisa estar logado para adicionar investimentos.");
      return;
    }

    // Validação básica
    if (!formData.name.trim()) {
      alert("Por favor, preencha o nome do investimento.");
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      alert("Por favor, preencha um valor válido.");
      return;
    }

    try {
      const investmentData = {
        userId: currentUser.uid,
        name: formData.name.trim(),
        type: formData.type as "savings" | "investment",
        amount: parseFloat(formData.amount),
        expectedReturn: formData.expectedReturn
          ? parseFloat(formData.expectedReturn)
          : null,
        date: formData.date,
        description: formData.description?.trim() || null,
      };

      // Remover campos undefined que podem causar erro no Firebase
      const cleanData = JSON.parse(JSON.stringify(investmentData));

      await firestoreService.addInvestment(cleanData);

      setFormData({
        name: "",
        type: "savings",
        amount: "",
        expectedReturn: "",
        description: "",
        date: format(new Date(), "yyyy-MM-dd"),
      });
      setShowModal(false);
      loadInvestments();
      setSuccessMessage("Investimento adicionado com sucesso!");
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (error: any) {
      console.error("Erro completo ao adicionar investimento:", error);
      console.error("Detalhes do erro:", {
        code: error.code,
        message: error.message,
        stack: error.stack,
      });
      alert(
        "Erro ao adicionar investimento: " +
          (error.message || error.code || "Erro desconhecido"),
      );
    }
  };

  const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
  const totalSavings = investments
    .filter((inv) => inv.type === "savings")
    .reduce((sum, inv) => sum + inv.amount, 0);
  const totalInvestments = investments
    .filter((inv) => inv.type === "investment")
    .reduce((sum, inv) => sum + inv.amount, 0);

  // Calcular totais por categoria
  const investmentsByCategory = investments.reduce(
    (acc, inv) => {
      const category = inv.description || inv.name;
      if (!acc[category]) {
        acc[category] = 0;
      }
      acc[category] += inv.amount;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Investimentos e Poupança
            </h1>
            <p className="text-gray-600 mt-2 dark:text-gray-300">
              Gerencie seus investimentos e economize para o futuro
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Novo Investimento</span>
          </button>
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
          </div>
          <div>
            <p className="text-blue-100 text-sm font-medium mb-1">
              Total Investido
            </p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(totalInvested)}
            </p>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="absolute top-0 right-0 -mt-2 -mr-2">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2">
              <PiggyBank className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
              <PiggyBank className="h-6 w-6 text-white" />
            </div>
          </div>
          <div>
            <p className="text-green-100 text-sm font-medium mb-1">Poupança</p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(totalSavings)}
            </p>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="absolute top-0 right-0 -mt-2 -mr-2">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </div>
          <div>
            <p className="text-purple-100 text-sm font-medium mb-1">
              Investimentos
            </p>
            <p className="text-2xl font-bold text-white">
              {formatCurrency(totalInvestments)}
            </p>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="absolute top-0 right-0 -mt-2 -mr-2">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-2">
              <Target className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
              <Target className="h-6 w-6 text-white" />
            </div>
          </div>
          <div>
            <p className="text-orange-100 text-sm font-medium mb-1">
              Total de Ativos
            </p>
            <p className="text-2xl font-bold text-white">
              {investments.length}
            </p>
          </div>
        </div>
      </div>

      {/* Category Summary */}
      <div className="bg-white bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl border border-white border-opacity-20 p-6 mb-8 dark:bg-gray-800 dark:bg-opacity-80 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Resumo por Categoria
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(investmentsByCategory)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 6)
            .map(([category, total]) => (
              <div
                key={category}
                className="bg-gray-50 rounded-lg p-4 dark:bg-gray-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {category}
                  </h4>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {formatCurrency(total)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-600">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min((total / totalInvested) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Investments List */}
      <div className="bg-white bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl border border-white border-opacity-20 p-6 dark:bg-gray-800 dark:bg-opacity-80 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Seus Investimentos e Poupança
        </h3>

        {investments.length > 0 ? (
          <div className="space-y-4">
            {investments.map((investment) => (
              <div
                key={investment.id}
                className="group flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      investment.type === "savings"
                        ? "bg-green-100 text-green-600 dark:bg-green-900 dark:bg-opacity-20 dark:text-green-400"
                        : "bg-purple-100 text-purple-600 dark:bg-purple-900 dark:bg-opacity-20 dark:text-purple-400"
                    }`}
                  >
                    {investment.type === "savings" ? (
                      <PiggyBank className="w-6 h-6" />
                    ) : (
                      <TrendingUp className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {investment.name}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {format(new Date(investment.date), "dd/MM/yyyy")}
                      </span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        •
                      </span>
                      <span className="text-xs px-2 py-1 bg-gray-200 rounded-full text-gray-600 dark:bg-gray-600 dark:text-gray-300">
                        {investment.type === "savings"
                          ? "Poupança"
                          : "Investimento"}
                      </span>
                      {investment.expectedReturn && (
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded-full dark:bg-blue-900 dark:text-blue-300">
                          {investment.expectedReturn}% a.a.
                        </span>
                      )}
                    </div>
                    {investment.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {investment.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatCurrency(investment.amount)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {investment.type === "savings" ? "Guardado" : "Investido"}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleDeleteClick(investment.id, investment.name)
                    }
                    className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors dark:text-red-400 dark:hover:bg-red-900 dark:hover:bg-opacity-20"
                    title="Remover investimento"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-gray-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 dark:bg-gray-700">
              <Target className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 font-medium dark:text-gray-400">
              Nenhum investimento encontrado
            </p>
            <p className="text-gray-400 text-sm mt-1 dark:text-gray-500">
              Comece a investir e guardar dinheiro para seu futuro
            </p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 dark:bg-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Novo Investimento / Poupança
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nome
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Ex: Fundo de Emergência"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tipo
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value as "savings" | "investment",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="savings">Poupança</option>
                  <option value="investment">Investimento</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Valor
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="0,00"
                />
              </div>

              {formData.type === "investment" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Retorno Esperado (% a.a.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.expectedReturn}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        expectedReturn: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="Ex: 10.5"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Data
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Descrição (opcional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  rows={3}
                  placeholder="Adicione observações sobre este investimento..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && investmentToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 dark:bg-gray-800">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full dark:bg-red-900 dark:bg-opacity-20">
              <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">
              Confirmar Exclusão
            </h3>
            <p className="text-gray-600 dark:text-gray-300 text-center mb-6">
              Tem certeza que deseja remover o investimento{" "}
              <span className="font-semibold">"{investmentToDelete.name}"</span>
              ?
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Sim, Remover
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-4 right-4 z-50 animate-pulse">
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2">
            <div className="flex-shrink-0">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L4 21l-5-5z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium">{successMessage}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

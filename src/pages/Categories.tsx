import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Tag } from "lucide-react";
import { firestoreService } from "../firebase/firestore";
import { Category } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../hooks/useNotification";
import Notification from "../components/Notification";
import ConfirmDialog from "../components/ConfirmDialog";

const Categories: React.FC = () => {
  const { currentUser } = useAuth();
  const { notifications, showSuccess, showError, removeNotification } =
    useNotification();
  console.log("Usuário atual:", currentUser);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">(
    "all",
  );
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    categoryId: string | null;
    categoryName: string;
  }>({
    isOpen: false,
    categoryId: null,
    categoryName: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    type: "expense" as "income" | "expense",
    color: "#3b82f6",
    budget: "",
  });

  useEffect(() => {
    if (currentUser) {
      loadCategories();
    }
  }, [currentUser]);

  const loadCategories = async () => {
    if (!currentUser) return;

    try {
      const categoriesData = await firestoreService.getCategories(
        currentUser.uid,
      );
      setCategories(categoriesData);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    console.log("handleSubmit chamado");
    e.preventDefault();

    if (!currentUser) {
      console.log("Usuário não está logado");
      showError("Você precisa estar logado para criar categorias");
      return;
    }

    console.log("Usuário está logado:", currentUser.email);

    // Validar apenas campos obrigatórios
    if (!formData.name.trim()) {
      console.log("Nome da categoria está vazio");
      showError("O nome da categoria é obrigatório");
      return;
    }

    console.log("Enviando categoria:", formData);

    const categoryData = {
      name: formData.name.trim(),
      type: formData.type,
      color: formData.color,
      budget:
        formData.budget && formData.budget.trim() !== ""
          ? parseFloat(formData.budget)
          : undefined,
      userId: currentUser.uid,
    };

    try {
      console.log("Dados da categoria:", categoryData);

      if (editingCategory) {
        await firestoreService.updateCategory(editingCategory.id, categoryData);
        console.log("Categoria atualizada com sucesso");
        showSuccess("Categoria atualizada com sucesso! 🎉");
      } else {
        await firestoreService.addCategory(categoryData);
        console.log("Categoria criada com sucesso");
        showSuccess("Categoria criada com sucesso! 🎉");
      }

      resetForm();
      loadCategories();
    } catch (error) {
      console.error("Erro ao salvar categoria:", error);
      showError("Erro ao salvar categoria. Tente novamente.");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      type: "expense",
      color: "#3b82f6",
      budget: "",
    });
    setShowForm(false);
    setEditingCategory(null);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      type: category.type,
      color: category.color,
      budget: category.budget?.toString() || "",
    });
    setShowForm(true);
  };

  const handleDelete = (category: Category) => {
    setDeleteConfirm({
      isOpen: true,
      categoryId: category.id,
      categoryName: category.name,
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.categoryId) return;

    try {
      await firestoreService.deleteCategory(deleteConfirm.categoryId);
      loadCategories();
      showSuccess(
        `Categoria "${deleteConfirm.categoryName}" excluída com sucesso! 🗑️`,
      );
      setDeleteConfirm({ isOpen: false, categoryId: null, categoryName: "" });
    } catch (error) {
      console.error("Erro ao excluir categoria:", error);
      showError("Erro ao excluir categoria. Tente novamente.");
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ isOpen: false, categoryId: null, categoryName: "" });
  };

  const filteredCategories = categories.filter(
    (category) => filterType === "all" || category.type === filterType,
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const colorOptions = [
    "#ef4444",
    "#f59e0b",
    "#10b981",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Categorias
        </h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Nova Categoria
        </button>
      </div>

      {/* Filter */}
      <div className="card">
        <div className="flex gap-4">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="input"
          >
            <option value="all">Todos os tipos</option>
            <option value="income">Receitas</option>
            <option value="expense">Despesas</option>
          </select>
        </div>
      </div>

      {/* Category Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
            {editingCategory ? "Editar Categoria" : "Nova Categoria"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className="input"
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
                      type: e.target.value as "income" | "expense",
                    })
                  }
                  className="input"
                >
                  <option value="income">Receita</option>
                  <option value="expense">Despesa</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cor
                </label>
                <div className="flex gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={`w-8 h-8 rounded-full border-2 ${
                        formData.color === color
                          ? "border-gray-900"
                          : "border-gray-300"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {formData.type === "expense" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Orçamento Mensal (opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.budget}
                    onChange={(e) =>
                      setFormData({ ...formData, budget: e.target.value })
                    }
                    className="input"
                    placeholder="Deixe em branco para sem orçamento"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Você pode definir um orçamento mais tarde, se desejar
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button type="submit" className="btn btn-primary">
                {editingCategory ? "Atualizar" : "Salvar"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map((category) => (
          <div key={category.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: category.color }}
                >
                  <Tag className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-gray-100">
                    {category.name}
                  </h3>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      category.type === "income"
                        ? "bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200"
                        : "bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-200"
                    }`}
                  >
                    {category.type === "income" ? "Receita" : "Despesa"}
                  </span>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => handleEdit(category)}
                  className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 p-1"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(category)}
                  className="text-danger-600 hover:text-danger-900 dark:text-danger-400 dark:hover:text-danger-300 p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {category.type === "expense" && category.budget && (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>Orçamento:</span>
                  <span className="font-medium dark:text-gray-300">
                    {formatCurrency(category.budget)}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div className="card text-center py-12">
          <Tag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            Nenhuma categoria encontrada
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Crie sua primeira categoria para começar a organizar suas
            transações.
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            <Plus className="h-4 w-4 mr-2" />
            Nova Categoria
          </button>
        </div>
      )}

      {/* Notifications */}
      {notifications.map((notification) => (
        <Notification
          key={notification.id}
          message={notification.message}
          type={notification.type}
          onClose={() => removeNotification(notification.id)}
        />
      ))}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        title="Excluir Categoria"
        message={`Tem certeza que deseja excluir a categoria "${deleteConfirm.categoryName}"? Esta ação não poderá ser desfeita.`}
        confirmText="Sim, excluir"
        cancelText="Cancelar"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        type="danger"
      />
    </div>
  );
};

export default Categories;

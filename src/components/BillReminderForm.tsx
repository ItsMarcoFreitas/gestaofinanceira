import React, { useState, useEffect } from "react";
import {
  Calendar,
  DollarSign,
  Tag,
  AlertCircle,
  Plus,
  X,
  Repeat,
} from "lucide-react";
import { firestoreService } from "../firebase/firestore";
import { BillReminder, Category } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../hooks/useNotification";
import { useAlertContext } from "../contexts/AlertContext";

interface BillReminderFormProps {
  onClose: () => void;
  editingReminder?: BillReminder | null;
  onSuccess?: () => void;
  onReminderSaved?: () => void;
}

const BillReminderForm: React.FC<BillReminderFormProps> = ({
  onClose,
  editingReminder,
  onSuccess,
  onReminderSaved,
}) => {
  const { currentUser } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { refreshAlerts } = useAlertContext();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    amount: "",
    dueDate: new Date().toLocaleDateString("en-CA"),
    category: "",
    isRecurring: false,
    recurringType: "monthly" as "monthly" | "yearly" | "weekly",
  });

  useEffect(() => {
    if (currentUser) {
      loadCategories();
    }
  }, [currentUser]);

  useEffect(() => {
    if (editingReminder) {
      setFormData({
        name: editingReminder.name,
        description: editingReminder.description || "",
        amount: editingReminder.amount.toString(),
        dueDate: editingReminder.dueDate,
        category: editingReminder.category,
        isRecurring: editingReminder.isRecurring,
        recurringType: editingReminder.recurringType || "monthly",
      });
    }
  }, [editingReminder]);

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
    e.preventDefault();

    if (!currentUser) return;

    // Validation
    if (!formData.name.trim()) {
      showError("O nome da conta é obrigatório");
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      showError("O valor deve ser maior que zero");
      return;
    }

    if (!formData.dueDate) {
      showError("A data de vencimento é obrigatória");
      return;
    }

    if (!formData.category) {
      showError("Selecione uma categoria");
      return;
    }

    setLoading(true);

    try {
      const reminderData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        amount: parseFloat(formData.amount),
        dueDate: formData.dueDate,
        category: formData.category,
        isRecurring: formData.isRecurring,
        recurringType: formData.isRecurring
          ? formData.recurringType
          : undefined,
        isPaid: editingReminder?.isPaid || false,
        userId: currentUser.uid,
      };

      if (editingReminder) {
        await firestoreService.updateBillReminder(
          editingReminder.id,
          reminderData,
        );

        // Refresh alerts count to update badge when updating reminder
        setTimeout(() => {
          refreshAlerts();
        }, 100);

        showSuccess("Lembrete atualizado com sucesso! 📅");
      } else {
        await firestoreService.addBillReminder(reminderData);
        showSuccess("Lembrete criado com sucesso! 📅");

        // Create alert for bill reminder
        const dueDate = new Date(formData.dueDate);
        const today = new Date();
        const daysUntilDue = Math.ceil(
          (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (daysUntilDue <= 7) {
          // Get the newly created reminder to get its ID
          const reminders = await firestoreService.getBillReminders(
            currentUser.uid,
          );
          const newReminder = reminders.find(
            (r) =>
              r.name === formData.name &&
              r.dueDate === formData.dueDate &&
              r.amount === parseFloat(formData.amount),
          );

          if (newReminder) {
            await firestoreService.addAlert({
              userId: currentUser.uid,
              type: "bill_reminder",
              title: "Lembrete de Conta",
              message: `A conta "${formData.name}" vence em ${daysUntilDue} ${daysUntilDue === 1 ? "dia" : "dias"} (R$${parseFloat(formData.amount).toFixed(2)})`,
              severity: daysUntilDue <= 3 ? "high" : "medium",
              isRead: false,
              relatedId: newReminder.id,
            });

            console.log(
              `📝 Created alert with relatedId: ${newReminder.id} for new reminder: ${formData.name}`,
            );

            // Refresh alerts count to update badge
            setTimeout(() => {
              refreshAlerts();
            }, 100);
          }
        }
      }

      onSuccess?.();
      onReminderSaved?.();
      onClose();
    } catch (error) {
      console.error("Erro ao salvar lembrete:", error);
      showError("Erro ao salvar lembrete. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const expenseCategories = categories.filter((cat) => cat.type === "expense");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {editingReminder ? "Editar Lembrete" : "Novo Lembrete de Conta"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nome da Conta *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="input"
              placeholder="Ex: Aluguel, Internet, etc."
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
              className="input"
              rows={2}
              placeholder="Detalhes adicionais sobre a conta..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Valor *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                className="input pl-10"
                placeholder="0,00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Data de Vencimento *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
                className="input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Categoria *
            </label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                required
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="input pl-10"
              >
                <option value="">Selecione uma categoria</option>
                {expenseCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isRecurring}
                onChange={(e) =>
                  setFormData({ ...formData, isRecurring: e.target.checked })
                }
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <Repeat className="h-4 w-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Conta recorrente
              </span>
            </label>
          </div>

          {formData.isRecurring && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Frequência
              </label>
              <select
                value={formData.recurringType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    recurringType: e.target.value as
                      | "monthly"
                      | "yearly"
                      | "weekly",
                  })
                }
                className="input"
              >
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensal</option>
                <option value="yearly">Anual</option>
              </select>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn btn-primary disabled:opacity-50"
            >
              {loading
                ? "Salvando..."
                : editingReminder
                  ? "Atualizar"
                  : "Criar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BillReminderForm;

import React, { useState, useEffect } from "react";
import {
  Bell,
  Plus,
  RefreshCw,
  Calendar,
  DollarSign,
  AlertTriangle,
  Settings,
} from "lucide-react";
import { firestoreService } from "../firebase/firestore";
import { Alert, BillReminder } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../hooks/useNotification";
import { useBudgetMonitor } from "../hooks/useBudgetMonitor";
import { useAlertContext } from "../contexts/AlertContext";
import { useUpcomingBills } from "../hooks/useUpcomingBills";
import AlertsList from "../components/AlertsList";
import BillReminderForm from "../components/BillReminderForm";
import UpcomingBillsWarning from "../components/UpcomingBillsWarning";

const Alerts: React.FC = () => {
  // All hooks must be called at the top
  const { currentUser } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { isMonitoring, lastCheck, triggerCheck } = useBudgetMonitor();
  const { refreshAlerts } = useAlertContext();
  const { upcomingBills, refreshUpcomingBills } = useUpcomingBills();

  const [activeTab, setActiveTab] = useState<"alerts" | "reminders">("alerts");
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [editingReminder, setEditingReminder] = useState<BillReminder | null>(
    null,
  );
  const [reminders, setReminders] = useState<BillReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertsKey, setAlertsKey] = useState(0); // Force re-render of AlertsList

  useEffect(() => {
    if (currentUser) {
      loadReminders();
    }
  }, [currentUser]);

  const loadReminders = async () => {
    if (!currentUser) return;

    try {
      const remindersData = await firestoreService.getBillReminders(
        currentUser.uid,
      );
      setReminders(remindersData);
    } catch (error) {
      console.error("Erro ao carregar lembretes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReminder = () => {
    setEditingReminder(null);
    setShowReminderForm(true);
  };

  const handleEditReminder = (reminder: BillReminder) => {
    setEditingReminder(reminder);
    setShowReminderForm(true);
  };

  const handleDeleteReminder = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este lembrete?")) {
      try {
        // Remove related alerts first
        try {
          const alerts = await firestoreService.getAlerts(currentUser!.uid);
          const relatedAlerts = alerts.filter(
            (alert) => alert.type === "bill_reminder" && alert.relatedId === id,
          );

          for (const alert of relatedAlerts) {
            await firestoreService.deleteAlert(alert.id);
          }

          console.log(
            `🗑️ Removed ${relatedAlerts.length} related alerts for deleted reminder`,
          );
        } catch (error) {
          console.error("Error removing related alerts:", error);
        }

        await firestoreService.deleteBillReminder(id);
        loadReminders();

        // Refresh upcoming bills warning
        refreshUpcomingBills();

        // Refresh alerts count to update badge when deleting reminder
        setTimeout(() => {
          refreshAlerts();
        }, 100);

        showSuccess("Lembrete excluído com sucesso!");
      } catch (error) {
        console.error("Erro ao excluir lembrete:", error);
        showError("Erro ao excluir lembrete.");
      }
    }
  };

  const handleMarkAsPaid = async (reminder: BillReminder) => {
    try {
      await firestoreService.updateBillReminder(reminder.id, {
        isPaid: !reminder.isPaid,
      });
      loadReminders();

      // Refresh upcoming bills warning
      refreshUpcomingBills();

      // When marking as paid, remove related alerts
      if (!reminder.isPaid) {
        try {
          const alerts = await firestoreService.getAlerts(currentUser!.uid);
          console.log(
            "🔍 All alerts before filtering:",
            alerts.map((a) => ({
              id: a.id,
              type: a.type,
              relatedId: a.relatedId,
            })),
          );

          const relatedAlerts = alerts.filter(
            (alert) =>
              alert.type === "bill_reminder" && alert.relatedId === reminder.id,
          );

          console.log(
            "🔍 Related alerts found:",
            relatedAlerts.map((a) => ({
              id: a.id,
              type: a.type,
              relatedId: a.relatedId,
            })),
          );
          console.log("🔍 Looking for reminder ID:", reminder.id);

          for (const alert of relatedAlerts) {
            await firestoreService.deleteAlert(alert.id);
            console.log("🗑️ Deleted alert:", alert.id);
          }

          console.log(
            `🗑️ Removed ${relatedAlerts.length} related alerts for paid reminder`,
          );
        } catch (error) {
          console.error("Error removing related alerts:", error);
        }
      }

      // Refresh alerts count to update badge when marking as paid/unpaid
      setTimeout(() => {
        refreshAlerts();
      }, 100);

      showSuccess(
        reminder.isPaid
          ? "Conta marcada como não paga"
          : "Conta marcada como paga!",
      );
    } catch (error) {
      console.error("Erro ao marcar conta como paga:", error);
      showError("Erro ao marcar conta como paga.");
    }
  };

  const createTestAlert = async () => {
    if (!currentUser) return;

    try {
      const testAlerts = [
        {
          userId: currentUser.uid,
          type: "budget_warning" as const,
          title: "⚠️ Alerta Teste: Orçamento Próximo do Limite",
          message:
            "Você já usou 85% do orçamento da categoria 'Alimentação'. Gasto: R$425,00 / R$500,00",
          severity: "medium" as const,
          isRead: false,
        },
        {
          userId: currentUser.uid,
          type: "budget_exceeded" as const,
          title: "🚨 Alerta Teste: Orçamento Ultrapassado!",
          message:
            "Você ultrapassou 100% do orçamento da categoria 'Transporte'. Gasto: R$350,00 / R$300,00",
          severity: "high" as const,
          isRead: false,
        },
        {
          userId: currentUser.uid,
          type: "bill_reminder" as const,
          title: "📅 Alerta Teste: Lembrete de Conta",
          message: "A conta 'Netflix' vence em 2 dias (R$45,90)",
          severity: "medium" as const,
          isRead: false,
        },
      ];

      const randomAlert =
        testAlerts[Math.floor(Math.random() * testAlerts.length)];
      await firestoreService.addAlert(randomAlert);

      // Force AlertsList to re-render
      setAlertsKey((prev) => prev + 1);

      // Refresh unread count in menu (with small delay to ensure Firebase processes)
      setTimeout(() => {
        console.log("🚀 Calling refreshAlerts from Alerts page");
        refreshAlerts();
      }, 100);

      showSuccess("Alerta de teste criado com sucesso! 🎉");
    } catch (error) {
      console.error("Erro ao criar alerta de teste:", error);
      showError("Erro ao criar alerta de teste.");
    }
  };

  const createTestReminder = async () => {
    if (!currentUser) return;

    try {
      // Get first expense category for test
      const categories = await firestoreService.getCategories(currentUser.uid);
      const expenseCategory = categories.find((cat) => cat.type === "expense");

      if (!expenseCategory) {
        showError(
          "Crie uma categoria de despesa primeiro para testar lembretes.",
        );
        return;
      }

      // Create test bill reminder
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 2); // Due in 2 days

      const testReminder = {
        name: "Conta Teste - Streaming",
        description: "Lembrete de conta criado para teste do sistema",
        amount: 49.9,
        dueDate: tomorrow.toISOString().split("T")[0],
        category: expenseCategory.name,
        isRecurring: true,
        recurringType: "monthly" as const,
        isPaid: false,
        userId: currentUser.uid,
      };

      await firestoreService.addBillReminder(testReminder);
      loadReminders();

      // Refresh upcoming bills warning
      refreshUpcomingBills();

      // Refresh alerts count to update badge
      setTimeout(() => {
        refreshAlerts();
      }, 100);

      showSuccess("Lembrete de conta teste criado com sucesso! 📅");
    } catch (error) {
      console.error("Erro ao criar lembrete de teste:", error);
      showError("Erro ao criar lembrete de teste.");
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0)
      return {
        text: `${Math.abs(diffDays)} dias atrás`,
        color: "text-red-600",
      };
    if (diffDays === 0) return { text: "Hoje", color: "text-orange-600" };
    if (diffDays === 1) return { text: "Amanhã", color: "text-yellow-600" };
    if (diffDays <= 7)
      return { text: `Em ${diffDays} dias`, color: "text-blue-600" };
    return { text: `Em ${diffDays} dias`, color: "text-gray-600" };
  };

  const upcomingReminders = reminders
    .filter((r) => !r.isPaid)
    .sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Alertas e Lembretes
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Gerencie seus alertas financeiros e lembretes de contas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={createTestAlert}
            className="btn btn-secondary flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Criar Alerta Teste
          </button>
          {activeTab === "reminders" && (
            <button
              onClick={createTestReminder}
              className="btn btn-secondary flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Criar Lembrete Teste
            </button>
          )}
          <button
            onClick={triggerCheck}
            disabled={isMonitoring}
            className="btn btn-secondary flex items-center gap-2"
          >
            <RefreshCw
              className={`h-4 w-4 ${isMonitoring ? "animate-spin" : ""}`}
            />
            {isMonitoring ? "Verificando..." : "Verificar Alertas"}
          </button>
          {activeTab === "reminders" && (
            <button
              onClick={handleCreateReminder}
              className="btn btn-primary flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Novo Lembrete
            </button>
          )}
        </div>
      </div>

      {/* Last Check Info */}
      {lastCheck && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
          <div className="flex items-center gap-2 text-sm text-blue-800 dark:text-blue-200">
            <Settings className="h-4 w-4" />
            <span>Última verificação: {lastCheck.toLocaleString("pt-BR")}</span>
          </div>
        </div>
      )}

      {/* Upcoming Bills Warning */}
      <UpcomingBillsWarning upcomingBills={upcomingBills} />

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab("alerts")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "alerts"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Alertas
            </div>
          </button>
          <button
            onClick={() => setActiveTab("reminders")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "reminders"
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Lembretes de Contas
            </div>
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {activeTab === "alerts" ? (
          <AlertsList key={alertsKey} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upcoming Bills */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Próximas Contas
              </h3>
              <div className="space-y-3">
                {upcomingReminders.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                      Nenhuma conta próxima
                    </h4>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      Não há contas a vencer em breve.
                    </p>
                  </div>
                ) : (
                  upcomingReminders.map((reminder) => {
                    const daysInfo = getDaysUntilDue(reminder.dueDate);
                    return (
                      <div
                        key={reminder.id}
                        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                {reminder.name}
                              </h4>
                              {reminder.isRecurring && (
                                <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                                  Recorrente
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                              {reminder.description}
                            </p>
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                {formatCurrency(reminder.amount)}
                              </span>
                              <span
                                className={`text-sm font-medium ${daysInfo.color}`}
                              >
                                {daysInfo.text}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => handleMarkAsPaid(reminder)}
                              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                                reminder.isPaid
                                  ? "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                                  : "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-300"
                              }`}
                            >
                              {reminder.isPaid ? "Não Paga" : "Pagar"}
                            </button>
                            <button
                              onClick={() => handleEditReminder(reminder)}
                              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              <Settings className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteReminder(reminder.id)}
                              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* All Reminders Summary */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Resumo de Contas
              </h3>
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {reminders.filter((r) => !r.isPaid).length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Contas a Pagar
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(
                        reminders
                          .filter((r) => !r.isPaid)
                          .reduce((sum, r) => sum + r.amount, 0),
                      )}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Valor Total
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bill Reminder Form Modal */}
      {showReminderForm && (
        <BillReminderForm
          onClose={() => setShowReminderForm(false)}
          editingReminder={editingReminder}
          onSuccess={loadReminders}
          onReminderSaved={refreshUpcomingBills}
        />
      )}
    </div>
  );
};

export default Alerts;

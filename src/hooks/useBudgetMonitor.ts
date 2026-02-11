import { useState, useEffect } from "react";
import { firestoreService } from "../firebase/firestore";
import { Category, Transaction } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { useAlertContext } from "../contexts/AlertContext";

export const useBudgetMonitor = () => {
  const { currentUser } = useAuth();
  const { refreshAlerts } = useAlertContext();
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  // Check budget alerts whenever transactions or categories change
  const checkBudgetAlerts = async () => {
    if (!currentUser) return;

    try {
      setIsMonitoring(true);

      // Load current data
      const [categories, transactions] = await Promise.all([
        firestoreService.getCategories(currentUser.uid),
        firestoreService.getTransactions(currentUser.uid),
      ]);

      // Check for budget alerts
      const alerts = await firestoreService.checkBudgetAlerts(
        currentUser.uid,
        categories,
        transactions,
      );

      setLastCheck(new Date());

      console.log(
        `Verificação de orçamento concluída. ${alerts.length} alertas criados.`,
      );

      // Refresh alerts count to update badge
      if (alerts.length > 0) {
        refreshAlerts();
      }

      return alerts;
    } catch (error) {
      console.error("Erro na verificação de orçamento:", error);
    } finally {
      setIsMonitoring(false);
    }
  };

  // Check for upcoming bill reminders
  const checkBillReminders = async () => {
    if (!currentUser) return;

    try {
      const reminders = await firestoreService.getBillReminders(
        currentUser.uid,
      );
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Start of today

      const upcomingReminders = reminders.filter((reminder) => {
        if (reminder.isPaid) return false;

        const dueDate = new Date(reminder.dueDate);
        const daysUntilDue = Math.ceil(
          (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        // Create alerts for bills due in 7 days or less
        return daysUntilDue <= 7 && daysUntilDue >= 0;
      });

      // Create alerts for upcoming bills
      for (const reminder of upcomingReminders) {
        const dueDate = new Date(reminder.dueDate);
        const daysUntilDue = Math.ceil(
          (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        // Check if alert already exists for this reminder
        const existingAlerts = await firestoreService.getAlerts(
          currentUser.uid,
        );
        const alertExists = existingAlerts.some(
          (alert) =>
            alert.type === "bill_reminder" &&
            alert.relatedId === reminder.id &&
            alert.createdAt.startsWith(today.toISOString().split("T")[0]),
        );

        if (!alertExists) {
          const severity = daysUntilDue <= 3 ? "high" : "medium";
          const urgencyText =
            daysUntilDue === 0
              ? "vence hoje"
              : daysUntilDue === 1
                ? "vence amanhã"
                : `vence em ${daysUntilDue} dias`;

          await firestoreService.addAlert({
            userId: currentUser.uid,
            type: "bill_reminder",
            title: "Lembrete de Conta",
            message: `A conta "${reminder.name}" ${urgencyText} (R$${reminder.amount.toFixed(2)})`,
            severity,
            isRead: false,
            relatedId: reminder.id,
          });

          console.log(
            `📝 Created alert with relatedId: ${reminder.id} for reminder: ${reminder.name}`,
          );
        }
      }

      console.log(
        `${upcomingReminders.length} lembretes de contas próximos verificados.`,
      );

      // Refresh alerts count to update badge
      if (upcomingReminders.length > 0) {
        refreshAlerts();
      }
    } catch (error) {
      console.error("Erro na verificação de lembretes:", error);
    }
  };

  // Run comprehensive check
  const runMonitoring = async () => {
    await Promise.all([checkBudgetAlerts(), checkBillReminders()]);
  };

  // Auto-check on component mount and periodically
  useEffect(() => {
    if (currentUser) {
      runMonitoring();

      // Set up periodic checking (every hour)
      const interval = setInterval(runMonitoring, 60 * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [currentUser]);

  // Manual trigger for checking
  const triggerCheck = () => {
    runMonitoring();
  };

  return {
    isMonitoring,
    lastCheck,
    triggerCheck,
    checkBudgetAlerts,
    checkBillReminders,
  };
};

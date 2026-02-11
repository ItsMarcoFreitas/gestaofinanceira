import { useState, useEffect } from "react";
import { firestoreService } from "../firebase/firestore";
import { BillReminder } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { useAlertContext } from "../contexts/AlertContext";

export const useUpcomingBills = () => {
  const { currentUser } = useAuth();
  const { refreshAlerts } = useAlertContext();
  const [upcomingBills, setUpcomingBills] = useState<BillReminder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadUpcomingBills();
    }
  }, [currentUser]);

  const loadUpcomingBills = async () => {
    if (!currentUser) return;

    try {
      const reminders = await firestoreService.getBillReminders(
        currentUser.uid,
      );
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const upcoming = reminders.filter((reminder) => {
        if (reminder.isPaid) return false;

        const dueDate = new Date(reminder.dueDate);
        const daysUntilDue = Math.ceil(
          (dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
        );

        // Include bills due in 7 days or less
        return daysUntilDue <= 7 && daysUntilDue >= 0;
      });

      setUpcomingBills(upcoming);
      console.log(
        ` ${upcoming.length} contas próximas do vencimento encontradas`,
      );

      // Refresh alerts count to update badge
      if (upcoming.length > 0) {
        refreshAlerts();
      }
    } catch (error) {
      console.error("Erro ao carregar contas próximas:", error);
    } finally {
      setLoading(false);
    }
  };

  const refreshUpcomingBills = () => {
    console.log(" Refreshing upcoming bills...");
    setLoading(true);
    loadUpcomingBills();
  };

  return {
    upcomingBills,
    loading,
    refreshUpcomingBills,
  };
};

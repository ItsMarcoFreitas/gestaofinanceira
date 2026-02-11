import { useState, useEffect } from "react";
import { firestoreService } from "../firebase/firestore";
import { Alert } from "../types";
import { useAuth } from "../contexts/AuthContext";

export const useUnreadAlerts = () => {
  const { currentUser } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    if (currentUser) {
      loadAlerts();
    }
  }, [currentUser]);

  const loadAlerts = async () => {
    if (!currentUser) return;

    try {
      const alertsData = await firestoreService.getAlerts(currentUser.uid);
      const unreadAlerts = alertsData.filter((alert) => !alert.isRead);
      setAlerts(alertsData);
      setUnreadCount(unreadAlerts.length);
      console.log(
        "🔔 Unread alerts updated:",
        unreadAlerts.length,
        "Total alerts:",
        alertsData.length,
      );
    } catch (error) {
      console.error("Erro ao carregar alertas:", error);
    }
  };

  const refreshAlerts = () => {
    loadAlerts();
  };

  return {
    unreadCount,
    alerts,
    refreshAlerts,
  };
};

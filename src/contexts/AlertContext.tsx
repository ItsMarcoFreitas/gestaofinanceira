import React, { createContext, useContext, useState, useEffect } from "react";
import { firestoreService } from "../firebase/firestore";
import { Alert } from "../types";
import { useAuth } from "./AuthContext";

interface AlertContextType {
  unreadCount: number;
  alerts: Alert[];
  refreshAlerts: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const useAlertContext = () => {
  const context = useContext(AlertContext);
  if (context === undefined) {
    throw new Error("useAlertContext must be used within an AlertProvider");
  }
  return context;
};

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUser } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const loadAlerts = async () => {
    if (!currentUser) return;

    try {
      const alertsData = await firestoreService.getAlerts(currentUser.uid);
      const unreadAlerts = alertsData.filter((alert) => !alert.isRead);
      setAlerts(alertsData);
      setUnreadCount(unreadAlerts.length);
      console.log(
        "🔔 AlertContext - Unread:",
        unreadAlerts.length,
        "Total:",
        alertsData.length,
      );
      console.log(
        "🔔 AlertContext - Alert types:",
        alertsData.map((a) => a.type),
      );
    } catch (error) {
      console.error("Erro ao carregar alertas:", error);
    }
  };

  const refreshAlerts = () => {
    loadAlerts();
  };

  useEffect(() => {
    if (currentUser) {
      loadAlerts();
    }
  }, [currentUser]);

  const value = {
    unreadCount,
    alerts,
    refreshAlerts,
  };

  return (
    <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
  );
};

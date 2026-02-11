import React, { useState, useEffect } from "react";
import { Bell, Filter, CheckCircle } from "lucide-react";
import { firestoreService } from "../firebase/firestore";
import { Alert } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { useAlertContext } from "../contexts/AlertContext";
import AlertCard from "./AlertCard";

interface AlertsListProps {
  showOnlyUnread?: boolean;
  maxItems?: number;
}

const AlertsList: React.FC<AlertsListProps> = ({
  showOnlyUnread = false,
  maxItems,
}) => {
  const { currentUser } = useAuth();
  const { refreshAlerts } = useAlertContext();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "high">("all");

  useEffect(() => {
    if (currentUser) {
      loadAlerts();
    }
  }, [currentUser]);

  const loadAlerts = async () => {
    if (!currentUser) return;

    try {
      const alertsData = await firestoreService.getAlerts(currentUser.uid);
      setAlerts(alertsData);
    } catch (error) {
      console.error("Erro ao carregar alertas:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await firestoreService.markAlertAsRead(id);
      setAlerts((prev) =>
        prev.map((alert) =>
          alert.id === id ? { ...alert, isRead: true } : alert,
        ),
      );
      // Refresh unread count in menu
      refreshAlerts();
    } catch (error) {
      console.error("Erro ao marcar alerta como lida:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await firestoreService.deleteAlert(id);
      setAlerts((prev) => prev.filter((alert) => alert.id !== id));
      // Refresh unread count in menu
      refreshAlerts();
    } catch (error) {
      console.error("Erro ao excluir alerta:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadAlerts = alerts.filter((alert) => !alert.isRead);
    for (const alert of unreadAlerts) {
      await handleMarkAsRead(alert.id);
    }
  };

  const filteredAlerts = alerts.filter((alert) => {
    if (showOnlyUnread && alert.isRead) return false;
    if (filter === "unread" && alert.isRead) return false;
    if (filter === "high" && alert.severity !== "high") return false;
    return true;
  });

  const displayAlerts = maxItems
    ? filteredAlerts.slice(0, maxItems)
    : filteredAlerts;
  const unreadCount = alerts.filter((alert) => !alert.isRead).length;

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse"
          >
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (displayAlerts.length === 0) {
    return (
      <div className="text-center py-8">
        <Bell className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          Nenhum alerta
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {showOnlyUnread
            ? "Não há alertas não lidos no momento."
            : filter === "high"
              ? "Não há alertas de alta prioridade."
              : "Você está em dia com suas finanças!"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Alertas
          </h3>
          {unreadCount > 0 && (
            <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-semibold px-2 py-1 rounded-full">
              {unreadCount} não lida{unreadCount > 1 ? "s" : ""}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!showOnlyUnread && (
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="all">Todos</option>
              <option value="unread">Não lidos</option>
              <option value="high">Alta prioridade</option>
            </select>
          )}

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1"
            >
              <CheckCircle className="h-4 w-4" />
              Marcar todos como lidos
            </button>
          )}
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {displayAlerts.map((alert) => (
          <AlertCard
            key={alert.id}
            alert={alert}
            onMarkAsRead={handleMarkAsRead}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Show More */}
      {maxItems && filteredAlerts.length > maxItems && (
        <div className="text-center pt-2">
          <button className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
            Ver todos os {filteredAlerts.length} alertas
          </button>
        </div>
      )}
    </div>
  );
};

export default AlertsList;

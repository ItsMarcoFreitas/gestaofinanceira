import React from 'react';
import { AlertTriangle, Bell, DollarSign, Calendar, X, Check } from 'lucide-react';
import { Alert } from '../types';

interface AlertCardProps {
  alert: Alert;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}

const AlertCard: React.FC<AlertCardProps> = ({ alert, onMarkAsRead, onDelete }) => {
  const getIcon = () => {
    switch (alert.type) {
      case 'bill_reminder':
        return <Calendar className="h-5 w-5" />;
      case 'budget_warning':
        return <AlertTriangle className="h-5 w-5" />;
      case 'budget_exceeded':
        return <DollarSign className="h-5 w-5" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const getSeverityStyles = () => {
    switch (alert.severity) {
      case 'high':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-200 dark:border-red-800',
          text: 'text-red-800 dark:text-red-200',
          icon: 'text-red-500',
          button: 'text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-200 dark:border-yellow-800',
          text: 'text-yellow-800 dark:text-yellow-200',
          icon: 'text-yellow-500',
          button: 'text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300'
        };
      case 'low':
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          text: 'text-blue-800 dark:text-blue-200',
          icon: 'text-blue-500',
          button: 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300'
        };
      default:
        return {
          bg: 'bg-gray-50 dark:bg-gray-900/20',
          border: 'border-gray-200 dark:border-gray-800',
          text: 'text-gray-800 dark:text-gray-200',
          icon: 'text-gray-500',
          button: 'text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300'
        };
    }
  };

  const styles = getSeverityStyles();
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Agora há pouco';
    } else if (diffInHours < 24) {
      return `Há ${diffInHours} ${diffInHours === 1 ? 'hora' : 'horas'}`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `Há ${diffInDays} ${diffInDays === 1 ? 'dia' : 'dias'}`;
    }
  };

  return (
    <div
      className={`
        p-4 rounded-lg border transition-all duration-200
        ${alert.isRead 
          ? `${styles.bg} ${styles.border} opacity-75` 
          : `${styles.bg} ${styles.border} shadow-sm`
        }
      `}
    >
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 ${styles.icon}`}>
          {getIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className={`text-sm font-semibold ${styles.text} truncate`}>
                {alert.title}
              </h4>
              <p className={`text-sm ${styles.text} mt-1 line-clamp-2`}>
                {alert.message}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {formatDate(alert.createdAt)}
              </p>
            </div>
            
            <div className="flex items-center gap-1 ml-2">
              {!alert.isRead && (
                <button
                  onClick={() => onMarkAsRead(alert.id)}
                  className={`p-1 rounded hover:bg-black hover:bg-opacity-10 transition-colors ${styles.button}`}
                  title="Marcar como lida"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
              <button
                onClick={() => onDelete(alert.id)}
                className={`p-1 rounded hover:bg-black hover:bg-opacity-10 transition-colors ${styles.button}`}
                title="Excluir alerta"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {!alert.isRead && (
        <div className="absolute top-2 right-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
        </div>
      )}
    </div>
  );
};

export default AlertCard;

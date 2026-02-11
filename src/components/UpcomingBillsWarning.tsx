import React from 'react';
import { AlertTriangle, Calendar, Clock } from 'lucide-react';
import { BillReminder } from '../types';

interface UpcomingBillsWarningProps {
  upcomingBills: BillReminder[];
}

const UpcomingBillsWarning: React.FC<UpcomingBillsWarningProps> = ({ upcomingBills }) => {
  if (upcomingBills.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getUrgencyLevel = (days: number) => {
    if (days === 0) return { level: 'critical', text: 'vence hoje', color: 'red' };
    if (days === 1) return { level: 'high', text: 'vence amanhã', color: 'orange' };
    if (days <= 3) return { level: 'medium', text: `vence em ${days} dias`, color: 'yellow' };
    return { level: 'low', text: `vence em ${days} dias`, color: 'blue' };
  };

  const sortedBills = upcomingBills.sort((a, b) => {
    const daysA = getDaysUntilDue(a.dueDate);
    const daysB = getDaysUntilDue(b.dueDate);
    return daysA - daysB;
  });

  const mostUrgent = sortedBills[0];
  const daysUntilMostUrgent = getDaysUntilDue(mostUrgent.dueDate);
  const urgency = getUrgencyLevel(daysUntilMostUrgent);

  const getAlertStyles = (color: string) => {
    const styles = {
      red: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300',
      orange: 'bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-300',
      yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-300',
      blue: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300',
    };
    return styles[color as keyof typeof styles] || styles.blue;
  };

  const getIconColor = (color: string) => {
    const colors = {
      red: 'text-red-600 dark:text-red-400',
      orange: 'text-orange-600 dark:text-orange-400',
      yellow: 'text-yellow-600 dark:text-yellow-400',
      blue: 'text-blue-600 dark:text-blue-400',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className={`mb-6 p-4 rounded-lg border-2 ${getAlertStyles(urgency.color)} animate-pulse`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full bg-white/50 dark:bg-gray-800/50`}>
          <AlertTriangle className={`h-5 w-5 ${getIconColor(urgency.color)}`} />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Contas Próximas do Vencimento
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium bg-white/50 dark:bg-gray-800/50 ${getIconColor(urgency.color)}`}>
              {upcomingBills.length} {upcomingBills.length === 1 ? 'conta' : 'contas'}
            </span>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="font-medium">{mostUrgent.name}</span>
              <span className="text-sm opacity-75">
                - R$ {mostUrgent.amount.toFixed(2)} - {urgency.text}
              </span>
            </div>
            
            {upcomingBills.length > 1 && (
              <div className="text-sm opacity-75">
                +{upcomingBills.length - 1} outras {upcomingBills.length - 1 === 1 ? 'conta' : 'contas'} próximas
              </div>
            )}
          </div>
          
          <div className="mt-3 text-xs opacity-60">
            Total próximo: R$ {upcomingBills.reduce((sum, bill) => sum + bill.amount, 0).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpcomingBillsWarning;

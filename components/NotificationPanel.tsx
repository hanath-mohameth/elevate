import React from 'react';
import { X, Check, Info, AlertCircle, CheckCircle, Bell } from 'lucide-react';
import { Notification } from '../types';

interface NotificationPanelProps {
  notifications: Notification[];
  onMarkAllRead: () => void;
  onClose: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ notifications, onMarkAllRead, onClose }) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle size={16} className="text-green-500" />;
      case 'alert': return <AlertCircle size={16} className="text-amber-500" />;
      default: return <Info size={16} className="text-blue-500" />;
    }
  };

  return (
    <div className="w-80 md:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in slide-in-from-top-5 fade-in duration-200">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
        <div className="flex gap-2">
            <button onClick={onMarkAllRead} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors" title="Mark all as read">
                Mark all read
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <X size={18} />
            </button>
        </div>
      </div>
      
      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length === 0 ? (
           <div className="p-8 text-center text-slate-500 dark:text-slate-400">
               <Bell className="mx-auto mb-2 opacity-20" size={32} />
               <p className="text-sm">No notifications yet</p>
           </div>
        ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.map((notification) => (
                    <div key={notification.id} className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors relative ${!notification.read ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}>
                         <div className="flex gap-3 items-start">
                             <div className={`mt-0.5 p-2 rounded-full ${!notification.read ? 'bg-white dark:bg-slate-800 shadow-sm' : 'bg-slate-100 dark:bg-slate-800'}`}>
                                 {getIcon(notification.type)}
                             </div>
                             <div className="flex-1 min-w-0">
                                 <p className={`text-sm font-medium text-slate-900 dark:text-white mb-0.5 ${!notification.read ? 'font-bold' : ''}`}>
                                     {notification.title}
                                 </p>
                                 <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-1.5">
                                     {notification.message}
                                 </p>
                                 <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">
                                     {notification.time}
                                 </p>
                             </div>
                             {!notification.read && (
                                 <div className="w-2 h-2 rounded-full bg-primary-500 mt-2"></div>
                             )}
                         </div>
                    </div>
                ))}
            </div>
        )}
      </div>
      <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-center">
          <button className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
              View All Notifications
          </button>
      </div>
    </div>
  );
};

export default NotificationPanel;
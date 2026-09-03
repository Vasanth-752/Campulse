import React, { useState } from 'react';
import { Bell, Check, CheckCheck, Clock, Mail, Briefcase, Calendar, Sparkles, X, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationItem } from '../../types';
import { EmailModal } from './EmailModal';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ isOpen, onClose }) => {
  const { notifications, currentUser, markNotificationAsRead, markAllNotificationsAsRead } = useApp();
  const [selectedEmailNotif, setSelectedEmailNotif] = useState<NotificationItem | null>(null);

  if (!isOpen) return null;

  const userNotifications = notifications.filter(n => n.userId === currentUser.id);

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'offer':
        return <Sparkles className="w-4 h-4 text-emerald-500" />;
      case 'interview':
        return <Calendar className="w-4 h-4 text-indigo-500" />;
      case 'application':
        return <Briefcase className="w-4 h-4 text-blue-500" />;
      case 'deadline':
        return <Clock className="w-4 h-4 text-amber-500" />;
      default:
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose} 
        id="notif-dropdown-backdrop"
      />
      <div 
        className="absolute right-0 mt-2 w-96 max-w-[95vw] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-fade-in"
        id="notification-dropdown-panel"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold">Real-Time Notifications</h3>
            <span className="px-2 py-0.5 bg-indigo-500/30 text-indigo-300 text-[11px] font-bold rounded-full border border-indigo-400/30">
              {userNotifications.filter(n => !n.isRead).length} New
            </span>
          </div>
          <div className="flex items-center space-x-1">
            {userNotifications.some(n => !n.isRead) && (
              <button
                onClick={markAllNotificationsAsRead}
                id="mark-all-read-btn"
                title="Mark all as read"
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition text-xs flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              id="close-notif-dropdown-btn"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
          {userNotifications.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No notifications yet</p>
            </div>
          ) : (
            userNotifications.map(notif => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                id={`notif-item-${notif.id}`}
                className={`p-3.5 transition hover:bg-slate-50 cursor-pointer flex items-start space-x-3 ${
                  !notif.isRead ? 'bg-indigo-50/40' : 'bg-white'
                }`}
              >
                <div className="p-2 rounded-xl bg-slate-100 shrink-0 mt-0.5 border border-slate-200/60">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <p className={`text-xs font-semibold truncate ${!notif.isRead ? 'text-slate-900' : 'text-slate-700'}`}>
                      {notif.title}
                    </p>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0"></span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400">
                    <span>{new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    
                    {notif.emailSimulated && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEmailNotif(notif);
                        }}
                        id={`view-email-btn-${notif.id}`}
                        className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium hover:underline"
                      >
                        <Mail className="w-3 h-3" />
                        View Dispatched Email
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-center">
          <p className="text-[11px] text-slate-500">
            Real-time SSE event pipeline • Automated SMTP notifications
          </p>
        </div>
      </div>

      <EmailModal
        isOpen={!!selectedEmailNotif}
        onClose={() => setSelectedEmailNotif(null)}
        notification={selectedEmailNotif}
        recipientEmail={currentUser.email}
        recipientName={currentUser.name}
      />
    </>
  );
};

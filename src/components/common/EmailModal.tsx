import React from 'react';
import { Mail, X, CheckCircle, Clock, Send, ShieldCheck, Building } from 'lucide-react';
import { NotificationItem } from '../../types';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  notification: NotificationItem | null;
  recipientEmail?: string;
  recipientName?: string;
}

export const EmailModal: React.FC<EmailModalProps> = ({
  isOpen,
  onClose,
  notification,
  recipientEmail = 'student@university.edu',
  recipientName = 'Candidate',
}) => {
  if (!isOpen || !notification) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="email-modal-overlay">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]" id="email-modal-content">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wide">Automated Institutional Email Dispatch</h3>
              <p className="text-xs text-slate-400">CampuSync SMTP Relay • Transport Security: TLS 1.3</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-email-modal-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email Metadata Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 space-y-2 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-semibold text-slate-700">From:</span> CampuSync Placement Portal &lt;notifications@placement.university.edu&gt;
            </div>
            <span className="inline-flex items-center text-emerald-600 font-medium gap-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" /> DKIM Verified
            </span>
          </div>
          <div>
            <span className="font-semibold text-slate-700">To:</span> {recipientName} &lt;{recipientEmail}&gt;
          </div>
          <div>
            <span className="font-semibold text-slate-700">Subject:</span> {notification.title}
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Clock className="w-3.5 h-3.5" />
            <span>Sent: {new Date(notification.createdAt).toLocaleString()}</span>
          </div>
        </div>

        {/* Email Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-800 flex-1">
          <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
              CS
            </div>
            <div>
              <p className="font-bold text-slate-900 leading-tight">CampuSync Enterprise Campus Network</p>
              <p className="text-xs text-slate-500">Office of Corporate Relations & Career Services</p>
            </div>
          </div>

          <p className="font-medium">Dear {recipientName},</p>

          <p className="leading-relaxed text-slate-700">
            {notification.message}
          </p>

          {notification.type === 'interview' && (
            <div className="p-4 bg-indigo-50/80 rounded-xl border border-indigo-100 space-y-2">
              <p className="text-xs font-bold text-indigo-950 uppercase tracking-wider">Interview Preparation Reminders</p>
              <ul className="text-xs text-indigo-900 space-y-1 list-disc list-inside">
                <li>Please join the virtual meeting room at least 5 minutes prior to the scheduled slot.</li>
                <li>Ensure stable internet connectivity and a quiet environment.</li>
                <li>Keep your updated resume and university ID card ready for verification.</li>
                <li>Direct questions or reschedule requests can be communicated via the Placement Cell.</li>
              </ul>
            </div>
          )}

          {notification.type === 'offer' && (
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
              <p className="text-xs font-bold text-emerald-950 uppercase tracking-wider">Institutional Offer Policy Notice</p>
              <p className="text-xs text-emerald-900 leading-relaxed">
                As per university placement regulations, accepting this offer will trigger the single-offer lockout policy for non-dream tier opportunities to ensure equitable placement distribution across all graduating cohorts.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <p>Best regards,</p>
            <p className="font-semibold text-slate-700">Placement & Career Development Cell</p>
            <p>University Administration Building, Wing B</p>
            <p className="text-[11px] text-slate-400">This is an automated system email. Please do not reply directly to this message.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="flex items-center gap-1.5 text-slate-500">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
            Automated Trigger: Real-Time Event Dispatch
          </span>
          <button
            onClick={onClose}
            id="dismiss-email-modal-btn"
            className="px-4 py-1.5 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-900 transition"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};

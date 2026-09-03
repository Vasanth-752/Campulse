import React, { useState } from 'react';
import { Clock, Calendar, AlertCircle, X, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Drive } from '../../types';

interface ExtendDeadlineModalProps {
  isOpen: boolean;
  onClose: () => void;
  drive: Drive;
}

export const ExtendDeadlineModal: React.FC<ExtendDeadlineModalProps> = ({
  isOpen,
  onClose,
  drive,
}) => {
  const { extendDriveDeadline } = useApp();

  const currentDeadlineDate = drive.deadline ? drive.deadline.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const [newDate, setNewDate] = useState(() => {
    const d = new Date(currentDeadlineDate);
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  });
  const [newTime, setNewTime] = useState('23:59');
  const [reason, setReason] = useState('Extended upon request by student placement cell to allow more candidates to apply.');

  if (!isOpen) return null;

  const handleQuickAddDays = (days: number) => {
    const base = new Date(currentDeadlineDate);
    base.setDate(base.getDate() + days);
    setNewDate(base.toISOString().slice(0, 10));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullIso = `${newDate}T${newTime || '23:59'}:00Z`;
    extendDriveDeadline(drive.id, fullIso, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="extend-deadline-modal-overlay">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" id="extend-deadline-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Extend Application Deadline</h3>
              <p className="text-xs text-slate-400 truncate max-w-[260px]">{drive.title}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-extend-deadline-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Current Application Deadline</span>
            </div>
            <p className="text-[11px] text-amber-800">
              {new Date(drive.deadline).toLocaleString(undefined, { 
                weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
              })}
            </p>
          </div>

          {/* Quick presets */}
          <div>
            <label className="block font-bold text-slate-600 uppercase text-[10px] tracking-wider mb-1.5">
              Quick Extension Presets
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickAddDays(2)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
              >
                +2 Days
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddDays(5)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
              >
                +5 Days
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddDays(7)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
              >
                +1 Week
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddDays(14)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
              >
                +2 Weeks
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                New Deadline Date *
              </label>
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                id="extend-deadline-new-date"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                New Deadline Time *
              </label>
              <input
                type="time"
                required
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                id="extend-deadline-new-time"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Extension Reason (Candidate Notification & Audit Trail)
            </label>
            <textarea
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Extended on request to accommodate additional university batches..."
              id="extend-deadline-reason"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-extend-deadline-btn"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold shadow-md shadow-amber-500/30 transition flex items-center space-x-1.5"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Confirm & Broadcast Extension</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { AlertTriangle, X, Ban, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Drive } from '../../types';

interface CancelDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  drive: Drive;
}

const COMMON_CANCELLATION_REASONS = [
  'Headcount / Hiring freeze enacted by corporate leadership',
  'All target positions filled via earlier campus rounds',
  'Rescheduled to subsequent academic semester / spring term',
  'Position profile or technical role specifications cancelled',
  'Academic calendar clash / exam scheduling conflicts',
];

export const CancelDriveModal: React.FC<CancelDriveModalProps> = ({
  isOpen,
  onClose,
  drive,
}) => {
  const { cancelDrive, applications } = useApp();
  const [reason, setReason] = useState(COMMON_CANCELLATION_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [confirmText, setConfirmText] = useState('');

  if (!isOpen) return null;

  const appliedCount = applications.filter(a => a.driveId === drive.id).length;
  const isCustom = reason === 'other';
  const finalReason = isCustom ? customReason : reason;

  const handleConfirmCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalReason.trim()) {
      alert('Please specify a reason for cancellation.');
      return;
    }
    cancelDrive(drive.id, finalReason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in" id="cancel-drive-modal-overlay">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-rose-200 overflow-hidden" id="cancel-drive-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-rose-950 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
              <Ban className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Cancel Campus Recruitment Drive</h3>
              <p className="text-xs text-rose-300 truncate max-w-[260px]">{drive.title}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-cancel-drive-btn"
            className="p-1 rounded-lg text-rose-300 hover:text-white hover:bg-rose-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleConfirmCancel} className="p-6 space-y-4 text-xs">
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-xs text-rose-800">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Drive Cancellation Warning</span>
            </div>
            <p className="text-[11px] text-rose-700">
              Cancelling this drive will immediately halt all interview rounds, mark the drive status as <strong>Cancelled</strong>, and notify <strong>{appliedCount} registered candidate(s)</strong>.
            </p>
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1.5">
              Cancellation Reason *
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              id="cancel-drive-reason-select"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none cursor-pointer"
            >
              {COMMON_CANCELLATION_REASONS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
              <option value="other">Custom reason...</option>
            </select>
          </div>

          {isCustom && (
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                Enter Custom Reason Details *
              </label>
              <textarea
                rows={2}
                required
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Explain why this campus drive is being cancelled..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
              Type <strong className="text-rose-600 font-mono">CANCEL</strong> to confirm
            </label>
            <input
              type="text"
              placeholder="CANCEL"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              id="cancel-drive-confirmation-input"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold uppercase tracking-widest text-rose-700 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
            >
              Keep Drive Active
            </button>
            <button
              type="submit"
              disabled={confirmText.trim().toUpperCase() !== 'CANCEL'}
              id="confirm-cancel-drive-btn"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-bold shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Cancel Entire Drive Process</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Award, DollarSign, Calendar, X, FileText, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Application } from '../../types';

interface IssueOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: Application | null;
}

export const IssueOfferModal: React.FC<IssueOfferModalProps> = ({
  isOpen,
  onClose,
  application,
}) => {
  const { issueOffer, drives } = useApp();

  const drive = application ? drives.find(d => d.id === application.driveId) : null;

  const [ctc, setCtc] = useState<number>(drive?.ctcOffered || 28.0);
  const [baseSalary, setBaseSalary] = useState<number>(drive?.baseSalary || 22.0);
  const [joiningDate, setJoiningDate] = useState(drive?.joiningDate || '2026-07-15');
  const [expiryDate, setExpiryDate] = useState(() => {
    const nextWeek = new Date(Date.now() + 7 * 86400000);
    return nextWeek.toISOString().slice(0, 10);
  });

  if (!isOpen || !application) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    issueOffer(
      application.id,
      Number(ctc),
      Number(baseSalary),
      joiningDate,
      `${expiryDate}T23:59:59Z`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="issue-offer-modal-overlay">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" id="issue-offer-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Issue Official Placement Offer</h3>
              <p className="text-xs text-slate-400">{application.studentName} ({application.studentRoll})</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-issue-offer-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900">
            <p className="font-bold text-xs">Candidate Cleared Interview Rounds</p>
            <p className="text-[11px] text-emerald-800 mt-0.5">
              Candidate: <strong>{application.studentName}</strong> ({application.studentBranch}, CGPA: {application.studentCgpa})
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Final CTC Package (LPA)
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={ctc}
                onChange={(e) => setCtc(parseFloat(e.target.value) || 0)}
                id="offer-ctc-input"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-600 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Base Component (LPA)
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={baseSalary}
                onChange={(e) => setBaseSalary(parseFloat(e.target.value) || 0)}
                id="offer-base-input"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Joining Date
              </label>
              <input
                type="date"
                required
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                id="offer-joining-date"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Response Expiry Date
              </label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                id="offer-expiry-date"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 text-[11px] space-y-1">
            <div className="flex items-center gap-1 font-semibold text-slate-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Automated PDF Offer Letter & Single-Offer Lockout policy generated
            </div>
            <p>
              Issuing this offer notifies the candidate and campus placement cell. Upon acceptance, institutional single-offer rules lock further standard drive applications.
            </p>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="confirm-issue-offer-btn"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/30"
            >
              Generate & Extend Offer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

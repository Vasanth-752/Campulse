import React, { useState } from 'react';
import { 
  Layers, Calendar, Clock, Plus, ArrowUp, ArrowDown, Ban, 
  CheckCircle2, AlertCircle, Edit3, Trash2, X, RefreshCw, 
  HelpCircle, ChevronRight, Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Drive, PipelineRoundConfig } from '../../types';

interface PipelineScheduleManagerProps {
  drive: Drive;
}

export const PipelineScheduleManager: React.FC<PipelineScheduleManagerProps> = ({ drive }) => {
  const { 
    switchPipelineRounds, 
    extendPipelineRound, 
    cancelPipelineRound, 
    updatePipelineRound,
    addPipelineRound,
    deletePipelineRound 
  } = useApp();

  // Active sub-modals state
  const [extendingRound, setExtendingRound] = useState<PipelineRoundConfig | null>(null);
  const [cancellingRound, setCancellingRound] = useState<PipelineRoundConfig | null>(null);
  const [editingRound, setEditingRound] = useState<PipelineRoundConfig | null>(null);
  const [isAddingRound, setIsAddingRound] = useState(false);

  // Extend form state
  const [extendDays, setExtendDays] = useState<number>(2);
  const [extendNewEndDate, setExtendNewEndDate] = useState<string>('');
  const [extendReason, setExtendReason] = useState('Extended testing window to accommodate candidate academic lab schedules.');

  // Cancel form state
  const [cancelReason, setCancelReason] = useState('Cancelled by recruiter. Candidates eligible will advance directly to the subsequent round.');

  // Add round form state
  const [newRoundName, setNewRoundName] = useState('Technical Interview 2');
  const [newRoundStartDate, setNewRoundStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [newRoundDuration, setNewRoundDuration] = useState<number>(2);
  const [newRoundMode, setNewRoundMode] = useState('Virtual 1-on-1 (Google Meet)');
  const [newRoundDescription, setNewRoundDescription] = useState('Coding & architecture evaluation');

  // Edit round form state
  const [editName, setEditName] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editDuration, setEditDuration] = useState(1);
  const [editMode, setEditMode] = useState('');
  const [editStatus, setEditStatus] = useState<PipelineRoundConfig['status']>('Upcoming');
  const [editDescription, setEditDescription] = useState('');

  const rounds = drive.pipelineRounds || [];

  // Helper to compute end date
  const computeEndDate = (start: string, duration: number): string => {
    if (!start) return '';
    try {
      const d = new Date(start);
      const days = Math.max(1, duration || 1);
      d.setDate(d.getDate() + (days - 1));
      return d.toISOString().split('T')[0];
    } catch {
      return start;
    }
  };

  const handleOpenExtend = (r: PipelineRoundConfig) => {
    setExtendingRound(r);
    setExtendDays(2);
    const computed = computeEndDate(r.endDate || r.startDate, 3);
    setExtendNewEndDate(computed);
  };

  const handleConfirmExtend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendingRound) return;
    extendPipelineRound(drive.id, extendingRound.id, Number(extendDays), extendReason, extendNewEndDate);
    setExtendingRound(null);
  };

  const handleConfirmCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancellingRound) return;
    cancelPipelineRound(drive.id, cancellingRound.id, cancelReason);
    setCancellingRound(null);
  };

  const handleOpenEdit = (r: PipelineRoundConfig) => {
    setEditingRound(r);
    setEditName(r.name);
    setEditStartDate(r.startDate);
    setEditDuration(r.durationDays);
    setEditMode(r.mode || '');
    setEditStatus(r.status);
    setEditDescription(r.description || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRound) return;
    const computedEnd = computeEndDate(editStartDate, editDuration);
    updatePipelineRound(drive.id, editingRound.id, {
      name: editName,
      startDate: editStartDate,
      durationDays: Number(editDuration) || 1,
      endDate: computedEnd,
      mode: editMode,
      status: editStatus,
      description: editDescription,
    });
    setEditingRound(null);
  };

  const handleConfirmAddRound = (e: React.FormEvent) => {
    e.preventDefault();
    const computedEnd = computeEndDate(newRoundStartDate, newRoundDuration);
    addPipelineRound(drive.id, {
      name: newRoundName,
      startDate: newRoundStartDate,
      durationDays: Number(newRoundDuration) || 1,
      endDate: computedEnd,
      status: 'Upcoming',
      mode: newRoundMode,
      description: newRoundDescription,
    });
    setIsAddingRound(false);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5" id="pipeline-schedule-manager-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Recruitment Pipeline Schedule & Process Controls
              </h3>
              <p className="text-xs text-slate-500">
                Configure, reorder, extend, or cancel any round at any time during this campus drive.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsAddingRound(true)}
          id="manager-add-round-btn"
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Pipeline Round</span>
        </button>
      </div>

      {/* Rounds List / Cards */}
      <div className="space-y-3" id="pipeline-rounds-list">
        {rounds.map((round, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === rounds.length - 1;
          const isCancelled = round.status === 'Cancelled';
          const isExtended = round.isExtended || round.status === 'Extended';
          const isActive = round.status === 'Active' || round.status === 'In Progress';
          const isCompleted = round.status === 'Completed';

          return (
            <div
              key={round.id}
              id={`pipeline-round-card-${round.id}`}
              className={`p-4 rounded-2xl border transition ${
                isCancelled 
                  ? 'bg-rose-50/40 border-rose-200 opacity-80' 
                  : isExtended 
                  ? 'bg-amber-50/30 border-amber-300 shadow-2xs'
                  : isActive
                  ? 'bg-indigo-50/40 border-indigo-300 ring-1 ring-indigo-400 shadow-2xs'
                  : isCompleted
                  ? 'bg-slate-50/70 border-slate-200'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                
                {/* Left info */}
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-xs ${
                      isCancelled ? 'bg-rose-200 text-rose-800' :
                      isActive ? 'bg-indigo-600 text-white' :
                      isCompleted ? 'bg-emerald-600 text-white' :
                      'bg-slate-200 text-slate-700'
                    }`}>
                      {round.roundNumber || idx + 1}
                    </span>

                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {round.name}
                    </h4>

                    {/* Status Badge */}
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isCancelled ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                      isExtended ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      isActive ? 'bg-indigo-100 text-indigo-800 border border-indigo-300' :
                      isCompleted ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                      'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      {round.status}
                    </span>

                    {/* Duration badge */}
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-bold rounded-lg flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{round.durationDays} {round.durationDays === 1 ? 'Day' : 'Days'} Window</span>
                    </span>

                    {round.mode && (
                      <span className="text-xs text-slate-500 font-medium">
                        • {round.mode}
                      </span>
                    )}
                  </div>

                  {/* Dates & Schedule */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Schedule: <strong>{round.startDate}</strong></span>
                      <span>→</span>
                      <strong className={isExtended ? 'text-amber-700' : 'text-slate-900'}>
                        {round.endDate}
                      </strong>
                    </div>

                    {isExtended && (
                      <span className="text-[11px] text-amber-700 font-medium bg-amber-100/80 px-2 py-0.5 rounded-md">
                        Extended by +{round.extendedByDays || 1} day(s)
                      </span>
                    )}

                    {round.description && (
                      <span className="text-slate-500 text-[11px] italic">
                        "{round.description}"
                      </span>
                    )}
                  </div>

                  {/* Reason Notice if Extended or Cancelled */}
                  {isCancelled && round.cancelledReason && (
                    <div className="p-2 bg-rose-100/80 rounded-xl text-[11px] text-rose-900 flex items-center space-x-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                      <span><strong>Cancellation Note:</strong> {round.cancelledReason}</span>
                    </div>
                  )}

                  {isExtended && round.extensionReason && (
                    <div className="p-2 bg-amber-100/80 rounded-xl text-[11px] text-amber-900 flex items-center space-x-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span><strong>Extension Reason:</strong> {round.extensionReason}</span>
                    </div>
                  )}
                </div>

                {/* Right Actions: Reorder, Extend, Cancel, Edit */}
                <div className="flex items-center space-x-1.5 shrink-0 self-end lg:self-center flex-wrap">
                  {/* Switch / Reorder buttons */}
                  <div className="flex items-center bg-slate-100 p-1 rounded-xl space-x-0.5 border border-slate-200">
                    <button
                      onClick={() => switchPipelineRounds(drive.id, idx, idx - 1)}
                      disabled={isFirst}
                      title="Move Round Earlier (Switch Position)"
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition text-xs font-semibold flex items-center gap-1"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline text-[11px]">Up</span>
                    </button>
                    <button
                      onClick={() => switchPipelineRounds(drive.id, idx, idx + 1)}
                      disabled={isLast}
                      title="Move Round Later (Switch Position)"
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition text-xs font-semibold flex items-center gap-1"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline text-[11px]">Down</span>
                    </button>
                  </div>

                  {/* Extend Round Button */}
                  {!isCancelled && (
                    <button
                      onClick={() => handleOpenExtend(round)}
                      id={`extend-round-btn-${round.id}`}
                      className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-bold border border-amber-200 transition flex items-center space-x-1"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Extend (+Days)</span>
                    </button>
                  )}

                  {/* Edit Round Button */}
                  <button
                    onClick={() => handleOpenEdit(round)}
                    id={`edit-round-btn-${round.id}`}
                    className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition text-xs font-semibold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>

                  {/* Cancel Round Button */}
                  {!isCancelled ? (
                    <button
                      onClick={() => setCancellingRound(round)}
                      id={`cancel-round-btn-${round.id}`}
                      className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold border border-rose-200 transition flex items-center space-x-1"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Cancel Round</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => updatePipelineRound(drive.id, round.id, { status: 'Upcoming' })}
                      className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-xs font-bold border border-emerald-200 transition flex items-center space-x-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reactivate</span>
                    </button>
                  )}

                  {/* Delete Round if more than 1 */}
                  {rounds.length > 1 && (
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to permanently delete "${round.name}"?`)) {
                          deletePipelineRound(drive.id, round.id);
                        }
                      }}
                      title="Delete Round"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* EXTEND ROUND MODAL */}
      {extendingRound && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold">Extend {extendingRound.name}</h3>
              </div>
              <button onClick={() => setExtendingRound(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmExtend} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900">
                <p className="text-[11px]">Current Window: <strong>{extendingRound.startDate}</strong> to <strong>{extendingRound.endDate}</strong> ({extendingRound.durationDays} days)</p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Add Additional Days (1 - n days)
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    required
                    value={extendDays}
                    onChange={(e) => {
                      const days = parseInt(e.target.value) || 1;
                      setExtendDays(days);
                      const baseEnd = extendingRound.endDate || extendingRound.startDate;
                      const next = computeEndDate(baseEnd, days + 1);
                      setExtendNewEndDate(next);
                    }}
                    className="w-24 p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-amber-600 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                  <span className="text-slate-600 font-medium">Extra Days Window</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  New Extended End Date
                </label>
                <input
                  type="date"
                  required
                  value={extendNewEndDate}
                  onChange={(e) => setExtendNewEndDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Reason for Extension (Broadcast to candidates)
                </label>
                <textarea
                  rows={2}
                  required
                  value={extendReason}
                  onChange={(e) => setExtendReason(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setExtendingRound(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold"
                >
                  Confirm Round Extension
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANCEL ROUND MODAL */}
      {cancellingRound && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-rose-200 overflow-hidden">
            <div className="px-6 py-4 bg-rose-950 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Ban className="w-4 h-4 text-rose-400" />
                <h3 className="text-sm font-semibold">Cancel {cancellingRound.name}</h3>
              </div>
              <button onClick={() => setCancellingRound(null)} className="text-rose-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmCancel} className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900">
                <p className="font-bold">Are you sure you want to cancel this round?</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Candidates waiting in or cleared for this round can be bypassed directly to the next stage.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Reason for Round Cancellation *
                </label>
                <textarea
                  rows={3}
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setCancellingRound(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                >
                  Keep Round
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold"
                >
                  Cancel Round Process
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ROUND MODAL */}
      {editingRound && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-semibold">Edit Round Specifications</h3>
              </div>
              <button onClick={() => setEditingRound(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Round Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Round Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Active">Active</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Extended">Extended</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Duration (1 - n days) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={editDuration}
                    onChange={(e) => setEditDuration(parseInt(e.target.value) || 1)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Assessment / Meeting Mode
                </label>
                <input
                  type="text"
                  value={editMode}
                  onChange={(e) => setEditMode(e.target.value)}
                  placeholder="e.g. Virtual Google Meet / Campus Assessment Lab"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Short Instructions / Description
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingRound(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold"
                >
                  Save Round Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD NEW ROUND MODAL */}
      {isAddingRound && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-semibold">Add New Pipeline Round</h3>
              </div>
              <button onClick={() => setIsAddingRound(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmAddRound} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Round Name *
                </label>
                <input
                  type="text"
                  required
                  value={newRoundName}
                  onChange={(e) => setNewRoundName(e.target.value)}
                  placeholder="e.g. Live System Design Round"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newRoundStartDate}
                    onChange={(e) => setNewRoundStartDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Duration (1 - n days) *
                  </label>
                  <div className="flex items-center space-x-1.5">
                    <input
                      type="number"
                      min="1"
                      max="60"
                      required
                      value={newRoundDuration}
                      onChange={(e) => setNewRoundDuration(parseInt(e.target.value) || 1)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-indigo-600"
                    />
                    <span className="text-slate-500 font-medium">Days</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Mode / Platform
                </label>
                <input
                  type="text"
                  value={newRoundMode}
                  onChange={(e) => setNewRoundMode(e.target.value)}
                  placeholder="e.g. Virtual 1-on-1 (Google Meet)"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Round Description & Guidelines
                </label>
                <textarea
                  rows={2}
                  value={newRoundDescription}
                  onChange={(e) => setNewRoundDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddingRound(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold"
                >
                  Insert Round into Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

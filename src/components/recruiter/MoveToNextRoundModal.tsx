import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, ArrowRight, Calendar, Clock, Video, User, CheckCircle2, 
  Sparkles, Award, Users, ChevronRight, AlertCircle, Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Application, Drive, RoundType } from '../../types';

interface MoveToNextRoundModalProps {
  isOpen: boolean;
  onClose: () => void;
  applications: Application[]; // Support 1 or multiple candidates
  drive: Drive;
  currentRoundName?: string;
  onSuccess?: (msg: string) => void;
}

export const MoveToNextRoundModal: React.FC<MoveToNextRoundModalProps> = ({
  isOpen,
  onClose,
  applications,
  drive,
  currentRoundName,
  onSuccess,
}) => {
  const { advanceCandidateToNextRound, advanceMultipleCandidatesToNextRound, currentUser } = useApp();

  const driveRounds: string[] = useMemo(() => {
    return drive.rounds && drive.rounds.length > 0
      ? drive.rounds
      : ['Online Assessment', 'Technical Interview', 'HR Interview'];
  }, [drive]);

  // Determine current round index from candidate or props
  const firstApp = applications[0];
  const detectedCurrentRound = currentRoundName || firstApp?.currentRoundName || (
    firstApp?.rounds && firstApp.rounds.length > 0 
      ? firstApp.rounds[firstApp.rounds.length - 1].roundType 
      : driveRounds[0]
  );

  const currentRoundIdx = driveRounds.indexOf(detectedCurrentRound);
  const defaultNextIdx = currentRoundIdx >= 0 && currentRoundIdx < driveRounds.length - 1 
    ? currentRoundIdx + 1 
    : -1; // -1 means final stage reached (shortlist)

  const defaultNextRoundName = defaultNextIdx >= 0 ? driveRounds[defaultNextIdx] : 'Shortlist / Completed All Rounds';

  const [targetRound, setTargetRound] = useState<string>(defaultNextRoundName);
  const [scheduledAt, setScheduledAt] = useState(() => {
    const defaultDate = new Date(Date.now() + 86400000 * 2); // 2 days later
    defaultDate.setHours(11, 0, 0, 0);
    return defaultDate.toISOString().slice(0, 16);
  });
  const [interviewerName, setInterviewerName] = useState(() => {
    if (defaultNextRoundName.toLowerCase().includes('hr')) {
      return 'Campus Talent Acquisition Team';
    }
    if (defaultNextRoundName.toLowerCase().includes('tech') || defaultNextRoundName.toLowerCase().includes('l1') || defaultNextRoundName.toLowerCase().includes('l2')) {
      return 'Senior Engineering Interview Panel';
    }
    return currentUser.name || 'Hiring Panel Lead';
  });
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/ais-interview-sync');
  const [advanceMode, setAdvanceMode] = useState<'schedule' | 'instant'>('schedule');
  const [evaluationFeedback, setEvaluationFeedback] = useState('Candidate successfully cleared earlier assessment/interview evaluation.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTargetRound(defaultNextRoundName);
    }
  }, [isOpen, defaultNextRoundName]);

  if (!isOpen || applications.length === 0) return null;

  const isMultiple = applications.length > 1;
  const isFinalRoundSelection = targetRound === 'Shortlist / Completed All Rounds' || targetRound.toLowerCase().includes('shortlist') || (defaultNextIdx === -1 && targetRound === defaultNextRoundName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isMultiple) {
        // Bulk move
        const appIds = applications.map(a => a.id);
        const resolvedTarget = isFinalRoundSelection ? undefined : targetRound;
        const res = advanceMultipleCandidatesToNextRound(appIds, resolvedTarget);
        if (onSuccess) onSuccess(res.message);
      } else {
        // Single candidate move
        const resolvedTarget = isFinalRoundSelection ? undefined : targetRound;
        const res = advanceCandidateToNextRound(firstApp.id, resolvedTarget, {
          scheduledAt: new Date(scheduledAt).toISOString(),
          interviewerName,
          meetingLink,
          feedback: evaluationFeedback,
          rating: 5,
          instantCleared: advanceMode === 'instant',
        });
        if (onSuccess) onSuccess(res.message);
      }

      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="move-next-round-modal-overlay">
      <div 
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-scale-up"
        id="move-next-round-modal-content"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/80 border border-indigo-400/40 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {isMultiple ? <Users className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-white">
                  {isMultiple ? `Move ${applications.length} Candidates to Next Round` : `Move Candidate to Next Round`}
                </h3>
              </div>
              <p className="text-xs text-slate-300">
                {drive.title} • {drive.companyName}
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            id="close-move-round-modal-btn"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto text-xs text-slate-700 flex-1">
          
          {/* Candidate Badge / Summary */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              {isMultiple ? `Selected Candidates (${applications.length})` : 'Candidate to Advance'}
            </span>
            
            {isMultiple ? (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-white rounded-xl border border-slate-200">
                {applications.map(app => (
                  <span key={app.id} className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1">
                    <span>{app.studentName}</span>
                    <span className="text-[10px] text-slate-500 font-mono">({app.studentRoll})</span>
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
                    {firstApp?.studentName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{firstApp?.studentName}</h4>
                    <p className="text-[11px] text-slate-500 font-mono">{firstApp?.studentRoll} • {firstApp?.studentBranch}</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md font-semibold text-[11px]">
                  CGPA: {firstApp?.studentCgpa}
                </span>
              </div>
            )}
          </div>

          {/* Pipeline Stage Transition Visualizer */}
          <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider">
                Recruitment Stage Progression
              </span>
              <span className="text-[11px] text-indigo-600 font-medium">
                {driveRounds.length} Total Drive Rounds
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {driveRounds.map((round, idx) => {
                const isCurrent = round === detectedCurrentRound;
                const isTarget = round === targetRound;
                const isPassed = idx < currentRoundIdx;

                return (
                  <React.Fragment key={round}>
                    <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition ${
                      isTarget 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs' 
                        : isCurrent 
                        ? 'bg-amber-100 text-amber-900 border-amber-300' 
                        : isPassed 
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}>
                      {isPassed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      {isCurrent && <Clock className="w-3.5 h-3.5 text-amber-600" />}
                      {isTarget && <ArrowRight className="w-3.5 h-3.5 text-white" />}
                      <span>{idx + 1}. {round}</span>
                    </div>

                    {idx < driveRounds.length - 1 && (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
                    )}
                  </React.Fragment>
                );
              })}

              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />

              <div className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition ${
                isFinalRoundSelection 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' 
                  : 'bg-white text-slate-500 border-slate-200'
              }`}>
                <Award className="w-3.5 h-3.5 text-emerald-500" />
                <span>Shortlist / Offer</span>
              </div>
            </div>
          </div>

          {/* Form Control: Target Round Selection */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              Select Target Destination Stage <span className="text-rose-500">*</span>
            </label>
            <select
              value={targetRound}
              onChange={(e) => setTargetRound(e.target.value)}
              id="select-target-next-round"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-bold text-slate-900 text-xs"
            >
              {driveRounds.map((round, idx) => (
                <option key={round} value={round}>
                  Round {idx + 1}: {round} {idx === defaultNextIdx ? '(Recommended Next Stage)' : ''}
                </option>
              ))}
              <option value="Shortlist / Completed All Rounds">
                🏆 Complete All Rounds & Move to Shortlisted (Offer Ready)
              </option>
            </select>
          </div>

          {/* Advance Type Toggle: Schedule Slot vs Fast-Track Instant */}
          {!isFinalRoundSelection && (
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                Advancement Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdvanceMode('schedule')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold text-left flex items-start space-x-2 transition ${
                    advanceMode === 'schedule'
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Calendar className="w-4 h-4 mt-0.5 text-indigo-600 shrink-0" />
                  <div>
                    <span className="block font-bold">Schedule Interview Slot</span>
                    <span className="text-[10px] opacity-75">Assign date, panel, and virtual meeting link</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAdvanceMode('instant')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold text-left flex items-start space-x-2 transition ${
                    advanceMode === 'instant'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="block font-bold">Fast-Track / Pre-Cleared</span>
                    <span className="text-[10px] opacity-75">Advance immediately as qualified</span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Interview Details (If Scheduling) */}
          {!isFinalRoundSelection && advanceMode === 'schedule' && (
            <div className="space-y-3.5 pt-2 border-t border-slate-100">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[10px]">
                  Scheduled Date & Time Slot
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    id="next-round-datetime-input"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-semibold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[10px]">
                    Interviewer / Panel Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={interviewerName}
                      onChange={(e) => setInterviewerName(e.target.value)}
                      id="next-round-interviewer-input"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[10px]">
                    Virtual Meeting / Assessment Link
                  </label>
                  <div className="relative">
                    <Video className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      required
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      id="next-round-meeting-url-input"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Feedback / Note */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[10px]">
              Evaluation Clearance Note / Feedback
            </label>
            <textarea
              rows={2}
              value={evaluationFeedback}
              onChange={(e) => setEvaluationFeedback(e.target.value)}
              placeholder="Enter notes on candidate performance..."
              id="next-round-feedback-input"
              className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
            />
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-900 text-[11px] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Moving {isMultiple ? `${applications.length} candidates` : applications[0]?.studentName} will instantly update their candidate portal, send an automated status notification, and sync the evaluation logs.
            </span>
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-semibold text-xs transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              id="confirm-advance-candidate-btn"
              className={`px-5 py-2.5 rounded-xl font-bold shadow-md transition flex items-center space-x-1.5 text-white ${
                isFinalRoundSelection
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30'
              }`}
            >
              {isFinalRoundSelection ? <Award className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              <span>
                {isFinalRoundSelection
                  ? isMultiple
                    ? `Shortlist ${applications.length} Candidates (Offer Ready)`
                    : `Shortlist Candidate (Offer Ready)`
                  : isMultiple 
                    ? `Advance ${applications.length} Candidates to ${targetRound}` 
                    : `Advance to ${targetRound}`}
              </span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

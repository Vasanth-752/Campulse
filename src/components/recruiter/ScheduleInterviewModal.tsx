import React, { useState } from 'react';
import { Calendar, Clock, MapPin, X, Video, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Application, RoundType } from '../../types';

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: Application | null;
}

export const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({
  isOpen,
  onClose,
  application,
}) => {
  const { scheduleInterview, currentUser } = useApp();

  const [roundType, setRoundType] = useState<RoundType>('Technical Interview 1');
  const [scheduledAt, setScheduledAt] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    tomorrow.setHours(14, 0, 0, 0);
    return tomorrow.toISOString().slice(0, 16);
  });
  const [interviewerName, setInterviewerName] = useState(currentUser.name || 'Technical Lead');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/ais-interview-sync');

  if (!isOpen || !application) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scheduleInterview(
      application.id,
      roundType,
      new Date(scheduledAt).toISOString(),
      interviewerName,
      meetingLink
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="schedule-interview-modal-overlay">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" id="schedule-interview-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Schedule Candidate Interview</h3>
              <p className="text-xs text-slate-400">{application.studentName} ({application.studentRoll})</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-schedule-modal-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Select Round Stage
            </label>
            <select
              value={roundType}
              onChange={(e) => setRoundType(e.target.value as RoundType)}
              id="select-round-type"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-semibold text-slate-800"
            >
              <option value="Online Assessment">Round 1: Online Assessment</option>
              <option value="Technical Interview 1">Round 2: Technical Interview 1</option>
              <option value="Technical Interview 2">Round 3: Technical Interview 2</option>
              <option value="System Design">Round: System Design & Architecture</option>
              <option value="Managerial Round">Round: Managerial Discussion</option>
              <option value="HR / Behavioral">Round: HR & Culture Fit</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Interview Date & Slot (Local Time)
            </label>
            <input
              type="datetime-local"
              required
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              id="interview-datetime-input"
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Interviewer Name / Panel Lead
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={interviewerName}
                onChange={(e) => setInterviewerName(e.target.value)}
                id="interviewer-name-input"
                className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Meeting Video Link (Google Meet / Zoom / MS Teams)
            </label>
            <div className="relative">
              <Video className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="url"
                required
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                id="meeting-url-input"
                className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-slate-600 text-[11px]">
            Candidate will immediately receive a real-time in-app notification, simulated automated email reminder, and Google/Outlook calendar synchronization options.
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
              id="confirm-schedule-btn"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md shadow-indigo-600/30"
            >
              Confirm Interview Slot
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

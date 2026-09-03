import React from 'react';
import { Calendar, Clock, MapPin, X, ExternalLink, Download, Check } from 'lucide-react';
import { InterviewRound } from '../../types';
import { useApp } from '../../context/AppContext';

interface CalendarExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  round: InterviewRound | null;
  companyName: string;
  driveTitle: string;
}

export const CalendarExportModal: React.FC<CalendarExportModalProps> = ({
  isOpen,
  onClose,
  round,
  companyName,
  driveTitle,
}) => {
  const { getGoogleCalendarUrl, getOutlookCalendarUrl, downloadIcsFile } = useApp();

  if (!isOpen || !round) return null;

  const eventTitle = `Interview: ${companyName} - ${round.roundType}`;
  const eventDesc = `Campus Placement Interview for ${driveTitle} with ${companyName}.\nInterviewer: ${round.interviewerName}\nRound: ${round.roundType} (Round ${round.roundNumber})\nMeeting URL: ${round.meetingLink || 'Campus Placement Cell Room 302'}`;
  const location = round.meetingLink || 'Placement Cell Virtual Room';

  const handleDownloadIcs = () => {
    downloadIcsFile(eventTitle, eventDesc, round.scheduledAt, round.durationMinutes, location);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="calendar-export-modal-overlay">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" id="calendar-export-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Sync Interview to Calendar</h3>
              <p className="text-xs text-slate-400">External Calendar Integration</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-calendar-modal-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Event Preview Card */}
        <div className="p-6 space-y-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <div className="flex items-start justify-between">
              <h4 className="font-semibold text-slate-900 text-sm leading-tight">{eventTitle}</h4>
              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-200">
                {round.durationMinutes} mins
              </span>
            </div>
            <div className="flex items-center text-xs text-slate-600 gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{new Date(round.scheduledAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}</span>
            </div>
            <div className="flex items-center text-xs text-slate-600 gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{location}</span>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Export this schedule into your preferred calendar service. Automatic reminders will notify you 15 minutes before the round begins.
          </p>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2">
            <a
              href={getGoogleCalendarUrl(eventTitle, eventDesc, round.scheduledAt, round.durationMinutes, location)}
              target="_blank"
              rel="noopener noreferrer"
              id="google-calendar-sync-link"
              className="w-full flex items-center justify-between px-4 py-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl font-medium text-xs border border-blue-200 transition"
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                </svg>
                Add to Google Calendar
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            id="close-cal-modal-footer-btn"
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

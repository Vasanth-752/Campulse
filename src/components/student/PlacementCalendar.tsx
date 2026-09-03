import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, Clock, MapPin, ChevronLeft, ChevronRight, 
  CheckCircle2, AlertCircle, Sparkles, Filter, Search, Video, 
  ExternalLink, FileText, Award, Layers, Bot, Zap, ArrowRight, X,
  CalendarDays, List, CalendarRange, ShieldCheck, CheckSquare, Bell
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Student, Application, Drive, Offer, InterviewRound } from '../../types';

export type CalendarFilterType = 'all' | 'assessments' | 'interviews' | 'applications' | 'deadlines' | 'offers';
export type CalendarViewMode = 'month' | 'week' | 'agenda';

export interface CalendarEvent {
  id: string;
  type: 'assessment' | 'interview' | 'application' | 'deadline' | 'offer';
  title: string;
  subtitle: string;
  companyName: string;
  companyLogo?: string;
  companyTier?: string;
  date: Date;
  dateStr: string; // YYYY-MM-DD
  timeStr: string;
  durationMinutes?: number;
  locationOrLink?: string;
  status: string;
  roundNumber?: number;
  interviewerName?: string;
  matchScore?: number;
  ctc?: number;
  applicationId?: string;
  driveId?: string;
  round?: InterviewRound;
}

interface PlacementCalendarProps {
  student: Student;
  onNavigateToApplications?: () => void;
  onNavigateToOffers?: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const PlacementCalendar: React.FC<PlacementCalendarProps> = ({
  student,
  onNavigateToApplications,
  onNavigateToOffers
}) => {
  const { applications, drives, offers, getGoogleCalendarUrl } = useApp();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [filterType, setFilterType] = useState<CalendarFilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  // Student applications & offers
  const myApplications = useMemo(() => {
    return applications.filter(a => a.studentId === student.id);
  }, [applications, student.id]);

  const myOffers = useMemo(() => {
    return offers.filter(o => o.studentId === student.id);
  }, [offers, student.id]);

  // Aggregate all events automatically from applications, drives, and offers
  const allEvents = useMemo(() => {
    const events: CalendarEvent[] = [];

    // 1. Applications & their auto-scheduled rounds
    myApplications.forEach(app => {
      const drive = drives.find(d => d.id === app.driveId);

      // Application milestone event
      if (app.appliedAt) {
        const appDate = new Date(app.appliedAt);
        events.push({
          id: `app-event-${app.id}`,
          type: 'application',
          title: `Application Logged: ${app.companyName}`,
          subtitle: `${app.driveTitle} • Match: ${app.matchScore}%`,
          companyName: app.companyName,
          companyLogo: drive?.companyLogo,
          companyTier: drive?.companyTier,
          date: appDate,
          dateStr: appDate.toISOString().split('T')[0],
          timeStr: appDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: app.status,
          matchScore: app.matchScore,
          ctc: drive?.ctcOffered,
          applicationId: app.id,
          driveId: app.driveId,
        });
      }

      // Interview & Online Assessment rounds
      if (app.rounds && app.rounds.length > 0) {
        app.rounds.forEach(round => {
          if (round.scheduledAt) {
            const roundDate = new Date(round.scheduledAt);
            const isAssessment = round.roundType.toLowerCase().includes('assessment') || 
                                round.roundType.toLowerCase().includes('oa') || 
                                round.roundType.toLowerCase().includes('test');

            events.push({
              id: `round-event-${round.id}`,
              type: isAssessment ? 'assessment' : 'interview',
              title: `${round.roundType} (Round ${round.roundNumber})`,
              subtitle: `${app.companyName} • ${app.driveTitle}`,
              companyName: app.companyName,
              companyLogo: drive?.companyLogo,
              companyTier: drive?.companyTier,
              date: roundDate,
              dateStr: roundDate.toISOString().split('T')[0],
              timeStr: roundDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              durationMinutes: round.durationMinutes,
              locationOrLink: round.meetingLink || (isAssessment ? 'Automated Campus OA Portal' : 'Placement Cell Room 302'),
              status: round.status,
              roundNumber: round.roundNumber,
              interviewerName: round.interviewerName,
              ctc: drive?.ctcOffered,
              applicationId: app.id,
              driveId: app.driveId,
              round: round,
            });
          }
        });
      }
    });

    // 2. Drive deadlines for applied or active drives
    myApplications.forEach(app => {
      const drive = drives.find(d => d.id === app.driveId);
      if (drive && drive.deadline) {
        const deadlineDate = new Date(drive.deadline);
        events.push({
          id: `deadline-event-${drive.id}`,
          type: 'deadline',
          title: `Drive Registration Deadline: ${drive.companyName}`,
          subtitle: `${drive.title} (${drive.ctcOffered} LPA)`,
          companyName: drive.companyName,
          companyLogo: drive.companyLogo,
          companyTier: drive.companyTier,
          date: deadlineDate,
          dateStr: deadlineDate.toISOString().split('T')[0],
          timeStr: deadlineDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: drive.status,
          ctc: drive.ctcOffered,
          driveId: drive.id,
        });
      }
    });

    // 3. Offer acceptance deadlines
    myOffers.forEach(offer => {
      if (offer.expiryDate) {
        const expiryDate = new Date(offer.expiryDate);
        events.push({
          id: `offer-event-${offer.id}`,
          type: 'offer',
          title: `Offer Acceptance Expiry: ${offer.companyName}`,
          subtitle: `${offer.driveTitle} • ${offer.ctcFinal} LPA Package`,
          companyName: offer.companyName,
          date: expiryDate,
          dateStr: expiryDate.toISOString().split('T')[0],
          timeStr: expiryDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: offer.acceptanceStatus,
          ctc: offer.ctcFinal,
        });
      }
    });

    // Sort chronologically
    return events.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [myApplications, drives, myOffers]);

  // Filter events
  const filteredEvents = useMemo(() => {
    return allEvents.filter(ev => {
      // Type filter
      if (filterType === 'assessments' && ev.type !== 'assessment') return false;
      if (filterType === 'interviews' && ev.type !== 'interview') return false;
      if (filterType === 'applications' && ev.type !== 'application') return false;
      if (filterType === 'deadlines' && ev.type !== 'deadline') return false;
      if (filterType === 'offers' && ev.type !== 'offer') return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches = ev.title.toLowerCase().includes(q) ||
          ev.subtitle.toLowerCase().includes(q) ||
          ev.companyName.toLowerCase().includes(q) ||
          ev.status.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [allEvents, filterType, searchQuery]);

  // Month grid helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate();
  };

  // Events on selected day
  const selectedDayEvents = useMemo(() => {
    return filteredEvents.filter(ev => isSameDay(ev.date, selectedDate));
  }, [filteredEvents, selectedDate]);

  // Badge / color styles per event type
  const getEventBadgeStyle = (type: CalendarEvent['type'], status?: string) => {
    switch (type) {
      case 'assessment':
        return {
          bg: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200',
          dot: 'bg-indigo-600',
          tag: 'Online Assessment',
          tagBg: 'bg-indigo-100 text-indigo-800'
        };
      case 'interview':
        return {
          bg: status === 'Cleared' 
            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200' 
            : status === 'Eliminated' 
            ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200' 
            : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200',
          dot: status === 'Cleared' ? 'bg-emerald-600' : 'bg-purple-600',
          tag: 'Interview Round',
          tagBg: 'bg-purple-100 text-purple-800'
        };
      case 'application':
        return {
          bg: 'bg-cyan-50 hover:bg-cyan-100 text-cyan-700 border-cyan-200',
          dot: 'bg-cyan-600',
          tag: 'Applied',
          tagBg: 'bg-cyan-100 text-cyan-800'
        };
      case 'deadline':
        return {
          bg: 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200',
          dot: 'bg-amber-600',
          tag: 'Deadline',
          tagBg: 'bg-amber-100 text-amber-800'
        };
      case 'offer':
        return {
          bg: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200',
          dot: 'bg-emerald-600',
          tag: 'Offer Expiry',
          tagBg: 'bg-emerald-100 text-emerald-800'
        };
    }
  };

  // Stats calculation
  const upcomingAssessmentsCount = allEvents.filter(e => e.type === 'assessment' && e.date >= new Date()).length;
  const upcomingInterviewsCount = allEvents.filter(e => e.type === 'interview' && e.date >= new Date()).length;
  const totalApplicationsCount = myApplications.length;
  const clearedRoundsCount = allEvents.filter(e => e.status === 'Cleared').length;

  return (
    <div className="space-y-6 animate-fade-in" id="in-built-placement-calendar">
      
      {/* Top Banner with Auto-Sync Highlight */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl text-white p-6 shadow-xl border border-slate-800 relative overflow-hidden" id="calendar-header-banner">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0 shadow-inner">
              <CalendarIcon className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold tracking-tight text-white">Campus Placement & Interview Calendar</h2>
                <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full border border-emerald-400/30 flex items-center gap-1.5 animate-pulse">
                  <Zap className="w-3 h-3 text-emerald-400" />
                  Auto-Sync Active
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                Whenever you apply for a recruitment drive, your <strong>Online Assessment</strong> and upcoming <strong>technical interview rounds</strong> are automatically populated and tracked in real time.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={goToToday}
              id="calendar-today-btn"
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
            >
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>Jump to Today</span>
            </button>
            <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setViewMode('month')}
                id="view-mode-month-btn"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                  viewMode === 'month' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Month</span>
              </button>
              <button
                onClick={() => setViewMode('agenda')}
                id="view-mode-agenda-btn"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                  viewMode === 'agenda' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Schedule List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick KPI Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Active Applied</span>
              <span className="text-base font-extrabold text-white">{totalApplicationsCount} Drives</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Scheduled OAs</span>
              <span className="text-base font-extrabold text-indigo-300">{upcomingAssessmentsCount} Tests</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Interviews</span>
              <span className="text-base font-extrabold text-purple-300">{upcomingInterviewsCount} Rounds</span>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Rounds Cleared</span>
              <span className="text-base font-extrabold text-emerald-400">{clearedRoundsCount} Success</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4" id="calendar-filter-bar">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setFilterType('all')}
            id="filter-cal-all"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterType === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            All Events ({allEvents.length})
          </button>
          <button
            onClick={() => setFilterType('assessments')}
            id="filter-cal-assessments"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              filterType === 'assessments'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            <span>Online Assessments</span>
          </button>
          <button
            onClick={() => setFilterType('interviews')}
            id="filter-cal-interviews"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              filterType === 'interviews'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-purple-50 hover:bg-purple-100 text-purple-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-500"></span>
            <span>Interviews</span>
          </button>
          <button
            onClick={() => setFilterType('applications')}
            id="filter-cal-applications"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              filterType === 'applications'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
            <span>Applications</span>
          </button>
          <button
            onClick={() => setFilterType('deadlines')}
            id="filter-cal-deadlines"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              filterType === 'deadlines'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Deadlines</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search calendar events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="calendar-search-input"
            className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none w-full sm:w-60 shadow-2xs"
          />
        </div>
      </div>

      {/* MAIN CALENDAR DISPLAY */}
      {viewMode === 'month' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="calendar-month-grid-view">
          
          {/* Month Calendar Grid (Left 2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            {/* Month Nav Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  {MONTH_NAMES[month]} {year}
                </h3>
                <span className="text-xs text-slate-400 font-medium">
                  • {filteredEvents.filter(e => e.date.getMonth() === month && e.date.getFullYear() === year).length} events this month
                </span>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  onClick={prevMonth}
                  id="calendar-prev-month-btn"
                  className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition border border-slate-200"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextMonth}
                  id="calendar-next-month-btn"
                  className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition border border-slate-200"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days Header */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] text-slate-500 uppercase tracking-wider py-1 border-b border-slate-100">
              {DAY_NAMES.map(day => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days Matrix */}
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {/* Previous Month trailing days */}
              {Array.from({ length: firstDayIndex }).map((_, i) => {
                const dayNum = prevMonthDays - firstDayIndex + i + 1;
                return (
                  <div
                    key={`prev-${i}`}
                    className="min-h-[80px] sm:min-h-[96px] p-1.5 rounded-2xl bg-slate-50/50 border border-slate-100 text-slate-300 text-xs font-medium select-none"
                  >
                    <span>{dayNum}</span>
                  </div>
                );
              })}

              {/* Current Month Days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const thisDate = new Date(year, month, dayNum);
                const isToday = isSameDay(thisDate, new Date());
                const isSelected = isSameDay(thisDate, selectedDate);
                const dayEvents = filteredEvents.filter(ev => isSameDay(ev.date, thisDate));

                return (
                  <div
                    key={`curr-${dayNum}`}
                    onClick={() => setSelectedDate(thisDate)}
                    id={`calendar-day-cell-${year}-${month + 1}-${dayNum}`}
                    className={`min-h-[80px] sm:min-h-[96px] p-1.5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/40 shadow-xs ring-2 ring-indigo-500/20'
                        : isToday
                        ? 'border-indigo-300 bg-indigo-50/20'
                        : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50/60'
                    }`}
                  >
                    {/* Date Number header */}
                    <div className="flex items-center justify-between">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isToday
                          ? 'bg-indigo-600 text-white'
                          : isSelected
                          ? 'bg-indigo-200 text-indigo-900 font-extrabold'
                          : 'text-slate-800'
                      }`}>
                        {dayNum}
                      </span>

                      {dayEvents.length > 0 && (
                        <span className="text-[10px] font-bold text-slate-400 px-1 bg-slate-100 rounded-md">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    {/* Events pills in cell */}
                    <div className="space-y-1 mt-1 overflow-hidden">
                      {dayEvents.slice(0, 2).map(ev => {
                        const style = getEventBadgeStyle(ev.type, ev.status);
                        return (
                          <div
                            key={ev.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDate(thisDate);
                              setSelectedEvent(ev);
                            }}
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold truncate border flex items-center gap-1 shadow-2xs transition ${style.bg}`}
                            title={`${ev.timeStr} - ${ev.title}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`}></span>
                            <span className="truncate">{ev.companyName}: {ev.title}</span>
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <span className="text-[9px] font-bold text-indigo-600 block text-center">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Date Detail Drawer (Right 1 col) */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between space-y-4" id="calendar-day-detail-panel">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {selectedDate.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium">
                    {selectedDayEvents.length} scheduled {selectedDayEvents.length === 1 ? 'event' : 'events'} on this day
                  </p>
                </div>

                {isSameDay(selectedDate, new Date()) && (
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-full">
                    Today
                  </span>
                )}
              </div>

              {/* Event list for selected date */}
              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {selectedDayEvents.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200/60 space-y-2">
                    <CalendarIcon className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs font-semibold text-slate-700">No events on this day</p>
                    <p className="text-[11px] text-slate-400">
                      When you apply to a drive, assessments and interview rounds will automatically sync here.
                    </p>
                  </div>
                ) : (
                  selectedDayEvents.map(ev => {
                    const style = getEventBadgeStyle(ev.type, ev.status);
                    return (
                      <div
                        key={ev.id}
                        onClick={() => setSelectedEvent(ev)}
                        className={`p-3.5 rounded-2xl border transition cursor-pointer space-y-2 shadow-2xs hover:shadow-xs ${style.bg}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${style.tagBg}`}>
                              {style.tag}
                            </span>
                            <h5 className="text-xs font-bold text-slate-900 mt-1 leading-tight">
                              {ev.title}
                            </h5>
                          </div>
                          <span className="text-[11px] font-bold text-slate-600 shrink-0">
                            {ev.timeStr}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 font-medium">
                          {ev.subtitle}
                        </p>

                        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 gap-2">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>{ev.durationMinutes ? `${ev.durationMinutes} mins` : 'All Day'}</span>
                          </div>
                          {ev.locationOrLink && (
                            <div className="flex items-center gap-1 text-indigo-700 font-semibold truncate max-w-[140px]">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{ev.locationOrLink}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Helper Note */}
            <div className="p-3 bg-indigo-50/70 rounded-2xl border border-indigo-100 flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <p className="text-[11px] text-indigo-950 leading-relaxed font-medium">
                Click any event to inspect round format, prep tips, and add to Google Calendar.
              </p>
            </div>
          </div>

        </div>
      ) : (
        /* SCHEDULE LIST / AGENDA VIEW */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4" id="calendar-agenda-view">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Upcoming Process Timeline & Recruitment Schedule</h3>
              <p className="text-xs text-slate-500">Chronological feed of all auto-scheduled assessments, interviews, and deadlines</p>
            </div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-xl border border-indigo-200">
              {filteredEvents.length} Total Milestones
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500">
              <CalendarIcon className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">No events matched your search</p>
              <p className="text-xs text-slate-400 mt-1">Try changing the category filter or searching a different keyword.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEvents.map(ev => {
                const style = getEventBadgeStyle(ev.type, ev.status);
                const isPast = ev.date < new Date();

                return (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-xs ${style.bg}`}
                  >
                    <div className="flex items-start space-x-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-white text-slate-800 flex flex-col items-center justify-center border border-slate-200 shrink-0 shadow-2xs">
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          {MONTH_NAMES[ev.date.getMonth()].slice(0, 3)}
                        </span>
                        <span className="text-base font-extrabold text-slate-900 leading-none">
                          {ev.date.getDate()}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${style.tagBg}`}>
                            {style.tag}
                          </span>
                          {ev.companyTier && (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-semibold border border-slate-200">
                              {ev.companyTier}
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            ev.status === 'Cleared'
                              ? 'bg-emerald-600 text-white'
                              : ev.status === 'Eliminated'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-200 text-slate-800'
                          }`}>
                            {ev.status}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-900">{ev.title}</h4>
                        <p className="text-xs text-slate-600">{ev.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ev.timeStr}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {ev.locationOrLink || 'Online Meeting'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* EVENT DETAIL MODAL / PREPARATION VIEW */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in" id="calendar-event-modal-overlay">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]" id="calendar-event-modal-content">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30 shrink-0">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-white">{selectedEvent.title}</h3>
                  <p className="text-xs text-slate-400">{selectedEvent.companyName} • Campus Recruitment</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                id="close-calendar-event-modal-btn"
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 bg-slate-50/50">
              
              {/* Event Time & Location Badge */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Scheduled Timing</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    selectedEvent.status === 'Cleared'
                      ? 'bg-emerald-100 text-emerald-800'
                      : selectedEvent.status === 'Scheduled'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    Status: {selectedEvent.status}
                  </span>
                </div>

                <div className="flex items-center text-xs font-semibold text-slate-800 gap-2">
                  <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>{selectedEvent.date.toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}</span>
                </div>

                {selectedEvent.durationMinutes && (
                  <div className="flex items-center text-xs text-slate-600 gap-2">
                    <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Duration: {selectedEvent.durationMinutes} Minutes</span>
                  </div>
                )}

                {selectedEvent.locationOrLink && (
                  <div className="flex items-center text-xs text-slate-600 gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{selectedEvent.locationOrLink}</span>
                  </div>
                )}
              </div>

              {/* Process Description & Details */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Process Details</h4>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {selectedEvent.subtitle}
                </p>
                {selectedEvent.interviewerName && (
                  <div className="pt-2 text-xs text-slate-600 border-t border-slate-100">
                    <span className="font-semibold text-slate-800">Assigned Evaluator / Platform: </span>
                    {selectedEvent.interviewerName}
                  </div>
                )}
              </div>

              {/* Round Preparation & Assessment Checklist */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-100 shadow-xs space-y-2">
                <div className="flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                    Preparation Guidelines & Round Instructions
                  </h4>
                </div>
                <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside font-medium">
                  <li>Ensure stable high-speed internet and working camera / microphone 15 mins prior.</li>
                  <li>Review Data Structures, System Design, and key project architecture listed on your resume.</li>
                  <li>Keep campus placement ID and college registration number handy for automated verification.</li>
                </ul>
              </div>

              {/* Google Calendar Link */}
              <a
                href={getGoogleCalendarUrl(
                  `${selectedEvent.title} - ${selectedEvent.companyName}`,
                  `Campus Placement Event for ${selectedEvent.companyName}.\n${selectedEvent.subtitle}\nMeeting/Location: ${selectedEvent.locationOrLink || 'Placement Cell Virtual'}`,
                  selectedEvent.date.toISOString(),
                  selectedEvent.durationMinutes || 60,
                  selectedEvent.locationOrLink || 'Online Meeting'
                )}
                target="_blank"
                rel="noopener noreferrer"
                id="modal-add-google-calendar-link"
                className="w-full flex items-center justify-between px-4 py-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl font-semibold text-xs border border-blue-200 transition shadow-2xs"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
                  </svg>
                  Sync to Google Calendar
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              {selectedEvent.applicationId && onNavigateToApplications ? (
                <button
                  onClick={() => {
                    setSelectedEvent(null);
                    onNavigateToApplications();
                  }}
                  id="modal-view-application-btn"
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition flex items-center gap-1"
                >
                  <span>View Application Pipeline</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">Campus Sync Placement Automation</span>
              )}

              <button
                onClick={() => setSelectedEvent(null)}
                id="close-cal-detail-modal-btn"
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

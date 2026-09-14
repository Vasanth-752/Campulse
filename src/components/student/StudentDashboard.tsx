import React, { useState } from 'react';
import { 
  GraduationCap, Briefcase, Calendar, CheckCircle2, Clock, XCircle, 
  Sparkles, FileText, ChevronRight, AlertCircle, Building2, MapPin, 
  DollarSign, Check, X, ShieldAlert, Award, ArrowUpRight, Search, Filter, Share2,
  Settings, UserCheck, AlertTriangle, Lock, BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp, isCandidateProfileComplete, getProfileMissingFields } from '../../context/AppContext';
import { Drive, Application, Offer, InterviewRound } from '../../types';
import { ResumeParserModal } from './ResumeParserModal';
import { CalendarExportModal } from '../common/CalendarExportModal';
import { StudentSettings } from './StudentSettings';
import { PlacementCalendar } from './PlacementCalendar';

export const StudentDashboard: React.FC = () => {
  const { 
    currentStudent, drives, applications, offers, applyToDrive, 
    checkEligibility, calculateMatchScore, respondToOffer,
    isCandidateProfileComplete, getProfileMissingFields,
    studentActiveSection: activeSection, setStudentActiveSection: setActiveSection
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTierFilter, setSelectedTierFilter] = useState<string>('all');
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [selectedCalendarRound, setSelectedCalendarRound] = useState<{ round: InterviewRound; companyName: string; driveTitle: string } | null>(null);
  const [applyFeedback, setApplyFeedback] = useState<{ driveId: string; message: string; success: boolean } | null>(null);

  if (!currentStudent) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-sm max-w-lg mx-auto mt-12">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-800">Student Profile Not Linked</h3>
        <p className="text-xs text-slate-500 mt-1">Please log in with an authorized candidate account.</p>
      </div>
    );
  }

  const isProfileComplete = isCandidateProfileComplete(currentStudent);
  const missingFields = getProfileMissingFields(currentStudent);

  // Student specific applications and offers
  const myApplications = applications.filter(a => a.studentId === currentStudent.id);
  const myOffers = offers.filter(o => o.studentId === currentStudent.id);

  // Auto-scheduled rounds count for badge
  const scheduledRoundsCount = myApplications.reduce((acc, app) => {
    return acc + (app.rounds ? app.rounds.filter(r => r.status === 'Scheduled').length : 0);
  }, 0);

  // Filter drives
  const filteredDrives = drives.filter(drive => {
    const matchesSearch = drive.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.requiredSkills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTier = selectedTierFilter === 'all' || drive.companyTier.includes(selectedTierFilter);

    return matchesSearch && matchesTier;
  });

  const handleApply = (driveId: string) => {
    const res = applyToDrive(driveId, currentStudent.id);
    setApplyFeedback({ driveId, message: res.message, success: res.success });
    setTimeout(() => {
      setApplyFeedback(null);
    }, 4000);
  };

  const handleOfferResponse = (offerId: string, response: 'Accepted' | 'Declined') => {
    respondToOffer(offerId, response);
    if (response === 'Accepted') {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
  };

  // Render Candidate Settings page if selected in navigation
  if (activeSection === 'settings') {
    return (
      <StudentSettings onNavigateToDrives={() => setActiveSection('drives')} />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" id="student-portal-container">
      
      {/* Top Banner / Student Academic Profile Card */}
      <div className="bg-gradient-to-r from-[#1E293B] via-[#1E1B4B] to-[#3B49DF] rounded-3xl text-white p-6 shadow-xs border border-[#6E7BF5]/30 relative overflow-hidden aurelian-border-beam" id="student-profile-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#3B49DF] to-[#6E7BF5] border border-[#6E7BF5]/30 flex items-center justify-center text-white shrink-0 shadow-xs">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">{currentStudent.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold backdrop-blur-md bg-gradient-to-r from-[#3B49DF]/20 to-[#6E7BF5]/20 text-[#C7CEFC] border border-[#6E7BF5]/30">
                  {currentStudent.rollNumber}
                </span>
                {currentStudent.isOfferLocked && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold backdrop-blur-md bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Placed
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1 font-medium">
                {currentStudent.branch} • Class of {currentStudent.graduationYear}
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                <span>CGPA: <strong className="text-white">{currentStudent.cgpa.toFixed(2)}</strong></span>
                <span>•</span>
                <span>Backlogs: <strong className="text-white">{currentStudent.backlogs}</strong></span>
                <span>•</span>
                <span>Skills: <strong className="text-[#C7CEFC]">{currentStudent.skills.length}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveSection('settings')}
              id="top-banner-settings-btn"
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-xl text-xs font-semibold border border-slate-700/80 transition flex items-center space-x-1.5 shadow-xs"
              title="Candidate Account Settings"
            >
              <Settings className="w-4 h-4 text-indigo-300" />
              <span>Account Settings</span>
            </button>

            <button
              onClick={() => setActiveSection('calendar')}
              id="top-banner-calendar-btn"
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-xl text-xs font-semibold border border-slate-700/80 shadow-xs transition flex items-center space-x-2"
            >
              <Calendar className="w-4 h-4 text-indigo-300" />
              <span>Calendar {scheduledRoundsCount > 0 ? `(${scheduledRoundsCount})` : ''}</span>
            </button>

            <button
              onClick={() => setIsResumeModalOpen(true)}
              id="open-resume-parser-btn"
              className="px-3.5 py-2 bg-gradient-to-br from-[#3B49DF] via-[#4338CA] to-[#312E81] dark:from-[#6E7BF5] dark:via-[#5B63E6] dark:to-[#4338CA] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-semibold shadow-xs transition flex items-center space-x-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Skills ({currentStudent.skills.length})</span>
            </button>

            {myOffers.length > 0 && (
              <button
                onClick={() => setActiveSection('offers')}
                id="view-offers-badge-btn"
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-xs transition flex items-center space-x-1.5"
              >
                <Award className="w-4 h-4" />
                <span>Offers ({myOffers.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Lockout Policy Alert if locked */}
        {currentStudent.isOfferLocked && (
          <div className="mt-4 p-3 bg-emerald-950/60 border border-emerald-500/30 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Single-Offer policy active. Placement secured.</span>
          </div>
        )}
      </div>

      {/* Reminder Banner for Incomplete Candidate Profile */}
      {!isProfileComplete && (
        <div 
          id="profile-incomplete-reminder-banner"
          className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/40 text-amber-950 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-amber-500 text-white rounded-xl shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-amber-950">
                  Profile Incomplete • Drives Locked
                </h3>
                <span className="px-2 py-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full uppercase">
                  Required
                </span>
              </div>
              <p className="text-xs text-amber-900/80 mt-0.5">
                Complete required details in Settings to unlock drive applications.
              </p>
              {missingFields.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] font-semibold text-amber-900">Missing ({missingFields.length}):</span>
                  {missingFields.slice(0, 4).map(f => (
                    <span key={f} className="px-2 py-0.5 bg-white border border-amber-300 text-amber-900 rounded-md text-[10px] font-medium">
                      {f}
                    </span>
                  ))}
                  {missingFields.length > 4 && (
                    <span className="text-[10px] font-bold text-amber-800">
                      +{missingFields.length - 4} more
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setActiveSection('settings')}
            id="banner-complete-profile-btn"
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center space-x-1.5 shrink-0"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Complete Profile</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3" id="student-subtabs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSection('drives')}
            id="student-tab-drives"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSection === 'drives'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>Drives</span>
            <span className="px-1.5 py-0.2 bg-slate-200 text-slate-800 rounded-full text-[10px]">
              {filteredDrives.length}
            </span>
            {!isProfileComplete && (
              <Lock className="w-3 h-3 text-amber-400" />
            )}
          </button>
          
          <button
            onClick={() => setActiveSection('applications')}
            id="student-tab-applications"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSection === 'applications'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>Applications</span>
            <span className="px-1.5 py-0.2 bg-slate-200 text-slate-800 rounded-full text-[10px]">
              {myApplications.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSection('calendar')}
            id="student-tab-calendar"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSection === 'calendar'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendar</span>
            {scheduledRoundsCount > 0 && (
              <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded-full text-[10px] font-bold">
                {scheduledRoundsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSection('offers')}
            id="student-tab-offers"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeSection === 'offers'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>Offers</span>
            {myOffers.length > 0 && (
              <span className="px-1.5 py-0.2 bg-emerald-500 text-white rounded-full text-[10px]">
                {myOffers.length}
              </span>
            )}
          </button>
        </div>

        {activeSection === 'drives' && (
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search drives, skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                id="search-drives-input"
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none w-48 sm:w-56 shadow-xs"
              />
            </div>

            <select
              value={selectedTierFilter}
              onChange={(e) => setSelectedTierFilter(e.target.value)}
              id="filter-tier-select"
              className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-700 shadow-xs"
            >
              <option value="all">All Tiers</option>
              <option value="Super Dream">Super Dream (25+ LPA)</option>
              <option value="Dream">Dream (15-25 LPA)</option>
              <option value="Core">Core (8-15 LPA)</option>
            </select>
          </div>
        )}
      </div>

      {/* SECTION 1: DRIVES LISTING */}
      {activeSection === 'drives' && (
        <div className="space-y-4" id="drives-list-section">
          {/* Incomplete Profile Drive Lock Warning */}
          {!isProfileComplete && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-xl text-amber-800 shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-900">Drives Locked</h4>
                  <p className="text-[11px] text-amber-700">
                    Complete your profile in Settings to enable drive applications.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveSection('settings')}
                id="drives-lock-open-settings-btn"
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shrink-0 transition"
              >
                Go to Settings &rarr;
              </button>
            </div>
          )}

          {applyFeedback && (
            <div className={`p-3.5 rounded-2xl text-xs font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-3 border shadow-xs ${
              applyFeedback.success 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{applyFeedback.message}</span>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                {applyFeedback.success && (
                  <button
                    onClick={() => setActiveSection('calendar')}
                    id="feedback-open-calendar-btn"
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1 shadow-xs"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>View Calendar</span>
                  </button>
                )}
                <button onClick={() => setApplyFeedback(null)} className="text-slate-400 hover:text-slate-700 p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredDrives.map(drive => {
              const eligibility = checkEligibility(drive, currentStudent);
              const match = calculateMatchScore(currentStudent.skills, drive.requiredSkills);
              const alreadyApplied = myApplications.some(a => a.driveId === drive.id);

              return (
                <div 
                  key={drive.id}
                  id={`drive-card-${drive.id}`}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start space-x-3">
                        <img 
                          src={drive.companyLogo} 
                          alt={drive.companyName} 
                          className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0" 
                        />
                        <div>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md uppercase">
                            {drive.companyTier}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 mt-1 leading-tight">{drive.title}</h3>
                          <p className="text-xs text-slate-600 font-medium">{drive.companyName} • {drive.jobRole}</p>
                        </div>
                      </div>

                      {/* Package Pill */}
                      <div className="text-right shrink-0">
                        <div className="text-base font-extrabold text-indigo-600">
                          {drive.ctcOffered} <span className="text-xs font-semibold text-slate-600">LPA</span>
                        </div>
                        <p className="text-[10px] text-slate-500">Base: {drive.baseSalary} LPA</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {drive.description}
                    </p>

                    {/* Eligibility & AI Skill Match Badge */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                          Skill Match: <strong className="text-indigo-700">{match.score}%</strong>
                        </span>
                        
                        {eligibility.eligible ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px] bg-emerald-100/80 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Eligible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-semibold text-[11px] bg-rose-100/80 px-2 py-0.5 rounded-full">
                            <XCircle className="w-3 h-3" /> Ineligible
                          </span>
                        )}
                      </div>

                      {/* Match progress bar */}
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${match.score}%` }}
                        ></div>
                      </div>

                      {/* Ineligible reasons */}
                      {!eligibility.eligible && (
                        <p className="text-[11px] text-rose-600">
                          {eligibility.reasons[0]}
                        </p>
                      )}
                    </div>

                    {/* Required Skills Chips */}
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Required Skills:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {drive.requiredSkills.map(skill => {
                          const hasSkill = currentStudent.skills.some(s => s.toLowerCase() === skill.toLowerCase());
                          return (
                            <span 
                              key={skill}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                hasSkill 
                                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-semibold' 
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {hasSkill ? '✓ ' : ''}{skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Meta info */}
                    <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 gap-2">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {drive.location}
                      </span>
                      <span>Min CGPA: <strong>{drive.minCgpa}</strong></span>
                      <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                        Joining: {drive.joiningDate || (drive.joiningMonth ? `${drive.joiningMonth} ${drive.joiningYear}` : 'July 2026')}
                      </span>
                      <span className="flex items-center gap-1">
                        Deadline: 
                        <strong className={drive.isDeadlineExtended ? 'text-amber-700' : 'text-slate-800'}>
                          {new Date(drive.deadline).toLocaleDateString()}
                        </strong>
                        {drive.isDeadlineExtended && (
                          <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[9px] font-bold rounded">
                            Ext
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Apply Button */}
                  <div className="pt-4 mt-2">
                    {alreadyApplied ? (
                      <button
                        disabled
                        id={`applied-btn-${drive.id}`}
                        className="w-full py-2.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold cursor-not-allowed flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Applied
                      </button>
                    ) : !isProfileComplete ? (
                      <button
                        onClick={() => setActiveSection('settings')}
                        id={`locked-profile-drive-btn-${drive.id}`}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Complete Profile to Apply</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApply(drive.id)}
                        disabled={!eligibility.eligible}
                        id={`apply-drive-btn-${drive.id}`}
                        className={`w-full py-2.5 rounded-xl text-xs font-semibold shadow-sm transition flex items-center justify-center gap-1.5 ${
                          eligibility.eligible
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
                            : 'bg-slate-100 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <span>Apply Now</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: MY APPLICATIONS & INTERVIEW SCHEDULE */}
      {activeSection === 'applications' && (
        <div className="space-y-4" id="applications-list-section">
          {myApplications.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500">
              <Briefcase className="w-8 h-8 mx-auto mb-2 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700">No applications submitted</p>
              <p className="text-xs text-slate-500 mt-1">Browse active drives and submit your profile.</p>
              <button
                onClick={() => setActiveSection('drives')}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
              >
                Browse Drives
              </button>
            </div>
          ) : (
            myApplications.map(app => (
              <div 
                key={app.id}
                id={`application-card-${app.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{app.companyName}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold backdrop-blur-md ${
                        app.status === 'Offer Extended' || app.status === 'Offer Accepted'
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                          : app.status === 'Rejected'
                          ? 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30'
                          : 'bg-[#3B49DF]/10 text-[#2B35A0] dark:bg-[#6E7BF5]/15 dark:text-[#C7CEFC] border border-[#3B49DF]/20'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">{app.driveTitle}</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>Match: <strong className="text-[#3B49DF] dark:text-[#6E7BF5]">{app.matchScore}%</strong></span>
                    <span>Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Interview Pipeline Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                    Interview Stages
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {app.rounds.map((round) => (
                      <div
                        key={round.id}
                        className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-2.5 ${
                          round.status === 'Cleared'
                            ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800/40'
                            : round.status === 'Scheduled'
                            ? 'bg-sky-50/70 border-sky-200 dark:bg-sky-950/20 dark:border-sky-800/40 ring-1 ring-sky-300'
                            : round.status === 'Eliminated'
                            ? 'bg-rose-50/70 border-rose-200 dark:bg-rose-950/20 dark:border-rose-800/40'
                            : 'bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-700/50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-600 uppercase">
                              Round {round.roundNumber}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md ${
                              round.status === 'Cleared'
                                ? 'bg-emerald-600 text-white'
                                : round.status === 'Scheduled'
                                ? 'bg-sky-600 text-white'
                                : round.status === 'Eliminated'
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                            }`}>
                              {round.status}
                            </span>
                          </div>
                          
                          <p className="text-xs font-bold text-slate-900 mt-1">{round.roundType}</p>
                          <p className="text-[11px] text-slate-600 truncate mt-0.5">
                            {round.interviewerName}
                          </p>
                        </div>

                        {round.scheduledAt && (
                          <div className="space-y-1 text-[11px] text-slate-600 pt-2 border-t border-slate-200/60">
                            <div className="flex items-center gap-1 text-slate-700">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{new Date(round.scheduledAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>

                            {/* Calendar Sync Button for upcoming interviews */}
                            {round.status === 'Scheduled' && (
                              <button
                                onClick={() => setSelectedCalendarRound({
                                  round,
                                  companyName: app.companyName,
                                  driveTitle: app.driveTitle,
                                })}
                                id={`sync-cal-btn-${round.id}`}
                                className="w-full mt-1.5 py-1 px-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 shadow-xs transition"
                              >
                                <Calendar className="w-3 h-3" />
                                Sync Calendar
                              </button>
                            )}
                          </div>
                        )}

                        {round.feedback && (
                          <div className="p-2 bg-white/80 rounded-lg border border-slate-200 text-[10px] text-slate-700 italic">
                            "{round.feedback}"
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION 3: IN-BUILT PLACEMENT & INTERVIEW CALENDAR */}
      {activeSection === 'calendar' && (
        <div id="calendar-section">
          <PlacementCalendar 
            student={currentStudent}
            onNavigateToApplications={() => setActiveSection('applications')}
            onNavigateToOffers={() => setActiveSection('offers')}
          />
        </div>
      )}

      {/* SECTION 4: OFFERS & LETTERS */}
      {activeSection === 'offers' && (
        <div className="space-y-4" id="offers-list-section">
          {myOffers.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500">
              <Award className="w-8 h-8 mx-auto mb-2 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700">No offers yet</p>
              <p className="text-xs text-slate-500 mt-1">Offers from recruiters will appear here.</p>
            </div>
          ) : (
            myOffers.map(offer => (
              <div 
                key={offer.id}
                id={`offer-card-${offer.id}`}
                className="bg-white dark:bg-[#0F1420] rounded-2xl border-2 border-emerald-500/40 p-6 shadow-md space-y-4 relative overflow-hidden aurelian-border-beam"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200 uppercase">
                      Offer Letter
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">{offer.companyName}</h3>
                    <p className="text-xs text-slate-600 font-medium">{offer.driveTitle}</p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500">Total CTC</p>
                    <p className="text-2xl font-black text-emerald-600">{offer.ctcFinal} <span className="text-sm font-bold text-slate-700">LPA</span></p>
                    <p className="text-xs text-slate-500">Base: {offer.baseSalary} LPA</p>
                  </div>
                </div>

                {/* Offer details grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Joining Date</span>
                    <span className="font-semibold text-slate-900">{new Date(offer.joiningDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Deadline</span>
                    <span className="font-semibold text-slate-900">{new Date(offer.expiryDate).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Status</span>
                    <span className={`font-bold ${
                      offer.acceptanceStatus === 'Accepted' ? 'text-emerald-600' :
                      offer.acceptanceStatus === 'Declined' ? 'text-rose-600' : 'text-amber-600'
                    }`}>
                      {offer.acceptanceStatus}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Policy</span>
                    <span className="font-semibold text-indigo-700">Single-Offer</span>
                  </div>
                </div>

                {/* Actions */}
                {offer.acceptanceStatus === 'Pending' ? (
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500">
                      Accepting confirms placement under Single-Offer policy.
                    </p>
                    <div className="flex items-center space-x-3 w-full sm:w-auto">
                      <button
                        onClick={() => handleOfferResponse(offer.id, 'Declined')}
                        id={`decline-offer-btn-${offer.id}`}
                        className="flex-1 sm:flex-initial px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleOfferResponse(offer.id, 'Accepted')}
                        id={`accept-offer-btn-${offer.id}`}
                        className="flex-1 sm:flex-initial px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30 transition flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>Accept Offer</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 flex items-center justify-between text-xs text-slate-600 border-t border-slate-100">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Status: <strong>Offer {offer.acceptanceStatus}</strong>
                    </span>
                    <a
                      href={offer.offerLetterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                    >
                      <span>Download Letter</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Modals */}
      <ResumeParserModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        student={currentStudent}
      />

      <CalendarExportModal
        isOpen={!!selectedCalendarRound}
        onClose={() => setSelectedCalendarRound(null)}
        round={selectedCalendarRound?.round || null}
        companyName={selectedCalendarRound?.companyName || ''}
        driveTitle={selectedCalendarRound?.driveTitle || ''}
      />
    </div>
  );
};

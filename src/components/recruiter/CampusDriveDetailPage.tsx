import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, Users, Briefcase, Calendar, Award, Download, 
  Search, Filter, CheckCircle2, XCircle, Clock, Sparkles, ChevronRight, 
  Star, MessageSquare, ArrowUpRight, Check, X, Eye, FileText,
  Building2, MapPin, DollarSign, GraduationCap, BookOpen, Layers,
  Phone, Mail, CheckCircle, AlertCircle, RotateCcw, ArrowRight,
  ListFilter, LayoutGrid, CheckSquare, Square, Edit3
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Application, Drive, Branch } from '../../types';
import { CandidateDetailModal } from './CandidateDetailModal';
import { MoveToNextRoundModal } from './MoveToNextRoundModal';
import { ExtendDeadlineModal } from './ExtendDeadlineModal';
import { CancelDriveModal } from './CancelDriveModal';
import { EditDriveModal } from './EditDriveModal';
import { PipelineScheduleManager } from './PipelineScheduleManager';

interface CampusDriveDetailPageProps {
  drive: Drive;
  onBack: () => void;
  allCompanyDrives: Drive[];
  onSelectDrive: (driveId: string) => void;
  onScheduleInterview: (app: Application) => void;
  onIssueOffer: (app: Application) => void;
  onViewCandidate: (app: Application) => void;
}

const ALL_BRANCHES: Branch[] = [
  'Computer Science & Engineering (CSE)',
  'Information Technology (IT)',
  'Electronics & Communication (ECE)',
  'Electrical & Electronics (EEE)',
  'Data Science & AI (DS/AI)',
  'Mechanical Engineering (MECH)',
  'Civil Engineering (CIVIL)',
];

export const CampusDriveDetailPage: React.FC<CampusDriveDetailPageProps> = ({
  drive,
  onBack,
  allCompanyDrives,
  onSelectDrive,
  onScheduleInterview,
  onIssueOffer,
}) => {
  const { 
    applications, students, exportApplicantsCSV, 
    updateDriveStatus, advanceCandidateToNextRound
  } = useApp();

  // Selected candidate for Popup Modal
  const [selectedCandidateApp, setSelectedCandidateApp] = useState<Application | null>(null);

  // Move to Next Round Modal State
  const [isMoveRoundModalOpen, setIsMoveRoundModalOpen] = useState(false);
  const [candidatesToMove, setCandidatesToMove] = useState<Application[]>([]);
  const [activeToastMessage, setActiveToastMessage] = useState<string | null>(null);

  // Multi-selection set
  const [selectedAppIds, setSelectedAppIds] = useState<Set<string>>(new Set());

  // Filters within this campus drive page
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>('all');
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>('all');
  const [minCgpaFilter, setMinCgpaFilter] = useState<number>(0);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all'); // 'all' or specific round name or 'shortlisted' or 'rejected'
  const [viewLayout, setViewLayout] = useState<'pipeline' | 'list'>('pipeline');
  const [activeSectionView, setActiveSectionView] = useState<'candidates' | 'schedule'>('candidates');

  // Drive & Pipeline Management Modals
  const [isExtendDeadlineOpen, setIsExtendDeadlineOpen] = useState(false);
  const [isCancelDriveOpen, setIsCancelDriveOpen] = useState(false);
  const [isEditDriveOpen, setIsEditDriveOpen] = useState(false);

  // Applications for this drive
  const driveApplications = applications.filter(a => a.driveId === drive.id);

  // Student lookup helper map
  const studentMap = useMemo(() => {
    const map = new Map<string, typeof students[0]>();
    students.forEach(s => {
      map.set(s.id, s);
      if (s.rollNumber) map.set(s.rollNumber, s);
    });
    return map;
  }, [students]);

  // Recruiter's configured rounds for this drive
  const driveRounds: string[] = drive.rounds && drive.rounds.length > 0
    ? drive.rounds
    : ['Online Assessment', 'Technical Interview', 'HR Interview'];

  // Filtered applications based on search & demographic filters
  const baseFilteredCandidates = useMemo(() => {
    return driveApplications.filter(app => {
      const student = studentMap.get(app.studentId) || studentMap.get(app.studentRoll);
      
      // Branch / Department filter
      if (selectedBranchFilter !== 'all' && app.studentBranch !== selectedBranchFilter) {
        return false;
      }

      // Year of studying / Batch filter
      if (selectedBatchFilter !== 'all') {
        const gradYear = student?.graduationYear;
        if (gradYear && String(gradYear) !== selectedBatchFilter) {
          return false;
        }
      }

      // CGPA filter
      if (minCgpaFilter > 0 && app.studentCgpa < minCgpaFilter) {
        return false;
      }

      // Search query (name, roll, branch, skills)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = app.studentName.toLowerCase().includes(query);
        const matchRoll = app.studentRoll.toLowerCase().includes(query);
        const matchBranch = app.studentBranch.toLowerCase().includes(query);
        const matchSkills = app.studentSkills.some(s => s.toLowerCase().includes(query));
        if (!matchName && !matchRoll && !matchBranch && !matchSkills) {
          return false;
        }
      }

      return true;
    });
  }, [driveApplications, studentMap, selectedBranchFilter, selectedBatchFilter, minCgpaFilter, searchQuery]);

  // Helper to categorize an application into stages
  const getCandidateCategory = (app: Application): { categoryKey: string; categoryLabel: string; isEliminated: boolean; isShortlisted: boolean } => {
    if (app.status === 'Shortlisted' || app.status === 'Offer Accepted' || app.status === 'Offer Extended') {
      return { categoryKey: 'shortlisted', categoryLabel: 'Shortlisted Candidates (Offer Ready)', isEliminated: false, isShortlisted: true };
    }
    if (app.status === 'Rejected' || app.eliminatedAtRound) {
      const roundLabel = app.eliminatedAtRound ? `Eliminated in ${app.eliminatedAtRound}` : 'Rejected in Middle of Process';
      return { categoryKey: 'rejected', categoryLabel: roundLabel, isEliminated: true, isShortlisted: false };
    }
    if (app.currentRoundName && driveRounds.includes(app.currentRoundName)) {
      return { categoryKey: app.currentRoundName, categoryLabel: app.currentRoundName, isEliminated: false, isShortlisted: false };
    }
    // Check latest round in rounds array
    if (app.rounds && app.rounds.length > 0) {
      const activeRound = app.rounds.find(r => r.status === 'Scheduled' || r.status === 'In Progress');
      if (activeRound) {
        return { categoryKey: activeRound.roundType, categoryLabel: activeRound.roundType, isEliminated: false, isShortlisted: false };
      }
      const lastRound = app.rounds[app.rounds.length - 1];
      if (lastRound.status === 'Eliminated') {
        return { categoryKey: 'rejected', categoryLabel: `Eliminated in ${lastRound.roundType}`, isEliminated: true, isShortlisted: false };
      }
      if (lastRound.status === 'Cleared' && app.rounds.length >= driveRounds.length) {
        return { categoryKey: 'shortlisted', categoryLabel: 'Shortlisted Candidates (Completed All Rounds)', isEliminated: false, isShortlisted: true };
      }
      return { categoryKey: lastRound.roundType, categoryLabel: lastRound.roundType, isEliminated: false, isShortlisted: false };
    }
    // Default to first round
    return { categoryKey: driveRounds[0] || 'Online Assessment', categoryLabel: driveRounds[0] || 'Online Assessment', isEliminated: false, isShortlisted: false };
  };

  // Group candidates dynamically by recruiter-specified stages
  const categorizedGroups = useMemo(() => {
    const groups: {
      key: string;
      title: string;
      subtitle: string;
      stepNumber?: number;
      type: 'round' | 'shortlisted' | 'rejected';
      candidates: Application[];
      roundIndex?: number;
      nextRoundName?: string;
    }[] = [];

    // 1. Dynamic Recruiter Rounds (e.g. Online Assessment -> L1 Interview -> L2 Interview -> HR Interview)
    driveRounds.forEach((roundName, index) => {
      const candidatesInRound = baseFilteredCandidates.filter(app => {
        const cat = getCandidateCategory(app);
        return cat.categoryKey === roundName && !cat.isEliminated && !cat.isShortlisted;
      });

      const nextRound = index < driveRounds.length - 1 ? driveRounds[index + 1] : 'Shortlist / Offer';

      groups.push({
        key: roundName,
        title: `Round ${index + 1}: ${roundName}`,
        subtitle: `Stage ${index + 1} of ${driveRounds.length}`,
        stepNumber: index + 1,
        type: 'round',
        candidates: candidatesInRound,
        roundIndex: index,
        nextRoundName: nextRound,
      });
    });

    // 2. Shortlisted Candidates (with offer extended / accepted / rejected)
    const shortlistedCandidates = baseFilteredCandidates.filter(app => {
      const cat = getCandidateCategory(app);
      return cat.categoryKey === 'shortlisted' || cat.isShortlisted;
    });

    groups.push({
      key: 'shortlisted',
      title: 'Shortlisted Candidates',
      subtitle: 'Cleared All Rounds • Ready for Job Offers',
      type: 'shortlisted',
      candidates: shortlistedCandidates,
    });

    // 3. Candidates Rejected in the Middle of the Process
    const rejectedCandidates = baseFilteredCandidates.filter(app => {
      const cat = getCandidateCategory(app);
      return cat.categoryKey === 'rejected' || cat.isEliminated;
    });

    groups.push({
      key: 'rejected',
      title: 'Rejected in Middle of Process',
      subtitle: 'Eliminated during interview stages',
      type: 'rejected',
      candidates: rejectedCandidates,
    });

    return groups;
  }, [driveRounds, baseFilteredCandidates]);

  // Overall metric counts
  const totalApplied = driveApplications.length;
  const shortlistedTotal = driveApplications.filter(a => a.status === 'Offer Extended' || a.status === 'Offer Accepted' || a.status === 'Shortlisted').length;
  const rejectedTotal = driveApplications.filter(a => a.status === 'Rejected' || !!a.eliminatedAtRound).length;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedBranchFilter('all');
    setSelectedBatchFilter('all');
    setMinCgpaFilter(0);
    setActiveCategoryTab('all');
    setSelectedAppIds(new Set());
  };

  const hasActiveFilters = searchQuery !== '' || selectedBranchFilter !== 'all' || selectedBatchFilter !== 'all' || minCgpaFilter > 0 || activeCategoryTab !== 'all';

  // Toggle selection for a candidate
  const toggleCandidateSelection = (appId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedAppIds(prev => {
      const next = new Set(prev);
      if (next.has(appId)) {
        next.delete(appId);
      } else {
        next.add(appId);
      }
      return next;
    });
  };

  // Toggle all candidates in a specific round group
  const toggleSelectGroup = (candidates: Application[]) => {
    const candidateIds = candidates.map(c => c.id);
    const allSelected = candidateIds.every(id => selectedAppIds.has(id));

    setSelectedAppIds(prev => {
      const next = new Set(prev);
      if (allSelected) {
        candidateIds.forEach(id => next.delete(id));
      } else {
        candidateIds.forEach(id => next.add(id));
      }
      return next;
    });
  };

  // Open Move to Next Round Modal for 1 candidate
  const handleOpenMoveModalForSingle = (app: Application, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCandidatesToMove([app]);
    setIsMoveRoundModalOpen(true);
  };

  // Open Move to Next Round Modal for all selected candidates
  const handleOpenMoveModalForSelected = () => {
    const selectedApps = baseFilteredCandidates.filter(a => selectedAppIds.has(a.id));
    if (selectedApps.length === 0) return;
    setCandidatesToMove(selectedApps);
    setIsMoveRoundModalOpen(true);
  };

  const showToast = (msg: string) => {
    setActiveToastMessage(msg);
    setTimeout(() => {
      setActiveToastMessage(null);
    }, 4500);
  };

  // Filter categorized groups if a specific tab is selected
  const displayedGroups = useMemo(() => {
    if (activeCategoryTab === 'all') {
      return categorizedGroups;
    }
    return categorizedGroups.filter(g => g.key === activeCategoryTab);
  }, [categorizedGroups, activeCategoryTab]);

  return (
    <div className="space-y-6 animate-fade-in relative pb-16" id="campus-drive-detail-page">
      
      {/* Toast Notification Alert */}
      {activeToastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-indigo-500/40 flex items-center space-x-3 animate-fade-in text-xs font-semibold">
          <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span>{activeToastMessage}</span>
          <button onClick={() => setActiveToastMessage(null)} className="text-slate-400 hover:text-white ml-2">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Navigation & Breadcrumbs Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          <button
            onClick={onBack}
            id="back-to-drives-list-btn"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center space-x-1.5 text-xs font-semibold shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">All Campus Drives</span>
            <span className="sm:hidden">All Drives</span>
          </button>

          <div className="h-5 w-px bg-slate-200 hidden sm:block shrink-0"></div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-bold text-slate-900 truncate">{drive.title}</h2>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                drive.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                drive.status === 'Upcoming' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                'bg-slate-100 text-slate-700 border border-slate-200'
              }`}>
                {drive.status}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">{drive.jobRole} • {drive.location}</p>
          </div>
        </div>

        {/* Quick Drive Switcher Dropdown */}
        <div className="flex items-center space-x-2 w-full sm:w-auto min-w-0 sm:max-w-xs justify-end">
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap shrink-0">Switch Drive:</span>
          <select
            value={drive.id}
            onChange={(e) => onSelectDrive(e.target.value)}
            id="drive-detail-switcher-select"
            className="flex-1 sm:w-56 min-w-0 max-w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none truncate cursor-pointer"
          >
            {allCompanyDrives.map(d => (
              <option key={d.id} value={d.id} className="text-slate-800 py-1">
                {d.title} ({d.ctcOffered} LPA)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Drive Overview & Specification Card */}
      <div className="ambient-hero-banner rounded-3xl text-white p-6 shadow-xs border border-[#1C2436] space-y-4" id="drive-summary-card">
        {/* Drive Cancelled Banner if applicable */}
        {drive.status === 'Cancelled' && (
          <div className="p-3 bg-rose-500/20 border border-rose-500/40 rounded-2xl text-rose-200 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>
                <strong>Drive Cancelled:</strong> {drive.cancellationReason || 'Drive has been cancelled by recruiter.'}
              </span>
            </div>
            <button
              onClick={() => updateDriveStatus(drive.id, 'Active')}
              className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold shrink-0 transition"
            >
              Reopen / Reactivate Drive
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 backdrop-blur-md bg-[#0D9488]/15 text-[#5EEAD4] text-xs font-semibold rounded-full border border-[#14B8A6]/30">
                {drive.companyTier}
              </span>
              <span className="text-xs text-slate-300 font-medium">
                Kickoff Date: <strong className="text-white">{drive.driveDate}</strong>
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-300 font-medium flex items-center gap-1">
                Application Deadline: 
                <strong className={drive.isDeadlineExtended ? 'text-amber-300' : 'text-rose-300'}>
                  {new Date(drive.deadline).toLocaleDateString()}
                </strong>
                {drive.isDeadlineExtended && (
                  <span className="px-1.5 py-0.2 bg-amber-500/30 text-amber-300 text-[10px] font-bold rounded">
                    Extended
                  </span>
                )}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-emerald-300 font-medium bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Tentative Joining: <strong>{drive.joiningDate || (drive.joiningMonth ? `${drive.joiningMonth} ${drive.joiningYear}` : 'July 2026')}</strong>
              </span>
            </div>

            <h1 className="text-xl font-bold text-white tracking-tight">{drive.title}</h1>
            
            <p className="text-xs text-slate-300 line-clamp-2">
              {drive.description}
            </p>

            {/* Compensation & Criteria Highlights */}
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
              <div className="flex items-center space-x-1.5 bg-[#0F1420]/80 px-3 py-1.5 rounded-xl border border-[#1C2436] shadow-xs">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Package: <strong className="text-emerald-300 text-sm font-bold">{drive.ctcOffered} LPA</strong></span>
              </div>
              <div className="flex items-center space-x-1.5 bg-[#0F1420]/80 px-3 py-1.5 rounded-xl border border-[#1C2436] shadow-xs">
                <GraduationCap className="w-4 h-4 text-indigo-300" />
                <span>Min CGPA: <strong className="text-white font-bold">{drive.minCgpa}</strong></span>
              </div>
              <div className="flex items-center space-x-1.5 bg-[#0F1420]/80 px-3 py-1.5 rounded-xl border border-[#1C2436] shadow-xs">
                <Briefcase className="w-4 h-4 text-amber-300" />
                <span>Open Positions: <strong className="text-white font-bold">{drive.totalPositions}</strong></span>
              </div>
              <div className="flex items-center space-x-1.5 bg-[#0F1420]/80 px-3 py-1.5 rounded-xl border border-[#1C2436] shadow-xs">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <span>Tentative Joining: <strong className="text-emerald-300 font-bold">{drive.joiningDate || (drive.joiningMonth ? `${drive.joiningMonth} ${drive.joiningYear}` : 'July 2026')}</strong></span>
              </div>
            </div>
          </div>

          {/* Action CTAs: Extend, Cancel, Edit, Export */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setIsExtendDeadlineOpen(true)}
                id="extend-deadline-header-btn"
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-xl text-xs font-semibold border border-amber-500/40 transition flex items-center space-x-1"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Extend Deadline</span>
              </button>

              <button
                onClick={() => setIsEditDriveOpen(true)}
                id="edit-drive-header-btn"
                className="px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 rounded-xl text-xs font-semibold border border-indigo-500/40 transition flex items-center space-x-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Specs</span>
              </button>

              {drive.status !== 'Cancelled' && (
                <button
                  onClick={() => setIsCancelDriveOpen(true)}
                  id="cancel-drive-header-btn"
                  className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-xl text-xs font-semibold border border-rose-500/40 transition flex items-center space-x-1"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Cancel Drive</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full justify-between lg:justify-end pt-1">
              <button
                onClick={() => exportApplicantsCSV(drive.id)}
                id="export-drive-candidates-csv-btn"
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5 text-slate-300" />
                <span>Export CSV</span>
              </button>

              <div className="text-right">
                <select
                  value={drive.status}
                  onChange={(e) => updateDriveStatus(drive.id, e.target.value as Drive['status'])}
                  className="text-xs bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Active">Active</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                  <option value="Closed">Closed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section View Tabs: Pipeline Schedule & Controls vs Candidate Submissions */}
        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveSectionView('candidates')}
              id="tab-view-candidates"
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                activeSectionView === 'candidates'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Candidates Pipeline ({totalApplied})</span>
            </button>
            <button
              onClick={() => setActiveSectionView('schedule')}
              id="tab-view-pipeline-schedule"
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
                activeSectionView === 'schedule'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Pipeline Schedule & Round Controls ({driveRounds.length} Rounds)</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-400">
            Recruiter Controls: Switch, extend, or cancel rounds at any time.
          </p>
        </div>

        {/* Dynamic Recruitment Process Pipeline Tracker Bar (Quick Filters) */}
        {activeSectionView === 'candidates' && (
          <div className="pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {driveRounds.map((round, idx) => {
                const countInRound = baseFilteredCandidates.filter(a => {
                  const cat = getCandidateCategory(a);
                  return cat.categoryKey === round && !cat.isEliminated && !cat.isShortlisted;
                }).length;

                return (
                  <React.Fragment key={round}>
                    <button
                      onClick={() => setActiveCategoryTab(activeCategoryTab === round ? 'all' : round)}
                      className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        activeCategoryTab === round
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-indigo-500/30 text-indigo-200 text-[10px] font-bold flex items-center justify-center border border-indigo-400/40">
                        {idx + 1}
                      </span>
                      <span>{round}</span>
                      <span className="px-1.5 py-0.2 bg-slate-900/60 rounded text-[10px] text-indigo-300">
                        {countInRound}
                      </span>
                    </button>
                    {idx < driveRounds.length - 1 && (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0 hidden sm:block" />
                    )}
                  </React.Fragment>
                );
              })}

              <div className="h-4 w-px bg-slate-700 hidden sm:block mx-1"></div>

              {/* Shortlisted Offer Badge */}
              <button
                onClick={() => setActiveCategoryTab(activeCategoryTab === 'shortlisted' ? 'all' : 'shortlisted')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  activeCategoryTab === 'shortlisted'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                    : 'bg-emerald-950/40 hover:bg-emerald-900/40 text-emerald-300 border-emerald-800/50'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>Shortlisted ({shortlistedTotal})</span>
              </button>

              {/* Rejected Badge */}
              <button
                onClick={() => setActiveCategoryTab(activeCategoryTab === 'rejected' ? 'all' : 'rejected')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  activeCategoryTab === 'rejected'
                    ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                    : 'bg-rose-950/30 hover:bg-rose-900/30 text-rose-300 border-rose-800/40'
                }`}
              >
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                <span>Eliminated ({rejectedTotal})</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* RENDER PIPELINE SCHEDULE MANAGER IF SCHEDULE TAB IS ACTIVE */}
      {activeSectionView === 'schedule' && (
        <PipelineScheduleManager drive={drive} />
      )}

      {/* CANDIDATE FILTER OPTION SECTION (Within the campus drive page) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4" id="recruiter-controls-bar">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Candidate Filters</h3>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100">
              {baseFilteredCandidates.length} of {totalApplied} Applicants
            </span>
          </div>

          <div className="flex items-center space-x-3">
            {/* View Layout Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewLayout('pipeline')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1 transition ${
                  viewLayout === 'pipeline'
                    ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Categorized Process Stages View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Process Stages</span>
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('list')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1 transition ${
                  viewLayout === 'list'
                    ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Consolidated List View"
              >
                <ListFilter className="w-3.5 h-3.5" />
                <span>Compact List</span>
              </button>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center space-x-1 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          
          {/* 1. Candidate Search */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Search Candidate</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, roll, skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                id="search-candidates-input"
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* 2. Round Category / Stage Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Round / Stage</label>
            <select
              value={activeCategoryTab}
              onChange={(e) => setActiveCategoryTab(e.target.value)}
              id="recruiter-stage-filter"
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="all">All Process Stages ({baseFilteredCandidates.length})</option>
              {driveRounds.map((round, idx) => (
                <option key={round} value={round}>
                  Round {idx + 1}: {round}
                </option>
              ))}
              <option value="shortlisted">Shortlisted Candidates (Offers)</option>
              <option value="rejected">Rejected in Middle of Process</option>
            </select>
          </div>

          {/* 3. Department / Branch Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Department</label>
            <select
              value={selectedBranchFilter}
              onChange={(e) => setSelectedBranchFilter(e.target.value)}
              id="recruiter-branch-filter"
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="all">All Departments</option>
              {ALL_BRANCHES.map(branch => (
                <option key={branch} value={branch}>
                  {branch.split('(')[1]?.replace(')', '') || branch}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Year of Studying / Batch Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Year of Studying</label>
            <select
              value={selectedBatchFilter}
              onChange={(e) => setSelectedBatchFilter(e.target.value)}
              id="recruiter-batch-filter"
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="all">All Batches</option>
              <option value="2026">2026 (Final Year)</option>
              <option value="2025">2025 (Immediate Batch)</option>
              <option value="2027">2027 (Pre-Final Year)</option>
              <option value="2024">2024 (Alumni)</option>
            </select>
          </div>
        </div>

        {/* CGPA Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[11px] font-semibold text-slate-500">Min CGPA:</span>
          {[0, 7.0, 7.5, 8.0, 8.5, 9.0].map(cgpaVal => (
            <button
              key={cgpaVal}
              type="button"
              onClick={() => setMinCgpaFilter(cgpaVal)}
              className={`px-2.5 py-1 rounded-lg font-medium text-xs border transition ${
                minCgpaFilter === cgpaVal
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cgpaVal === 0 ? 'All CGPAs' : `≥ ${cgpaVal}`}
            </button>
          ))}
        </div>
      </div>

      {/* CATEGORIZED CANDIDATES DISPLAY SECTION */}
      {baseFilteredCandidates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 space-y-3" id="no-candidates-found">
          <Users className="w-10 h-10 mx-auto text-slate-300" />
          <div>
            <p className="text-sm font-semibold text-slate-700">No candidates match the specified filter criteria</p>
            <p className="text-xs text-slate-400 mt-1">Try resetting the department, year of studying, or search filters.</p>
          </div>
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="px-4 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold transition"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6" id="candidates-pipeline-table">
          
          {/* Loop over categorized groups (Rounds -> Shortlisted -> Rejected) */}
          {displayedGroups.map((group) => {
            const isShortlistedGroup = group.type === 'shortlisted';
            const isRejectedGroup = group.type === 'rejected';
            const isRoundGroup = group.type === 'round';

            const allInGroupSelected = group.candidates.length > 0 && group.candidates.every(c => selectedAppIds.has(c.id));
            const someInGroupSelected = group.candidates.some(c => selectedAppIds.has(c.id));

            return (
              <div 
                key={group.key} 
                id={`category-group-${group.key}`}
                className={`rounded-2xl border shadow-xs overflow-hidden transition ${
                  isShortlistedGroup 
                    ? 'bg-white border-emerald-200' 
                    : isRejectedGroup 
                    ? 'bg-white border-rose-200' 
                    : 'bg-white border-slate-200'
                }`}
              >
                {/* Category Header */}
                <div className={`px-6 py-3.5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isShortlistedGroup 
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' 
                    : isRejectedGroup 
                    ? 'bg-rose-50/60 border-rose-200 text-rose-950' 
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}>
                  <div className="flex items-center space-x-3">
                    {/* Select all in group toggle checkbox */}
                    {isRoundGroup && group.candidates.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleSelectGroup(group.candidates)}
                        className="text-slate-400 hover:text-indigo-600 transition"
                        title={allInGroupSelected ? "Deselect All in Stage" : "Select All in Stage"}
                      >
                        {allInGroupSelected ? (
                          <CheckSquare className="w-4 h-4 text-indigo-600" />
                        ) : someInGroupSelected ? (
                          <CheckSquare className="w-4 h-4 text-indigo-400" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-300" />
                        )}
                      </button>
                    )}

                    {group.stepNumber && (
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                        {group.stepNumber}
                      </span>
                    )}
                    {isShortlistedGroup && (
                      <Award className="w-5 h-5 text-emerald-600" />
                    )}
                    {isRejectedGroup && (
                      <XCircle className="w-5 h-5 text-rose-600" />
                    )}
                    <div>
                      <h3 className="text-sm font-bold">{group.title}</h3>
                      <p className="text-[11px] opacity-75">{group.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5">
                    {/* Quick Move All in Round CTA */}
                    {isRoundGroup && group.candidates.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCandidatesToMove(group.candidates);
                          setIsMoveRoundModalOpen(true);
                        }}
                        className="px-3 py-1 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold transition flex items-center space-x-1 shadow-2xs"
                      >
                        <ArrowRight className="w-3 h-3 text-indigo-600" />
                        <span>Move All ({group.candidates.length}) to Next Round →</span>
                      </button>
                    )}

                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      isShortlistedGroup 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                        : isRejectedGroup 
                        ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                        : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                    }`}>
                      {group.candidates.length} {group.candidates.length === 1 ? 'Candidate' : 'Candidates'}
                    </span>
                  </div>
                </div>

                {/* Candidate Rows in this Category (Abstracted to Name, University Number & Applicant Status) */}
                {group.candidates.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs italic">
                    No candidates currently in this stage.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100" id={`category-candidates-list-${group.key}`}>
                    {group.candidates.map((app) => {
                      const isEliminated = app.status === 'Rejected' || !!app.eliminatedAtRound;
                      const isOffered = app.status === 'Offer Extended' || app.status === 'Offer Accepted';
                      const isSelected = selectedAppIds.has(app.id);

                      return (
                        <div
                          key={app.id}
                          id={`candidate-row-${app.id}`}
                          onClick={() => setSelectedCandidateApp(app)}
                          className={`px-6 py-4 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group ${
                            isSelected ? 'bg-indigo-50/70 border-l-4 border-indigo-600' : 'hover:bg-indigo-50/40'
                          }`}
                        >
                          {/* Left: Checkbox + Abstracted Info 1 & 2: Candidate Name & University Number */}
                          <div className="flex items-center space-x-3.5">
                            {/* Checkbox for Bulk Next Round Actions */}
                            {!isEliminated && (
                              <button
                                type="button"
                                onClick={(e) => toggleCandidateSelection(app.id, e)}
                                className="text-slate-400 hover:text-indigo-600 p-0.5 transition"
                                title="Select candidate for next round"
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-300" />
                                )}
                              </button>
                            )}

                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 border transition ${
                              isOffered 
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 group-hover:scale-105' 
                                : isEliminated 
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' 
                                : 'bg-gradient-to-tr from-[#3B49DF] to-[#5B6BF6] text-white border border-[#3B49DF]/30 group-hover:scale-105 shadow-xs'
                            }`}>
                              {app.studentName.split(' ').map(n => n[0]).join('')}
                            </div>

                            <div>
                              <div className="flex items-center space-x-2">
                                <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#3B49DF] transition">
                                  {app.studentName}
                                </h4>
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-mono font-bold rounded-md border border-slate-200">
                                  {app.studentRoll}
                                </span>
                              </div>

                              <span className="text-[11px] text-slate-400 group-hover:text-indigo-400 transition flex items-center gap-1 mt-0.5">
                                <span>Click to open candidate details & academic dossier</span>
                                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
                              </span>
                            </div>
                          </div>

                          {/* Right: Applicant Status & Quick "Move to Next Round" Option */}
                          <div className="flex items-center space-x-2.5 self-end sm:self-center">
                            {app.eliminatedAtRound && (
                              <span className="text-[11px] text-rose-600 font-medium hidden md:inline">
                                Eliminated at: {app.eliminatedAtRound}
                              </span>
                            )}

                            {/* Status Badge */}
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border transition backdrop-blur-md ${
                              app.status === 'Offer Accepted' ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30' :
                              app.status === 'Offer Extended' ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30' :
                              app.status === 'Rejected' ? 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30' :
                              app.status === 'Interviewing' ? 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30' :
                              app.status === 'Shortlisted' ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30' :
                              'bg-[#3B49DF]/10 text-[#2B35A0] dark:bg-[#6E7BF5]/15 dark:text-[#C7CEFC] border-[#3B49DF]/20'
                            }`}>
                              {app.status}
                            </span>

                            {/* Direct Action: Move Candidate to Next Round Button */}
                            {!isEliminated && !isOffered && app.status !== 'Shortlisted' && (
                              <button
                                type="button"
                                onClick={(e) => handleOpenMoveModalForSingle(app, e)}
                                id={`move-candidate-next-round-btn-${app.id}`}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5"
                                title="Move Candidate to Next Round"
                              >
                                <span>Move to Next Round</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}

                            {/* Direct Action: Issue Job Offer for Shortlisted Candidate */}
                            {app.status === 'Shortlisted' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onIssueOffer(app);
                                }}
                                id={`issue-offer-btn-${app.id}`}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5"
                                title="Issue Job Offer"
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>Issue Job Offer</span>
                              </button>
                            )}

                            {/* View Dossier Icon Button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCandidateApp(app);
                              }}
                              id={`open-dossier-btn-${app.id}`}
                              className="p-1.5 rounded-lg bg-slate-100 group-hover:bg-indigo-600 text-slate-600 group-hover:text-white transition"
                              title="View full candidate details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

        </div>
      )}

      {/* Floating Sticky Bulk Actions Bar (When candidates are selected) */}
      {selectedAppIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white px-6 py-3.5 rounded-2xl shadow-2xl border border-indigo-500/40 flex items-center space-x-4 animate-scale-up">
          <div className="flex items-center space-x-2">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
              {selectedAppIds.size}
            </span>
            <span className="text-xs font-bold text-slate-200">
              {selectedAppIds.size === 1 ? '1 Candidate Selected' : `${selectedAppIds.size} Candidates Selected`}
            </span>
          </div>

          <div className="h-4 w-px bg-slate-700"></div>

          {/* Bulk Move CTA */}
          <button
            type="button"
            onClick={handleOpenMoveModalForSelected}
            id="bulk-move-next-round-btn"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition flex items-center space-x-1.5"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>Move Selected to Next Round</span>
          </button>

          {/* Deselect button */}
          <button
            type="button"
            onClick={() => setSelectedAppIds(new Set())}
            className="text-xs text-slate-400 hover:text-white transition font-medium"
          >
            Clear Selection
          </button>
        </div>
      )}

      {/* Move to Next Round Modal */}
      {isMoveRoundModalOpen && (
        <MoveToNextRoundModal
          isOpen={isMoveRoundModalOpen}
          onClose={() => {
            setIsMoveRoundModalOpen(false);
            setCandidatesToMove([]);
          }}
          applications={candidatesToMove}
          drive={drive}
          onSuccess={(msg) => {
            showToast(msg);
            setSelectedAppIds(new Set());
          }}
        />
      )}

      {/* Candidate Full Details Popup Modal */}
      {selectedCandidateApp && (
        <CandidateDetailModal
          application={selectedCandidateApp}
          drive={drive}
          onClose={() => setSelectedCandidateApp(null)}
          onScheduleInterview={onScheduleInterview}
          onIssueOffer={onIssueOffer}
          onMoveToNextRound={(app) => {
            setSelectedCandidateApp(null);
            handleOpenMoveModalForSingle(app);
          }}
        />
      )}

      {/* Extend Deadline Modal */}
      {isExtendDeadlineOpen && (
        <ExtendDeadlineModal
          isOpen={isExtendDeadlineOpen}
          onClose={() => setIsExtendDeadlineOpen(false)}
          drive={drive}
        />
      )}

      {/* Cancel Drive Modal */}
      {isCancelDriveOpen && (
        <CancelDriveModal
          isOpen={isCancelDriveOpen}
          onClose={() => setIsCancelDriveOpen(false)}
          drive={drive}
        />
      )}

      {/* Edit Drive Specifications Modal */}
      {isEditDriveOpen && (
        <EditDriveModal
          isOpen={isEditDriveOpen}
          onClose={() => setIsEditDriveOpen(false)}
          drive={drive}
        />
      )}

    </div>
  );
};


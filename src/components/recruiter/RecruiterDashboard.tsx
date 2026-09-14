import React, { useState, useMemo } from 'react';
import { 
  Building2, Users, Briefcase, Calendar, Award, Plus, Download, 
  Search, Filter, CheckCircle2, XCircle, Clock, Sparkles, ChevronRight, 
  Star, MessageSquare, ArrowUpRight, Check, X, Eye, FileText,
  DollarSign, MapPin, GraduationCap, Layers, ArrowRight, Settings
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Application, Drive, InterviewRound, RoundStatus } from '../../types';
import { CreateDriveModal } from './CreateDriveModal';
import { ScheduleInterviewModal } from './ScheduleInterviewModal';
import { IssueOfferModal } from './IssueOfferModal';
import { CampusDriveDetailPage } from './CampusDriveDetailPage';
import { RecruiterSettings } from './RecruiterSettings';

export const RecruiterDashboard: React.FC = () => {
  const { 
    currentCompany, drives, applications, offers, currentUser, 
    updateRoundStatus, exportApplicantsCSV,
    recruiterActiveSection, setRecruiterActiveSection 
  } = useApp();

  // If a drive is selected, we show its dedicated detail & candidate management page
  const [selectedDriveId, setSelectedDriveId] = useState<string | null>(null);

  // Drives search and filter state (for the Drives List view)
  const [driveSearch, setDriveSearch] = useState('');
  const [driveStatusFilter, setDriveStatusFilter] = useState<string>('all');

  // Modals
  const [isCreateDriveOpen, setIsCreateDriveOpen] = useState(false);
  const [schedulingApp, setSchedulingApp] = useState<Application | null>(null);
  const [offerApp, setOfferApp] = useState<Application | null>(null);
  const [viewingCandidateApp, setViewingCandidateApp] = useState<Application | null>(null);

  // Filter drives belonging to current recruiter's company
  const companyDrives = useMemo(() => {
    return drives.filter(d => d.companyId === currentCompany.id);
  }, [drives, currentCompany.id]);

  const companyApplications = useMemo(() => {
    return applications.filter(a => a.companyId === currentCompany.id);
  }, [applications, currentCompany.id]);

  // Filtered drives list for the main recruiter page
  const filteredCompanyDrives = useMemo(() => {
    return companyDrives.filter(drive => {
      if (driveStatusFilter !== 'all' && drive.status !== driveStatusFilter) {
        return false;
      }
      if (driveSearch.trim()) {
        const q = driveSearch.toLowerCase();
        const matchTitle = drive.title.toLowerCase().includes(q);
        const matchRole = drive.jobRole.toLowerCase().includes(q);
        const matchLoc = drive.location.toLowerCase().includes(q);
        const matchSkills = drive.requiredSkills.some(s => s.toLowerCase().includes(q));
        if (!matchTitle && !matchRole && !matchLoc && !matchSkills) {
          return false;
        }
      }
      return true;
    });
  }, [companyDrives, driveStatusFilter, driveSearch]);

  const totalOffersIssued = offers.filter(o => o.companyId === currentCompany.id).length;
  const totalPlacedCount = applications.filter(a => a.companyId === currentCompany.id && a.status === 'Offer Accepted').length;

  // Selected Drive Object if on detail page
  const activeDrive = companyDrives.find(d => d.id === selectedDriveId) || null;

  // Render Recruiter Settings page if selected in navigation
  if (recruiterActiveSection === 'settings') {
    return (
      <RecruiterSettings onBackToDrives={() => setRecruiterActiveSection('drives')} />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" id="recruiter-dashboard-container">
      
      {/* If a particular drive is selected, render the dedicated Campus Drive Page */}
      {activeDrive ? (
        <CampusDriveDetailPage
          drive={activeDrive}
          onBack={() => setSelectedDriveId(null)}
          allCompanyDrives={companyDrives}
          onSelectDrive={(id) => setSelectedDriveId(id)}
          onScheduleInterview={(app) => setSchedulingApp(app)}
          onIssueOffer={(app) => setOfferApp(app)}
          onViewCandidate={(app) => setViewingCandidateApp(app)}
        />
      ) : (
        /* MAIN RECRUITER PORTAL: ALL CAMPUS DRIVES LIST VIEW */
        <div className="space-y-6" id="recruiter-drives-overview">
          
          {/* Top Banner & Metrics */}
          <div className="ambient-hero-banner rounded-3xl text-white p-6 shadow-xs border border-[#1C2436] relative overflow-hidden" id="recruiter-profile-card">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center space-x-4">
                <img
                  src={currentCompany.logo}
                  alt={currentCompany.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-[#1C2436] bg-white shadow-xs shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold text-white tracking-tight">{currentCompany.name} Recruiter Studio</h1>
                    <span className="px-2.5 py-0.5 backdrop-blur-md bg-[#0D9488]/15 text-[#5EEAD4] text-xs font-semibold rounded-full border border-[#14B8A6]/30">
                      {currentCompany.tier}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 font-medium">
                    Recruiter: <strong className="text-white">{currentUser.name}</strong> ({currentUser.designation || 'Lead Campus Recruiter'}) • {currentCompany.industry}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Headquarters / Campus Hub: {currentCompany.location}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setRecruiterActiveSection('settings')}
                  id="recruiter-nav-to-settings-btn"
                  className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-xl text-xs font-semibold border border-slate-700/80 transition flex items-center space-x-1.5 shadow-xs"
                  title="Recruiter Account Settings"
                >
                  <Settings className="w-4 h-4 text-emerald-400" />
                  <span>Account Settings</span>
                </button>

                <button
                  onClick={() => exportApplicantsCSV()}
                  id="export-applicants-csv-btn"
                  className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-xl text-xs font-semibold border border-slate-700/80 transition flex items-center space-x-1.5 shadow-xs"
                >
                  <Download className="w-4 h-4 text-slate-300" />
                  <span>Export Pipeline CSV</span>
                </button>

                <button
                  onClick={() => setIsCreateDriveOpen(true)}
                  id="open-create-drive-btn"
                  className="px-5 py-2 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post New Campus Drive</span>
                </button>
              </div>
            </div>

            {/* Quick Metric Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
              <div className="bg-[#0F1420]/80 p-3 rounded-xl border border-[#1C2436] shadow-xs">
                <span className="text-slate-400 block text-[11px]">Active Campus Drives</span>
                <span className="text-lg font-bold text-white mt-0.5 block">{companyDrives.length}</span>
              </div>
              <div className="bg-[#0F1420]/80 p-3 rounded-xl border border-[#1C2436] shadow-xs">
                <span className="text-slate-400 block text-[11px]">Total Candidate Pool</span>
                <span className="text-lg font-bold text-white mt-0.5 block">{companyApplications.length}</span>
              </div>
              <div className="bg-[#0F1420]/80 p-3 rounded-xl border border-[#1C2436] shadow-xs">
                <span className="text-slate-400 block text-[11px]">Offers Extended</span>
                <span className="text-lg font-bold text-emerald-400 mt-0.5 block">{totalOffersIssued}</span>
              </div>
              <div className="bg-[#0F1420]/80 p-3 rounded-xl border border-[#1C2436] shadow-xs">
                <span className="text-slate-400 block text-[11px]">Accepted & Secured Placed</span>
                <span className="text-lg font-bold text-emerald-300 mt-0.5 block">{totalPlacedCount}</span>
              </div>
            </div>
          </div>

          {/* Drive Search and Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs" id="recruiter-controls-bar">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Drive Status</label>
                <select
                  value={driveStatusFilter}
                  onChange={(e) => setDriveStatusFilter(e.target.value)}
                  id="recruiter-drive-status-filter"
                  className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="all">All Drives ({companyDrives.length})</option>
                  <option value="Active">Active Drives</option>
                  <option value="Upcoming">Upcoming Drives</option>
                  <option value="Completed">Completed Drives</option>
                  <option value="Closed">Closed Drives</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Search Campus Drives</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search drive title, role, skills, location..."
                  value={driveSearch}
                  onChange={(e) => setDriveSearch(e.target.value)}
                  id="search-drives-input"
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none w-72"
                />
              </div>
            </div>
          </div>

          {/* CAMPUS DRIVES LIST */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" id="candidates-pipeline-table">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">Company Campus Recruitment Drives</h3>
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[11px] font-bold rounded-full">
                  {filteredCompanyDrives.length} Drives
                </span>
              </div>
              <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                Click any campus drive to view applied candidates, their details & manage pipeline
              </span>
            </div>

            {filteredCompanyDrives.length === 0 ? (
              <div className="p-12 text-center text-slate-500 space-y-3">
                <Briefcase className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">No campus recruitment drives found</p>
                <p className="text-xs text-slate-400">Post a new campus drive or adjust your search filters.</p>
                <button
                  onClick={() => setIsCreateDriveOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-xs transition inline-flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post Campus Drive</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredCompanyDrives.map(drive => {
                  // Calculate metrics for this drive
                  const driveApps = applications.filter(a => a.driveId === drive.id);
                  const applicantsCount = driveApps.length;
                  const inInterviewCount = driveApps.filter(a => a.status === 'Interviewing' || a.status === 'Shortlisted').length;
                  const offersCount = driveApps.filter(a => a.status === 'Offer Extended' || a.status === 'Offer Accepted').length;

                  return (
                    <div 
                      key={drive.id}
                      id={`recruiter-drive-card-${drive.id}`}
                      className="p-6 hover:bg-slate-50/80 transition cursor-pointer group"
                      onClick={() => setSelectedDriveId(drive.id)}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                        
                        {/* Drive Core Info */}
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition flex items-center gap-1.5">
                              <span>{drive.title}</span>
                              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition" />
                            </h4>
                            
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              drive.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              drive.status === 'Upcoming' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                              'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}>
                              {drive.status}
                            </span>

                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-md border border-slate-200">
                              {drive.jobRole}
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 line-clamp-2">
                            {drive.description}
                          </p>

                          {/* Quick specs pills */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 pt-1">
                            <span className="flex items-center space-x-1">
                              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Package: <strong className="text-slate-900 font-bold">{drive.ctcOffered} LPA</strong></span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>{drive.location}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                              <span>Min CGPA: <strong className="text-slate-800">{drive.minCgpa}</strong></span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <Calendar className="w-3.5 h-3.5 text-amber-500" />
                              <span>Kickoff: {drive.driveDate}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <Clock className="w-3.5 h-3.5 text-rose-500" />
                              <span>
                                Deadline: {new Date(drive.deadline).toLocaleDateString()}
                                {drive.isDeadlineExtended && (
                                  <span className="ml-1 px-1.5 py-0.2 bg-amber-100 text-amber-800 font-bold rounded text-[9px]">
                                    Extended
                                  </span>
                                )}
                              </span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1 text-emerald-700 font-semibold">
                              <span>Joining: {drive.joiningDate || (drive.joiningMonth ? `${drive.joiningMonth} ${drive.joiningYear}` : 'July 2026')}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1 text-indigo-600 font-semibold">
                              <Layers className="w-3.5 h-3.5" />
                              <span>{drive.pipelineRounds?.length || drive.rounds?.length || 3} Pipeline Rounds</span>
                            </span>
                          </div>

                          {/* Required skills tags */}
                          <div className="flex flex-wrap items-center gap-1 pt-1 text-[11px]">
                            <span className="text-slate-400 font-semibold mr-1">Skills:</span>
                            {drive.requiredSkills.slice(0, 5).map(skill => (
                              <span key={skill} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md font-medium">
                                {skill}
                              </span>
                            ))}
                            {drive.requiredSkills.length > 5 && (
                              <span className="px-1.5 py-0.5 text-slate-400 font-medium">
                                +{drive.requiredSkills.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right: Candidate Pool Metrics & Navigation CTA */}
                        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100 shrink-0">
                          
                          {/* Applicants summary pill */}
                          <div className="flex items-center space-x-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                            <div className="text-center px-2">
                              <span className="text-lg font-bold text-indigo-700 block leading-tight">{applicantsCount}</span>
                              <span className="text-[10px] text-slate-500 uppercase font-semibold">Applied</span>
                            </div>
                            <div className="h-6 w-px bg-slate-200"></div>
                            <div className="text-center px-2">
                              <span className="text-sm font-bold text-amber-600 block leading-tight">{inInterviewCount}</span>
                              <span className="text-[10px] text-slate-500 uppercase font-semibold">In Rounds</span>
                            </div>
                            <div className="h-6 w-px bg-slate-200"></div>
                            <div className="text-center px-2">
                              <span className="text-sm font-bold text-emerald-600 block leading-tight">{offersCount}</span>
                              <span className="text-[10px] text-slate-500 uppercase font-semibold">Offered</span>
                            </div>
                          </div>

                          {/* CTA Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDriveId(drive.id);
                            }}
                            id={`view-candidates-btn-${drive.id}`}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5 group-hover:shadow-md"
                          >
                            <span>View Candidates ({applicantsCount})</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Candidate Profile Details Modal */}
      {viewingCandidateApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="candidate-details-modal">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Candidate Academic & Placement Dossier</h3>
              <button onClick={() => setViewingCandidateApp(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-xs text-slate-700 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center space-x-3.5 border-b border-slate-100 pb-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                  {viewingCandidateApp.studentName.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{viewingCandidateApp.studentName}</h4>
                  <p className="text-slate-500">{viewingCandidateApp.studentRoll} • {viewingCandidateApp.studentBranch}</p>
                  <p className="font-semibold text-indigo-600 mt-0.5">Cumulative CGPA: {viewingCandidateApp.studentCgpa.toFixed(2)} / 10.0</p>
                </div>
              </div>

              {/* Verified Technical Skills */}
              <div>
                <p className="font-bold text-slate-800 uppercase tracking-wider mb-1.5 text-[10px]">
                  Candidate Skills Portfolio
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {viewingCandidateApp.studentSkills.map(s => (
                    <span key={s} className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-md font-semibold text-slate-700">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Skill Match Analysis */}
              <div className="p-3.5 bg-indigo-50 rounded-xl border border-indigo-100 space-y-1.5">
                <p className="font-bold text-indigo-950 flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>AI Skill Match & Competency Analysis</span>
                </p>
                <p className="text-indigo-900">
                  Target Campus Drive: <strong>{viewingCandidateApp.driveTitle}</strong>
                </p>
                <p className="text-indigo-900">
                  Match Score: <strong className="text-indigo-700 font-extrabold">{viewingCandidateApp.matchScore.toFixed(0)}%</strong> ({viewingCandidateApp.matchedSkills.length} of {viewingCandidateApp.matchedSkills.length + viewingCandidateApp.missingSkills.length} required skills matched).
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {viewingCandidateApp.matchedSkills.map(s => (
                    <span key={s} className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-medium text-[11px]">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setViewingCandidateApp(null)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold text-xs transition"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateDriveModal
        isOpen={isCreateDriveOpen}
        onClose={() => setIsCreateDriveOpen(false)}
      />

      <ScheduleInterviewModal
        isOpen={!!schedulingApp}
        onClose={() => setSchedulingApp(null)}
        application={schedulingApp}
      />

      <IssueOfferModal
        isOpen={!!offerApp}
        onClose={() => setOfferApp(null)}
        application={offerApp}
      />

    </div>
  );
};

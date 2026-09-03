import React, { useState } from 'react';
import { 
  Briefcase, X, Plus, Trash2, Check, DollarSign, Calendar, MapPin, 
  Layers, ArrowUp, ArrowDown, Clock, AlertCircle, Sparkles, HelpCircle,
  GraduationCap
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Branch, PipelineRoundConfig, RoundType } from '../../types';
import { SKILL_GAZETTEER } from '../../data/mockData';

interface CreateDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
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

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const YEARS = [2026, 2027, 2028, 2029, 2030];

const STANDARD_ROUND_NAMES = [
  'Online Assessment',
  'Group Discussion',
  'Technical Interview 1',
  'Technical Interview 2',
  'System Design',
  'Managerial Round',
  'HR / Behavioral',
];

export const CreateDriveModal: React.FC<CreateDriveModalProps> = ({ isOpen, onClose }) => {
  const { createDrive, currentCompany } = useApp();

  // Basic Information
  const [title, setTitle] = useState('');
  const [jobRole, setJobRole] = useState('Software Engineer (SDE-I)');
  const [location, setLocation] = useState('Bengaluru / Hyderabad / Remote');
  const [ctcOffered, setCtcOffered] = useState<number>(24.0);
  const [baseSalary, setBaseSalary] = useState<number>(18.0);
  const [minCgpa, setMinCgpa] = useState<number>(7.5);
  const [maxBacklogs, setMaxBacklogs] = useState<number>(0);
  const [totalPositions, setTotalPositions] = useState<number>(10);
  
  // Tentative Joining Date (Month and Year ONLY)
  const [joiningMonth, setJoiningMonth] = useState('July');
  const [joiningYear, setJoiningYear] = useState(2026);

  // Application Deadline
  const [deadlineDate, setDeadlineDate] = useState('2026-09-15');
  const [deadlineTime, setDeadlineTime] = useState('23:59');

  // Overall Drive Start Date
  const [driveStartDate, setDriveStartDate] = useState('2026-09-20');

  // Description & Requirements
  const [description, setDescription] = useState('Exciting opportunity for graduate software engineers to build scalable distributed architectures, cloud services, and developer tooling.');
  
  const [allowedBranches, setAllowedBranches] = useState<Branch[]>([
    'Computer Science & Engineering (CSE)',
    'Information Technology (IT)',
    'Data Science & AI (DS/AI)',
  ]);

  const [requiredSkills, setRequiredSkills] = useState<string[]>(['Python', 'Django', 'PostgreSQL', 'Docker', 'REST API']);
  const [customSkill, setCustomSkill] = useState('');

  // Configurable Pipeline Rounds with 1 - n days duration specified by recruiter
  const [pipelineRounds, setPipelineRounds] = useState<Array<{
    id: string;
    roundNumber: number;
    name: string;
    startDate: string;
    durationDays: number; // 1 to n days
    endDate: string;
    mode: string;
    description: string;
  }>>([
    {
      id: 'p-init-1',
      roundNumber: 1,
      name: 'Online Assessment',
      startDate: '2026-09-20',
      durationDays: 2,
      endDate: '2026-09-21',
      mode: 'Online Coding / HackerRank',
      description: 'Data Structures, Algorithms & core problem solving',
    },
    {
      id: 'p-init-2',
      roundNumber: 2,
      name: 'Technical Interview 1',
      startDate: '2026-09-24',
      durationDays: 3,
      endDate: '2026-09-26',
      mode: 'Virtual 1-on-1 (Google Meet)',
      description: 'System design, live coding, and technical deep dive',
    },
    {
      id: 'p-init-3',
      roundNumber: 3,
      name: 'HR / Behavioral',
      startDate: '2026-09-29',
      durationDays: 1,
      endDate: '2026-09-29',
      mode: 'Virtual HR Discussion',
      description: 'Cultural fit, team values, and compensation review',
    }
  ]);

  if (!isOpen) return null;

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

  const handleToggleBranch = (branch: Branch) => {
    if (allowedBranches.includes(branch)) {
      setAllowedBranches(allowedBranches.filter(b => b !== branch));
    } else {
      setAllowedBranches([...allowedBranches, branch]);
    }
  };

  const handleAddSkill = (skill: string) => {
    if (skill && !requiredSkills.includes(skill)) {
      setRequiredSkills([...requiredSkills, skill]);
      setCustomSkill('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setRequiredSkills(requiredSkills.filter(s => s !== skill));
  };

  // Pipeline Round management
  const handleUpdateRound = (index: number, updates: Partial<typeof pipelineRounds[0]>) => {
    setPipelineRounds(prev => {
      const copy = [...prev];
      const target = { ...copy[index], ...updates };
      if (updates.startDate || updates.durationDays !== undefined) {
        target.endDate = computeEndDate(target.startDate, target.durationDays);
      }
      copy[index] = target;
      return copy;
    });
  };

  const handleAddRound = () => {
    const nextRoundNum = pipelineRounds.length + 1;
    // Guess default start date 2 days after last round end date
    let nextStart = driveStartDate;
    if (pipelineRounds.length > 0) {
      const lastRound = pipelineRounds[pipelineRounds.length - 1];
      if (lastRound.endDate) {
        const d = new Date(lastRound.endDate);
        d.setDate(d.getDate() + 2);
        nextStart = d.toISOString().split('T')[0];
      }
    }

    const newRound = {
      id: `p-new-${Date.now()}`,
      roundNumber: nextRoundNum,
      name: `Round ${nextRoundNum} Interview`,
      startDate: nextStart,
      durationDays: 2,
      endDate: computeEndDate(nextStart, 2),
      mode: 'Virtual (Google Meet)',
      description: 'Candidate assessment',
    };

    setPipelineRounds([...pipelineRounds, newRound]);
  };

  const handleRemoveRound = (index: number) => {
    if (pipelineRounds.length <= 1) {
      alert('A campus drive must have at least one pipeline round.');
      return;
    }
    const filtered = pipelineRounds.filter((_, i) => i !== index);
    const renumbered = filtered.map((r, i) => ({ ...r, roundNumber: i + 1 }));
    setPipelineRounds(renumbered);
  };

  const handleMoveRound = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= pipelineRounds.length) return;
    
    const copy = [...pipelineRounds];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    
    const renumbered = copy.map((r, i) => ({ ...r, roundNumber: i + 1 }));
    setPipelineRounds(renumbered);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || requiredSkills.length === 0 || allowedBranches.length === 0) {
      alert('Please fill all required drive details and select at least one branch & skill.');
      return;
    }

    if (pipelineRounds.length === 0) {
      alert('Please configure at least one recruitment pipeline round.');
      return;
    }

    // Format ISO deadline
    const fullDeadline = `${deadlineDate}T${deadlineTime || '23:59'}:00Z`;

    // Tentative joining date string: Month and Year only
    const joiningDateFormatted = `${joiningMonth} ${joiningYear}`;

    // Map pipeline rounds to PipelineRoundConfig
    const formattedPipelineRounds: PipelineRoundConfig[] = pipelineRounds.map(r => ({
      id: r.id,
      roundNumber: r.roundNumber,
      name: r.name,
      startDate: r.startDate,
      durationDays: Number(r.durationDays) || 1,
      endDate: r.endDate || computeEndDate(r.startDate, r.durationDays),
      status: 'Upcoming',
      mode: r.mode,
      description: r.description,
    }));

    createDrive({
      title,
      jobRole,
      location,
      ctcOffered: Number(ctcOffered),
      baseSalary: Number(baseSalary),
      minCgpa: Number(minCgpa),
      maxBacklogs: Number(maxBacklogs),
      totalPositions: Number(totalPositions),
      joiningDate: joiningDateFormatted,
      joiningMonth,
      joiningYear,
      driveDate: driveStartDate,
      deadline: fullDeadline,
      description,
      allowedBranches,
      requiredSkills,
      rounds: formattedPipelineRounds.map(r => r.name as RoundType),
      pipelineRounds: formattedPipelineRounds,
      status: 'Active',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="create-drive-modal-overlay">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]" id="create-drive-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Post Campus Recruitment Drive</h3>
              <p className="text-xs text-slate-400">Recruiting Organization: {currentCompany.name}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-create-drive-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          
          {/* Basic Drive Details */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-200">
              <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
              <span>1. Job Profile & Compensation</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Drive Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SDE-I Cloud Systems Graduate"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  id="create-drive-title-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Job Role / Designation *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Engineer (Backend)"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  id="create-drive-role-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  CTC Offered (LPA) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={ctcOffered}
                  onChange={(e) => setCtcOffered(parseFloat(e.target.value) || 0)}
                  id="create-drive-ctc-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Base Component (LPA) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={baseSalary}
                  onChange={(e) => setBaseSalary(parseFloat(e.target.value) || 0)}
                  id="create-drive-base-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Min CGPA *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  required
                  value={minCgpa}
                  onChange={(e) => setMinCgpa(parseFloat(e.target.value) || 0)}
                  id="create-drive-cgpa-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Open Positions
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={totalPositions}
                  onChange={(e) => setTotalPositions(parseInt(e.target.value) || 1)}
                  id="create-drive-positions-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Work Location / Mode
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bengaluru / Hyderabad / Hybrid"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  id="create-drive-location-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Max Active Backlogs Permitted
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  required
                  value={maxBacklogs}
                  onChange={(e) => setMaxBacklogs(parseInt(e.target.value) || 0)}
                  id="create-drive-backlogs-input"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Key Dates: Application Deadline & Tentative Joining Date */}
          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-200">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              <span>2. Application Deadline & Tentative Joining Date</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Application Deadline */}
              <div className="sm:col-span-1 p-3.5 bg-rose-50/50 border border-rose-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-rose-900 uppercase tracking-wider text-[11px]">
                    Application Deadline *
                  </label>
                  <span className="px-1.5 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-bold rounded">Fixed</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">Date</span>
                    <input
                      type="date"
                      required
                      value={deadlineDate}
                      onChange={(e) => setDeadlineDate(e.target.value)}
                      id="create-drive-deadline-date"
                      className="w-full p-2 bg-white border border-rose-200 rounded-lg text-xs font-semibold text-rose-950 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">Time</span>
                    <input
                      type="time"
                      value={deadlineTime}
                      onChange={(e) => setDeadlineTime(e.target.value)}
                      id="create-drive-deadline-time"
                      className="w-full p-2 bg-white border border-rose-200 rounded-lg text-xs font-semibold text-rose-950 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-rose-700">
                  Applications will close automatically at this deadline. You can extend it later at any time.
                </p>
              </div>

              {/* Tentative Joining Date (Month and Year ONLY) */}
              <div className="sm:col-span-1 p-3.5 bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-emerald-900 uppercase tracking-wider text-[11px]">
                    Tentative Joining Date *
                  </label>
                  <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">Month & Year Only</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">Month</span>
                    <select
                      value={joiningMonth}
                      onChange={(e) => setJoiningMonth(e.target.value)}
                      id="create-drive-joining-month"
                      className="w-full p-2 bg-white border border-emerald-200 rounded-lg text-xs font-bold text-emerald-950 focus:ring-2 focus:ring-emerald-400 focus:outline-none cursor-pointer"
                    >
                      {MONTHS.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">Year</span>
                    <select
                      value={joiningYear}
                      onChange={(e) => setJoiningYear(parseInt(e.target.value))}
                      id="create-drive-joining-year"
                      className="w-full p-2 bg-white border border-emerald-200 rounded-lg text-xs font-bold text-emerald-950 focus:ring-2 focus:ring-emerald-400 focus:outline-none cursor-pointer"
                    >
                      {YEARS.map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-[10px] text-emerald-700">
                  Specified as <strong>{joiningMonth} {joiningYear}</strong> on student offer letters & drive briefs.
                </p>
              </div>

              {/* Drive Start Date */}
              <div className="sm:col-span-1 p-3.5 bg-indigo-50/50 border border-indigo-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-indigo-900 uppercase tracking-wider text-[11px]">
                    Drive Kickoff Date *
                  </label>
                  <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded">Round 1</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block mb-0.5">Kickoff Date</span>
                  <input
                    type="date"
                    required
                    value={driveStartDate}
                    onChange={(e) => setDriveStartDate(e.target.value)}
                    id="create-drive-start-date"
                    className="w-full p-2 bg-white border border-indigo-200 rounded-lg text-xs font-semibold text-indigo-950 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                  />
                </div>
                <p className="text-[10px] text-indigo-700">
                  Date when the first round (e.g. Assessment) begins.
                </p>
              </div>
            </div>
          </div>

          {/* Selection Pipeline Rounds (1 - n days specified for each pipeline round) */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>3. Selection Pipeline Rounds & Schedule ({pipelineRounds.length} Rounds)</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Specify the date and duration (<strong>1 to n days</strong>) for each round. You can reorder, extend, or cancel any round at any time.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddRound}
                id="add-pipeline-round-btn"
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-bold border border-indigo-200 flex items-center space-x-1 transition self-start sm:self-auto shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Pipeline Round</span>
              </button>
            </div>

            {/* Pipeline Round Cards */}
            <div className="space-y-3" id="pipeline-rounds-builder-container">
              {pipelineRounds.map((round, index) => (
                <div 
                  key={round.id}
                  id={`round-builder-card-${index}`}
                  className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 relative hover:border-indigo-300 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <div className="flex items-center space-x-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                        {index + 1}
                      </span>
                      <span className="font-bold text-slate-800 text-xs">
                        Round {index + 1}: {round.name}
                      </span>
                      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 font-bold text-[10px] rounded-full">
                        {round.durationDays} {round.durationDays === 1 ? 'Day' : 'Days'} Window
                      </span>
                    </div>

                    <div className="flex items-center space-x-1">
                      {/* Reorder Buttons */}
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveRound(index, 'up')}
                        title="Move Round Up"
                        className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === pipelineRounds.length - 1}
                        onClick={() => handleMoveRound(index, 'down')}
                        title="Move Round Down"
                        className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <div className="h-4 w-px bg-slate-200 mx-1"></div>
                      <button
                        type="button"
                        onClick={() => handleRemoveRound(index)}
                        title="Remove Round"
                        className="p-1 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Input Grid for this round */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {/* Round Name */}
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Round Name
                      </label>
                      <input
                        type="text"
                        required
                        value={round.name}
                        onChange={(e) => handleUpdateRound(index, { name: e.target.value })}
                        list="standard-round-names"
                        placeholder="e.g. Technical Interview 1"
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>

                    {/* Start Date */}
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        required
                        value={round.startDate}
                        onChange={(e) => handleUpdateRound(index, { startDate: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>

                    {/* Duration in Days (1 - n days) */}
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Duration (1 to n Days)
                      </label>
                      <div className="flex items-center space-x-1.5">
                        <input
                          type="number"
                          min="1"
                          max="60"
                          required
                          value={round.durationDays}
                          onChange={(e) => handleUpdateRound(index, { durationDays: parseInt(e.target.value) || 1 })}
                          className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                        <span className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                          {round.durationDays === 1 ? 'day' : 'days'}
                        </span>
                      </div>
                    </div>

                    {/* Computed End Date */}
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Computed Window
                      </label>
                      <div className="p-2 bg-white border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700">
                        {round.startDate} → <span className="text-indigo-600 font-bold">{round.endDate || computeEndDate(round.startDate, round.durationDays)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mode & Description */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Assessment / Meeting Mode
                      </label>
                      <input
                        type="text"
                        value={round.mode}
                        onChange={(e) => handleUpdateRound(index, { mode: e.target.value })}
                        placeholder="e.g. HackerRank Coding / Google Meet / Campus Lab"
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                        Short Instructions for Candidates
                      </label>
                      <input
                        type="text"
                        value={round.description}
                        onChange={(e) => handleUpdateRound(index, { description: e.target.value })}
                        placeholder="e.g. 90-minute timed DSA test with 3 coding problems"
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <datalist id="standard-round-names">
              {STANDARD_ROUND_NAMES.map(name => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>

          {/* Allowed Branches */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-200">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              <span>4. Eligible Branches ({allowedBranches.length} Selected)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_BRANCHES.map(branch => (
                <button
                  key={branch}
                  type="button"
                  onClick={() => handleToggleBranch(branch)}
                  className={`p-2 rounded-xl text-left font-medium border transition flex items-center justify-between text-xs ${
                    allowedBranches.includes(branch)
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span>{branch}</span>
                  {allowedBranches.includes(branch) && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Required Skills */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>5. Required Skills & Gazette Match Criteria ({requiredSkills.length} Skills)</span>
            </h4>

            <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 border border-slate-200 rounded-xl min-h-[48px]">
              {requiredSkills.map(skill => (
                <span
                  key={skill}
                  className="px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-rose-600 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type custom skill (e.g. Kubernetes, React, NLP, GraphQL)..."
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill(customSkill);
                  }
                }}
                className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleAddSkill(customSkill)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold"
              >
                Add Skill
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-200">
              <span>6. Detailed Job Description & Responsibilities</span>
            </h4>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the role, day-to-day expectations, and campus recruitment perks..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <p className="text-slate-500 text-[11px]">
              Publishing this drive will activate the pipeline schedule and alert eligible students immediately.
            </p>
            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="submit-create-drive-btn"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-md shadow-indigo-600/30 transition flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Campus Recruitment Drive</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

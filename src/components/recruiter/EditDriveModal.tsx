import React, { useState } from 'react';
import { Briefcase, X, Calendar, DollarSign, GraduationCap, Sparkles, Layers, Check, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Drive, Branch, PipelineRoundConfig, RoundType } from '../../types';

interface EditDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  drive: Drive;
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

export const EditDriveModal: React.FC<EditDriveModalProps> = ({
  isOpen,
  onClose,
  drive,
}) => {
  const { updateDrive } = useApp();

  const [title, setTitle] = useState(drive.title);
  const [jobRole, setJobRole] = useState(drive.jobRole);
  const [location, setLocation] = useState(drive.location);
  const [ctcOffered, setCtcOffered] = useState<number>(drive.ctcOffered);
  const [baseSalary, setBaseSalary] = useState<number>(drive.baseSalary);
  const [minCgpa, setMinCgpa] = useState<number>(drive.minCgpa);
  const [maxBacklogs, setMaxBacklogs] = useState<number>(drive.maxBacklogs);
  const [totalPositions, setTotalPositions] = useState<number>(drive.totalPositions);
  
  // Tentative Joining Date (Month and Year ONLY)
  const [joiningMonth, setJoiningMonth] = useState(drive.joiningMonth || 'July');
  const [joiningYear, setJoiningYear] = useState(drive.joiningYear || 2026);

  // Application Deadline
  const [deadlineDate, setDeadlineDate] = useState(drive.deadline ? drive.deadline.slice(0, 10) : '2026-09-15');
  const [deadlineTime, setDeadlineTime] = useState(drive.deadline && drive.deadline.includes('T') ? drive.deadline.split('T')[1].slice(0, 5) : '23:59');

  const [driveDate, setDriveDate] = useState(drive.driveDate || '2026-09-20');
  const [description, setDescription] = useState(drive.description);
  const [allowedBranches, setAllowedBranches] = useState<Branch[]>(drive.allowedBranches || []);
  const [requiredSkills, setRequiredSkills] = useState<string[]>(drive.requiredSkills || []);
  const [customSkill, setCustomSkill] = useState('');

  if (!isOpen) return null;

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullDeadline = `${deadlineDate}T${deadlineTime || '23:59'}:00Z`;
    const formattedJoining = `${joiningMonth} ${joiningYear}`;

    updateDrive(drive.id, {
      title,
      jobRole,
      location,
      ctcOffered: Number(ctcOffered),
      baseSalary: Number(baseSalary),
      minCgpa: Number(minCgpa),
      maxBacklogs: Number(maxBacklogs),
      totalPositions: Number(totalPositions),
      joiningDate: formattedJoining,
      joiningMonth,
      joiningYear,
      deadline: fullDeadline,
      driveDate,
      description,
      allowedBranches,
      requiredSkills,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="edit-drive-modal-overlay">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]" id="edit-drive-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Edit Drive Specifications</h3>
              <p className="text-xs text-slate-400">{drive.companyName} • {drive.id}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-edit-drive-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Drive Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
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
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                CTC (LPA) *
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={ctcOffered}
                onChange={(e) => setCtcOffered(parseFloat(e.target.value) || 0)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-emerald-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Base (LPA) *
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={baseSalary}
                onChange={(e) => setBaseSalary(parseFloat(e.target.value) || 0)}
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
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Key Dates Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            {/* Application Deadline */}
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                Application Deadline
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  required
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                />
                <input
                  type="time"
                  value={deadlineTime}
                  onChange={(e) => setDeadlineTime(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            {/* Tentative Joining Date (Month and Year ONLY) */}
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                Tentative Joining Date (Month & Year Only)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={joiningMonth}
                  onChange={(e) => setJoiningMonth(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800"
                >
                  {MONTHS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <select
                  value={joiningYear}
                  onChange={(e) => setJoiningYear(parseInt(e.target.value))}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800"
                >
                  {YEARS.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Branches */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Allowed Branches
            </label>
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

          {/* Description */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Job Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="save-drive-changes-btn"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md"
            >
              Save Drive Updates
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

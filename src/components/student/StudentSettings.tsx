import React, { useState, useEffect } from 'react';
import { 
  User, BookOpen, GraduationCap, Calendar, Award, CheckCircle2, 
  AlertCircle, Sparkles, Plus, X, Github, Linkedin, Phone, 
  FileText, ShieldCheck, Lock, Unlock, ArrowRight, Save, RotateCcw, Brain,
  KeyRound, Eye, EyeOff, Trash2, UploadCloud, Download, Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp, isCandidateProfileComplete, getProfileMissingFields } from '../../context/AppContext';
import { Student, Branch } from '../../types';
import { ResumeParserModal } from './ResumeParserModal';

interface StudentSettingsProps {
  onNavigateToDrives?: () => void;
}

const BRANCHES: Branch[] = [
  'Computer Science & Engineering (CSE)',
  'Information Technology (IT)',
  'Electronics & Communication (ECE)',
  'Electrical & Electronics (EEE)',
  'Data Science & AI (DS/AI)',
  'Mechanical Engineering (MECH)',
  'Civil Engineering (CIVIL)',
];

const YEAR_OF_STUDYING_OPTIONS = [
  '1st Year (Freshman)',
  '2nd Year (Sophomore)',
  '3rd Year (Junior)',
  '4th Year (Senior / Final Year)',
];

const POPULAR_SKILLS = [
  'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'Java', 
  'C++', 'SQL', 'PostgreSQL', 'Data Structures & Algorithms', 
  'Docker', 'AWS', 'Git', 'REST APIs', 'Machine Learning', 'Linux'
];

export const StudentSettings: React.FC<StudentSettingsProps> = ({ onNavigateToDrives }) => {
  const { 
    currentUser, currentStudent, updateStudentProfile, 
    updateUserProfile, updateUserPassword, deleteAccount 
  } = useApp();

  const [formData, setFormData] = useState<{
    name: string;
    rollNumber: string;
    branch: Branch;
    cgpa: string;
    dob: string;
    yearOfStudying: string;
    graduationYear: number;
    hasArrearsHistory: boolean;
    hasActiveBacklogs: boolean;
    backlogs: number;
    skills: string[];
    phone: string;
    email: string;
    linkedinUrl: string;
    githubUrl: string;
  }>({
    name: '',
    rollNumber: '',
    branch: 'Computer Science & Engineering (CSE)',
    cgpa: '',
    dob: '',
    yearOfStudying: '4th Year (Senior / Final Year)',
    graduationYear: 2026,
    hasArrearsHistory: false,
    hasActiveBacklogs: false,
    backlogs: 0,
    skills: [],
    phone: '',
    email: '',
    linkedinUrl: '',
    githubUrl: '',
  });

  // Password Update State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Skill Input & Status
  const [newSkillInput, setNewSkillInput] = useState('');
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);

  // Account Deletion Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  // Sync form with current student
  useEffect(() => {
    if (currentStudent) {
      setFormData({
        name: currentStudent.name || currentUser.name || '',
        rollNumber: currentStudent.rollNumber || '',
        branch: currentStudent.branch || 'Computer Science & Engineering (CSE)',
        cgpa: currentStudent.cgpa ? currentStudent.cgpa.toString() : '',
        dob: currentStudent.dob || '',
        yearOfStudying: currentStudent.yearOfStudying || currentUser.yearOfStudying || '4th Year (Senior / Final Year)',
        graduationYear: currentStudent.graduationYear || 2026,
        hasArrearsHistory: currentStudent.hasArrearsHistory ?? false,
        hasActiveBacklogs: currentStudent.hasActiveBacklogs ?? (currentStudent.backlogs > 0),
        backlogs: currentStudent.backlogs ?? 0,
        skills: currentStudent.skills ? [...currentStudent.skills] : [],
        phone: currentStudent.phone || currentUser.phone || '',
        email: currentStudent.email || currentUser.email || '',
        linkedinUrl: currentStudent.linkedinUrl || '',
        githubUrl: currentStudent.githubUrl || '',
      });
    }
  }, [currentStudent, currentUser]);

  if (!currentStudent) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-sm max-w-lg mx-auto mt-12">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-800">Student Profile Not Linked</h3>
        <p className="text-xs text-slate-500 mt-1">Please sign in as a candidate to manage profile settings.</p>
      </div>
    );
  }

  // Calculate live completion metrics
  const previewStudent: Student = {
    ...currentStudent,
    name: formData.name,
    rollNumber: formData.rollNumber,
    branch: formData.branch,
    cgpa: parseFloat(formData.cgpa) || 0,
    dob: formData.dob,
    yearOfStudying: formData.yearOfStudying,
    graduationYear: formData.graduationYear,
    hasArrearsHistory: formData.hasArrearsHistory,
    hasActiveBacklogs: formData.hasActiveBacklogs,
    backlogs: formData.hasActiveBacklogs ? formData.backlogs : 0,
    skills: formData.skills,
    phone: formData.phone,
    linkedinUrl: formData.linkedinUrl,
    githubUrl: formData.githubUrl,
  };

  const missingFields = getProfileMissingFields(previewStudent);
  const totalCompulsory = 9;
  const completedCompulsoryCount = totalCompulsory - missingFields.length;
  const completionPercentage = Math.round((completedCompulsoryCount / totalCompulsory) * 100);
  const isComplete = completionPercentage === 100;

  const handleAddSkill = (skillToAdd?: string) => {
    const skill = (skillToAdd || newSkillInput).trim();
    if (!skill) return;
    if (formData.skills.some(s => s.toLowerCase() === skill.toLowerCase())) {
      setNewSkillInput('');
      return;
    }
    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (!formData.name.trim()) errors.push('Full Name is required');
    if (!formData.rollNumber.trim()) errors.push('Roll / Registration Number is required');
    if (!formData.branch) errors.push('Branch is required');
    
    const parsedCgpa = parseFloat(formData.cgpa);
    if (isNaN(parsedCgpa) || parsedCgpa <= 0 || parsedCgpa > 10) {
      errors.push('Cumulative CGPA must be a valid number between 0.1 and 10.0');
    }

    if (!formData.dob) {
      errors.push('Date of Birth (DOB) is required');
    }

    if (!formData.graduationYear || formData.graduationYear < 2020 || formData.graduationYear > 2035) {
      errors.push('Graduation Year must be between 2020 and 2035');
    }

    if (formData.skills.length === 0) {
      errors.push('At least one Key Technical Skill is required');
    }

    if (errors.length > 0) {
      setValidationErrors(errors);
      setSaveStatus({
        type: 'error',
        message: `Please complete all required fields: ${errors.join(', ')}`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setValidationErrors([]);

    const updatedStudentData: Partial<Student> = {
      name: formData.name.trim(),
      rollNumber: formData.rollNumber.trim(),
      branch: formData.branch,
      cgpa: parsedCgpa,
      dob: formData.dob,
      yearOfStudying: formData.yearOfStudying,
      graduationYear: formData.graduationYear,
      hasArrearsHistory: formData.hasArrearsHistory,
      hasActiveBacklogs: formData.hasActiveBacklogs,
      backlogs: formData.hasActiveBacklogs ? Math.max(0, formData.backlogs) : 0,
      skills: formData.skills,
      phone: formData.phone.trim(),
      email: formData.email.trim() || currentStudent.email,
      linkedinUrl: formData.linkedinUrl.trim(),
      githubUrl: formData.githubUrl.trim(),
      isProfileComplete: true,
    };

    updateStudentProfile(currentStudent.id, updatedStudentData);

    // Also update account user state
    updateUserProfile(currentUser.id, {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      yearOfStudying: formData.yearOfStudying,
    });

    setSaveStatus({
      type: 'success',
      message: '🎉 Candidate details successfully saved! All Campus Placement Drives are unlocked.',
    });

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    setTimeout(() => {
      setSaveStatus(null);
    }, 5000);
  };

  // Save Password
  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setPasswordFeedback({
        type: 'error',
        message: 'Password must be at least 6 characters.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'New password and confirm password do not match.',
      });
      return;
    }

    updateUserPassword(currentUser.id, newPassword);
    setNewPassword('');
    setConfirmPassword('');
    setPasswordFeedback({
      type: 'success',
      message: 'Candidate account password updated securely.',
    });

    setTimeout(() => {
      setPasswordFeedback(null);
    }, 4000);
  };

  // Confirm Account Deletion
  const handleConfirmDeleteAccount = () => {
    if (deleteConfirmationText.trim().toLowerCase() !== 'delete') {
      return;
    }
    deleteAccount(currentUser.id);
  };

  const handleReset = () => {
    if (currentStudent) {
      setFormData({
        name: currentStudent.name || '',
        rollNumber: currentStudent.rollNumber || '',
        branch: currentStudent.branch || 'Computer Science & Engineering (CSE)',
        cgpa: currentStudent.cgpa ? currentStudent.cgpa.toString() : '',
        dob: currentStudent.dob || '',
        yearOfStudying: currentStudent.yearOfStudying || '4th Year (Senior / Final Year)',
        graduationYear: currentStudent.graduationYear || 2026,
        hasArrearsHistory: currentStudent.hasArrearsHistory ?? false,
        hasActiveBacklogs: currentStudent.hasActiveBacklogs ?? (currentStudent.backlogs > 0),
        backlogs: currentStudent.backlogs ?? 0,
        skills: currentStudent.skills ? [...currentStudent.skills] : [],
        phone: currentStudent.phone || '',
        email: currentStudent.email || '',
        linkedinUrl: currentStudent.linkedinUrl || '',
        githubUrl: currentStudent.githubUrl || '',
      });
      setValidationErrors([]);
      setSaveStatus(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6" id="candidate-settings-page">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl text-white p-6 shadow-xl border border-slate-800" id="candidate-settings-header">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-white tracking-tight">Candidate Account Settings</h1>
                <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-xs font-semibold rounded-full border border-indigo-400/30">
                  {currentStudent.rollNumber}
                </span>
                <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 text-xs font-medium rounded-full border border-slate-700">
                  {currentStudent.branch}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Manage your academic profile, contact handles, resume parser, and security credentials.
              </p>
            </div>
          </div>

          {onNavigateToDrives && (
            <button
              onClick={onNavigateToDrives}
              id="back-to-candidate-drives-btn"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition self-start md:self-auto flex items-center space-x-1.5 shadow-sm"
            >
              <span>Back to Drives & Applications</span>
            </button>
          )}
        </div>
      </div>

      {/* Profile Verification & Completeness Card */}
      <div className={`p-6 rounded-2xl border transition-all ${
        isComplete 
          ? 'bg-slate-900 border-indigo-500/30 text-white shadow-md' 
          : 'bg-slate-900 border-amber-500/40 text-white shadow-md'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-3">
              <div className={`p-2.5 rounded-xl ${
                isComplete ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              }`}>
                {isComplete ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-base font-bold text-white tracking-tight">Placement Screening Verification</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Academic verification & eligibility checks for campus recruitment drives
                </p>
              </div>
            </div>

            {/* Profile Completion Bar */}
            <div className="mt-4 max-w-md">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200">
                  Profile Completeness: <strong className={isComplete ? 'text-emerald-400' : 'text-amber-400'}>{completionPercentage}%</strong>
                </span>
                <span className="text-slate-400 text-xs">
                  {completedCompulsoryCount}/{totalCompulsory} required fields
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    isComplete 
                      ? 'bg-emerald-400' 
                      : 'bg-amber-400'
                  }`}
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Status Badge & CTA */}
          <div className="flex flex-col items-start md:items-end justify-center space-y-2">
            {isComplete ? (
              <div className="flex flex-col items-start md:items-end">
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full border border-emerald-400/40 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  All Drives Unlocked
                </span>
                {onNavigateToDrives && (
                  <button
                    onClick={onNavigateToDrives}
                    id="settings-view-drives-cta"
                    className="mt-2 text-xs text-indigo-300 hover:text-white font-medium flex items-center gap-1 group transition"
                  >
                    <span>Browse Active Drives</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-start md:items-end">
                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 text-xs font-semibold rounded-full border border-amber-400/40 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  Drives Locked
                </span>
                <p className="text-xs text-amber-200/80 mt-1 max-w-xs md:text-right">
                  Complete required details below to apply
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Missing Fields Reminder Checklist */}
        {!isComplete && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-200" id="settings-missing-fields-reminder">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-white text-xs">
                  Missing Compulsory Fields ({missingFields.length}):
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {missingFields.map((field, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-amber-950/80 border border-amber-400/40 rounded-md text-[11px] font-medium text-amber-300">
                      {field}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toast Notification Alert */}
      {saveStatus && (
        <div className={`p-4 rounded-xl border flex items-center justify-between text-xs font-medium shadow-xs transition ${
          saveStatus.type === 'success'
            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
            : 'bg-rose-50 border-rose-300 text-rose-800'
        }`} id="settings-status-toast">
          <div className="flex items-center space-x-2">
            {saveStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{saveStatus.message}</span>
          </div>
          <button 
            onClick={() => setSaveStatus(null)}
            className="text-slate-400 hover:text-slate-700 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6" id="candidate-details-edit-form">

        {/* SECTION 1: PERSONAL & ACADEMIC DETAILS */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Personal & Academic Details</h2>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              * Compulsory for placement screening
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Alex Rivera"
                id="setting-input-name"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
            </div>

            {/* 2. Reg Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Roll / Registration Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.rollNumber}
                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                placeholder="e.g. 2022CS0142"
                id="setting-input-roll"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
            </div>

            {/* 3. Branch */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Branch / Engineering Discipline <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.branch}
                onChange={(e) => setFormData({ ...formData, branch: e.target.value as Branch })}
                id="setting-select-branch"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. CGPA */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cumulative CGPA (0.1 - 10.0) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                max="10.0"
                required
                value={formData.cgpa}
                onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                placeholder="e.g. 8.85"
                id="setting-input-cgpa"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
            </div>

            {/* 5. Date of Birth */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span>Date of Birth (DOB) <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="date"
                required
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                id="setting-input-dob"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
            </div>

            {/* 6. Year of Studying */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Year of Studying <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.yearOfStudying}
                onChange={(e) => setFormData({ ...formData, yearOfStudying: e.target.value })}
                id="setting-select-year-of-studying"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              >
                {YEAR_OF_STUDYING_OPTIONS.map((yearOpt) => (
                  <option key={yearOpt} value={yearOpt}>
                    {yearOpt}
                  </option>
                ))}
              </select>
            </div>

            {/* 7. Year of Passing */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Year of Passing / Graduation <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={formData.graduationYear}
                onChange={(e) => setFormData({ ...formData, graduationYear: parseInt(e.target.value) || 2026 })}
                id="setting-select-graduation-year"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              >
                {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((yr) => (
                  <option key={yr} value={yr}>
                    Class of {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* 8. Arrears & Backlogs Checklist */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {/* History of Arrears */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">History of Arrears</span>
                  <span className="text-[10px] text-slate-500">Ever had any backlogs in past semesters</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, hasArrearsHistory: false })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      !formData.hasArrearsHistory
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    No
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, hasArrearsHistory: true })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      formData.hasArrearsHistory
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    Yes
                  </button>
                </div>
              </div>

              {/* Active Backlogs */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Active Backlogs</span>
                  <span className="text-[10px] text-slate-500">Uncleared backlogs at present</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, hasActiveBacklogs: false, backlogs: 0 })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      !formData.hasActiveBacklogs
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    0 None
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, hasActiveBacklogs: true, backlogs: Math.max(1, formData.backlogs) })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      formData.hasActiveBacklogs
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    Has Active
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Key Technical Skills */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Key Technical Skills ({formData.skills.length}) <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsResumeModalOpen(true)}
                id="extract-skills-from-resume-btn"
                className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center space-x-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Resume Skill Extractor</span>
              </button>
            </div>

            {/* Skill Adder */}
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add technical skill and press Enter"
                id="setting-add-skill-input"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
              <button
                type="button"
                onClick={() => handleAddSkill()}
                id="setting-add-skill-btn"
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {/* Selected Skill Tags */}
            <div className="flex flex-wrap gap-1.5 p-2.5 bg-slate-50 rounded-xl border border-slate-200 min-h-[42px] items-center">
              {formData.skills.length === 0 ? (
                <span className="text-xs text-slate-400">
                  No technical skills added yet. Click popular suggestions below or extract from resume.
                </span>
              ) : (
                formData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-medium"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-indigo-400 hover:text-rose-600 transition"
                      title={`Remove ${skill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Popular Skills */}
            <div>
              <p className="text-[11px] font-semibold text-slate-400 mb-1.5">
                Popular Suggestions:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SKILLS.map((skill) => {
                  const isAdded = formData.skills.some(s => s.toLowerCase() === skill.toLowerCase());
                  return (
                    <button
                      key={skill}
                      type="button"
                      disabled={isAdded}
                      onClick={() => handleAddSkill(skill)}
                      className={`px-2 py-0.5 rounded-md text-xs font-medium border transition ${
                        isAdded
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      + {skill}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

        {/* SECTION 2: CONTACT & ONLINE PROFILES */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4" id="candidate-contact-section">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Contact & Online Profiles</h2>
            </div>
            <span className="text-[11px] font-medium text-slate-400">
              Recruiter Outreach
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>Contact Phone Number</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                id="setting-input-phone"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                University Email Address
              </label>
              <input
                type="email"
                disabled
                value={formData.email}
                className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-600 font-medium cursor-not-allowed"
              />
            </div>

            {/* LinkedIn */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
                <Linkedin className="w-3.5 h-3.5 text-sky-600" />
                <span>LinkedIn Profile URL</span>
              </label>
              <input
                type="url"
                value={formData.linkedinUrl}
                onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/username"
                id="setting-input-linkedin"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
            </div>

            {/* GitHub */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1.5">
                <Github className="w-3.5 h-3.5 text-slate-800" />
                <span>GitHub Profile URL</span>
              </label>
              <input
                type="url"
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                placeholder="https://github.com/username"
                id="setting-input-github"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: RESUME MANAGEMENT */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4" id="candidate-resume-section">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Resume & Documentation</h2>
            </div>
            <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              Automated Screening Active
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {currentStudent.resumeFileName || 'Default_Candidate_Resume.pdf'}
                </p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>
                    Uploaded {currentStudent.resumeUploadedAt ? new Date(currentStudent.resumeUploadedAt).toLocaleDateString() : 'Active in Session'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              <button
                type="button"
                onClick={() => setIsResumeModalOpen(true)}
                id="setting-reparse-resume-btn"
                className="flex-1 sm:flex-none px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-xs transition flex items-center justify-center space-x-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Upload / Re-parse Resume</span>
              </button>
            </div>
          </div>
        </div>

        {/* Action Controls Bar */}
        <div className="bg-slate-900 rounded-2xl p-4 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md border border-slate-800">
          <div className="flex items-center space-x-2 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Instant sync with placement coordinator & recruiters</span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleReset}
              id="setting-reset-btn"
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition flex items-center justify-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="submit"
              id="setting-save-submit-btn"
              className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center justify-center space-x-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Details</span>
            </button>
          </div>
        </div>

      </form>

      {/* SECTION 4: PASSWORD & CREDENTIALS */}
      <form onSubmit={handleSavePassword} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5" id="candidate-password-form">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <KeyRound className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900">Account Password & Security</h2>
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            Candidate Credentials
          </span>
        </div>

        {passwordFeedback && (
          <div className={`p-3 rounded-xl border flex items-center space-x-2 text-xs font-medium ${
            passwordFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            {passwordFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{passwordFeedback.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* New Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              New Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter at least 6 characters"
                id="candidate-input-new-password"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pr-9 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Confirm New Password <span className="text-rose-500">*</span>
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              id="candidate-input-confirm-password"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-[11px] text-slate-500">
            Use strong passwords to protect your placement applications and personal records.
          </p>
          <button
            type="submit"
            id="candidate-save-password-btn"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition flex items-center space-x-1.5"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Update Password</span>
          </button>
        </div>
      </form>

      {/* SECTION 5: DANGER ZONE - DELETE ACCOUNT */}
      <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-6 space-y-4" id="candidate-danger-zone">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-rose-100 text-rose-600 rounded-xl mt-0.5">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-rose-900">Delete Candidate Account</h2>
              <p className="text-xs text-rose-700/80 mt-1 max-w-xl">
                Permanently remove your candidate profile, submitted applications, interview schedules, and placement offers from CampusSync. This action is irreversible.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            id="candidate-open-delete-modal-btn"
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center space-x-1.5 shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Candidate Account Deletion */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200" id="candidate-delete-confirm-modal">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start space-x-3">
              <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Permanently Delete Candidate Account?</h3>
                <p className="text-xs text-slate-500 mt-1">
                  You are about to delete the candidate account for <strong className="text-slate-800">{currentStudent.name}</strong> ({currentStudent.rollNumber}).
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
              <p className="font-semibold">⚠️ Irreversible consequences:</p>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-700">
                <li>All active drive applications and interview rounds will be discarded.</li>
                <li>Any received placement offers will be invalidated.</li>
                <li>Your student academic records will be permanently unlinked.</li>
              </ul>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Type <strong className="text-rose-600 font-mono">delete</strong> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                placeholder="Type 'delete'"
                id="candidate-delete-confirm-input"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeleteConfirmationText('');
                }}
                id="candidate-cancel-delete-btn"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmationText.trim().toLowerCase() !== 'delete'}
                onClick={handleConfirmDeleteAccount}
                id="candidate-confirm-delete-btn"
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  deleteConfirmationText.trim().toLowerCase() === 'delete'
                    ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/30'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Permanently Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resume Parser Modal */}
      <ResumeParserModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        student={currentStudent}
      />

    </div>
  );
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, Student, Company, Drive, Application, Offer, AuditLog, NotificationItem, 
  UserRole, RoundStatus, OfferStatus, Branch, RoundType, InterviewRound, ApplicationStatus,
  PipelineRoundConfig
} from '../types';
import { 
  INITIAL_USERS, INITIAL_STUDENTS, INITIAL_COMPANIES, INITIAL_DRIVES, 
  INITIAL_APPLICATIONS, INITIAL_OFFERS, INITIAL_AUDIT_LOGS, INITIAL_NOTIFICATIONS, 
  SKILL_GAZETTEER 
} from '../data/mockData';
import { parseResumeSkillsNLP, extractSkillsSimple, NLPAnalysisResult } from '../utils/spacySkillExtractor';

// Helper: Check if student has filled all 9 compulsory details
export const isCandidateProfileComplete = (student: Student | null | undefined): boolean => {
  if (!student) return false;
  
  // 1. Name
  const hasName = Boolean(student.name && student.name.trim().length > 0 && student.name !== 'New Candidate');
  // 2. Reg Number
  const hasRegNumber = Boolean(student.rollNumber && student.rollNumber.trim().length > 0);
  // 3. Branch
  const hasBranch = Boolean(student.branch && student.branch.trim().length > 0);
  // 4. CGPA
  const hasCgpa = typeof student.cgpa === 'number' && student.cgpa > 0 && student.cgpa <= 10;
  // 5. DOB
  const hasDob = Boolean(student.dob && student.dob.trim().length > 0);
  // 6. Year of passing
  const hasGraduationYear = typeof student.graduationYear === 'number' && student.graduationYear >= 2020 && student.graduationYear <= 2035;
  // 7. History of arrears (boolean defined)
  const hasArrearsHistory = typeof student.hasArrearsHistory === 'boolean';
  // 8. Active backlogs (boolean defined)
  const hasActiveBacklogs = typeof student.hasActiveBacklogs === 'boolean';
  // 9. Key technical skills (at least 1 non-empty skill)
  const hasSkills = Array.isArray(student.skills) && student.skills.length > 0 && student.skills.some(s => s.trim().length > 0);

  return Boolean(
    hasName &&
    hasRegNumber &&
    hasBranch &&
    hasCgpa &&
    hasDob &&
    hasGraduationYear &&
    hasArrearsHistory &&
    hasActiveBacklogs &&
    hasSkills
  );
};

// Helper: Get list of missing compulsory fields for reminder display
export const getProfileMissingFields = (student: Student | null | undefined): string[] => {
  if (!student) return ['All compulsory candidate profile details'];
  const missing: string[] = [];
  if (!student.name || !student.name.trim() || student.name === 'New Candidate') missing.push('Full Name');
  if (!student.rollNumber || !student.rollNumber.trim()) missing.push('Roll / Registration Number');
  if (!student.branch || !student.branch.trim()) missing.push('Branch / Discipline');
  if (typeof student.cgpa !== 'number' || student.cgpa <= 0 || student.cgpa > 10) missing.push('Cumulative CGPA');
  if (!student.dob || !student.dob.trim()) missing.push('Date of Birth (DOB)');
  if (typeof student.graduationYear !== 'number' || student.graduationYear < 2020) missing.push('Year of Passing');
  if (typeof student.hasArrearsHistory !== 'boolean') missing.push('History of Arrears Status');
  if (typeof student.hasActiveBacklogs !== 'boolean') missing.push('Active Backlogs Status');
  if (!Array.isArray(student.skills) || student.skills.length === 0 || !student.skills.some(s => s.trim().length > 0)) missing.push('Key Technical Skills');
  return missing;
};

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  isAuthenticated: boolean;
  users: User[];
  students: Student[];
  companies: Company[];
  drives: Drive[];
  applications: Application[];
  offers: Offer[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  currentStudent: Student | null;
  currentCompany: Company | null;
  unreadNotifsCount: number;
  
  // Auth Actions
  loginAs: (role: UserRole, specificUserId?: string) => void;
  registerCandidate: (email: string) => void;
  loginCandidate: (details: {
    name?: string;
    email: string;
    rollNumber?: string;
    branch?: Branch;
    cgpa?: number;
    ssoProvider?: 'Google' | 'Microsoft' | 'Campus SSO' | 'Standard';
  }) => void;
  loginRecruiter: (details: {
    name: string;
    email: string;
    companyName: string;
    companyTier?: string;
    industry?: string;
    ssoProvider?: 'Google' | 'Microsoft' | 'Campus SSO' | 'Standard';
  }) => void;
  loginPlacementCell: (details: {
    name?: string;
    email: string;
    department?: string;
    designation?: string;
    employeeId?: string;
    ssoProvider?: 'Google' | 'Microsoft' | 'Campus SSO' | 'Standard';
  }) => void;
  logout: () => void;
  switchRole: (role: UserRole, targetId?: string) => void;
  ssoLogin: (provider: 'Google' | 'Microsoft' | 'Campus SSO', role: UserRole) => void;
  updateStudentProfile: (studentId: string, updates: Partial<Student>) => void;
  parseResumeSkills: (text: string) => string[];
  analyzeResumeNLP: (text: string) => NLPAnalysisResult;
  applyToDrive: (driveId: string, studentId: string) => { success: boolean; message: string };
  checkEligibility: (drive: Drive, student: Student) => { eligible: boolean; reasons: string[] };
  calculateMatchScore: (studentSkills: string[], requiredSkills: string[]) => { score: number; matched: string[]; missing: string[] };
  
  // Recruiter actions
  createDrive: (driveData: Omit<Drive, 'id' | 'companyId' | 'companyName' | 'companyLogo' | 'companyTier'>) => void;
  updateDrive: (driveId: string, updates: Partial<Drive>) => void;
  updateDriveStatus: (driveId: string, status: Drive['status']) => void;
  extendDriveDeadline: (driveId: string, newDeadline: string, reason?: string) => void;
  cancelDrive: (driveId: string, reason: string) => void;
  
  // Recruiter Pipeline Round controls (Switch, Extend, Cancel, Add, Reorder)
  updatePipelineRound: (driveId: string, roundId: string, updates: Partial<PipelineRoundConfig>) => void;
  extendPipelineRound: (driveId: string, roundId: string, additionalDays: number, newStartDate?: string, reason?: string) => void;
  switchPipelineRounds: (driveId: string, sourceIndex: number, targetIndex: number) => void;
  cancelPipelineRound: (driveId: string, roundId: string, reason?: string) => void;
  addPipelineRound: (driveId: string, roundData: Omit<PipelineRoundConfig, 'id' | 'roundNumber'>) => void;
  deletePipelineRound: (driveId: string, roundId: string) => void;

  scheduleInterview: (applicationId: string, roundType: RoundType, scheduledAt: string, interviewerName: string, meetingLink?: string) => void;
  updateRoundStatus: (roundId: string, status: RoundStatus, feedback?: string, rating?: number) => void;
  advanceCandidateToNextRound: (
    applicationId: string, 
    targetRoundName?: string, 
    interviewDetails?: {
      scheduledAt?: string;
      interviewerName?: string;
      meetingLink?: string;
      feedback?: string;
      rating?: number;
      instantCleared?: boolean;
    }
  ) => { success: boolean; message: string; isFinalRoundCleared?: boolean };
  advanceMultipleCandidatesToNextRound: (
    applicationIds: string[], 
    targetRoundName?: string
  ) => { success: boolean; count: number; message: string };
  issueOffer: (applicationId: string, ctc: number, baseSalary: number, joiningDate: string, expiryDate: string) => void;
  
  // Candidate Profile Utilities
  isCandidateProfileComplete: (student: Student | null | undefined) => boolean;
  getProfileMissingFields: (student: Student | null | undefined) => string[];
  
  // Account & User Settings actions
  updateUserProfile: (userId: string, data: Partial<User>) => void;
  updateUserPassword: (userId: string, newPassword: string) => boolean;
  deleteAccount: (userId: string) => { success: boolean; message: string };

  // Navigation & View state
  studentActiveSection: 'drives' | 'applications' | 'calendar' | 'offers' | 'settings';
  setStudentActiveSection: (section: 'drives' | 'applications' | 'calendar' | 'offers' | 'settings') => void;
  recruiterActiveSection: 'drives' | 'settings';
  setRecruiterActiveSection: (section: 'drives' | 'settings') => void;
  navigateToSettings: () => void;
  
  // Student actions
  respondToOffer: (offerId: string, response: 'Accepted' | 'Declined') => void;
  
  // Notification & System actions
  markNotificationAsRead: (notifId: string) => void;
  markAllNotificationsAsRead: () => void;
  sendSimulatedEmail: (to: string, subject: string, body: string) => void;
  exportPlacedRosterCSV: () => void;
  exportApplicantsCSV: (driveId?: string) => void;
  resetToInitialData: () => void;
  
  // Calendar utilities
  getGoogleCalendarUrl: (title: string, description: string, startTime: string, durationMinutes?: number, location?: string) => string;
  getOutlookCalendarUrl: (title: string, description: string, startTime: string, durationMinutes?: number, location?: string) => string;
  downloadIcsFile: (title: string, description: string, startTime: string, durationMinutes?: number, location?: string) => void;

  // Global Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'campulse_placement_data_v1';

const getSavedStorage = (suffix: string) => {
  return localStorage.getItem(`${STORAGE_KEY}_${suffix}`);
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const savedTheme = localStorage.getItem('campulse_theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // ignore
    }
    return 'light';
  });

  // Apply theme to document root
  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('campulse_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
  };

  // Load authentication session state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const savedAuth = localStorage.getItem(`${STORAGE_KEY}_is_auth`);
    return savedAuth !== null ? JSON.parse(savedAuth) : false;
  });

  // Load state from localStorage or fallback to defaults
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = getSavedStorage('user');
    return saved ? JSON.parse(saved) : INITIAL_USERS[0];
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = getSavedStorage('students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [companies] = useState<Company[]>(() => {
    const saved = getSavedStorage('companies');
    return saved ? JSON.parse(saved) : INITIAL_COMPANIES;
  });

  const [drives, setDrives] = useState<Drive[]>(() => {
    const saved = getSavedStorage('drives');
    return saved ? JSON.parse(saved) : INITIAL_DRIVES;
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = getSavedStorage('applications');
    return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
  });

  const [offers, setOffers] = useState<Offer[]>(() => {
    const saved = getSavedStorage('offers');
    return saved ? JSON.parse(saved) : INITIAL_OFFERS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = getSavedStorage('audit');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = getSavedStorage('notifs');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  // Navigation view state
  const [studentActiveSection, setStudentActiveSection] = useState<'drives' | 'applications' | 'calendar' | 'offers' | 'settings'>('drives');
  const [recruiterActiveSection, setRecruiterActiveSection] = useState<'drives' | 'settings'>('drives');

  const navigateToSettings = () => {
    if (currentUser.role === 'recruiter') {
      setRecruiterActiveSection('settings');
    } else {
      setStudentActiveSection('settings');
    }
  };

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_is_auth`, JSON.stringify(isAuthenticated));
    localStorage.setItem(`${STORAGE_KEY}_user`, JSON.stringify(currentUser));
    localStorage.setItem(`${STORAGE_KEY}_students`, JSON.stringify(students));
    localStorage.setItem(`${STORAGE_KEY}_companies`, JSON.stringify(companies));
    localStorage.setItem(`${STORAGE_KEY}_drives`, JSON.stringify(drives));
    localStorage.setItem(`${STORAGE_KEY}_applications`, JSON.stringify(applications));
    localStorage.setItem(`${STORAGE_KEY}_offers`, JSON.stringify(offers));
    localStorage.setItem(`${STORAGE_KEY}_audit`, JSON.stringify(auditLogs));
    localStorage.setItem(`${STORAGE_KEY}_notifs`, JSON.stringify(notifications));
  }, [isAuthenticated, currentUser, students, companies, drives, applications, offers, auditLogs, notifications]);

  // Derived state
  const currentStudent = students.find(s => s.userId === currentUser.id || s.id === currentUser.studentId) || null;
  const currentCompany = companies.find(c => c.id === currentUser.companyId) || companies[0];
  const unreadNotifsCount = notifications.filter(n => n.userId === currentUser.id && !n.isRead).length;

  // Signal / Audit logger
  const logAudit = (
    action: AuditLog['action'],
    targetModel: AuditLog['targetModel'],
    targetId: string,
    details: AuditLog['details']
  ) => {
    const newLog: AuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action,
      targetModel,
      targetId,
      details,
      timestamp: new Date().toISOString(),
      ipAddress: '127.0.0.1 (Authenticated Session)',
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Notification dispatcher
  const pushNotification = (
    userId: string,
    title: string,
    message: string,
    type: NotificationItem['type'],
    emailSimulated: boolean = true
  ) => {
    const notif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString(),
      emailSimulated,
    };
    setNotifications(prev => [notif, ...prev]);
  };

  // Login as demo profile or role
  const loginAs = (role: UserRole, specificUserId?: string) => {
    if (role === 'student') {
      const targetUser = INITIAL_USERS.find(u => u.role === 'student' && (specificUserId ? u.id === specificUserId || u.studentId === specificUserId : true)) || INITIAL_USERS[0];
      setCurrentUser(targetUser);
      setIsAuthenticated(true);
      pushNotification(
        targetUser.id,
        '🎓 Candidate Session Active',
        `Welcome back, ${targetUser.name}. Student placement portal is ready with live drives and application tracking.`,
        'system'
      );
    } else if (role === 'recruiter') {
      const targetUser = INITIAL_USERS.find(u => u.role === 'recruiter' && (specificUserId ? u.id === specificUserId || u.companyId === specificUserId : true)) || INITIAL_USERS[3];
      setCurrentUser(targetUser);
      setIsAuthenticated(true);
      pushNotification(
        targetUser.id,
        '💼 Corporate Recruiter Studio Active',
        `Welcome ${targetUser.name}. Recruiter dashboard loaded for campus talent acquisition.`,
        'system'
      );
    } else {
      const adminUser = INITIAL_USERS.find(u => u.role === 'admin') || INITIAL_USERS[5];
      setCurrentUser(adminUser);
      setIsAuthenticated(true);
    }
  };

  // Register candidate with only email
  const registerCandidate = (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const existingStudent = students.find(s => s.email.toLowerCase() === cleanEmail);

    if (existingStudent) {
      const existingUser = INITIAL_USERS.find(u => u.studentId === existingStudent.id || u.email.toLowerCase() === cleanEmail);
      if (existingUser) {
        setCurrentUser(existingUser);
      } else {
        const fallbackUser: User = {
          id: existingStudent.userId,
          username: cleanEmail.split('@')[0],
          name: existingStudent.name || 'Candidate',
          email: cleanEmail,
          role: 'student',
          studentId: existingStudent.id,
          ssoProvider: 'Standard',
          avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
        };
        setCurrentUser(fallbackUser);
      }
      setIsAuthenticated(true);
      return;
    }

    const studentId = `std-${Date.now().toString(36)}`;
    const userId = `usr-${Date.now().toString(36)}`;

    // New candidate starts with empty compulsory details
    const newStudent: Student = {
      id: studentId,
      userId: userId,
      name: '',
      rollNumber: '',
      email: cleanEmail,
      branch: 'Computer Science & Engineering (CSE)',
      cgpa: 0,
      dob: '',
      graduationYear: 2026,
      hasArrearsHistory: false,
      hasActiveBacklogs: false,
      backlogs: 0,
      skills: [],
      phone: '',
      linkedinUrl: '',
      githubUrl: '',
      isProfileComplete: false,
      isOfferLocked: false,
    };

    const newUser: User = {
      id: userId,
      username: cleanEmail.split('@')[0],
      name: 'New Candidate',
      email: cleanEmail,
      role: 'student',
      studentId: studentId,
      ssoProvider: 'Standard',
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
    };

    setStudents(prev => [newStudent, ...prev]);
    setCurrentUser(newUser);
    setIsAuthenticated(true);

    pushNotification(
      userId,
      '⚠️ Compulsory Placement Profile Required',
      'Welcome to CamPulse! Please complete all compulsory profile details (Name, Reg Number, Branch, CGPA, DOB, Year of Passing, Arrears, Backlogs, Skills) in Settings to unlock campus application drives.',
      'system'
    );
  };

  // Custom Candidate Login
  const loginCandidate = (details: {
    name?: string;
    email: string;
    rollNumber?: string;
    branch?: Branch;
    cgpa?: number;
    ssoProvider?: 'Google' | 'Microsoft' | 'Campus SSO' | 'Standard';
  }) => {
    const cleanEmail = details.email.trim().toLowerCase();
    const existingStudent = students.find(s => 
      s.email.toLowerCase() === cleanEmail || 
      (details.rollNumber && s.rollNumber.toLowerCase() === details.rollNumber.toLowerCase())
    );
    
    if (existingStudent) {
      let studentUser = INITIAL_USERS.find(u => u.studentId === existingStudent.id || u.email.toLowerCase() === cleanEmail);
      
      const userToSet: User = studentUser ? {
        ...studentUser,
        ssoProvider: details.ssoProvider || studentUser.ssoProvider || 'Standard',
      } : {
        id: existingStudent.userId,
        username: cleanEmail.split('@')[0],
        name: existingStudent.name || 'Candidate',
        email: cleanEmail,
        role: 'student',
        studentId: existingStudent.id,
        ssoProvider: details.ssoProvider || 'Standard',
        avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      };

      setCurrentUser(userToSet);
      setIsAuthenticated(true);

      const isComplete = isCandidateProfileComplete(existingStudent);
      pushNotification(
        userToSet.id,
        isComplete ? '🎓 Candidate Session Active' : '⚠️ Action Required: Incomplete Profile',
        isComplete 
          ? `Welcome back, ${existingStudent.name}! Your student profile is verified for campus drives.`
          : `Welcome back! Please complete your compulsory profile details in Settings to unlock campus drives.`,
        'system'
      );
    } else {
      // If student does not exist yet, register with clean empty state
      registerCandidate(cleanEmail);
    }
  };

  // Custom Recruiter Login / Registration
  const loginRecruiter = (details: {
    name: string;
    email: string;
    companyName: string;
    companyTier?: string;
    industry?: string;
    ssoProvider?: 'Google' | 'Microsoft' | 'Campus SSO' | 'Standard';
  }) => {
    let company = companies.find(c => c.name.toLowerCase() === details.companyName.toLowerCase());
    let companyId = company ? company.id : `comp-${Date.now().toString(36)}`;
    let userId = `usr-rec-${Date.now().toString(36)}`;

    const newUser: User = {
      id: userId,
      username: details.email.split('@')[0],
      name: details.name,
      email: details.email,
      role: 'recruiter',
      companyId: companyId,
      ssoProvider: details.ssoProvider || 'Standard',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    };

    setCurrentUser(newUser);
    setIsAuthenticated(true);
    pushNotification(
      userId,
      '💼 Recruiter Studio Initialized',
      `Logged in as ${details.name} representing ${details.companyName}. You can now post drives and evaluate candidates.`,
      'system'
    );
  };

  // Custom Placement Cell Login / Registration
  const loginPlacementCell = (details: {
    name?: string;
    email: string;
    department?: string;
    designation?: string;
    employeeId?: string;
    ssoProvider?: 'Google' | 'Microsoft' | 'Campus SSO' | 'Standard';
  }) => {
    const cleanEmail = details.email.trim().toLowerCase();
    const existingAdmin = INITIAL_USERS.find(u => u.role === 'admin' && u.email.toLowerCase() === cleanEmail);

    let adminUser: User;
    if (existingAdmin) {
      adminUser = {
        ...existingAdmin,
        name: details.name || existingAdmin.name,
        designation: details.designation || existingAdmin.designation || 'Dean of Placements',
        department: details.department || existingAdmin.department || 'Central Training & Placement Cell',
        employeeId: details.employeeId || existingAdmin.employeeId,
        ssoProvider: details.ssoProvider || existingAdmin.ssoProvider || 'Standard',
      };
    } else {
      const officerName = details.name?.trim() || cleanEmail.split('@')[0].replace(/[._-]/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase()) || 'Placement Officer';
      adminUser = {
        id: `usr-admin-${Date.now().toString(36)}`,
        username: cleanEmail.split('@')[0],
        name: officerName,
        email: cleanEmail,
        role: 'admin',
        designation: details.designation || 'Training & Placement Officer (TPO)',
        department: details.department || 'Central Training & Placement Cell',
        employeeId: details.employeeId,
        ssoProvider: details.ssoProvider || 'Standard',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      };
    }

    setCurrentUser(adminUser);
    setIsAuthenticated(true);
    pushNotification(
      adminUser.id,
      '🏛️ Placement Cell Session Active',
      `Welcome, ${adminUser.name}. Institutional Placement Cell access granted with comprehensive placement drives control and audit monitoring.`,
      'system'
    );
    logAudit('CREATE', 'System', adminUser.id, {
      summary: `Placement Cell Officer ${adminUser.name} authenticated via ${details.ssoProvider || 'Standard'} credentials.`,
    });
  };

  // Sign out / return to Landing Page
  const logout = () => {
    setIsAuthenticated(false);
  };

  // Update User Account Details
  const updateUserProfile = (userId: string, data: Partial<User>) => {
    setCurrentUser(prev => {
      if (prev.id === userId) {
        return { ...prev, ...data };
      }
      return prev;
    });

    // If candidate user, sync name & phone in student record
    if (currentUser.role === 'student') {
      setStudents(prev => prev.map(s => {
        if (s.userId === userId || s.id === currentUser.studentId) {
          return {
            ...s,
            name: data.name ?? s.name,
            phone: data.phone ?? s.phone,
            yearOfStudying: data.yearOfStudying ?? s.yearOfStudying,
          };
        }
        return s;
      }));
    }

    logAudit('STATUS_CHANGE', 'System', userId, {
      summary: `User ${data.name || currentUser.name} updated their account settings.`,
      newState: data,
    });
    pushNotification(
      userId,
      '⚙️ Settings Updated',
      'Your account profile and contact details have been successfully saved.',
      'system'
    );
  };

  // Update Account Password
  const updateUserPassword = (userId: string, newPassword: string): boolean => {
    setCurrentUser(prev => {
      if (prev.id === userId) {
        return { ...prev, password: newPassword };
      }
      return prev;
    });

    logAudit('STATUS_CHANGE', 'System', userId, {
      summary: `User ${currentUser.name} updated account password/credentials.`,
    });
    pushNotification(
      userId,
      '🔒 Password Changed',
      'Your account password has been updated securely.',
      'system'
    );
    return true;
  };

  // Delete User Account
  const deleteAccount = (userId: string): { success: boolean; message: string } => {
    const userName = currentUser.name;
    const userRole = currentUser.role;

    if (userRole === 'student') {
      const studentRecord = students.find(s => s.userId === userId || s.id === currentUser.studentId);
      const studentId = studentRecord?.id || currentUser.studentId;
      if (studentId) {
        setStudents(prev => prev.filter(s => s.id !== studentId && s.userId !== userId));
        setApplications(prev => prev.filter(a => a.studentId !== studentId));
        setOffers(prev => prev.filter(o => o.studentId !== studentId));
      }
    }

    logAudit('STATUS_CHANGE', 'System', userId, {
      summary: `Account for ${userName} (${userRole.toUpperCase()}) was permanently deleted by user.`,
    });

    setIsAuthenticated(false);
    return { success: true, message: `Account for ${userName} has been permanently deleted.` };
  };

  // Switch role or demo profile (keeps session active)
  const switchRole = (role: UserRole, targetId?: string) => {
    if (role === 'student') {
      const targetUser = INITIAL_USERS.find(u => u.role === 'student' && (targetId ? u.id === targetId || u.studentId === targetId : true)) || INITIAL_USERS[0];
      setCurrentUser(targetUser);
    } else if (role === 'recruiter') {
      const targetUser = INITIAL_USERS.find(u => u.role === 'recruiter' && (targetId ? u.id === targetId || u.companyId === targetId : true)) || INITIAL_USERS[3];
      setCurrentUser(targetUser);
    } else {
      const adminUser = INITIAL_USERS.find(u => u.role === 'admin') || INITIAL_USERS[5];
      setCurrentUser(adminUser);
    }
  };

  // SSO Login simulator
  const ssoLogin = (provider: 'Google' | 'Microsoft' | 'Campus SSO', role: UserRole) => {
    let matchedUser = INITIAL_USERS.find(u => u.role === role);
    if (matchedUser) {
      const updatedUser: User = {
        ...matchedUser,
        ssoProvider: provider,
      };
      setCurrentUser(updatedUser);
      setIsAuthenticated(true);
      pushNotification(
        updatedUser.id,
        `🔐 Authenticated via ${provider} SSO`,
        `Successfully logged in using institutional Single Sign-On (${provider} Workspace). Session valid for 24 hours.`,
        'system'
      );
      logAudit('CREATE', 'System', updatedUser.id, {
        summary: `User ${updatedUser.name} authenticated via ${provider} SSO OAuth2 protocol.`,
      });
    }
  };

  // spaCy NLP phrase-matcher and tokenization pipeline
  const parseResumeSkills = (text: string): string[] => {
    return extractSkillsSimple(text);
  };

  const analyzeResumeNLP = (text: string): NLPAnalysisResult => {
    return parseResumeSkillsNLP(text);
  };

  // Set intersection match calculation
  const calculateMatchScore = (studentSkills: string[], requiredSkills: string[]) => {
    if (!requiredSkills.length) return { score: 100, matched: [], missing: [] };
    
    const lowerStudentSkills = studentSkills.map(s => s.toLowerCase());
    const matched: string[] = [];
    const missing: string[] = [];

    requiredSkills.forEach(skill => {
      if (lowerStudentSkills.some(s => s === skill.toLowerCase() || s.includes(skill.toLowerCase()) || skill.toLowerCase().includes(s))) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });

    const score = Math.round((matched.length / requiredSkills.length) * 1000) / 10;
    return { score, matched, missing };
  };

  // Eligibility Rule Check
  const checkEligibility = (drive: Drive, student: Student): { eligible: boolean; reasons: string[] } => {
    const reasons: string[] = [];
    
    // 1. Mandatory Profile Complete Check
    if (!isCandidateProfileComplete(student)) {
      const missing = getProfileMissingFields(student);
      const summary = missing.length <= 2 ? missing.join(' and ') : `${missing[0]}, ${missing[1]}, and ${missing.length - 2} more`;
      reasons.push(`Incomplete Profile: Mandatory details missing (${summary}). Please complete all compulsory details in Settings to unlock applications.`);
    }

    // 2. Single-Offer Lockout Check
    if (student.isOfferLocked) {
      reasons.push('Single-Offer Lockout: You have already accepted a placement offer.');
    }

    // 3. CGPA Requirement Check
    if (student.cgpa < drive.minCgpa) {
      reasons.push(`CGPA requirement not met: Required minimum ${drive.minCgpa}, your CGPA is ${student.cgpa}.`);
    }

    // 4. Allowed Branches Check
    if (!drive.allowedBranches.includes(student.branch)) {
      reasons.push(`Branch not eligible: ${student.branch} is not in the allowed list.`);
    }

    // 5. Backlogs Check
    if (student.backlogs > drive.maxBacklogs) {
      reasons.push(`Active Backlogs exceed limit: Maximum allowed is ${drive.maxBacklogs}, you have ${student.backlogs}.`);
    }

    // 6. Deadline Check
    const driveDeadline = new Date(drive.deadline).getTime();
    if (Date.now() > driveDeadline && drive.status !== 'Active') {
      reasons.push('Application window for this drive has closed.');
    }

    return {
      eligible: reasons.length === 0,
      reasons,
    };
  };

  // Student updates profile
  const updateStudentProfile = (studentId: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const merged = { ...s, ...updates };
        const complete = isCandidateProfileComplete(merged);
        const updated: Student = { 
          ...merged, 
          isProfileComplete: complete,
          // Sync backlogs count if active backlogs is false
          backlogs: merged.hasActiveBacklogs ? (merged.backlogs || 1) : 0,
        };

        // If current user is this student, also keep currentUser.name synced
        if (currentUser.studentId === studentId && updates.name) {
          setCurrentUser(u => ({ ...u, name: updates.name! }));
        }

        logAudit('STATUS_CHANGE', 'Student', studentId, {
          summary: `Updated academic metadata for ${updated.name || 'Candidate'} (CGPA: ${updated.cgpa}, Skills: ${updated.skills?.length || 0}, Profile Complete: ${complete ? 'Yes' : 'No'}).`,
          newState: updates,
        });
        return updated;
      }
      return s;
    }));
  };

  // Student applies to Drive
  const applyToDrive = (driveId: string, studentId: string): { success: boolean; message: string } => {
    const student = students.find(s => s.id === studentId);
    const drive = drives.find(d => d.id === driveId);

    if (!student || !drive) {
      return { success: false, message: 'Invalid student or drive.' };
    }

    const eligibility = checkEligibility(drive, student);
    if (!eligibility.eligible) {
      return { success: false, message: eligibility.reasons.join(' ') };
    }

    // Check if already applied
    const existing = applications.find(a => a.driveId === driveId && a.studentId === studentId);
    if (existing) {
      return { success: false, message: 'You have already submitted an application for this drive.' };
    }

    const match = calculateMatchScore(student.skills, drive.requiredSkills);

    const newApp: Application = {
      id: `app-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      studentRoll: student.rollNumber,
      studentBranch: student.branch,
      studentCgpa: student.cgpa,
      studentSkills: student.skills,
      driveId: drive.id,
      companyId: drive.companyId,
      companyName: drive.companyName,
      driveTitle: drive.title,
      appliedAt: new Date().toISOString(),
      status: 'Applied',
      matchScore: match.score,
      matchedSkills: match.matched,
      missingSkills: match.missing,
      rounds: [
        {
          id: `rnd-${Date.now()}`,
          applicationId: `app-${Date.now()}`,
          roundNumber: 1,
          roundType: drive.rounds[0] || 'Online Assessment',
          scheduledAt: new Date(Date.now() + 3 * 86400000).toISOString(),
          durationMinutes: 90,
          interviewerName: 'Automated OA Platform',
          status: 'Scheduled',
        }
      ],
    };

    setApplications(prev => [newApp, ...prev]);

    // Push notification to student & recruiter
    pushNotification(
      student.userId,
      `✅ Application Submitted: ${drive.companyName}`,
      `Your application for ${drive.title} has been logged. NLP Match Score: ${match.score}%. Round 1 will be scheduled shortly.`,
      'application'
    );

    // Notify recruiter
    const recruiterUser = INITIAL_USERS.find(u => u.companyId === drive.companyId);
    if (recruiterUser) {
      pushNotification(
        recruiterUser.id,
        `📥 New Candidate: ${student.name}`,
        `${student.name} (${student.branch}, CGPA ${student.cgpa}) applied for ${drive.title}. Match: ${match.score}%.`,
        'application'
      );
    }

    logAudit('CREATE', 'Application', newApp.id, {
      summary: `${student.name} applied to ${drive.companyName} (${drive.title}) with ${match.score}% spaCy skill match.`,
      newState: { matchScore: match.score, student: student.name, drive: drive.title }
    });

    return { success: true, message: `Successfully applied to ${drive.companyName}! Match score: ${match.score}%` };
  };

  // Recruiter creates a new Drive
  const createDrive = (driveData: Omit<Drive, 'id' | 'companyId' | 'companyName' | 'companyLogo' | 'companyTier'>) => {
    const company = currentCompany;
    const newDrive: Drive = {
      ...driveData,
      id: `drv-${Date.now()}`,
      companyId: company.id,
      companyName: company.name,
      companyLogo: company.logo,
      companyTier: company.tier,
    };

    setDrives(prev => [newDrive, ...prev]);

    logAudit('DRIVE_CREATED', 'Drive', newDrive.id, {
      summary: `Recruiter ${currentUser.name} posted drive "${newDrive.title}" (${newDrive.ctcOffered} LPA) for ${company.name}.`,
      newState: newDrive,
    });

    // Notify all eligible students
    students.forEach(std => {
      if (std.cgpa >= newDrive.minCgpa && newDrive.allowedBranches.includes(std.branch) && !std.isOfferLocked) {
        pushNotification(
          std.userId,
          `🚀 New Hiring Drive: ${company.name}`,
          `${company.name} is hiring for ${newDrive.title} offering ${newDrive.ctcOffered} LPA. You meet all eligibility criteria!`,
          'deadline'
        );
      }
    });
  };

  // Recruiter updates drive status
  const updateDriveStatus = (driveId: string, status: Drive['status']) => {
    setDrives(prev => prev.map(d => d.id === driveId ? { ...d, status } : d));
    logAudit('STATUS_CHANGE', 'Drive', driveId, {
      summary: `Drive status changed to ${status}.`,
    });
  };

  // Recruiter updates entire drive or selective fields
  const updateDrive = (driveId: string, updates: Partial<Drive>) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      const updated = { ...d, ...updates };
      if (updates.pipelineRounds) {
        updated.rounds = updates.pipelineRounds.map(r => r.name);
      }
      return updated;
    }));
    logAudit('DRIVE_UPDATED', 'Drive', driveId, {
      summary: `Recruiter updated drive details for ${driveId}.`,
      newState: updates
    });
  };

  // Recruiter extends application deadline
  const extendDriveDeadline = (driveId: string, newDeadline: string, reason?: string) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      return {
        ...d,
        deadline: newDeadline,
        isDeadlineExtended: true,
        deadlineExtensionReason: reason || 'Application window extended by recruitment team.'
      };
    }));

    const drive = drives.find(d => d.id === driveId);
    if (drive) {
      logAudit('DEADLINE_EXTENDED', 'Drive', driveId, {
        summary: `Application deadline for "${drive.title}" extended to ${new Date(newDeadline).toLocaleDateString()}.${reason ? ` Reason: ${reason}` : ''}`,
      });

      const formattedDate = new Date(newDeadline).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      students.forEach(std => {
        if (std.cgpa >= drive.minCgpa && drive.allowedBranches.includes(std.branch)) {
          pushNotification(
            std.userId,
            `⏰ Deadline Extended: ${drive.companyName} (${drive.title})`,
            `The application deadline has been extended to ${formattedDate}.${reason ? ` (${reason})` : ''} Submit your application now!`,
            'deadline'
          );
        }
      });
    }
  };

  // Recruiter cancels entire drive
  const cancelDrive = (driveId: string, reason: string) => {
    const cancelledAt = new Date().toISOString();
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      return {
        ...d,
        status: 'Cancelled',
        cancellationReason: reason,
        cancelledAt
      };
    }));

    const drive = drives.find(d => d.id === driveId);
    if (drive) {
      logAudit('DRIVE_CANCELLED', 'Drive', driveId, {
        summary: `Campus Drive "${drive.title}" by ${drive.companyName} was cancelled. Reason: ${reason}`,
      });

      // Notify all applicants
      const driveApps = applications.filter(a => a.driveId === driveId);
      driveApps.forEach(app => {
        const student = students.find(s => s.id === app.studentId);
        if (student) {
          pushNotification(
            student.userId,
            `⚠️ Drive Cancelled: ${drive.companyName}`,
            `The campus hiring process for "${drive.title}" has been cancelled. Note: ${reason}`,
            'system'
          );
        }
      });
    }
  };

  // Recruiter updates a specific pipeline round
  const updatePipelineRound = (driveId: string, roundId: string, updates: Partial<PipelineRoundConfig>) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      const currentPipeline = d.pipelineRounds || d.rounds.map((r, i) => ({
        id: `p-rnd-${d.id}-${i + 1}`,
        roundNumber: i + 1,
        name: r,
        startDate: d.driveDate,
        durationDays: 1,
        status: 'Upcoming' as const
      }));

      const updatedPipeline = currentPipeline.map(rnd => {
        if (rnd.id !== roundId) return rnd;
        const newObj = { ...rnd, ...updates };
        if (updates.startDate || updates.durationDays) {
          const start = new Date(newObj.startDate);
          const days = Math.max(1, newObj.durationDays || 1);
          const end = new Date(start);
          end.setDate(end.getDate() + (days - 1));
          newObj.endDate = end.toISOString().split('T')[0];
        }
        return newObj;
      });

      return {
        ...d,
        pipelineRounds: updatedPipeline,
        rounds: updatedPipeline.map(r => r.name)
      };
    }));

    logAudit('PIPELINE_UPDATED', 'Drive', driveId, {
      summary: `Updated pipeline round ${roundId} for drive ${driveId}.`,
      newState: updates
    });
  };

  // Recruiter extends a pipeline round (adds 1 to n days)
  const extendPipelineRound = (
    driveId: string, 
    roundId: string, 
    additionalDays: number, 
    newStartDate?: string, 
    reason?: string
  ) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      const currentPipeline = d.pipelineRounds || d.rounds.map((r, i) => ({
        id: `p-rnd-${d.id}-${i + 1}`,
        roundNumber: i + 1,
        name: r,
        startDate: d.driveDate,
        durationDays: 1,
        status: 'Upcoming' as const
      }));

      const updatedPipeline = currentPipeline.map(rnd => {
        if (rnd.id !== roundId) return rnd;
        const startDate = newStartDate || rnd.startDate;
        const newDuration = Math.max(1, rnd.durationDays + additionalDays);
        const start = new Date(startDate);
        const end = new Date(start);
        end.setDate(end.getDate() + (newDuration - 1));
        
        return {
          ...rnd,
          startDate,
          durationDays: newDuration,
          endDate: end.toISOString().split('T')[0],
          isExtended: true,
          extendedDays: (rnd.extendedDays || 0) + additionalDays,
          extensionReason: reason || 'Round schedule extended by recruitment team.',
          status: (rnd.status === 'Completed' ? rnd.status : 'Extended') as PipelineRoundConfig['status']
        };
      });

      return {
        ...d,
        pipelineRounds: updatedPipeline,
        rounds: updatedPipeline.map(r => r.name)
      };
    }));

    const drive = drives.find(d => d.id === driveId);
    logAudit('ROUND_EXTENDED', 'Drive', driveId, {
      summary: `Extended round duration for drive "${drive?.title || driveId}" by +${additionalDays} day(s).${reason ? ` Reason: ${reason}` : ''}`
    });
  };

  // Recruiter switches round ordering (e.g. swap round 2 and 3)
  const switchPipelineRounds = (driveId: string, sourceIndex: number, targetIndex: number) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      const currentPipeline = [...(d.pipelineRounds || d.rounds.map((r, i) => ({
        id: `p-rnd-${d.id}-${i + 1}`,
        roundNumber: i + 1,
        name: r,
        startDate: d.driveDate,
        durationDays: 1,
        status: 'Upcoming' as const
      })))];

      if (sourceIndex < 0 || sourceIndex >= currentPipeline.length || targetIndex < 0 || targetIndex >= currentPipeline.length) {
        return d;
      }

      const [moved] = currentPipeline.splice(sourceIndex, 1);
      currentPipeline.splice(targetIndex, 0, moved);

      const renumbered = currentPipeline.map((rnd, idx) => ({
        ...rnd,
        roundNumber: idx + 1
      }));

      return {
        ...d,
        pipelineRounds: renumbered,
        rounds: renumbered.map(r => r.name)
      };
    }));

    logAudit('PIPELINE_REORDERED', 'Drive', driveId, {
      summary: `Switched round ordering (position ${sourceIndex + 1} ↔ ${targetIndex + 1}) for drive ${driveId}.`
    });
  };

  // Recruiter cancels a specific pipeline round
  const cancelPipelineRound = (driveId: string, roundId: string, reason?: string) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      const currentPipeline = d.pipelineRounds || d.rounds.map((r, i) => ({
        id: `p-rnd-${d.id}-${i + 1}`,
        roundNumber: i + 1,
        name: r,
        startDate: d.driveDate,
        durationDays: 1,
        status: 'Upcoming' as const
      }));

      const updatedPipeline = currentPipeline.map(rnd => {
        if (rnd.id !== roundId) return rnd;
        return {
          ...rnd,
          status: 'Cancelled' as const,
          extensionReason: reason ? `Cancelled: ${reason}` : 'Round cancelled by recruitment team.'
        };
      });

      return {
        ...d,
        pipelineRounds: updatedPipeline,
      };
    }));

    logAudit('ROUND_CANCELLED', 'Drive', driveId, {
      summary: `Cancelled pipeline round ${roundId} for drive ${driveId}.${reason ? ` Reason: ${reason}` : ''}`
    });
  };

  // Recruiter adds a new round dynamically to the pipeline
  const addPipelineRound = (driveId: string, roundData: Omit<PipelineRoundConfig, 'id' | 'roundNumber'>) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      const currentPipeline = d.pipelineRounds || d.rounds.map((r, i) => ({
        id: `p-rnd-${d.id}-${i + 1}`,
        roundNumber: i + 1,
        name: r,
        startDate: d.driveDate,
        durationDays: 1,
        status: 'Upcoming' as const
      }));

      const start = new Date(roundData.startDate);
      const days = Math.max(1, roundData.durationDays || 1);
      const end = new Date(start);
      end.setDate(end.getDate() + (days - 1));

      const newRound: PipelineRoundConfig = {
        ...roundData,
        id: `p-rnd-${Date.now()}`,
        roundNumber: currentPipeline.length + 1,
        endDate: end.toISOString().split('T')[0],
        status: roundData.status || 'Upcoming'
      };

      const updatedPipeline = [...currentPipeline, newRound];

      return {
        ...d,
        pipelineRounds: updatedPipeline,
        rounds: updatedPipeline.map(r => r.name)
      };
    }));

    logAudit('ROUND_ADDED', 'Drive', driveId, {
      summary: `Added new pipeline round "${roundData.name}" for drive ${driveId}.`
    });
  };

  // Recruiter deletes a pipeline round
  const deletePipelineRound = (driveId: string, roundId: string) => {
    setDrives(prev => prev.map(d => {
      if (d.id !== driveId) return d;
      const currentPipeline = (d.pipelineRounds || []).filter(r => r.id !== roundId);
      const renumbered = currentPipeline.map((rnd, idx) => ({
        ...rnd,
        roundNumber: idx + 1
      }));

      return {
        ...d,
        pipelineRounds: renumbered,
        rounds: renumbered.map(r => r.name)
      };
    }));

    logAudit('ROUND_DELETED', 'Drive', driveId, {
      summary: `Removed pipeline round ${roundId} from drive ${driveId}.`
    });
  };

  // Recruiter schedules interview
  const scheduleInterview = (
    applicationId: string,
    roundType: RoundType,
    scheduledAt: string,
    interviewerName: string,
    meetingLink?: string
  ) => {
    setApplications(prev => prev.map(app => {
      if (app.id === applicationId) {
        const nextRoundNum = app.rounds.length + 1;
        const newRound: InterviewRound = {
          id: `rnd-${Date.now()}`,
          applicationId: app.id,
          roundNumber: nextRoundNum,
          roundType,
          scheduledAt,
          durationMinutes: 60,
          meetingLink: meetingLink || 'https://meet.google.com/ais-interview-sync',
          interviewerName,
          status: 'Scheduled',
        };

        const updatedApp = {
          ...app,
          status: 'Interviewing' as ApplicationStatus,
          rounds: [...app.rounds, newRound],
        };

        const student = students.find(s => s.id === app.studentId);
        if (student) {
          pushNotification(
            student.userId,
            `📅 Interview Scheduled: ${app.companyName} (${roundType})`,
            `Your ${roundType} with ${interviewerName} has been confirmed for ${new Date(scheduledAt).toLocaleString()}. Click to add to your Google/Outlook calendar.`,
            'interview'
          );
        }

        logAudit('INTERVIEW_SCHEDULED', 'InterviewRound', newRound.id, {
          summary: `Scheduled ${roundType} for ${app.studentName} with ${interviewerName} on ${scheduledAt}.`,
          newState: newRound,
        });

        return updatedApp;
      }
      return app;
    }));
  };

  // Recruiter updates interview round status & feedback
  const updateRoundStatus = (roundId: string, status: RoundStatus, feedback?: string, rating?: number) => {
    setApplications(prev => prev.map(app => {
      const hasRound = app.rounds.some(r => r.id === roundId);
      if (!hasRound) return app;

      const updatedRounds = app.rounds.map(r => {
        if (r.id === roundId) {
          return {
            ...r,
            status,
            feedback: feedback !== undefined ? feedback : r.feedback,
            rating: rating !== undefined ? rating : r.rating,
          };
        }
        return r;
      });

      let updatedAppStatus = app.status;
      if (status === 'Eliminated') {
        updatedAppStatus = 'Rejected';
      }

      const student = students.find(s => s.id === app.studentId);
      if (student) {
        if (status === 'Cleared') {
          pushNotification(
            student.userId,
            `🌟 Round Cleared: ${app.companyName}`,
            `Congratulations! You have successfully cleared your recent interview round for ${app.driveTitle}.`,
            'interview'
          );
        } else if (status === 'Eliminated') {
          pushNotification(
            student.userId,
            `📢 Drive Update: ${app.companyName}`,
            `Thank you for participating in the ${app.driveTitle} drive. Interview feedback has been updated in your portal.`,
            'interview'
          );
        }
      }

      logAudit('STATUS_CHANGE', 'InterviewRound', roundId, {
        summary: `Interview round updated to status "${status}" for candidate ${app.studentName}.`,
        newState: { status, feedback, rating }
      });

      return {
        ...app,
        status: updatedAppStatus,
        rounds: updatedRounds,
      };
    }));
  };

  // Recruiter advances candidate to the next round (or marks round cleared)
  const advanceCandidateToNextRound = (
    applicationId: string,
    targetRoundName?: string,
    interviewDetails?: {
      scheduledAt?: string;
      interviewerName?: string;
      meetingLink?: string;
      feedback?: string;
      rating?: number;
      instantCleared?: boolean;
    }
  ): { success: boolean; message: string; isFinalRoundCleared?: boolean } => {
    let result = { success: false, message: 'Application not found', isFinalRoundCleared: false };

    setApplications(prev => {
      const appIndex = prev.findIndex(a => a.id === applicationId);
      if (appIndex === -1) return prev;

      const app = prev[appIndex];
      const drive = drives.find(d => d.id === app.driveId);
      const driveRounds: string[] = drive?.rounds && drive.rounds.length > 0
        ? drive.rounds
        : ['Online Assessment', 'Technical Interview', 'HR Interview'];

      // Find current round index in drive.rounds
      let currentRoundIdx = -1;
      if (app.currentRoundName) {
        currentRoundIdx = driveRounds.indexOf(app.currentRoundName);
      }
      if (currentRoundIdx === -1 && app.rounds && app.rounds.length > 0) {
        const lastRound = app.rounds[app.rounds.length - 1];
        currentRoundIdx = driveRounds.indexOf(lastRound.roundType);
      }
      if (currentRoundIdx === -1) {
        currentRoundIdx = 0;
      }

      // Determine next round
      let nextRound: string | undefined = undefined;
      let nextRoundIndex = currentRoundIdx + 1;

      if (targetRoundName) {
        if (targetRoundName === 'Shortlist / Completed All Rounds' || targetRoundName.toLowerCase().includes('shortlist')) {
          nextRound = undefined;
        } else {
          const customIdx = driveRounds.indexOf(targetRoundName);
          if (customIdx !== -1) {
            nextRoundIndex = customIdx;
            nextRound = driveRounds[customIdx];
          }
        }
      } else {
        if (nextRoundIndex < driveRounds.length) {
          nextRound = driveRounds[nextRoundIndex];
        } else {
          // Beyond last round -> candidate has cleared all rounds
          nextRound = undefined;
        }
      }

      // Mark uncompleted previous rounds as 'Cleared'
      const updatedPreviousRounds = (app.rounds || []).map(r => {
        if (r.status === 'Scheduled' || r.status === 'In Progress' || r.status === 'Awaiting Feedback') {
          return {
            ...r,
            status: 'Cleared' as RoundStatus,
            feedback: interviewDetails?.feedback || r.feedback || 'Candidate successfully cleared evaluation.',
            rating: interviewDetails?.rating || r.rating || 5,
          };
        }
        return r;
      });

      if (nextRound) {
        const newRoundNumber = updatedPreviousRounds.length + 1;
        const newRound: InterviewRound = {
          id: `rnd-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          applicationId: app.id,
          roundNumber: newRoundNumber,
          roundType: nextRound,
          scheduledAt: interviewDetails?.scheduledAt || new Date(Date.now() + 86400000 * 2).toISOString(),
          durationMinutes: 60,
          interviewerName: interviewDetails?.interviewerName || `${nextRound} Panel Lead`,
          meetingLink: interviewDetails?.meetingLink || 'https://meet.google.com/ais-interview-sync',
          status: interviewDetails?.instantCleared ? 'Cleared' : 'Scheduled',
          feedback: interviewDetails?.instantCleared ? 'Cleared by evaluator' : undefined,
          rating: interviewDetails?.instantCleared ? 5 : undefined,
        };

        const updatedApp: Application = {
          ...app,
          status: 'Interviewing',
          currentRoundName: nextRound,
          eliminatedAtRound: undefined,
          rounds: [...updatedPreviousRounds, newRound],
        };

        const student = students.find(s => s.id === app.studentId || s.rollNumber === app.studentRoll);
        if (student) {
          pushNotification(
            student.userId,
            `🚀 Advanced to ${nextRound}: ${app.companyName}`,
            `Congratulations! You have been advanced to ${nextRound} for the ${app.driveTitle} recruitment process. Check your interview schedule.`,
            'interview'
          );
        }

        logAudit('STATUS_CHANGE', 'Application', app.id, {
          summary: `Recruiter moved candidate ${app.studentName} to ${nextRound} in ${app.driveTitle}.`,
          newState: { nextRound, scheduledAt: newRound.scheduledAt }
        });

        result = {
          success: true,
          message: `Successfully advanced ${app.studentName} to ${nextRound}.`,
          isFinalRoundCleared: false,
        };

        const newApps = [...prev];
        newApps[appIndex] = updatedApp;
        return newApps;
      } else {
        // Reached end of process -> Candidate is Shortlisted for official job offer
        const updatedApp: Application = {
          ...app,
          status: 'Shortlisted',
          currentRoundName: undefined,
          eliminatedAtRound: undefined,
          rounds: updatedPreviousRounds,
        };

        const student = students.find(s => s.id === app.studentId || s.rollNumber === app.studentRoll);
        if (student) {
          pushNotification(
            student.userId,
            `🌟 Cleared All Interview Rounds: ${app.companyName}`,
            `Congratulations! You have cleared all interview rounds for ${app.driveTitle}. Your application is now shortlisted for final offer issuance.`,
            'interview'
          );
        }

        logAudit('STATUS_CHANGE', 'Application', app.id, {
          summary: `${app.studentName} cleared all ${driveRounds.length} rounds and was Shortlisted for ${app.driveTitle}.`,
          newState: { status: 'Shortlisted' }
        });

        result = {
          success: true,
          message: `${app.studentName} has cleared all interview rounds and is now Shortlisted for job offer issuance!`,
          isFinalRoundCleared: true,
        };

        const newApps = [...prev];
        newApps[appIndex] = updatedApp;
        return newApps;
      }
    });

    return result;
  };

  // Recruiter advances multiple selected candidates in bulk
  const advanceMultipleCandidatesToNextRound = (
    applicationIds: string[],
    targetRoundName?: string
  ): { success: boolean; count: number; message: string } => {
    let advancedCount = 0;
    applicationIds.forEach(appId => {
      const res = advanceCandidateToNextRound(appId, targetRoundName);
      if (res.success) advancedCount++;
    });

    return {
      success: advancedCount > 0,
      count: advancedCount,
      message: `Successfully advanced ${advancedCount} candidate${advancedCount === 1 ? '' : 's'} to ${targetRoundName || 'the next round'}.`,
    };
  };

  // Recruiter issues official offer
  const issueOffer = (
    applicationId: string,
    ctc: number,
    baseSalary: number,
    joiningDate: string,
    expiryDate: string
  ) => {
    const app = applications.find(a => a.id === applicationId);
    if (!app) return;

    const newOffer: Offer = {
      id: `off-${Date.now()}`,
      applicationId: app.id,
      studentId: app.studentId,
      studentName: app.studentName,
      studentEmail: `${app.studentRoll.toLowerCase()}@university.edu`,
      companyId: app.companyId,
      companyName: app.companyName,
      driveTitle: app.driveTitle,
      ctcFinal: ctc,
      baseSalary: baseSalary,
      joiningDate: joiningDate,
      issuedAt: new Date().toISOString(),
      expiryDate: expiryDate,
      acceptanceStatus: 'Pending',
      offerLetterUrl: `https://placement.university.edu/offers/2026/${app.studentRoll}_${app.companyName.replace(/\s+/g, '_')}_Offer.pdf`,
      isLockingOffer: ctc >= 15.0, // Institutional policy: >=15 LPA is dream tier
    };

    setOffers(prev => [newOffer, ...prev]);

    setApplications(prev => prev.map(a => a.id === applicationId ? {
      ...a,
      status: 'Offer Extended',
      offerId: newOffer.id,
    } : a));

    const student = students.find(s => s.id === app.studentId);
    if (student) {
      pushNotification(
        student.userId,
        `🎉 Placement Offer Extended from ${app.companyName}!`,
        `${app.companyName} has officially extended a placement offer of ${ctc} LPA for ${app.driveTitle}. Please review and respond before ${new Date(expiryDate).toLocaleDateString()}.`,
        'offer'
      );
    }

    logAudit('OFFER_ISSUED', 'Offer', newOffer.id, {
      summary: `Recruiter ${currentUser.name} issued ${ctc} LPA placement offer to ${app.studentName} for ${app.companyName}.`,
      newState: newOffer,
    });
  };

  // Student accepts or declines offer with Single-Offer Lockout policy
  const respondToOffer = (offerId: string, response: 'Accepted' | 'Declined') => {
    const offer = offers.find(o => o.id === offerId);
    if (!offer) return;

    setOffers(prev => prev.map(o => o.id === offerId ? { ...o, acceptanceStatus: response } : o));

    setApplications(prev => prev.map(a => {
      if (a.offerId === offerId || a.id === offer.applicationId) {
        return {
          ...a,
          status: response === 'Accepted' ? 'Offer Accepted' : 'Offer Declined',
        };
      }
      return a;
    }));

    if (response === 'Accepted') {
      // Trigger Lockout policy if locking offer or standard single-offer policy
      setStudents(prev => prev.map(s => {
        if (s.id === offer.studentId) {
          return {
            ...s,
            isOfferLocked: true,
            lockedOfferId: offer.id,
          };
        }
        return s;
      }));

      pushNotification(
        currentUser.id,
        `🎓 Congratulations on your Placement with ${offer.companyName}!`,
        `You have accepted the offer of ${offer.ctcFinal} LPA. As per the institutional Single-Offer Policy, your profile is now locked from further non-dream recruitment drives.`,
        'offer'
      );

      // Notify Placement Cell Admin
      INITIAL_USERS.filter(u => u.role === 'admin').forEach(admin => {
        pushNotification(
          admin.id,
          `📈 Offer Accepted: ${offer.studentName}`,
          `${offer.studentName} accepted ${offer.companyName} offer (${offer.ctcFinal} LPA). Placement rate updated.`,
          'system'
        );
      });

      logAudit('OFFER_ACCEPTED', 'Offer', offerId, {
        summary: `Student ${offer.studentName} accepted ${offer.companyName} offer of ${offer.ctcFinal} LPA. Single-Offer Lockout policy enforced.`,
        newState: { acceptanceStatus: 'Accepted', isLocked: true, ctc: offer.ctcFinal }
      });
    } else {
      pushNotification(
        currentUser.id,
        `Offer Declined: ${offer.companyName}`,
        `You have formally declined the placement offer from ${offer.companyName}. You remain eligible for upcoming campus drives.`,
        'offer'
      );

      logAudit('OFFER_DECLINED', 'Offer', offerId, {
        summary: `Student ${offer.studentName} declined ${offer.companyName} offer of ${offer.ctcFinal} LPA.`,
        newState: { acceptanceStatus: 'Declined' }
      });
    }
  };

  const markNotificationAsRead = (notifId: string) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: true } : n));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => n.userId === currentUser.id ? { ...n, isRead: true } : n));
  };

  const sendSimulatedEmail = (to: string, subject: string, body: string) => {
    pushNotification(
      currentUser.id,
      `📧 Automated Email Dispatched: ${subject}`,
      `To: ${to} | ${body.substring(0, 80)}...`,
      'system',
      true
    );
  };

  // CSV Export Engine (Section 4 & 6 of Spec)
  const exportPlacedRosterCSV = () => {
    const placedApplications = applications.filter(a => a.status === 'Offer Accepted');
    const headers = ['Roll Number', 'Student Name', 'Branch', 'CGPA', 'Company', 'Role', 'Final CTC (LPA)', 'Base Salary (LPA)', 'Joining Date', 'Acceptance Date'];
    
    const rows = placedApplications.map(app => {
      const offer = offers.find(o => o.applicationId === app.id);
      return [
        app.studentRoll,
        `"${app.studentName}"`,
        `"${app.studentBranch}"`,
        app.studentCgpa,
        `"${app.companyName}"`,
        `"${app.driveTitle}"`,
        offer?.ctcFinal || 'N/A',
        offer?.baseSalary || 'N/A',
        offer?.joiningDate || 'N/A',
        offer?.issuedAt ? new Date(offer.issuedAt).toLocaleDateString() : 'N/A'
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `camPulse_placed_students_roster_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    logAudit('CSV_EXPORT', 'System', 'export-placed-roster', {
      summary: `Exported placed student roster CSV with ${rows.length} verified placement records.`,
      newState: { recordCount: rows.length }
    });
  };

  const exportApplicantsCSV = (driveId?: string) => {
    const filteredApps = driveId ? applications.filter(a => a.driveId === driveId) : applications;
    const headers = ['Application ID', 'Candidate Name', 'Roll Number', 'Branch', 'CGPA', 'Drive / Company', 'Application Status', 'NLP Match %', 'Applied Date'];
    
    const rows = filteredApps.map(a => [
      a.id,
      `"${a.studentName}"`,
      a.studentRoll,
      `"${a.studentBranch}"`,
      a.studentCgpa,
      `"${a.companyName} - ${a.driveTitle}"`,
      a.status,
      `${a.matchScore}%`,
      new Date(a.appliedAt).toLocaleDateString()
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `camPulse_applicants_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    logAudit('CSV_EXPORT', 'System', driveId || 'all-drives', {
      summary: `Exported candidate applications report with ${rows.length} records.`,
      newState: { driveId: driveId || 'All', count: rows.length }
    });
  };

  // Calendar URL Helpers
  const getGoogleCalendarUrl = (title: string, description: string, startTime: string, durationMinutes: number = 60, location: string = 'Online Meeting') => {
    const start = new Date(startTime);
    const end = new Date(start.getTime() + durationMinutes * 60000);
    const formatTime = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${formatTime(start)}/${formatTime(end)}&details=${encodeURIComponent(description)}&location=${encodeURIComponent(location)}`;
  };

  const getOutlookCalendarUrl = (title: string, description: string, startTime: string, durationMinutes: number = 60, location: string = 'Online Meeting') => {
    const start = new Date(startTime).toISOString();
    const end = new Date(new Date(startTime).getTime() + durationMinutes * 60000).toISOString();
    return `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(description)}&startdt=${start}&enddt=${end}&location=${encodeURIComponent(location)}`;
  };

  const downloadIcsFile = (title: string, description: string, startTime: string, durationMinutes: number = 60, location: string = 'Online Meeting') => {
    const start = new Date(startTime);
    const end = new Date(start.getTime() + durationMinutes * 60000);
    const formatTime = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const icsString = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CamPulse//Placement Management Engine//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
      `LOCATION:${location}`,
      `DTSTART:${formatTime(start)}`,
      `DTEND:${formatTime(end)}`,
      `STATUS:CONFIRMED`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsString], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}_interview.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetToInitialData = () => {
    localStorage.removeItem(`${STORAGE_KEY}_user`);
    localStorage.removeItem(`${STORAGE_KEY}_students`);
    localStorage.removeItem(`${STORAGE_KEY}_companies`);
    localStorage.removeItem(`${STORAGE_KEY}_drives`);
    localStorage.removeItem(`${STORAGE_KEY}_applications`);
    localStorage.removeItem(`${STORAGE_KEY}_offers`);
    localStorage.removeItem(`${STORAGE_KEY}_audit`);
    localStorage.removeItem(`${STORAGE_KEY}_notifs`);

    setCurrentUser(INITIAL_USERS[0]);
    setStudents(INITIAL_STUDENTS);
    setDrives(INITIAL_DRIVES);
    setApplications(INITIAL_APPLICATIONS);
    setOffers(INITIAL_OFFERS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setNotifications(INITIAL_NOTIFICATIONS);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isAuthenticated,
        loginAs,
        registerCandidate,
        loginCandidate,
        loginRecruiter,
        loginPlacementCell,
        logout,
        users: INITIAL_USERS,
        students,
        companies,
        drives,
        applications,
        offers,
        auditLogs,
        notifications,
        currentStudent,
        currentCompany,
        unreadNotifsCount,
        switchRole,
        ssoLogin,
        updateStudentProfile,
        updateUserProfile,
        updateUserPassword,
        deleteAccount,
        isCandidateProfileComplete,
        getProfileMissingFields,
        studentActiveSection,
        setStudentActiveSection,
        recruiterActiveSection,
        setRecruiterActiveSection,
        navigateToSettings,
        parseResumeSkills,
        analyzeResumeNLP,
        applyToDrive,
        checkEligibility,
        calculateMatchScore,
        createDrive,
        updateDrive,
        updateDriveStatus,
        extendDriveDeadline,
        cancelDrive,
        updatePipelineRound,
        extendPipelineRound,
        switchPipelineRounds,
        cancelPipelineRound,
        addPipelineRound,
        deletePipelineRound,
        scheduleInterview,
        updateRoundStatus,
        advanceCandidateToNextRound,
        advanceMultipleCandidatesToNextRound,
        issueOffer,
        respondToOffer,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        sendSimulatedEmail,
        exportPlacedRosterCSV,
        exportApplicantsCSV,
        resetToInitialData,
        getGoogleCalendarUrl,
        getOutlookCalendarUrl,
        downloadIcsFile,
        theme,
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

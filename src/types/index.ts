export type UserRole = 'student' | 'recruiter' | 'admin';

export type Branch = 
  | 'Computer Science & Engineering (CSE)'
  | 'Information Technology (IT)'
  | 'Electronics & Communication (ECE)'
  | 'Electrical & Electronics (EEE)'
  | 'Mechanical Engineering (MECH)'
  | 'Data Science & AI (DS/AI)'
  | 'Civil Engineering (CIVIL)';

export type ApplicationStatus = 
  | 'Applied'
  | 'Screening'
  | 'Shortlisted'
  | 'Interviewing'
  | 'Offer Extended'
  | 'Offer Accepted'
  | 'Offer Declined'
  | 'Rejected';

export type RoundType = string;

export type RoundStatus = 
  | 'Scheduled'
  | 'In Progress'
  | 'Cleared'
  | 'Eliminated'
  | 'Awaiting Feedback';

export type OfferStatus = 'Pending' | 'Accepted' | 'Declined' | 'Expired';

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  ssoProvider?: 'Google' | 'Microsoft' | 'Campus SSO' | 'Standard';
  companyId?: string; // If recruiter
  studentId?: string; // If student
  password?: string;
  phone?: string;
  designation?: string; // If recruiter or placement cell officer
  yearOfStudying?: string; // If student (e.g. '3rd Year')
  department?: string; // If placement cell officer
  employeeId?: string; // If placement cell officer
}

export interface Student {
  id: string;
  userId: string;
  name: string;
  rollNumber: string;
  email: string;
  branch: Branch;
  cgpa: number;
  dob?: string; // Compulsory: Date of Birth (YYYY-MM-DD)
  graduationYear: number; // Compulsory: Year of Passing
  yearOfStudying?: string; // e.g. '1st Year', '2nd Year', '3rd Year', '4th Year'
  hasArrearsHistory?: boolean; // Compulsory: Do have history of arrears
  hasActiveBacklogs?: boolean; // Compulsory: Do have active backlogs
  backlogs: number; // Compulsory: Active backlogs count
  skills: string[]; // Compulsory: Key technical skills
  resumeText?: string;
  resumeFileName?: string;
  resumeUploadedAt?: string;
  phone?: string;
  linkedinUrl?: string; // Optional: LinkedIn URL
  githubUrl?: string; // Optional: GitHub URL
  isOfferLocked?: boolean;
  lockedOfferId?: string;
  isProfileComplete?: boolean;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  website: string;
  contactEmail: string;
  logo: string;
  tier: 'Dream (15+ LPA)' | 'Super Dream (25+ LPA)' | 'Core (8-15 LPA)' | 'Mass (4-8 LPA)';
  location: string;
}

export interface PipelineRoundConfig {
  id: string;
  roundNumber: number;
  name: string;
  startDate: string; // YYYY-MM-DD
  durationDays: number; // 1 - n days specified by recruiter
  endDate?: string; // YYYY-MM-DD
  status: 'Upcoming' | 'Active' | 'In Progress' | 'Completed' | 'Cancelled' | 'Extended' | 'Skipped';
  mode?: string; // e.g. "Online Assessment / Coding", "Video Interview / Google Meet", "On-Campus"
  description?: string;
  isExtended?: boolean;
  extendedDays?: number;
  extendedByDays?: number;
  extensionReason?: string;
  cancelledReason?: string;
}

export interface Drive {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo: string;
  companyTier: string;
  title: string;
  jobRole: string;
  location: string;
  ctcOffered: number; // in LPA (Lakhs per Annum)
  baseSalary: number; // in LPA
  joiningDate: string; // Tentative joining date (Month and Year only, e.g. "July 2026")
  joiningMonth?: string; // e.g. "July"
  joiningYear?: number; // e.g. 2026
  minCgpa: number;
  allowedBranches: Branch[];
  maxBacklogs: number;
  requiredSkills: string[];
  description: string;
  driveDate: string;
  deadline: string; // Application deadline
  status: 'Upcoming' | 'Active' | 'Completed' | 'Closed' | 'Cancelled';
  rounds: RoundType[]; // Legacy / Simple string array
  pipelineRounds?: PipelineRoundConfig[]; // Detailed pipeline schedule with 1-n days duration, dates, and switch/extend/cancel status
  totalPositions: number;
  isDeadlineExtended?: boolean;
  deadlineExtensionReason?: string;
  cancellationReason?: string;
  cancelledAt?: string;
}

export interface InterviewRound {
  id: string;
  applicationId: string;
  roundNumber: number;
  roundType: RoundType;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink?: string;
  interviewerName: string;
  status: RoundStatus;
  feedback?: string;
  rating?: number; // 1-5
  calendarEventId?: string;
}

export interface Application {
  id: string;
  studentId: string;
  studentName: string;
  studentRoll: string;
  studentBranch: Branch;
  studentCgpa: number;
  studentSkills: string[];
  driveId: string;
  companyId: string;
  companyName: string;
  driveTitle: string;
  appliedAt: string;
  status: ApplicationStatus;
  matchScore: number; // spaCy set-intersection %
  matchedSkills: string[];
  missingSkills: string[];
  rounds: InterviewRound[];
  currentRoundName?: string;
  eliminatedAtRound?: string;
  offerId?: string;
}

export interface Offer {
  id: string;
  applicationId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  companyId: string;
  companyName: string;
  driveTitle: string;
  roleTitle?: string;
  ctcFinal: number; // LPA
  ctc?: number; // alias for ctcFinal
  baseSalary: number; // LPA
  joiningDate: string;
  issuedAt: string;
  expiryDate: string;
  acceptanceStatus: OfferStatus;
  status?: OfferStatus; // alias for acceptanceStatus
  offerLetterUrl?: string;
  isLockingOffer: boolean; // CTC >= 15 LPA locks out lower tiers
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: 'CREATE' | 'STATUS_CHANGE' | 'OFFER_ISSUED' | 'OFFER_ACCEPTED' | 'OFFER_DECLINED' | 'CSV_EXPORT' | 'SKILL_ANALYSIS' | 'INTERVIEW_SCHEDULED' | 'DRIVE_CREATED' | 'DRIVE_UPDATED' | 'DEADLINE_EXTENDED' | 'DRIVE_CANCELLED' | 'PIPELINE_UPDATED' | 'ROUND_EXTENDED' | 'PIPELINE_REORDERED' | 'ROUND_CANCELLED' | 'ROUND_ADDED' | 'ROUND_DELETED';
  targetModel: 'Application' | 'InterviewRound' | 'Offer' | 'Drive' | 'Student' | 'System';
  targetId: string;
  details: {
    summary: string;
    previousState?: any;
    newState?: any;
  };
  timestamp: string;
  ipAddress: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'interview' | 'offer' | 'application' | 'deadline' | 'system';
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
  emailSimulated?: boolean;
}

import React, { useState } from 'react';
import { 
  Building2, GraduationCap, Briefcase, ShieldCheck, 
  ArrowRight, ArrowLeft, Mail, Lock, UserPlus, LogIn, 
  CheckCircle2, Building, Sparkles, User, KeyRound, Award, BookOpen,
  Sun, Moon, Shield
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Branch } from '../../types';

type AuthView = 'selection' | 'candidate' | 'recruiter' | 'admin';
type AuthMode = 'signin' | 'register';

export const LandingPage: React.FC = () => {
  const { 
    loginCandidate, 
    registerCandidate, 
    loginRecruiter, 
    loginPlacementCell,
    ssoLogin, 
    loginAs, 
    companies, 
    users, 
    theme, 
    toggleTheme 
  } = useApp();

  // Navigation view state
  const [currentView, setCurrentView] = useState<AuthView>('selection');
  const [candidateMode, setCandidateMode] = useState<AuthMode>('signin');
  const [recruiterMode, setRecruiterMode] = useState<AuthMode>('signin');
  const [adminMode, setAdminMode] = useState<AuthMode>('signin');

  // Candidate Sign In State
  const [candidateLoginEmail, setCandidateLoginEmail] = useState('');
  const [candidateLoginPassword, setCandidateLoginPassword] = useState('');

  // Candidate Register State (Only Email and Password)
  const [candidateRegEmail, setCandidateRegEmail] = useState('');
  const [candidateRegPassword, setCandidateRegPassword] = useState('');
  const [candidateRegConfirmPassword, setCandidateRegConfirmPassword] = useState('');
  const [candidateRegError, setCandidateRegError] = useState('');

  // Recruiter Sign In State
  const [recruiterLoginEmail, setRecruiterLoginEmail] = useState('');
  const [recruiterLoginPassword, setRecruiterLoginPassword] = useState('');

  // Recruiter Register State
  const [recruiterReg, setRecruiterReg] = useState<{
    name: string;
    email: string;
    companyName: string;
    companyTier: string;
    industry: string;
    website: string;
    password: string;
  }>({
    name: '',
    email: '',
    companyName: '',
    companyTier: 'Super Dream (25+ LPA)',
    industry: 'Enterprise Software & Cloud AI',
    website: '',
    password: '',
  });

  // Placement Cell Sign In State
  const [adminLoginEmail, setAdminLoginEmail] = useState('');
  const [adminLoginPassword, setAdminLoginPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  // Placement Cell Register State
  const [adminReg, setAdminReg] = useState<{
    name: string;
    email: string;
    designation: string;
    department: string;
    employeeId: string;
    password: string;
    confirmPassword: string;
  }>({
    name: '',
    email: '',
    designation: 'Training & Placement Officer (TPO)',
    department: 'Central Training & Placement Cell',
    employeeId: '',
    password: '',
    confirmPassword: '',
  });
  const [adminRegError, setAdminRegError] = useState('');

  const branchesList: Branch[] = [
    'Computer Science & Engineering (CSE)',
    'Information Technology (IT)',
    'Electronics & Communication (ECE)',
    'Electrical & Electronics (EEE)',
    'Data Science & AI (DS/AI)',
    'Mechanical Engineering (MECH)',
    'Civil Engineering (CIVIL)',
  ];

  // Submit handlers
  const handleCandidateLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateLoginEmail.trim()) return;
    
    loginCandidate({
      email: candidateLoginEmail.trim(),
      ssoProvider: 'Standard',
    });
  };

  const handleCandidateRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setCandidateRegError('');

    const email = candidateRegEmail.trim();
    if (!email) {
      setCandidateRegError('Please enter your university email address.');
      return;
    }

    if (!candidateRegPassword || candidateRegPassword.length < 6) {
      setCandidateRegError('Password must be at least 6 characters.');
      return;
    }

    if (candidateRegPassword !== candidateRegConfirmPassword) {
      setCandidateRegError('Passwords do not match. Please re-enter.');
      return;
    }
    
    registerCandidate(email);
  };

  const handleRecruiterLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recruiterLoginEmail.trim()) return;
    const domain = recruiterLoginEmail.split('@')[1]?.split('.')[0] || 'Enterprise';
    const companyName = domain.charAt(0).toUpperCase() + domain.slice(1);
    const recruiterName = recruiterLoginEmail.split('@')[0].replace(/[._-]/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase()) || 'Talent Lead';

    loginRecruiter({
      name: recruiterName,
      email: recruiterLoginEmail.trim(),
      companyName: `${companyName} Technologies`,
      companyTier: 'Super Dream (25+ LPA)',
      industry: 'Software & Cloud Services',
      ssoProvider: 'Standard',
    });
  };

  const handleRecruiterRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recruiterReg.name.trim() || !recruiterReg.email.trim() || !recruiterReg.companyName.trim()) return;

    loginRecruiter({
      name: recruiterReg.name.trim(),
      email: recruiterReg.email.trim(),
      companyName: recruiterReg.companyName.trim(),
      companyTier: recruiterReg.companyTier,
      industry: recruiterReg.industry,
      ssoProvider: 'Standard',
    });
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');
    const email = adminLoginEmail.trim();
    if (!email) {
      setAdminLoginError('Please enter your institutional placement cell email.');
      return;
    }

    loginPlacementCell({
      email,
      ssoProvider: 'Standard',
    });
  };

  const handleAdminRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminRegError('');
    const email = adminReg.email.trim();
    if (!adminReg.name.trim() || !email) {
      setAdminRegError('Please provide your name and institutional email.');
      return;
    }

    if (!adminReg.password || adminReg.password.length < 6) {
      setAdminRegError('Password must be at least 6 characters.');
      return;
    }

    if (adminReg.password !== adminReg.confirmPassword) {
      setAdminRegError('Passwords do not match. Please re-enter.');
      return;
    }

    loginPlacementCell({
      name: adminReg.name.trim(),
      email,
      designation: adminReg.designation.trim() || 'Placement Officer',
      department: adminReg.department.trim() || 'Central Training & Placement Cell',
      employeeId: adminReg.employeeId.trim(),
      ssoProvider: 'Standard',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFFFFF] via-[#F8F9FC] to-[#F1F3FA] dark:from-[#080B11] dark:via-[#080B11] dark:to-[#080B11] text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-[#3B49DF] selection:text-white transition-colors" id="camPulse-landing-page">
      
      {/* 1. The Executive Canopy (Top Header & Logo Anchor) */}
      <header className="border-b border-slate-200/80 dark:border-[#1C2436] bg-gradient-to-r from-[#FDFBF7] via-[#F8F9FD] to-[#F1F4FD] dark:from-[#05070B] dark:via-[#0C1124] dark:to-[#141A36] backdrop-blur-md sticky top-0 z-40 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div 
            onClick={() => setCurrentView('selection')} 
            className="flex items-center space-x-3.5 cursor-pointer group"
          >
            {/* Logo Anchor with Ambient Logo Backlight & Metallic Gold Logo Mark */}
            <div className="relative flex items-center justify-center shrink-0">
              {/* Ambient Logo Backlight */}
              <div className="absolute -inset-2 bg-[radial-gradient(ellipse_at_center,_rgba(245,197,66,0.18),_transparent_70%)] pointer-events-none rounded-full" />
              
              {/* Refined Metallic Gold Logo Mark */}
              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFF0A3] via-[#D4AF37] to-[#8C6B1B] text-[#0B111D] flex items-center justify-center font-bold group-hover:scale-105 transition-transform shadow-[0_2px_12px_rgba(212,175,55,0.25)] border border-[#FFE082]/60">
                <Building2 className="w-5 h-5 text-[#141731] drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]" />
              </div>
            </div>

            <div>
              <span className="font-extrabold text-lg tracking-tight text-slate-950 dark:text-white group-hover:text-[#3B49DF] dark:group-hover:text-[#C7CEFC] transition-colors">
                CamPulse
              </span>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                Campus Placement & Recruitment Portal
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {currentView !== 'selection' && (
              <button
                onClick={() => setCurrentView('selection')}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#161D2E] hover:bg-slate-100 dark:hover:bg-[#1E273D] text-xs font-semibold text-slate-700 dark:text-slate-300 transition border border-slate-200 dark:border-[#1C2436] shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Switch Portal</span>
              </button>
            )}

            {/* Global Theme Toggle */}
            <button
              onClick={toggleTheme}
              id="landing-theme-toggle-btn"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode (CSS Variables)`}
              aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#161D2E] transition border border-transparent hover:border-slate-300 dark:hover:border-[#1C2436] flex items-center justify-center group"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
              ) : (
                <Moon className="w-4 h-4 text-[#3B49DF] group-hover:-rotate-12 transition-transform duration-300" />
              )}
            </button>

            {/* 5. Role-Portal: Admin / TPO Portal (Imperial Gold & Smoked Bronze) */}
            <button
              onClick={() => {
                setAdminMode('signin');
                setCurrentView('admin');
              }}
              id="landing-admin-quick-btn"
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#2A1807] via-[#452309] to-[#92400E] border border-[#F59E0B]/30 text-xs font-semibold text-[#FDE68A] hover:brightness-110 transition shadow-xs cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Placement Cell</span>
            </button>
          </div>

        </div>

        {/* 4. The Aurelian Hairline: Subtle Gold Divider along header rim */}
        <div className="w-full bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent h-[1px] absolute bottom-0 left-0 right-0 pointer-events-none" />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full flex flex-col justify-center">
        
        {/* VIEW 1: PORTAL SELECTION WITH DIRECT ACTION BUTTONS */}
        {currentView === 'selection' && (
          <div className="space-y-8" id="portal-selection-view">
            
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full backdrop-blur-md bg-[#3B49DF]/10 border border-[#3B49DF]/30 text-[#262E8A] dark:text-[#C7CEFC] text-xs font-medium mb-3 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#3B49DF] dark:text-[#6E7BF5]" />
                <span>Placement & Hiring Platform</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-tight">
                Select Your Portal
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Sign in or register to access drives, applications, and placement administration tools.
              </p>
            </div>

            {/* Portal Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="portal-cards-grid">
              
              {/* CARD 1: CANDIDATE PORTAL (Deep Sapphire to Royal Iris) */}
              <div className="bg-white dark:bg-[#0F1420] rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col justify-between hover:border-[#6E7BF5]/60 transition-all duration-300 relative overflow-hidden aurelian-border-beam border border-slate-200/80 dark:border-[#1C2436]" id="candidate-card">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-[#1E293B]/40 via-[#1E1B4B]/30 to-[#3B49DF]/20 rounded-full blur-3xl pointer-events-none"></div>

                <div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1E293B] via-[#1E1B4B] to-[#3B49DF] border border-[#6E7BF5]/40 flex items-center justify-center text-white shadow-xs">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-950 dark:text-white tracking-tight">Candidate Portal</h2>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-gradient-to-r from-[#3B49DF]/20 to-[#6E7BF5]/20 text-[#262E8A] dark:text-[#C7CEFC] border border-[#6E7BF5]/30">
                          Student
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Students & Job Seekers</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    Apply to active campus drives, track interview rounds, and manage job offers.
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-[#1C2436]">
                  {/* 3. Royal Iris & Midnight Dusk Primary CTA Button */}
                  <button
                    onClick={() => {
                      setCandidateMode('signin');
                      setCurrentView('candidate');
                    }}
                    id="goto-candidate-signin-btn"
                    className="w-full py-2.5 px-4 bg-gradient-to-br from-[#3B49DF] via-[#4338CA] to-[#312E81] dark:from-[#6E7BF5] dark:via-[#5B63E6] dark:to-[#4338CA] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Candidate Sign In</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Candidate Register */}
                  <button
                    onClick={() => {
                      setCandidateMode('register');
                      setCurrentView('candidate');
                    }}
                    id="goto-candidate-register-btn"
                    className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-[#161D2E] dark:hover:bg-[#1E273D] text-[#262E8A] dark:text-[#C7CEFC] hover:text-slate-950 dark:hover:text-white rounded-xl text-xs font-bold border border-slate-300 dark:border-[#282F64] hover:border-[#6E7BF5]/40 transition flex items-center justify-center space-x-2 shadow-xs cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-[#3B49DF] dark:text-[#6E7BF5]" />
                    <span>Create Account</span>
                  </button>

                  {/* Quick Demo Launch */}
                  <div className="pt-1.5 text-center">
                    <button
                      onClick={() => loginAs('student')}
                      id="quick-demo-candidate-btn"
                      className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-[#3B49DF] dark:hover:text-[#6E7BF5] font-medium transition cursor-pointer"
                    >
                      Demo: Student Persona &rarr;
                    </button>
                  </div>
                </div>

              </div>

              {/* CARD 2: RECRUITER STUDIO (Deep Spruce to Malachite) */}
              <div className="bg-white dark:bg-[#0F1420] rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col justify-between hover:border-[#14B8A6]/60 transition-all duration-300 relative overflow-hidden aurelian-border-beam border border-slate-200/80 dark:border-[#1C2436]" id="recruiter-card">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-teal-100/50 via-emerald-50/30 to-[#0D9488]/10 dark:from-[#062421]/40 dark:via-[#0F3B36]/30 dark:to-[#0D9488]/20 rounded-full blur-3xl pointer-events-none"></div>

                <div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#062421] via-[#0F3B36] to-[#0D9488] border border-[#14B8A6]/40 flex items-center justify-center text-white shadow-xs">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-950 dark:text-white tracking-tight">Recruiter Studio</h2>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-teal-50 dark:bg-gradient-to-r dark:from-[#0F766E]/20 dark:to-[#10B981]/20 text-teal-800 dark:text-[#5EEAD4] border border-teal-200 dark:border-[#14B8A6]/30">
                          Employer
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Talent Teams & Employers</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    Post recruitment drives, evaluate candidate pipelines, schedule rounds, and extend offers.
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-[#1C2436]">
                  {/* Redirect to Recruiter Sign In */}
                  <button
                    onClick={() => {
                      setRecruiterMode('signin');
                      setCurrentView('recruiter');
                    }}
                    id="goto-recruiter-signin-btn"
                    className="w-full py-2.5 px-4 bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#064E3B] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Recruiter Sign In</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Redirect to Recruiter Register */}
                  <button
                    onClick={() => {
                      setRecruiterMode('register');
                      setCurrentView('recruiter');
                    }}
                    id="goto-recruiter-register-btn"
                    className="w-full py-2.5 px-4 bg-teal-50 hover:bg-teal-100 dark:bg-[#161D2E] dark:hover:bg-[#1E273D] text-teal-800 dark:text-[#5EEAD4] hover:text-teal-950 dark:hover:text-white rounded-xl text-xs font-bold border border-teal-200 dark:border-[#14B8A6]/30 hover:border-teal-400 dark:hover:border-[#14B8A6]/60 transition flex items-center justify-center space-x-2 shadow-2xs cursor-pointer"
                  >
                    <Building className="w-4 h-4 text-teal-600 dark:text-[#5EEAD4]" />
                    <span>Register Company</span>
                  </button>

                  {/* Quick Demo Launch */}
                  <div className="pt-1.5 text-center">
                    <button
                      onClick={() => loginAs('recruiter')}
                      id="quick-demo-recruiter-btn"
                      className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-emerald-300 font-medium transition cursor-pointer"
                    >
                      Demo: Recruiter Persona &rarr;
                    </button>
                  </div>
                </div>

              </div>

              {/* CARD 3: PLACEMENT CELL & TPO (Imperial Gold & Smoked Bronze) */}
              <div className="bg-white dark:bg-[#0F1420] rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col justify-between hover:border-[#F59E0B]/60 transition-all duration-300 relative overflow-hidden aurelian-border-beam border border-slate-200/80 dark:border-[#1C2436]" id="placement-cell-card">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-amber-100/50 via-amber-50/30 to-[#F59E0B]/10 dark:from-[#2A1807]/50 dark:via-[#452309]/30 dark:to-[#92400E]/20 rounded-full blur-3xl pointer-events-none"></div>

                <div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2A1807] via-[#452309] to-[#92400E] border border-[#F59E0B]/40 flex items-center justify-center text-[#FDE68A] shadow-xs">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-950 dark:text-white tracking-tight">Placement Cell</h2>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-[#FDE68A] border border-amber-200 dark:border-[#F59E0B]/30">
                          TPO
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">University Officers & Staff</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    Supervise campus recruitment drives, verify student eligibility, approve offers, and analyze institutional metrics.
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-[#1C2436]">
                  {/* Placement Cell Sign In Button */}
                  <button
                    onClick={() => {
                      setAdminMode('signin');
                      setCurrentView('admin');
                    }}
                    id="goto-admin-signin-btn"
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-[#92400E] via-[#B45309] to-[#D97706] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Placement Cell Sign In</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Placement Cell Register Button */}
                  <button
                    onClick={() => {
                      setAdminMode('register');
                      setCurrentView('admin');
                    }}
                    id="goto-admin-register-btn"
                    className="w-full py-2.5 px-4 bg-amber-50 hover:bg-amber-100 dark:bg-[#161D2E] dark:hover:bg-[#1E273D] text-amber-900 dark:text-[#FDE68A] hover:text-amber-950 dark:hover:text-white rounded-xl text-xs font-bold border border-amber-200 dark:border-[#F59E0B]/30 hover:border-amber-400 dark:hover:border-[#F59E0B]/60 transition flex items-center justify-center space-x-2 shadow-2xs cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-amber-600 dark:text-[#FDE68A]" />
                    <span>Register Officer</span>
                  </button>

                  {/* Quick Demo Launch */}
                  <div className="pt-1.5 text-center">
                    <button
                      onClick={() => loginAs('admin')}
                      id="quick-demo-admin-btn"
                      className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition cursor-pointer"
                    >
                      Demo: Placement Dean &rarr;
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* VIEW 2: CANDIDATE AUTH PAGE (SIGN IN & REGISTER) */}
        {currentView === 'candidate' && (
          <div className="max-w-md mx-auto w-full animate-fade-in" id="candidate-auth-view">
            
            {/* Back Button */}
            <button
              onClick={() => setCurrentView('selection')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white mb-5 transition px-2.5 py-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portals</span>
            </button>

            <div className="bg-white/95 dark:bg-slate-950/90 rounded-3xl border border-indigo-200/80 dark:border-indigo-500/40 p-6 sm:p-7 shadow-xl dark:shadow-2xl relative overflow-hidden aurelian-border-beam">
              <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-indigo-100/40 via-indigo-50/20 to-[#3B49DF]/10 dark:from-indigo-900/20 dark:to-transparent rounded-full blur-3xl pointer-events-none"></div>

              {/* Card Header */}
              <div className="flex items-center space-x-3 mb-5 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/40 flex items-center justify-center text-[#3B49DF] dark:text-indigo-400 shadow-xs">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white tracking-tight">Candidate Portal</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Student & Job Seeker Access</p>
                </div>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 mb-5 relative z-10">
                <button
                  type="button"
                  onClick={() => setCandidateMode('signin')}
                  id="candidate-toggle-signin-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    candidateMode === 'signin'
                      ? 'bg-gradient-to-r from-[#3B49DF] to-[#4F46E5] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCandidateMode('register')}
                  id="candidate-toggle-register-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    candidateMode === 'register'
                      ? 'bg-gradient-to-r from-[#3B49DF] to-[#4F46E5] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>

              {/* TAB A: CANDIDATE SIGN IN */}
              {candidateMode === 'signin' && (
                <div className="space-y-4 relative z-10">
                  {/* OAuth */}
                  <button
                    onClick={() => ssoLogin('Google', 'student')}
                    id="candidate-oauth-google"
                    className="w-full flex items-center justify-center space-x-2.5 p-2.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 transition text-xs font-semibold text-slate-800 dark:text-white shadow-2xs"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 5c1.54 0 2.93.57 4.02 1.51l3.01-3.01C17.21 1.76 14.77 1 12 1 7.42 1 3.53 3.58 1.63 7.33l3.66 2.84C6.18 7.37 8.84 5 12 5z"/>
                      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.87c2.16-2 3.71-4.94 3.71-8.69z"/>
                      <path fill="#FBBC05" d="M5.29 14.83A7.04 7.04 0 0 1 4.93 12c0-.99.17-1.95.46-2.83L1.73 6.33A11.96 11.96 0 0 0 0 12c0 1.92.45 3.74 1.25 5.36l3.66-2.84c.13-.24.26-.47.38-.69z"/>
                      <path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.87c-1.08.72-2.45 1.16-4.22 1.16-3.16 0-5.82-2.37-6.71-5.17L1.63 16.05C3.53 19.8 7.42 23 12 23z"/>
                    </svg>
                    <span>Google Sign In</span>
                  </button>

                  <div className="relative flex py-0.5 items-center">
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                    <span className="flex-shrink mx-3 text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">Or email</span>
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                  </div>

                  {/* Sign In Form */}
                  <form onSubmit={handleCandidateLogin} className="space-y-3" id="candidate-signin-form">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={candidateLoginEmail}
                          onChange={(e) => setCandidateLoginEmail(e.target.value)}
                          placeholder="student@university.edu"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-[#3B49DF] focus:border-[#3B49DF] focus:outline-none shadow-2xs transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <KeyRound className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="password"
                          value={candidateLoginPassword}
                          onChange={(e) => setCandidateLoginPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-[#3B49DF] focus:border-[#3B49DF] focus:outline-none font-mono shadow-2xs transition"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="candidate-signin-submit-btn"
                      className="w-full py-2.5 px-4 bg-gradient-to-br from-[#3B49DF] via-[#4338CA] to-[#312E81] dark:from-[#6E7BF5] dark:via-[#5B63E6] dark:to-[#4338CA] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition flex items-center justify-center space-x-2 mt-1"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In to Candidate Portal</span>
                    </button>
                  </form>

                  <div className="text-center text-xs text-slate-600 dark:text-slate-400">
                    No account?{' '}
                    <button
                      type="button"
                      onClick={() => setCandidateMode('register')}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      Register here
                    </button>
                  </div>
                </div>
              )}

              {/* TAB B: CANDIDATE REGISTER */}
              {candidateMode === 'register' && (
                <form onSubmit={handleCandidateRegister} className="space-y-3 relative z-10" id="candidate-register-form">
                  
                  {candidateRegError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs flex items-center space-x-2">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>{candidateRegError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={candidateRegEmail}
                      onChange={(e) => setCandidateRegEmail(e.target.value)}
                      placeholder="student@university.edu"
                      id="candidate-reg-email"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-[#3B49DF] focus:border-[#3B49DF] focus:outline-none shadow-2xs transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={candidateRegPassword}
                      onChange={(e) => setCandidateRegPassword(e.target.value)}
                      placeholder="••••••••••••"
                      id="candidate-reg-password"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-[#3B49DF] focus:border-[#3B49DF] focus:outline-none font-mono shadow-2xs transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={candidateRegConfirmPassword}
                      onChange={(e) => setCandidateRegConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      id="candidate-reg-confirm-password"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-[#3B49DF] focus:border-[#3B49DF] focus:outline-none font-mono shadow-2xs transition"
                    />
                  </div>

                  <button
                    type="submit"
                    id="candidate-register-submit-btn"
                    className="w-full py-2.5 px-4 bg-gradient-to-br from-[#3B49DF] via-[#4338CA] to-[#312E81] dark:from-[#6E7BF5] dark:via-[#5B63E6] dark:to-[#4338CA] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition flex items-center justify-center space-x-2 mt-2"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Create Account</span>
                  </button>

                  <div className="text-center text-xs text-slate-600 dark:text-slate-400">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setCandidateMode('signin')}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      Sign In
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>
        )}

        {/* VIEW 3: RECRUITER AUTH PAGE (SIGN IN & REGISTER) */}
        {currentView === 'recruiter' && (
          <div className="max-w-md mx-auto w-full animate-fade-in" id="recruiter-auth-view">
            
            {/* Back Button */}
            <button
              onClick={() => setCurrentView('selection')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white mb-5 transition px-2.5 py-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portals</span>
            </button>

            <div className="bg-white/95 dark:bg-slate-950/90 rounded-3xl border border-emerald-200/80 dark:border-emerald-500/40 p-6 sm:p-7 shadow-xl dark:shadow-2xl relative overflow-hidden aurelian-border-beam">
              <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-teal-100/40 via-emerald-50/20 to-[#0D9488]/10 dark:from-teal-900/20 dark:to-transparent rounded-full blur-3xl pointer-events-none"></div>

              {/* Card Header */}
              <div className="flex items-center space-x-3 mb-5 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-emerald-600/20 border border-teal-200 dark:border-emerald-500/40 flex items-center justify-center text-teal-600 dark:text-emerald-400 shadow-xs">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white tracking-tight">Recruiter Studio</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Employer & Talent Team Access</p>
                </div>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 mb-5 relative z-10">
                <button
                  type="button"
                  onClick={() => setRecruiterMode('signin')}
                  id="recruiter-toggle-signin-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    recruiterMode === 'signin'
                      ? 'bg-gradient-to-r from-[#0D9488] to-[#059669] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRecruiterMode('register')}
                  id="recruiter-toggle-register-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    recruiterMode === 'register'
                      ? 'bg-gradient-to-r from-[#0D9488] to-[#059669] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>

              {/* TAB A: RECRUITER SIGN IN */}
              {recruiterMode === 'signin' && (
                <div className="space-y-4 relative z-10">
                  {/* OAuth */}
                  <button
                    onClick={() => ssoLogin('Google', 'recruiter')}
                    id="recruiter-oauth-google"
                    className="w-full flex items-center justify-center space-x-2.5 p-2.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 transition text-xs font-semibold text-slate-800 dark:text-white shadow-2xs"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 5c1.54 0 2.93.57 4.02 1.51l3.01-3.01C17.21 1.76 14.77 1 12 1 7.42 1 3.53 3.58 1.63 7.33l3.66 2.84C6.18 7.37 8.84 5 12 5z"/>
                      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.87c2.16-2 3.71-4.94 3.71-8.69z"/>
                      <path fill="#FBBC05" d="M5.29 14.83A7.04 7.04 0 0 1 4.93 12c0-.99.17-1.95.46-2.83L1.73 6.33A11.96 11.96 0 0 0 0 12c0 1.92.45 3.74 1.25 5.36l3.66-2.84c.13-.24.26-.47.38-.69z"/>
                      <path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.87c-1.08.72-2.45 1.16-4.22 1.16-3.16 0-5.82-2.37-6.71-5.17L1.63 16.05C3.53 19.8 7.42 23 12 23z"/>
                    </svg>
                    <span>Google Sign In</span>
                  </button>

                  <div className="relative flex py-0.5 items-center">
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                    <span className="flex-shrink mx-3 text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">Or work email</span>
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                  </div>

                  {/* Sign In Form */}
                  <form onSubmit={handleRecruiterLogin} className="space-y-3" id="recruiter-signin-form">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Work Email
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={recruiterLoginEmail}
                          onChange={(e) => setRecruiterLoginEmail(e.target.value)}
                          placeholder="recruiter@company.com"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none shadow-2xs transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <KeyRound className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="password"
                          value={recruiterLoginPassword}
                          onChange={(e) => setRecruiterLoginPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none font-mono shadow-2xs transition"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="recruiter-signin-submit-btn"
                      className="w-full py-2.5 px-4 bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#064E3B] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition flex items-center justify-center space-x-2 mt-1"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In to Recruiter Studio</span>
                    </button>
                  </form>

                  <div className="text-center text-xs text-slate-600 dark:text-slate-400">
                    New partner?{' '}
                    <button
                      type="button"
                      onClick={() => setRecruiterMode('register')}
                      className="text-teal-600 dark:text-emerald-400 font-bold hover:underline"
                    >
                      Register company
                    </button>
                  </div>
                </div>
              )}

              {/* TAB B: RECRUITER REGISTER */}
              {recruiterMode === 'register' && (
                <form onSubmit={handleRecruiterRegister} className="space-y-3 relative z-10" id="recruiter-register-form">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={recruiterReg.name}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, name: e.target.value })}
                        placeholder="Sarah Jenkins"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none shadow-2xs transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={recruiterReg.email}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, email: e.target.value })}
                        placeholder="sarah@company.com"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none shadow-2xs transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Company *
                      </label>
                      <input
                        type="text"
                        required
                        value={recruiterReg.companyName}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, companyName: e.target.value })}
                        placeholder="Acme Corp"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none shadow-2xs transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Tier *
                      </label>
                      <select
                        value={recruiterReg.companyTier}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, companyTier: e.target.value })}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none shadow-2xs transition"
                      >
                        <option value="Super Dream (25+ LPA)" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Super Dream (25+ LPA)</option>
                        <option value="Dream (15+ LPA)" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Dream (15+ LPA)</option>
                        <option value="Core (8-15 LPA)" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Core (8-15 LPA)</option>
                        <option value="Mass (4-8 LPA)" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Mass (4-8 LPA)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Industry *
                      </label>
                      <input
                        type="text"
                        required
                        value={recruiterReg.industry}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, industry: e.target.value })}
                        placeholder="Cloud & AI"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none shadow-2xs transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={recruiterReg.password}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, password: e.target.value })}
                        placeholder="••••••••••••"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 focus:outline-none font-mono shadow-2xs transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="recruiter-register-submit-btn"
                    className="w-full py-2.5 px-4 bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#064E3B] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition flex items-center justify-center space-x-2 mt-2"
                  >
                    <Building className="w-3.5 h-3.5" />
                    <span>Register Company</span>
                  </button>

                  <div className="text-center text-xs text-slate-600 dark:text-slate-400">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setRecruiterMode('signin')}
                      className="text-teal-600 dark:text-emerald-400 font-bold hover:underline"
                    >
                      Sign In
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>
        )}

        {/* VIEW 4: PLACEMENT CELL AUTH PAGE (SIGN IN & REGISTER) */}
        {currentView === 'admin' && (
          <div className="max-w-md mx-auto w-full animate-fade-in" id="admin-auth-view">
            
            {/* Back Button */}
            <button
              onClick={() => setCurrentView('selection')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white mb-5 transition px-2.5 py-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Portals</span>
            </button>

            <div className="bg-white/95 dark:bg-slate-950/90 rounded-3xl border border-amber-200/80 dark:border-amber-500/40 p-6 sm:p-7 shadow-xl dark:shadow-2xl relative overflow-hidden aurelian-border-beam">
              <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-amber-100/40 via-amber-50/20 to-[#D97706]/10 dark:from-amber-900/20 dark:to-transparent rounded-full blur-3xl pointer-events-none"></div>

              {/* Card Header */}
              <div className="flex items-center space-x-3 mb-5 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-600/20 border border-amber-200 dark:border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white tracking-tight">Placement Cell Portal</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">University Officer & TPO Access</p>
                </div>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 mb-5 relative z-10">
                <button
                  type="button"
                  onClick={() => setAdminMode('signin')}
                  id="admin-toggle-signin-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    adminMode === 'signin'
                      ? 'bg-gradient-to-r from-[#92400E] to-[#B45309] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdminMode('register')}
                  id="admin-toggle-register-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    adminMode === 'register'
                      ? 'bg-gradient-to-r from-[#92400E] to-[#B45309] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>

              {/* TAB A: PLACEMENT CELL SIGN IN */}
              {adminMode === 'signin' && (
                <div className="space-y-4 relative z-10">
                  {/* OAuth */}
                  <button
                    type="button"
                    onClick={() => ssoLogin('Google', 'admin')}
                    id="admin-oauth-google"
                    className="w-full flex items-center justify-center space-x-2.5 p-2.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 transition text-xs font-semibold text-slate-800 dark:text-white shadow-2xs"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 5c1.54 0 2.93.57 4.02 1.51l3.01-3.01C17.21 1.76 14.77 1 12 1 7.42 1 3.53 3.58 1.63 7.33l3.66 2.84C6.18 7.37 8.84 5 12 5z"/>
                      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.87c2.16-2 3.71-4.94 3.71-8.69z"/>
                      <path fill="#FBBC05" d="M5.29 14.83A7.04 7.04 0 0 1 4.93 12c0-.99.17-1.95.46-2.83L1.73 6.33A11.96 11.96 0 0 0 0 12c0 1.92.45 3.74 1.25 5.36l3.66-2.84c.13-.24.26-.47.38-.69z"/>
                      <path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.87c-1.08.72-2.45 1.16-4.22 1.16-3.16 0-5.82-2.37-6.71-5.17L1.63 16.05C3.53 19.8 7.42 23 12 23z"/>
                    </svg>
                    <span>Google Sign In</span>
                  </button>

                  <div className="relative flex py-0.5 items-center">
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                    <span className="flex-shrink mx-3 text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">Or official email</span>
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                  </div>

                  {/* Sign In Form */}
                  <form onSubmit={handleAdminLogin} className="space-y-3" id="admin-signin-form">
                    {adminLoginError && (
                      <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs flex items-center space-x-2">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>{adminLoginError}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Official Email
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={adminLoginEmail}
                          onChange={(e) => setAdminLoginEmail(e.target.value)}
                          placeholder="dean.placement@university.edu"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none shadow-2xs transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <KeyRound className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="password"
                          value={adminLoginPassword}
                          onChange={(e) => setAdminLoginPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none font-mono shadow-2xs transition"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="admin-signin-submit-btn"
                      className="w-full py-2.5 px-4 bg-gradient-to-br from-[#92400E] via-[#B45309] to-[#D97706] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-800/20 transition flex items-center justify-center space-x-2 mt-1 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In to Placement Cell</span>
                    </button>
                  </form>

                  <div className="text-center text-xs text-slate-600 dark:text-slate-400">
                    New officer?{' '}
                    <button
                      type="button"
                      onClick={() => setAdminMode('register')}
                      className="text-amber-600 dark:text-amber-400 font-bold hover:underline"
                    >
                      Register here
                    </button>
                  </div>
                </div>
              )}

              {/* TAB B: PLACEMENT CELL REGISTER */}
              {adminMode === 'register' && (
                <form onSubmit={handleAdminRegister} className="space-y-3 relative z-10" id="admin-register-form">
                  
                  {adminRegError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs flex items-center space-x-2">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>{adminRegError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Officer Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={adminReg.name}
                        onChange={(e) => setAdminReg({ ...adminReg, name: e.target.value })}
                        placeholder="Dr. Arthur Pendelton"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none shadow-2xs transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Official Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={adminReg.email}
                        onChange={(e) => setAdminReg({ ...adminReg, email: e.target.value })}
                        placeholder="tpo@university.edu"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none shadow-2xs transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Designation *
                      </label>
                      <select
                        value={adminReg.designation}
                        onChange={(e) => setAdminReg({ ...adminReg, designation: e.target.value })}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none shadow-2xs transition"
                      >
                        <option value="Training & Placement Officer (TPO)" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Training & Placement Officer (TPO)</option>
                        <option value="Dean of Placements" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Dean of Placements</option>
                        <option value="Associate Placement Coordinator" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Associate Placement Coordinator</option>
                        <option value="Department Placement Representative" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Department Placement Representative</option>
                        <option value="University Career Advisor" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">University Career Advisor</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Staff / Employee ID
                      </label>
                      <input
                        type="text"
                        value={adminReg.employeeId}
                        onChange={(e) => setAdminReg({ ...adminReg, employeeId: e.target.value })}
                        placeholder="TPO-842"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none shadow-2xs transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Department / Cell Unit *
                    </label>
                    <input
                      type="text"
                      required
                      value={adminReg.department}
                      onChange={(e) => setAdminReg({ ...adminReg, department: e.target.value })}
                      placeholder="Central Training & Placement Cell"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none shadow-2xs transition"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={adminReg.password}
                        onChange={(e) => setAdminReg({ ...adminReg, password: e.target.value })}
                        placeholder="••••••••••••"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none font-mono shadow-2xs transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={adminReg.confirmPassword}
                        onChange={(e) => setAdminReg({ ...adminReg, confirmPassword: e.target.value })}
                        placeholder="••••••••••••"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:outline-none font-mono shadow-2xs transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="admin-register-submit-btn"
                    className="w-full py-2.5 px-4 bg-gradient-to-br from-[#92400E] via-[#B45309] to-[#D97706] hover:brightness-110 active:brightness-95 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-800/20 transition flex items-center justify-center space-x-2 mt-2 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Register Placement Officer</span>
                  </button>

                  <div className="text-center text-xs text-slate-600 dark:text-slate-400">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setAdminMode('signin')}
                      className="text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Landing Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#05070B] py-5 text-center text-xs text-slate-600 dark:text-slate-400 backdrop-blur-xs transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            CamPulse
          </p>
          <div className="flex items-center gap-4 text-[11px]">
            <button 
              onClick={() => {
                setAdminMode('signin');
                setCurrentView('admin');
              }} 
              className="text-amber-700 dark:text-amber-400 hover:underline font-medium cursor-pointer"
            >
              Placement Cell Login & SSO
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
};

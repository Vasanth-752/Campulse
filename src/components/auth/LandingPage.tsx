import React, { useState } from 'react';
import { 
  Building2, GraduationCap, Briefcase, ShieldCheck, 
  ArrowRight, ArrowLeft, Mail, Lock, UserPlus, LogIn, 
  CheckCircle2, Building, Sparkles, User, KeyRound, Award, BookOpen,
  Sun, Moon
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Branch } from '../../types';

type AuthView = 'selection' | 'candidate' | 'recruiter';
type AuthMode = 'signin' | 'register';

export const LandingPage: React.FC = () => {
  const { loginCandidate, registerCandidate, loginRecruiter, ssoLogin, loginAs, companies, users, theme, toggleTheme } = useApp();

  // Navigation view state
  const [currentView, setCurrentView] = useState<AuthView>('selection');
  const [candidateMode, setCandidateMode] = useState<AuthMode>('signin');
  const [recruiterMode, setRecruiterMode] = useState<AuthMode>('signin');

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

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white" id="campuSync-landing-page">
      
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div 
            onClick={() => setCurrentView('selection')} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-indigo-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 font-bold group-hover:scale-105 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white group-hover:text-indigo-300 transition-colors">
                CampuSync
              </span>
              <p className="text-[11px] text-slate-400 font-medium">
                Campus Placement & Recruitment Portal
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {currentView !== 'selection' && (
              <button
                onClick={() => setCurrentView('selection')}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition"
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
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition border border-transparent hover:border-slate-700 flex items-center justify-center group"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-300 group-hover:-rotate-12 transition-transform duration-300" />
              )}
            </button>

            <button
              onClick={() => loginAs('admin')}
              id="landing-admin-quick-btn"
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Placement Cell</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full flex flex-col justify-center">
        
        {/* VIEW 1: PORTAL SELECTION WITH DIRECT ACTION BUTTONS */}
        {currentView === 'selection' && (
          <div className="space-y-8" id="portal-selection-view">
            
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium mb-3">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Placement & Hiring Platform</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Select Your Portal
              </h1>
              <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
                Sign in or register to access drives, applications, and hiring tools.
              </p>
            </div>

            {/* Portal Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8" id="portal-cards-grid">
              
              {/* CARD 1: CANDIDATE PORTAL */}
              <div className="bg-slate-950/90 rounded-3xl border border-indigo-500/30 p-6 sm:p-8 shadow-2xl flex flex-col justify-between hover:border-indigo-500/60 transition-all duration-300 relative overflow-hidden" id="candidate-card">
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

                <div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white tracking-tight">Candidate Portal</h2>
                      <p className="text-xs text-slate-400">Students & Job Seekers</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mb-6">
                    Apply to active campus drives, track interview rounds, and manage job offers.
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-800/80">
                  {/* Redirect to Candidate Sign In */}
                  <button
                    onClick={() => {
                      setCandidateMode('signin');
                      setCurrentView('candidate');
                    }}
                    id="goto-candidate-signin-btn"
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center space-x-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Candidate Sign In</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Redirect to Candidate Register */}
                  <button
                    onClick={() => {
                      setCandidateMode('register');
                      setCurrentView('candidate');
                    }}
                    id="goto-candidate-register-btn"
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-indigo-300 hover:text-white rounded-xl text-xs font-bold border border-indigo-500/30 hover:border-indigo-500/60 transition flex items-center justify-center space-x-2"
                  >
                    <UserPlus className="w-4 h-4 text-indigo-400" />
                    <span>Create Account</span>
                  </button>

                  {/* Quick Demo Launch */}
                  <div className="pt-1.5 text-center">
                    <button
                      onClick={() => loginAs('student')}
                      id="quick-demo-candidate-btn"
                      className="text-[11px] text-slate-400 hover:text-indigo-300 font-medium transition"
                    >
                      Demo: Student Persona &rarr;
                    </button>
                  </div>
                </div>

              </div>

              {/* CARD 2: RECRUITER STUDIO */}
              <div className="bg-slate-950/90 rounded-3xl border border-emerald-500/30 p-6 sm:p-8 shadow-2xl flex flex-col justify-between hover:border-emerald-500/60 transition-all duration-300 relative overflow-hidden" id="recruiter-card">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>

                <div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white tracking-tight">Recruiter Studio</h2>
                      <p className="text-xs text-slate-400">Talent Teams & Employers</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mb-6">
                    Post recruitment drives, evaluate candidate pipelines, schedule rounds, and extend offers.
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-800/80">
                  {/* Redirect to Recruiter Sign In */}
                  <button
                    onClick={() => {
                      setRecruiterMode('signin');
                      setCurrentView('recruiter');
                    }}
                    id="goto-recruiter-signin-btn"
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition flex items-center justify-center space-x-2"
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
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-emerald-300 hover:text-white rounded-xl text-xs font-bold border border-emerald-500/30 hover:border-emerald-500/60 transition flex items-center justify-center space-x-2"
                  >
                    <Building className="w-4 h-4 text-emerald-400" />
                    <span>Register Company</span>
                  </button>

                  {/* Quick Demo Launch */}
                  <div className="pt-1.5 text-center">
                    <button
                      onClick={() => loginAs('recruiter')}
                      id="quick-demo-recruiter-btn"
                      className="text-[11px] text-slate-400 hover:text-emerald-300 font-medium transition"
                    >
                      Demo: Recruiter Persona &rarr;
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* VIEW 2: CANDIDATE AUTH PAGE (SIGN IN & REGISTER) */}
        {currentView === 'candidate' && (
          <div className="max-w-md mx-auto w-full" id="candidate-auth-view">
            
            {/* Back Button */}
            <button
              onClick={() => setCurrentView('selection')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div className="bg-slate-950/90 rounded-3xl border border-indigo-500/40 p-6 sm:p-7 shadow-2xl">
              
              {/* Card Header */}
              <div className="flex items-center space-x-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight">Candidate Portal</h2>
                  <p className="text-xs text-slate-400">Student Access</p>
                </div>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="flex rounded-xl bg-slate-900 p-1 border border-slate-800 mb-5">
                <button
                  type="button"
                  onClick={() => setCandidateMode('signin')}
                  id="candidate-toggle-signin-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    candidateMode === 'signin'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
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
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>

              {/* TAB A: CANDIDATE SIGN IN */}
              {candidateMode === 'signin' && (
                <div className="space-y-4">
                  {/* OAuth */}
                  <button
                    onClick={() => ssoLogin('Google', 'student')}
                    id="candidate-oauth-google"
                    className="w-full flex items-center justify-center space-x-2 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 transition text-xs font-semibold text-white"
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
                    <div className="flex-grow border-t border-slate-800"></div>
                    <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase font-medium">Or email</span>
                    <div className="flex-grow border-t border-slate-800"></div>
                  </div>

                  {/* Sign In Form */}
                  <form onSubmit={handleCandidateLogin} className="space-y-3" id="candidate-signin-form">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={candidateLoginEmail}
                          onChange={(e) => setCandidateLoginEmail(e.target.value)}
                          placeholder="student@university.edu"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <KeyRound className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="password"
                          value={candidateLoginPassword}
                          onChange={(e) => setCandidateLoginPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="candidate-signin-submit-btn"
                      className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center space-x-2 mt-1"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </button>
                  </form>

                  <div className="text-center text-xs text-slate-400">
                    No account?{' '}
                    <button
                      type="button"
                      onClick={() => setCandidateMode('register')}
                      className="text-indigo-400 font-bold hover:underline"
                    >
                      Register here
                    </button>
                  </div>
                </div>
              )}

              {/* TAB B: CANDIDATE REGISTER */}
              {candidateMode === 'register' && (
                <form onSubmit={handleCandidateRegister} className="space-y-3" id="candidate-register-form">
                  
                  {candidateRegError && (
                    <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center space-x-2">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>{candidateRegError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={candidateRegEmail}
                      onChange={(e) => setCandidateRegEmail(e.target.value)}
                      placeholder="student@university.edu"
                      id="candidate-reg-email"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={candidateRegPassword}
                      onChange={(e) => setCandidateRegPassword(e.target.value)}
                      placeholder="••••••••••••"
                      id="candidate-reg-password"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={candidateRegConfirmPassword}
                      onChange={(e) => setCandidateRegConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      id="candidate-reg-confirm-password"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    id="candidate-register-submit-btn"
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center justify-center space-x-2 mt-2"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Create Account</span>
                  </button>

                  <div className="text-center text-xs text-slate-400">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setCandidateMode('signin')}
                      className="text-indigo-400 font-bold hover:underline"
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
          <div className="max-w-md mx-auto w-full" id="recruiter-auth-view">
            
            {/* Back Button */}
            <button
              onClick={() => setCurrentView('selection')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <div className="bg-slate-950/90 rounded-3xl border border-emerald-500/40 p-6 sm:p-7 shadow-2xl">
              
              {/* Card Header */}
              <div className="flex items-center space-x-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-inner">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight">Recruiter Studio</h2>
                  <p className="text-xs text-slate-400">Employer Access</p>
                </div>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="flex rounded-xl bg-slate-900 p-1 border border-slate-800 mb-5">
                <button
                  type="button"
                  onClick={() => setRecruiterMode('signin')}
                  id="recruiter-toggle-signin-tab"
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center space-x-1.5 ${
                    recruiterMode === 'signin'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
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
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
              </div>

              {/* TAB A: RECRUITER SIGN IN */}
              {recruiterMode === 'signin' && (
                <div className="space-y-4">
                  {/* OAuth */}
                  <button
                    onClick={() => ssoLogin('Google', 'recruiter')}
                    id="recruiter-oauth-google"
                    className="w-full flex items-center justify-center space-x-2 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 transition text-xs font-semibold text-white"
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
                    <div className="flex-grow border-t border-slate-800"></div>
                    <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase font-medium">Or work email</span>
                    <div className="flex-grow border-t border-slate-800"></div>
                  </div>

                  {/* Sign In Form */}
                  <form onSubmit={handleRecruiterLogin} className="space-y-3" id="recruiter-signin-form">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Work Email
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={recruiterLoginEmail}
                          onChange={(e) => setRecruiterLoginEmail(e.target.value)}
                          placeholder="recruiter@company.com"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <KeyRound className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                        <input
                          type="password"
                          value={recruiterLoginPassword}
                          onChange={(e) => setRecruiterLoginPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="recruiter-signin-submit-btn"
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition flex items-center justify-center space-x-2 mt-1"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </button>
                  </form>

                  <div className="text-center text-xs text-slate-400">
                    New partner?{' '}
                    <button
                      type="button"
                      onClick={() => setRecruiterMode('register')}
                      className="text-emerald-400 font-bold hover:underline"
                    >
                      Register company
                    </button>
                  </div>
                </div>
              )}

              {/* TAB B: RECRUITER REGISTER */}
              {recruiterMode === 'register' && (
                <form onSubmit={handleRecruiterRegister} className="space-y-3" id="recruiter-register-form">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={recruiterReg.name}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, name: e.target.value })}
                        placeholder="Sarah Jenkins"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={recruiterReg.email}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, email: e.target.value })}
                        placeholder="sarah@company.com"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Company *
                      </label>
                      <input
                        type="text"
                        required
                        value={recruiterReg.companyName}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, companyName: e.target.value })}
                        placeholder="Acme Corp"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Tier *
                      </label>
                      <select
                        value={recruiterReg.companyTier}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, companyTier: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      >
                        <option value="Super Dream (25+ LPA)">Super Dream (25+ LPA)</option>
                        <option value="Dream (15+ LPA)">Dream (15+ LPA)</option>
                        <option value="Core (8-15 LPA)">Core (8-15 LPA)</option>
                        <option value="Mass (4-8 LPA)">Mass (4-8 LPA)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Industry *
                      </label>
                      <input
                        type="text"
                        required
                        value={recruiterReg.industry}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, industry: e.target.value })}
                        placeholder="Cloud & AI"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={recruiterReg.password}
                        onChange={(e) => setRecruiterReg({ ...recruiterReg, password: e.target.value })}
                        placeholder="••••••••••••"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="recruiter-register-submit-btn"
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition flex items-center justify-center space-x-2 mt-2"
                  >
                    <Building className="w-3.5 h-3.5" />
                    <span>Register Company</span>
                  </button>

                    <div className="text-center text-xs text-slate-400">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setRecruiterMode('signin')}
                      className="text-emerald-400 font-bold hover:underline"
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
      <footer className="border-t border-slate-800 bg-slate-950 py-5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-semibold text-slate-400">
            CampuSync
          </p>
          <div className="flex items-center gap-4 text-[11px]">
            <button onClick={() => loginAs('admin')} className="text-indigo-400 hover:underline font-medium">
              Placement Cell Login
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
};

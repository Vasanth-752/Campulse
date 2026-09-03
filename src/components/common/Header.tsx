import React, { useState } from 'react';
import { 
  Building2, GraduationCap, Briefcase, ShieldCheck, Bell, RefreshCw, 
  ChevronDown, ChevronRight, LogOut, Lock, Sun, Moon, Settings, User, Shield, CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationDropdown } from './NotificationDropdown';

interface HeaderProps {
  activeTab: 'student' | 'recruiter' | 'admin';
  setActiveTab: (tab: 'student' | 'recruiter' | 'admin') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const { 
    currentUser, unreadNotifsCount, resetToInitialData, 
    logout, currentCompany, currentStudent, theme, toggleTheme,
    navigateToSettings 
  } = useApp();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 text-white shadow-lg" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand & Dynamic Role Portal Badge */}
          <div className="flex items-center space-x-3">
            <div className={`flex items-center justify-center w-10 h-10 rounded-xl shadow-md font-bold text-lg ${
              currentUser.role === 'student'
                ? 'bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white shadow-indigo-500/20'
                : currentUser.role === 'recruiter'
                ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-emerald-500/20'
                : 'bg-gradient-to-tr from-amber-600 to-amber-400 text-white shadow-amber-500/20'
            }`}>
              {currentUser.role === 'student' && <GraduationCap className="w-5 h-5" />}
              {currentUser.role === 'recruiter' && <Briefcase className="w-5 h-5" />}
              {currentUser.role === 'admin' && <ShieldCheck className="w-5 h-5" />}
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base tracking-tight text-white">
                  CampuSync
                </span>
                
                {/* Role Specific Isolated Badge */}
                {currentUser.role === 'student' && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-500/30 flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" /> Candidate
                  </span>
                )}

                {currentUser.role === 'recruiter' && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30 flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" /> {currentCompany.name}
                  </span>
                )}

                {currentUser.role === 'admin' && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300 rounded-full border border-amber-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-2.5 h-2.5" /> Placement Cell
                  </span>
                )}
              </div>

              <p className="text-[11px] text-slate-400 font-medium truncate max-w-[280px] sm:max-w-md">
                {currentUser.role === 'student' && currentStudent && (
                  <span>{currentStudent.branch} • {currentStudent.rollNumber} • CGPA {currentStudent.cgpa.toFixed(2)}</span>
                )}
                {currentUser.role === 'recruiter' && (
                  <span>{currentUser.name} • {currentCompany.industry}</span>
                )}
                {currentUser.role === 'admin' && (
                  <span>Placement Cell • Audit & Analytics</span>
                )}
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-3">
            
            {/* Admin only sub-tabs */}
            {currentUser.role === 'admin' && (
              <div className="hidden md:flex items-center space-x-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                    activeTab === 'admin' ? 'bg-amber-600 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Dashboard
                </button>
              </div>
            )}


            {/* Global Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              id="header-theme-toggle-btn"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition border border-transparent hover:border-slate-700 relative group flex items-center justify-center"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
              ) : (
                <Moon className="w-5 h-5 text-indigo-300 group-hover:-rotate-12 transition-transform duration-300" />
              )}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                id="header-notification-bell-btn"
                className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition border border-transparent hover:border-slate-700"
                aria-label="View notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-slate-900">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              <NotificationDropdown
                isOpen={isNotifOpen}
                onClose={() => setIsNotifOpen(false)}
              />
            </div>

            {/* Reset Sample Data Button */}
            <button
              onClick={resetToInitialData}
              id="reset-db-btn"
              title="Reset Sample Data"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* User Profile & Settings Menu */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                id="user-profile-menu-btn"
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
                aria-label="User Account & Settings Menu"
                className={`flex items-center space-x-2.5 px-2.5 py-1.5 rounded-xl transition border ${
                  isUserMenuOpen 
                    ? 'bg-slate-800 border-indigo-500/60 ring-2 ring-indigo-500/20 text-white' 
                    : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/70 text-slate-200 hover:text-white'
                }`}
              >
                <div className="relative">
                  <img
                    src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-600 shadow-xs"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-slate-900"></span>
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-semibold text-white leading-tight truncate max-w-[130px]">{currentUser.name}</p>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {currentUser.role === 'student' ? 'Candidate' : currentUser.role === 'recruiter' ? 'Recruiter' : 'Placement Cell'}
                  </p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180 text-indigo-400' : ''}`} />
              </button>

              {isUserMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden text-slate-800 p-2 space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
                    
                    {/* User Identity Header Card */}
                    <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                          alt={currentUser.name}
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 shadow-xs shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                        </div>
                      </div>
                      
                      <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-md uppercase border ${
                          currentUser.role === 'student'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : currentUser.role === 'recruiter'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          <Lock className="w-2.5 h-2.5" />
                          {currentUser.role === 'student' ? 'Candidate' : currentUser.role === 'recruiter' ? 'Recruiter' : 'Admin'}
                        </span>
                        
                        <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          Verified
                        </span>
                      </div>
                    </div>

                    {/* Preferences & Settings Section */}
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Settings & Preferences
                      </p>

                      <div className="space-y-1">
                        {/* Theme Toggle Setting */}
                        <button
                          onClick={() => {
                            toggleTheme();
                          }}
                          id="user-menu-theme-toggle-btn"
                          className="w-full text-left p-2.5 rounded-xl text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between transition group"
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-indigo-50 text-slate-600 group-hover:text-indigo-600 flex items-center justify-center transition">
                              {theme === 'dark' ? (
                                <Sun className="w-3.5 h-3.5 text-amber-500" />
                              ) : (
                                <Moon className="w-3.5 h-3.5 text-indigo-600" />
                              )}
                            </div>
                            <span className="font-medium text-slate-700 group-hover:text-slate-900">Appearance Mode</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                            {theme === 'dark' ? 'Dark' : 'Light'}
                          </span>
                        </button>

                        {/* Navigate to Profile & Settings */}
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            navigateToSettings();
                          }}
                          id="user-menu-sso-settings-btn"
                          className="w-full text-left p-2.5 rounded-xl text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between transition group border border-transparent hover:border-slate-200"
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-indigo-50 text-slate-600 group-hover:text-indigo-600 flex items-center justify-center transition">
                              <Settings className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <span className="font-medium text-slate-700 group-hover:text-slate-900 block leading-tight">Settings & Account</span>
                              <span className="text-[10px] text-slate-400 font-normal">
                                {currentUser.role === 'student' ? 'Academic, Resume & Details' : 'Credentials, Role & Contact'}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                        </button>

                        {/* Student / User Profile info card link if candidate */}
                        {currentUser.role === 'student' && currentStudent && (
                          <div 
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              navigateToSettings();
                            }}
                            className="p-2.5 rounded-xl bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/60 text-xs cursor-pointer transition"
                            title="Click to edit profile in Settings"
                          >
                            <div className="flex items-center justify-between text-[11px] font-medium text-indigo-900">
                              <span>Roll No: {currentStudent.rollNumber}</span>
                              <span>CGPA: {currentStudent.cgpa.toFixed(2)}</span>
                            </div>
                            <p className="text-[10px] text-indigo-600/80 mt-0.5 truncate">{currentStudent.branch}</p>
                          </div>
                        )}

                        {currentUser.role === 'recruiter' && currentCompany && (
                          <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100/60 text-xs">
                            <p className="text-[11px] font-semibold text-emerald-950 truncate">{currentCompany.name}</p>
                            <p className="text-[10px] text-emerald-600 mt-0.5">{currentCompany.industry} • Tier {currentCompany.tier}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Sign Out Button */}
                    <div className="border-t border-slate-100 pt-1.5 mt-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout();
                        }}
                        id="user-sign-out-btn"
                        className="w-full text-left p-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center space-x-2.5 transition group"
                      >
                        <div className="w-6 h-6 rounded-lg bg-rose-50 group-hover:bg-rose-100 text-rose-600 flex items-center justify-center transition">
                          <LogOut className="w-3.5 h-3.5" />
                        </div>
                        <span>Sign Out</span>
                      </button>
                    </div>

                  </div>
                </>
              )}
            </div>

            {/* Quick Sign Out Action Button */}
            <button
              onClick={logout}
              id="header-quick-signout-btn"
              title="Sign Out"
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-rose-950/40 border border-slate-700 hover:border-rose-500/50 text-slate-300 hover:text-rose-300 text-xs font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};

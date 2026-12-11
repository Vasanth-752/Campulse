import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { LandingPage } from './components/auth/LandingPage';
import { StudentDashboard } from './components/student/StudentDashboard';
import { RecruiterDashboard } from './components/recruiter/RecruiterDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ErrorBoundary } from './components/common/ErrorBoundary';

const AppContent: React.FC = () => {
  const { currentUser, isAuthenticated } = useApp();
  const [activeTab, setActiveTab] = useState<'student' | 'recruiter' | 'admin'>(currentUser.role);

  useEffect(() => {
    setActiveTab(currentUser.role);
  }, [currentUser.role]);

  // If not authenticated, render the clean Landing Page with Candidate & Recruiter sign-in options
  if (!isAuthenticated) {
    return <LandingPage />;
  }

  // Render strictly isolated dashboard based on authenticated role
  const isCandidate = currentUser.role === 'student';
  const isRecruiter = currentUser.role === 'recruiter';
  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="min-h-screen bg-[#080B11] text-[#F5F7FA] flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white" id="camPulse-root-app">
      {/* Navigation Header */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main View Router - strictly directs to corresponding role page */}
      <main className="flex-1 pb-16">
        <ErrorBoundary>
          {isCandidate && <StudentDashboard />}
          {isRecruiter && <RecruiterDashboard />}
          {isAdmin && <AdminDashboard />}
        </ErrorBoundary>
      </main>

      {/* Global Compact Footer */}
      <footer className="bg-[#0F1420] border-t border-[#1C2436] py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-semibold text-slate-200">
            CamPulse™ Campus Placement & Recruitment Management System
          </p>
          <p className="text-[11px] text-slate-400">
            Single-Offer Compliance • Real-Time Skill Matching • Verified Application Pipelines
          </p>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}

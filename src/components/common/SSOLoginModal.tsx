import React, { useState } from 'react';
import { ShieldCheck, X, Check, Lock, Building, GraduationCap, Briefcase, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface SSOLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SSOLoginModal: React.FC<SSOLoginModalProps> = ({ isOpen, onClose }) => {
  const { ssoLogin, switchRole, currentUser } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentUser.role);
  const [authStep, setAuthStep] = useState<'provider' | 'authenticating' | 'success'>('provider');
  const [activeProvider, setActiveProvider] = useState<string>('');

  if (!isOpen) return null;

  const handleProviderSelect = (provider: 'Google' | 'Campus SSO') => {
    setActiveProvider(provider);
    setAuthStep('authenticating');

    setTimeout(() => {
      ssoLogin(provider, selectedRole);
      setAuthStep('success');
      setTimeout(() => {
        setAuthStep('provider');
        onClose();
      }, 1000);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="sso-modal-overlay">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" id="sso-modal-content">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Institutional SSO Gateway</h3>
              <p className="text-xs text-slate-400">OAuth2.0 / SAML 2.0 Identity Provider</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-sso-modal-btn"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {authStep === 'provider' && (
            <>
              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Login Role
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('student')}
                    id="sso-role-student-btn"
                    className={`flex flex-col items-center p-3 rounded-xl border text-xs font-semibold transition ${
                      selectedRole === 'student'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <GraduationCap className="w-5 h-5 mb-1 text-indigo-600" />
                    Student
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('recruiter')}
                    id="sso-role-recruiter-btn"
                    className={`flex flex-col items-center p-3 rounded-xl border text-xs font-semibold transition ${
                      selectedRole === 'recruiter'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Briefcase className="w-5 h-5 mb-1 text-indigo-600" />
                    Recruiter
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('admin')}
                    id="sso-role-admin-btn"
                    className={`flex flex-col items-center p-3 rounded-xl border text-xs font-semibold transition ${
                      selectedRole === 'admin'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Building className="w-5 h-5 mb-1 text-indigo-600" />
                    Placement Cell
                  </button>
                </div>
              </div>

              {/* Identity Providers */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Federated Identity Providers
                </label>
                <div className="space-y-2.5">
                  <button
                    onClick={() => handleProviderSelect('Google')}
                    id="sso-provider-google-btn"
                    className="w-full flex items-center justify-between p-3.5 border border-slate-200 rounded-xl hover:border-blue-400 hover:bg-blue-50/50 transition group text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center">
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">Google Workspace for Education</p>
                        <p className="text-xs text-slate-500">Sign in with university @university.edu Google account</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-blue-600 font-medium">Connect &rarr;</span>
                  </button>

                  <button
                    onClick={() => handleProviderSelect('Campus SSO')}
                    id="sso-provider-campus-btn"
                    className="w-full flex items-center justify-between p-3.5 border border-slate-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50/50 transition group text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                        CAS
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">Campus Central LDAP / Shibboleth</p>
                        <p className="text-xs text-slate-500">Internal university single sign-on authentication service</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-indigo-600 font-medium">Connect &rarr;</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {authStep === 'authenticating' && (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <div>
                <h4 className="text-base font-semibold text-slate-900">Contacting {activeProvider} Identity Provider...</h4>
                <p className="text-xs text-slate-500 mt-1">Exchanging SAML 2.0 assertions & RBAC role tokens securely</p>
              </div>
            </div>
          )}

          {authStep === 'success' && (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-3 text-emerald-600">
              <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="text-base font-semibold text-slate-900">Authenticated Successfully!</h4>
              <p className="text-xs text-slate-500">Switching session context to {selectedRole.toUpperCase()} role...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            256-bit SSL / Session Cookie Auth
          </span>
          <button
            onClick={onClose}
            id="cancel-sso-btn"
            className="px-3 py-1 text-slate-600 hover:text-slate-900"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

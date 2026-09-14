import React, { useState } from 'react';
import { 
  Building, Users, Award, TrendingUp, Download, ShieldCheck, 
  BarChart3, PieChart, Layers, CheckCircle2, DollarSign, 
  Search, ArrowUpRight, Clock, RefreshCw 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AuditTrailViewer } from './AuditTrailViewer';

export const AdminDashboard: React.FC = () => {
  const { 
    students, companies, drives, applications, offers, 
    exportPlacedRosterCSV, exportApplicantsCSV 
  } = useApp();

  const [adminTab, setAdminTab] = useState<'analytics' | 'audit'>('analytics');

  // Compute analytics
  const totalStudents = students.length;
  const placedStudents = students.filter(s => s.isOfferLocked || applications.some(a => a.studentId === s.id && a.status === 'Offer Accepted'));
  const placementRate = totalStudents > 0 ? Math.round((placedStudents.length / totalStudents) * 100) : 0;

  const acceptedOffers = offers.filter(o => o.acceptanceStatus === 'Accepted');
  const allOfferCtcs = offers.map(o => o.ctcFinal);
  const acceptedCtcs = acceptedOffers.map(o => o.ctcFinal);

  const highestCtc = allOfferCtcs.length > 0 ? Math.max(...allOfferCtcs) : 0;
  const avgCtc = acceptedCtcs.length > 0 
    ? Math.round((acceptedCtcs.reduce((a, b) => a + b, 0) / acceptedCtcs.length) * 10) / 10 
    : (allOfferCtcs.length > 0 ? Math.round((allOfferCtcs.reduce((a, b) => a + b, 0) / allOfferCtcs.length) * 10) / 10 : 0);

  // Branch-wise stats
  const branches = Array.from(new Set(students.map(s => s.branch)));
  const branchStats = branches.map(branch => {
    const branchStudents = students.filter(s => s.branch === branch);
    const branchPlaced = branchStudents.filter(s => s.isOfferLocked || applications.some(a => a.studentId === s.id && a.status === 'Offer Accepted'));
    const rate = branchStudents.length > 0 ? Math.round((branchPlaced.length / branchStudents.length) * 100) : 0;
    return {
      branch,
      total: branchStudents.length,
      placed: branchPlaced.length,
      rate,
    };
  });

  // Funnel conversion stages
  const totalApplied = applications.length;
  const clearedOA = applications.filter(a => a.rounds.some(r => r.roundType === 'Online Assessment' && r.status === 'Cleared')).length;
  const clearedTech = applications.filter(a => a.rounds.some(r => r.roundType.includes('Technical') && r.status === 'Cleared')).length;
  const offersIssuedCount = offers.length;
  const offersAcceptedCount = acceptedOffers.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" id="admin-dashboard-container">
      
      {/* Top Banner */}
      <div className="ambient-hero-banner rounded-3xl text-white p-6 shadow-xs border border-[#1C2436] relative overflow-hidden" id="admin-banner-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#92400E] to-[#B45309] border border-[#F59E0B]/30 flex items-center justify-center text-[#FDE68A] shrink-0 shadow-xs">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight">Placement Cell & Executive Analytics</h1>
                <span className="px-2.5 py-0.5 backdrop-blur-md bg-[#B45309]/15 text-[#FDE68A] text-xs font-semibold rounded-full border border-[#F59E0B]/30">
                  Batch of 2026 Active
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 font-medium">
                Office of Corporate Relations • Institutional Single-Offer Compliance Enforcement
              </p>
            </div>
          </div>

          {/* Quick Actions & CSV Exports */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={exportPlacedRosterCSV}
              id="download-placed-roster-csv-btn"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download Placed Roster CSV</span>
            </button>

            <button
              onClick={() => exportApplicantsCSV()}
              id="download-full-applicants-csv-btn"
              className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-xl text-xs font-semibold border border-slate-700/80 transition flex items-center space-x-1.5 shadow-xs"
            >
              <Download className="w-4 h-4 text-slate-300" />
              <span>Export All Applicants</span>
            </button>
          </div>
        </div>

        {/* High-Level Executive Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
          <div className="bg-[#0F1420]/80 p-3.5 rounded-xl border border-[#1C2436] shadow-xs">
            <span className="text-slate-400 block text-[11px]">Overall Placement Rate</span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-emerald-400">{placementRate}%</span>
              <span className="text-[11px] text-slate-400">({placedStudents.length}/{totalStudents})</span>
            </div>
          </div>

          <div className="bg-[#0F1420]/80 p-3.5 rounded-xl border border-[#1C2436] shadow-xs">
            <span className="text-slate-400 block text-[11px]">Highest CTC Offered</span>
            <span className="text-2xl font-black text-[#C7CEFC] mt-0.5 block">{highestCtc} <span className="text-xs font-bold text-slate-400">LPA</span></span>
          </div>

          <div className="bg-[#0F1420]/80 p-3.5 rounded-xl border border-[#1C2436] shadow-xs">
            <span className="text-slate-400 block text-[11px]">Average CTC Package</span>
            <span className="text-2xl font-black text-white mt-0.5 block">{avgCtc} <span className="text-xs font-bold text-slate-400">LPA</span></span>
          </div>

          <div className="bg-[#0F1420]/80 p-3.5 rounded-xl border border-[#1C2436] shadow-xs">
            <span className="text-slate-400 block text-[11px]">Active Corporate Drives</span>
            <span className="text-2xl font-black text-amber-300 mt-0.5 block">{drives.length}</span>
          </div>
        </div>
      </div>

      {/* Sub Navigation */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-3" id="admin-tabs-bar">
        <button
          onClick={() => setAdminTab('analytics')}
          id="admin-tab-analytics"
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
            adminTab === 'analytics' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Real-Time Placement Analytics</span>
        </button>

        <button
          onClick={() => setAdminTab('audit')}
          id="admin-tab-audit"
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
            adminTab === 'audit' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Audit Trail & Telemetry</span>
        </button>
      </div>

      {/* TAB 1: ANALYTICS */}
      {adminTab === 'analytics' && (
        <div className="space-y-6" id="admin-analytics-view">
          
          {/* Top Row: Branch Wise & Funnel Conversion */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Branch Wise Placement Rates */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-800">Branch-Wise Placement Performance</h3>
                </div>
                <span className="text-xs text-slate-400 font-mono">Aggregated Data</span>
              </div>

              <div className="space-y-3">
                {branchStats.map(stat => (
                  <div key={stat.branch} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 truncate max-w-[240px]">{stat.branch}</span>
                      <span className="font-bold text-slate-900">{stat.rate}% ({stat.placed}/{stat.total})</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          stat.rate >= 80 ? 'bg-emerald-500' :
                          stat.rate >= 50 ? 'bg-indigo-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${stat.rate}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recruitment Pipeline Funnel Conversion */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-800">Recruitment Funnel & Round Attrition</h3>
                </div>
                <span className="text-xs text-slate-400 font-mono">Multi-Stage Pipeline</span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-600 font-medium">1. Candidates Applied</span>
                    <strong className="text-slate-900">{totalApplied} (100%)</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full w-full"></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-600 font-medium">2. Cleared Online Assessment (OA)</span>
                    <strong className="text-slate-900">{clearedOA} ({totalApplied > 0 ? Math.round((clearedOA / totalApplied) * 100) : 0}%)</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full" style={{ width: `${totalApplied > 0 ? (clearedOA / totalApplied) * 100 : 0}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-600 font-medium">3. Cleared Technical & System Design</span>
                    <strong className="text-slate-900">{clearedTech} ({totalApplied > 0 ? Math.round((clearedTech / totalApplied) * 100) : 0}%)</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-purple-600 h-full" style={{ width: `${totalApplied > 0 ? (clearedTech / totalApplied) * 100 : 0}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-600 font-medium">4. Placement Offers Issued</span>
                    <strong className="text-emerald-700 font-bold">{offersIssuedCount} ({totalApplied > 0 ? Math.round((offersIssuedCount / totalApplied) * 100) : 0}%)</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full" style={{ width: `${totalApplied > 0 ? (offersIssuedCount / totalApplied) * 100 : 0}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-slate-600 font-medium">5. Offers Accepted (Secured Placements)</span>
                    <strong className="text-emerald-900 font-black">{offersAcceptedCount} ({totalApplied > 0 ? Math.round((offersAcceptedCount / totalApplied) * 100) : 0}%)</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-700 h-full" style={{ width: `${totalApplied > 0 ? (offersAcceptedCount / totalApplied) * 100 : 0}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Table: Corporate Partners & Drives Progress */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800">Participating Companies & Drive Status</h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">{drives.length} Registered Campus Drives</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 uppercase tracking-wider text-[10px] text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Company & Tier</th>
                    <th className="py-3 px-4">Job Role / Title</th>
                    <th className="py-3 px-4">Package (CTC)</th>
                    <th className="py-3 px-4">Min CGPA</th>
                    <th className="py-3 px-4">Drive Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Applicants</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {drives.map(drive => {
                    const driveApps = applications.filter(a => a.driveId === drive.id);
                    return (
                      <tr key={drive.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2.5">
                            <img src={drive.companyLogo} alt={drive.companyName} className="w-7 h-7 rounded-lg object-cover border" />
                            <div>
                              <p className="font-bold text-slate-900">{drive.companyName}</p>
                              <span className="text-[10px] text-slate-400 font-semibold">{drive.companyTier}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-800">{drive.title}</td>
                        <td className="py-3 px-4 font-bold text-indigo-600">{drive.ctcOffered} LPA</td>
                        <td className="py-3 px-4">{drive.minCgpa}</td>
                        <td className="py-3 px-4">{new Date(drive.driveDate).toLocaleDateString()}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            drive.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                            drive.status === 'Upcoming' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {drive.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-900">{driveApps.length}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: AUDIT TRAIL */}
      {adminTab === 'audit' && (
        <AuditTrailViewer />
      )}

    </div>
  );
};

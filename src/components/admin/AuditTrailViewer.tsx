import React, { useState } from 'react';
import { ShieldCheck, Search, Filter, Clock, ArrowRight, UserCheck, Terminal, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AuditLog } from '../../types';

export const AuditTrailViewer: React.FC = () => {
  const { auditLogs } = useApp();
  const [searchFilter, setSearchFilter] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.actorName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      log.details.summary.toLowerCase().includes(searchFilter.toLowerCase()) ||
      log.targetId.toLowerCase().includes(searchFilter.toLowerCase()) ||
      log.targetModel.toLowerCase().includes(searchFilter.toLowerCase());

    const matchesAction = actionFilter === 'all' || log.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  const getActionBadge = (action: AuditLog['action']) => {
    switch (action) {
      case 'OFFER_ACCEPTED':
      case 'OFFER_ISSUED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'STATUS_CHANGE':
      case 'INTERVIEW_SCHEDULED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'DRIVE_CREATED':
      case 'CREATE':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CSV_EXPORT':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" id="audit-trail-container">
      {/* Header */}
      <div className="px-6 py-4 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold">Immutable Audit Trail & Governance Telemetry</h3>
            <p className="text-xs text-slate-400">PostgreSQL Append-Only Ledger • Signal Driven Compliance</p>
          </div>
        </div>
        <span className="text-xs text-emerald-400 font-mono bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
          {filteredLogs.length} Verified Telemetry Records
        </span>
      </div>

      {/* Filter Controls */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search actors, targets, actions..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none w-64"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-semibold text-slate-700"
          >
            <option value="all">All Actions</option>
            <option value="OFFER_ACCEPTED">OFFER_ACCEPTED</option>
            <option value="OFFER_ISSUED">OFFER_ISSUED</option>
            <option value="INTERVIEW_SCHEDULED">INTERVIEW_SCHEDULED</option>
            <option value="STATUS_CHANGE">STATUS_CHANGE</option>
            <option value="DRIVE_CREATED">DRIVE_CREATED</option>
            <option value="CSV_EXPORT">CSV_EXPORT</option>
          </select>
        </div>

        <span className="text-slate-500 text-[11px]">
          Synchronous event signals capture every state mutation automatically.
        </span>
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Timestamp (UTC)</th>
              <th className="py-3 px-4">Action Code</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Target Entity</th>
              <th className="py-3 px-4">Summary & Diff</th>
              <th className="py-3 px-4">IP / Origin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLogs.map(log => (
              <tr 
                key={log.id} 
                onClick={() => setSelectedLog(log)}
                className="hover:bg-indigo-50/40 cursor-pointer transition"
              >
                <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getActionBadge(log.action)}`}>
                    {log.action}
                  </span>
                </td>
                <td className="py-3 px-4 font-semibold text-slate-800 whitespace-nowrap">
                  {log.actorName}
                  <span className="block text-[10px] text-slate-400 font-normal capitalize">Role: {log.actorRole}</span>
                </td>
                <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                  <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] text-slate-800">
                    {log.targetModel} #{log.targetId.slice(-6)}
                  </span>
                </td>
                <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                  {log.details.summary}
                </td>
                <td className="py-3 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                  {log.ipAddress}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* JSON Payload Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-indigo-400" />
                <h4 className="text-sm font-semibold">Audit Event Payload: {selectedLog.id}</h4>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Action</span>
                  <span className="font-bold text-slate-900">{selectedLog.action}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Actor</span>
                  <span className="font-semibold text-slate-900">{selectedLog.actorName} ({selectedLog.actorRole})</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Target</span>
                  <span className="font-mono text-slate-900">{selectedLog.targetModel} : {selectedLog.targetId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Timestamp</span>
                  <span className="text-slate-700">{selectedLog.timestamp}</span>
                </div>
              </div>

              <div>
                <p className="font-bold text-slate-700 uppercase tracking-wider mb-1 text-[10px]">Summary Narrative</p>
                <p className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-800 font-medium">
                  {selectedLog.details.summary}
                </p>
              </div>

              <div>
                <p className="font-bold text-slate-700 uppercase tracking-wider mb-1 text-[10px]">State Mutated JSON Payload</p>
                <pre className="p-3 bg-slate-900 text-emerald-400 rounded-xl font-mono text-[11px] overflow-x-auto max-h-48">
                  {JSON.stringify(selectedLog.details, null, 2)}
                </pre>
              </div>
            </div>
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button onClick={() => setSelectedLog(null)} className="px-4 py-1.5 bg-slate-800 text-white rounded-lg font-semibold text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

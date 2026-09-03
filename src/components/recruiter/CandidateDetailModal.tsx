import React from 'react';
import { 
  X, Check, Sparkles, Calendar, Award, User, GraduationCap, 
  BookOpen, Building2, Star, Clock, CheckCircle2, XCircle,
  FileText, ShieldCheck, Mail, Phone, ExternalLink, AlertCircle,
  ArrowRight
} from 'lucide-react';
import { Application, Drive, Student } from '../../types';
import { useApp } from '../../context/AppContext';

interface CandidateDetailModalProps {
  application: Application | null;
  drive: Drive;
  onClose: () => void;
  onScheduleInterview?: (app: Application) => void;
  onIssueOffer?: (app: Application) => void;
  onMoveToNextRound?: (app: Application) => void;
}

export const CandidateDetailModal: React.FC<CandidateDetailModalProps> = ({
  application,
  drive,
  onClose,
  onScheduleInterview,
  onIssueOffer,
  onMoveToNextRound,
}) => {
  const { students, offers, updateRoundStatus, advanceCandidateToNextRound } = useApp();

  if (!application) return null;

  const student = students.find(s => s.id === application.studentId || s.rollNumber === application.studentRoll);
  const graduationYear = student?.graduationYear || 2026;
  const yearOfStudying = graduationYear === 2026 
    ? '4th Year (Batch 2026 - Final Year)' 
    : graduationYear === 2027 
    ? '3rd Year (Batch 2027 - Pre-Final Year)' 
    : `Batch ${graduationYear}`;
  
  const hasBacklogs = (student?.hasActiveBacklogs ?? false) || (student?.backlogs ? student.backlogs > 0 : false);
  const offer = offers.find(o => o.applicationId === application.id || o.studentId === application.studentId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="candidate-detail-modal-overlay">
      <div 
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up"
        id="candidate-detail-modal-container"
      >
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/60 border border-indigo-400/40 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {application.studentName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-white">{application.studentName}</h3>
                <span className="px-2 py-0.5 bg-slate-800 text-indigo-300 text-[11px] font-mono rounded-md border border-slate-700">
                  {application.studentRoll}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Applied for {drive.title}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              application.status === 'Offer Accepted' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
              application.status === 'Offer Extended' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
              application.status === 'Rejected' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
              application.status === 'Interviewing' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
              application.status === 'Shortlisted' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
              'bg-slate-700 text-slate-300 border border-slate-600'
            }`}>
              {application.status}
            </span>

            <button 
              onClick={onClose}
              id="close-candidate-modal-btn"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto text-xs text-slate-700 flex-1 divide-y divide-slate-100">
          
          {/* Section 1: Academic & Profile Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>Academic Credentials & Demographics</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Department</span>
                <span className="text-xs font-bold text-slate-900 mt-0.5 block">{application.studentBranch}</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Cumulative CGPA</span>
                <div className="flex items-center space-x-1.5 mt-0.5">
                  <span className={`text-sm font-extrabold ${application.studentCgpa >= 8.5 ? 'text-emerald-700' : 'text-indigo-700'}`}>
                    {application.studentCgpa.toFixed(2)}
                  </span>
                  <span className="text-slate-400 text-[11px]">/ 10.0</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Year of Studying</span>
                <span className="text-xs font-semibold text-slate-800 mt-0.5 block">{yearOfStudying}</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Standing Arrears / Backlogs</span>
                <div className="flex items-center space-x-1 mt-0.5">
                  {hasBacklogs ? (
                    <span className="text-xs font-bold text-rose-700 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                      {student?.backlogs || 1} Active Backlog
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      0 Active Backlogs (Clean Standing)
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">University Roll Number</span>
                <span className="text-xs font-mono font-bold text-slate-900 mt-0.5 block">{application.studentRoll}</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Applied Timestamp</span>
                <span className="text-xs text-slate-700 mt-0.5 block">{new Date(application.appliedAt).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Section 2: AI Skill Match & Technical Competencies */}
          <div className="pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Technical Skills & AI Competency Match</span>
              </h4>
              <span className="px-2.5 py-0.5 bg-indigo-50 border border-indigo-200 rounded-full text-indigo-700 font-bold text-xs">
                {application.matchScore.toFixed(0)}% Drive Compatibility
              </span>
            </div>

            {/* Matched vs Missing Skills breakdown */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Matched Drive Requirements ({application.matchedSkills.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {application.matchedSkills.map(s => (
                    <span key={s} className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg font-semibold text-xs flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{s}</span>
                    </span>
                  ))}
                  {application.matchedSkills.length === 0 && (
                    <span className="text-xs text-slate-400">No directly matching core skills declared.</span>
                  )}
                </div>
              </div>

              {application.missingSkills.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Unmatched / Recommended Skills ({application.missingSkills.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {application.missingSkills.map(s => (
                      <span key={s} className="px-2 py-0.5 bg-slate-200/70 text-slate-600 rounded-md text-xs">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  All Verified Candidate Skills
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {application.studentSkills.map(s => (
                    <span key={s} className="px-2 py-0.5 bg-white border border-slate-200 text-slate-700 rounded-md text-xs font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Interview Pipeline Progress & Round Feedback */}
          <div className="pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-600" />
                <span>Interview Pipeline Rounds ({application.rounds?.length || 0} Recorded)</span>
              </h4>
              {application.eliminatedAtRound && (
                <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-md text-[11px] font-semibold">
                  Eliminated in {application.eliminatedAtRound}
                </span>
              )}
            </div>

            {(!application.rounds || application.rounds.length === 0) ? (
              <div className="p-4 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-400">
                No interview rounds scheduled yet for this candidate.
              </div>
            ) : (
              <div className="space-y-2.5">
                {application.rounds.map((round) => (
                  <div key={round.id} className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center border border-indigo-200">
                          {round.roundNumber}
                        </span>
                        <span className="font-bold text-slate-900 text-xs">{round.roundType}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500 text-[11px]">
                          {round.scheduledAt ? new Date(round.scheduledAt).toLocaleString() : 'Date TBD'}
                        </span>
                      </div>

                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        round.status === 'Cleared' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        round.status === 'Scheduled' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
                        round.status === 'Eliminated' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {round.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 text-[11px] text-slate-600">
                      <span>Evaluator / Platform: <strong className="text-slate-800">{round.interviewerName}</strong></span>
                      {round.rating && (
                        <span className="flex items-center gap-1 text-amber-600 font-bold">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                          <span>Rating: {round.rating} / 5</span>
                        </span>
                      )}
                    </div>

                    {round.feedback && (
                      <p className="text-xs text-slate-700 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                        "{round.feedback}"
                      </p>
                    )}

                    {round.status === 'Scheduled' && (
                      <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-slate-100">
                        <button
                          onClick={() => {
                            if (onMoveToNextRound) {
                              onMoveToNextRound(application);
                            } else {
                              advanceCandidateToNextRound(application.id);
                              onClose();
                            }
                          }}
                          className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-1 transition shadow-2xs"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                          <span>Clear & Advance to Next Round</span>
                        </button>
                        <button
                          onClick={() => updateRoundStatus(round.id, 'Eliminated', 'Candidate did not meet criteria for this round.', 2)}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold rounded-lg text-xs flex items-center justify-center gap-1 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Eliminate</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Offer Details if issued */}
          {offer && (
            <div className="pt-5 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600" />
                <span>Placement Offer Record</span>
              </h4>
              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-900 text-xs">{offer.driveTitle || offer.roleTitle || 'Job Offer'}</span>
                  <span className="px-2 py-0.5 bg-emerald-200/60 text-emerald-800 rounded-md font-bold text-xs">
                    {offer.acceptanceStatus || offer.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-emerald-900">
                  <div>Package: <strong>{offer.ctcFinal || offer.ctc} LPA</strong> (Base: {offer.baseSalary} LPA)</div>
                  <div>Joining: <strong>{new Date(offer.joiningDate).toLocaleDateString()}</strong></div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-semibold text-xs transition"
          >
            Close Dossier
          </button>

          <div className="flex items-center space-x-2">
            {application.status !== 'Offer Accepted' && application.status !== 'Rejected' && application.status !== 'Shortlisted' && (
              <button
                onClick={() => {
                  if (onMoveToNextRound) {
                    onMoveToNextRound(application);
                  } else {
                    advanceCandidateToNextRound(application.id);
                    onClose();
                  }
                }}
                id="modal-move-to-next-round-btn"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>Move to Next Round</span>
              </button>
            )}

            {onScheduleInterview && application.status !== 'Offer Accepted' && application.status !== 'Rejected' && application.status !== 'Shortlisted' && (
              <button
                onClick={() => {
                  onClose();
                  onScheduleInterview(application);
                }}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition flex items-center space-x-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Custom Schedule</span>
              </button>
            )}

            {onIssueOffer && application.status !== 'Offer Accepted' && application.status !== 'Offer Extended' && application.status !== 'Rejected' && (
              <button
                onClick={() => {
                  onClose();
                  onIssueOffer(application);
                }}
                id="modal-issue-offer-btn"
                className={`px-4 py-2 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5 ${
                  application.status === 'Shortlisted'
                    ? 'bg-emerald-600 hover:bg-emerald-700 ring-2 ring-emerald-400/40 shadow-emerald-600/30'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Issue Job Offer</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

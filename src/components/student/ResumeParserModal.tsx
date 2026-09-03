import React, { useState, useEffect } from 'react';
import { 
  X, Check, ArrowRight, Search, CheckCircle2, 
  BookOpen, Plus, Filter, Trash2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { 
  SKILL_TAXONOMY, 
  SkillCategory,
} from '../../utils/aiSkillExtractor';

interface ResumeParserModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
}

const CATEGORIES: SkillCategory[] = [
  'Technology',
  'Academic',
  'AI / ML',
  'Data',
  'Mobile Development',
  'Cybersecurity',
  'Design',
  'Communication'
];

const CATEGORY_COLORS: Record<SkillCategory, { bg: string; text: string; border: string; activeBg: string }> = {
  'Academic': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', activeBg: 'bg-indigo-600 text-white border-indigo-600' },
  'AI / ML': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', activeBg: 'bg-purple-600 text-white border-purple-600' },
  'Communication': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', activeBg: 'bg-emerald-600 text-white border-emerald-600' },
  'Cybersecurity': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', activeBg: 'bg-rose-600 text-white border-rose-600' },
  'Data': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', activeBg: 'bg-amber-600 text-white border-amber-600' },
  'Design': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', activeBg: 'bg-pink-600 text-white border-pink-600' },
  'Mobile Development': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', activeBg: 'bg-cyan-600 text-white border-cyan-600' },
  'Technology': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', activeBg: 'bg-blue-600 text-white border-blue-600' },
};

export const ResumeParserModal: React.FC<ResumeParserModalProps> = ({
  isOpen,
  onClose,
  student,
}) => {
  const { updateStudentProfile } = useApp();

  const [extractedSkills, setExtractedSkills] = useState<string[]>(student.skills || []);
  const [isSuccess, setIsSuccess] = useState(false);
  const [gazetteerSearch, setGazetteerSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [customSkillInput, setCustomSkillInput] = useState('');

  // Synchronize student's existing skills on modal open (do not inject default skills)
  useEffect(() => {
    if (isOpen) {
      setExtractedSkills(student.skills || []);
    }
  }, [isOpen, student]);

  if (!isOpen) return null;

  const handleToggleSkill = (skill: string) => {
    let updated: string[];
    const exists = extractedSkills.some(s => s.toLowerCase() === skill.toLowerCase());
    if (exists) {
      updated = extractedSkills.filter(s => s.toLowerCase() !== skill.toLowerCase());
    } else {
      updated = [...extractedSkills, skill];
    }
    setExtractedSkills(updated);
  };

  const handleAddCustomSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = customSkillInput.trim();
    if (!clean) return;
    if (!extractedSkills.some(s => s.toLowerCase() === clean.toLowerCase())) {
      const updated = [...extractedSkills, clean];
      setExtractedSkills(updated);
    }
    setCustomSkillInput('');
  };

  const handleSelectAllVisible = () => {
    const visibleSkillNames = filteredGazetteer.map(s => s.canonical);
    const merged = Array.from(new Set([...extractedSkills, ...visibleSkillNames]));
    setExtractedSkills(merged);
  };

  const handleDeselectAllVisible = () => {
    const visibleSkillNamesLower = new Set(filteredGazetteer.map(s => s.canonical.toLowerCase()));
    const updated = extractedSkills.filter(s => !visibleSkillNamesLower.has(s.toLowerCase()));
    setExtractedSkills(updated);
  };

  const handleClearAll = () => {
    setExtractedSkills([]);
  };

  const handleSaveProfile = () => {
    updateStudentProfile(student.id, {
      skills: extractedSkills,
    });
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 500);
  };

  // Filter skills in taxonomy catalog
  const filteredGazetteer = SKILL_TAXONOMY.filter(def => {
    const matchesSearch = def.canonical.toLowerCase().includes(gazetteerSearch.toLowerCase()) ||
      def.aliases.some(a => a.toLowerCase().includes(gazetteerSearch.toLowerCase()));
    const matchesCategory = selectedCategoryFilter === 'all' || def.category === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in" id="resume-modal-overlay">
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]" id="resume-modal-content">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30 shrink-0">
              <BookOpen className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold tracking-tight">Choose Skills from Skill Set</h3>
                <span className="px-2 py-0.5 bg-indigo-500/30 text-indigo-300 text-[10px] font-bold rounded-full border border-indigo-400/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {extractedSkills.length} Selected
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Browse our curated taxonomy of {SKILL_TAXONOMY.length} skills across categories to configure your student candidate profile
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            id="close-resume-parser-btn"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-slate-50/50" id="dedicated-skill-picker-section">
          
          {/* Category Filter Pills & Search */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Select Skills From Catalog</span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  Click any skill card to instantly add or remove it from your profile.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={gazetteerSearch}
                  onChange={(e) => setGazetteerSearch(e.target.value)}
                  placeholder="Search skills (e.g. Python, AWS, NLP)..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none w-full sm:w-64 font-medium"
                />
              </div>
            </div>

            {/* Category Pills Bar */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter('all')}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border ${
                  selectedCategoryFilter === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>All</span>
                <span className="text-[10px] opacity-75">({SKILL_TAXONOMY.length})</span>
              </button>

              {CATEGORIES.map(category => {
                const count = SKILL_TAXONOMY.filter(s => s.category === category).length;
                const isSelected = selectedCategoryFilter === category;
                const styling = CATEGORY_COLORS[category];

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategoryFilter(category)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition flex items-center gap-1 border ${
                      isSelected
                        ? styling.activeBg + ' shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span>{category}</span>
                    <span className="text-[10px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Batch Action Buttons */}
            <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 gap-2 text-xs">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleSelectAllVisible}
                  className="px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg font-semibold transition"
                >
                  + Select All Visible ({filteredGazetteer.length})
                </button>
                <button
                  type="button"
                  onClick={handleDeselectAllVisible}
                  className="px-2.5 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg font-semibold transition"
                >
                  Deselect Visible
                </button>
              </div>

              {extractedSkills.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 text-[11px]"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear All ({extractedSkills.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Skills Interactive Grid */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Showing {filteredGazetteer.length} skills in {selectedCategoryFilter === 'all' ? 'All Categories' : selectedCategoryFilter}
              </span>
              <span className="text-xs text-indigo-600 font-semibold">
                {extractedSkills.length} selected
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-72 overflow-y-auto p-1">
              {filteredGazetteer.map(item => {
                const isSelected = extractedSkills.some(s => s.toLowerCase() === item.canonical.toLowerCase());
                const categoryStyle = CATEGORY_COLORS[item.category];

                return (
                  <button
                    key={item.canonical}
                    type="button"
                    onClick={() => handleToggleSkill(item.canonical)}
                    className={`p-2.5 rounded-xl text-left transition flex flex-col justify-between border relative group ${
                      isSelected
                        ? 'bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-400 shadow-2xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between w-full gap-1">
                      <span className={`text-xs font-bold truncate ${isSelected ? 'text-indigo-950' : 'text-slate-800'}`}>
                        {item.canonical}
                      </span>
                      <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${
                        isSelected 
                          ? 'bg-indigo-600 border-indigo-600 text-white' 
                          : 'border-slate-300 bg-white group-hover:border-indigo-400'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>
                    <span className={`text-[10px] mt-1.5 font-medium px-1.5 py-0.2 rounded-md inline-block w-fit border ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}>
                      {item.category}
                    </span>
                  </button>
                );
              })}

              {filteredGazetteer.length === 0 && (
                <div className="col-span-full py-8 text-center text-slate-400 text-xs">
                  No skills match "{gazetteerSearch}". Try another search term or add a custom skill below.
                </div>
              )}
            </div>

            {/* Custom Skill Input Form */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">
                Need a custom tool or domain not in the catalog?
              </span>
              <form onSubmit={handleAddCustomSkill} className="flex items-center space-x-1.5 w-full sm:w-auto">
                <input
                  type="text"
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                  placeholder="Add custom skill (e.g. Solidity)..."
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none flex-1 sm:w-52 font-medium"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
            </div>
          </div>

          {/* Selected Skills Summary Chips Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Your Chosen Skill Set ({extractedSkills.length})</span>
              </label>
              <span className="text-[11px] text-slate-400">Click &times; to remove</span>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              {extractedSkills.map(skill => {
                const taxonomyDef = SKILL_TAXONOMY.find(t => t.canonical.toLowerCase() === skill.toLowerCase());
                const colorScheme = taxonomyDef ? CATEGORY_COLORS[taxonomyDef.category] : { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' };

                return (
                  <span
                    key={skill}
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${colorScheme.bg} ${colorScheme.text} ${colorScheme.border}`}
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleSkill(skill)}
                      className="hover:opacity-75 p-0.5"
                      title="Remove skill"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}
              {extractedSkills.length === 0 && (
                <p className="text-xs text-slate-400 py-2 w-full text-center">
                  No skills selected yet. Click skills in the catalog above to add them!
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Skills are automatically used for campus drive eligibility calculations & recruiter match score rankings.
          </p>
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={onClose}
              id="cancel-resume-modal-btn"
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveProfile}
              id="save-skills-profile-btn"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition flex items-center space-x-1.5"
            >
              {isSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved to Profile!</span>
                </>
              ) : (
                <>
                  <span>Save Profile Skills ({extractedSkills.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

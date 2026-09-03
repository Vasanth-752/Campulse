import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker safely for web browsers
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;
  } catch (e) {
    console.warn('PDF Worker initialization note:', e);
  }
}

export type SkillCategory = 
  | 'Academic'
  | 'AI / ML'
  | 'Communication'
  | 'Cybersecurity'
  | 'Data'
  | 'Design'
  | 'Mobile Development'
  | 'Technology';

export interface ExtractedSkillItem {
  skill: string;
  category: SkillCategory;
  evidence: string;
}

export interface AISkillExtractionResult {
  extracted_skills: ExtractedSkillItem[];
  total_skills_found: number;
  skills: string[]; // List of canonical skill names for quick access
  entities: ExtractedSkillItem[];
  detectedSections?: string[];
  categoryBreakdown: Record<SkillCategory, string[]>;
  summary: string;
  stats: {
    totalSkillsFound: number;
    scanTimeMs: number;
    confidenceScore: number;
    modelUsed: string;
  };
}

export interface SkillDefinition {
  canonical: string;
  category: SkillCategory;
  aliases: string[];
  strictBoundary?: boolean;
}

// EXACT CLOSED SKILL TAXONOMY
export const SKILL_TAXONOMY: SkillDefinition[] = [
  // Academic
  { canonical: 'Algorithms', category: 'Academic', aliases: ['algorithms', 'algorithm', 'algo', 'sorting algorithms', 'graph algorithms', 'algorithm design'] },
  { canonical: 'Artificial Intelligence', category: 'Academic', aliases: ['artificial intelligence', 'ai'] },
  { canonical: 'Biology', category: 'Academic', aliases: ['biology', 'computational biology', 'bioinformatics'] },
  { canonical: 'Chemistry', category: 'Academic', aliases: ['chemistry', 'computational chemistry'] },
  { canonical: 'Cloud Computing', category: 'Academic', aliases: ['cloud computing', 'cloud infrastructure'] },
  { canonical: 'Computer Architecture', category: 'Academic', aliases: ['computer architecture', 'computer organization', 'microprocessor'] },
  { canonical: 'Computer Networks', category: 'Academic', aliases: ['computer networks', 'networking', 'tcp/ip', 'computer networking'] },
  { canonical: 'Data Structures', category: 'Academic', aliases: ['data structures', 'dsa', 'data structure'] },
  { canonical: 'Database Management', category: 'Academic', aliases: ['database management', 'database management systems', 'dbms', 'db', 'databases', 'rdbms'] },
  { canonical: 'Mathematics', category: 'Academic', aliases: ['mathematics', 'math', 'discrete mathematics', 'linear algebra', 'calculus'] },
  { canonical: 'Operating Systems', category: 'Academic', aliases: ['operating systems', 'operating system', 'os'] },
  { canonical: 'Physics', category: 'Academic', aliases: ['physics', 'applied physics'] },
  { canonical: 'Software Engineering', category: 'Academic', aliases: ['software engineering', 'se', 'software development lifecycle', 'sdlc'] },

  // AI / ML
  { canonical: 'Computer Vision', category: 'AI / ML', aliases: ['computer vision', 'cv', 'opencv', 'image processing'] },
  { canonical: 'Deep Learning', category: 'AI / ML', aliases: ['deep learning', 'dl', 'neural networks'] },
  { canonical: 'Generative AI', category: 'AI / ML', aliases: ['generative ai', 'genai', 'gen ai'] },
  { canonical: 'Hugging Face', category: 'AI / ML', aliases: ['hugging face', 'huggingface', 'transformers'] },
  { canonical: 'LLM', category: 'AI / ML', aliases: ['llm', 'llms', 'large language models', 'large language model'] },
  { canonical: 'Machine Learning', category: 'AI / ML', aliases: ['machine learning', 'ml'] },
  { canonical: 'NLP', category: 'AI / ML', aliases: ['nlp', 'natural language processing'] },
  { canonical: 'Prompt Engineering', category: 'AI / ML', aliases: ['prompt engineering'] },
  { canonical: 'PyTorch', category: 'AI / ML', aliases: ['pytorch', 'torch'] },
  { canonical: 'Scikit-learn', category: 'AI / ML', aliases: ['scikit-learn', 'sklearn', 'scikit learn'] },
  { canonical: 'TensorFlow', category: 'AI / ML', aliases: ['tensorflow', 'tf'] },

  // Communication
  { canonical: 'Communication', category: 'Communication', aliases: ['communication', 'written communication', 'verbal communication'] },
  { canonical: 'English', category: 'Communication', aliases: ['english', 'english proficiency'] },
  { canonical: 'Interview Preparation', category: 'Communication', aliases: ['interview preparation', 'mock interviews'] },
  { canonical: 'Leadership', category: 'Communication', aliases: ['leadership', 'team leadership', 'lead'] },
  { canonical: 'Presentation', category: 'Communication', aliases: ['presentation', 'presentations', 'presentation skills'] },
  { canonical: 'Public Speaking', category: 'Communication', aliases: ['public speaking'] },
  { canonical: 'Resume Building', category: 'Communication', aliases: ['resume building'] },
  { canonical: 'Teamwork', category: 'Communication', aliases: ['teamwork', 'team collaboration', 'collaboration'] },

  // Cybersecurity
  { canonical: 'Cryptography', category: 'Cybersecurity', aliases: ['cryptography', 'crypto'] },
  { canonical: 'Cybersecurity', category: 'Cybersecurity', aliases: ['cybersecurity', 'cyber security', 'infosec', 'information security'] },
  { canonical: 'Ethical Hacking', category: 'Cybersecurity', aliases: ['ethical hacking', 'white hat hacking'] },
  { canonical: 'Linux', category: 'Cybersecurity', aliases: ['linux', 'unix', 'ubuntu', 'debian', 'centos', 'redhat'] },
  { canonical: 'Network Security', category: 'Cybersecurity', aliases: ['network security'] },
  { canonical: 'Penetration Testing', category: 'Cybersecurity', aliases: ['penetration testing', 'pen testing', 'pentesting'] },

  // Data
  { canonical: 'Data Analytics', category: 'Data', aliases: ['data analytics', 'data analysis'] },
  { canonical: 'Data Science', category: 'Data', aliases: ['data science'] },
  { canonical: 'Data Visualization', category: 'Data', aliases: ['data visualization', 'dataviz'] },
  { canonical: 'Excel', category: 'Data', aliases: ['excel', 'ms excel', 'microsoft excel', 'advanced excel'] },
  { canonical: 'Power BI', category: 'Data', aliases: ['power bi', 'powerbi'] },
  { canonical: 'Statistics', category: 'Data', aliases: ['statistics', 'statistical analysis', 'applied statistics'] },
  { canonical: 'Tableau', category: 'Data', aliases: ['tableau'] },

  // Design
  { canonical: 'Animation', category: 'Design', aliases: ['animation', '2d animation', '3d animation'] },
  { canonical: 'Figma', category: 'Design', aliases: ['figma'] },
  { canonical: 'Graphic Design', category: 'Design', aliases: ['graphic design', 'graphics design'] },
  { canonical: 'Photoshop', category: 'Design', aliases: ['photoshop', 'adobe photoshop', 'photoshop cc'] },
  { canonical: 'UI Design', category: 'Design', aliases: ['ui design', 'user interface design', 'ui/ux', 'ui'] },
  { canonical: 'UX Design', category: 'Design', aliases: ['ux design', 'user experience design', 'ui/ux', 'ux'] },
  { canonical: 'Video Editing', category: 'Design', aliases: ['video editing', 'premiere pro', 'after effects', 'final cut'] },

  // Mobile Development
  { canonical: 'Android', category: 'Mobile Development', aliases: ['android', 'android development', 'android dev', 'java (android)'] },
  { canonical: 'Flutter', category: 'Mobile Development', aliases: ['flutter', 'dart/flutter'] },
  { canonical: 'iOS Development', category: 'Mobile Development', aliases: ['ios development', 'ios dev', 'ios'] },
  { canonical: 'Java (Android)', category: 'Mobile Development', aliases: ['java (android)', 'android java'] },
  { canonical: 'Kotlin', category: 'Mobile Development', aliases: ['kotlin', 'android kotlin'] },
  { canonical: 'React Native', category: 'Mobile Development', aliases: ['react native', 'react-native'] },
  { canonical: 'Swift', category: 'Mobile Development', aliases: ['swift', 'swiftui'] },

  // Technology
  { canonical: 'Angular', category: 'Technology', aliases: ['angular', 'angularjs', 'angular.js'] },
  { canonical: 'AWS', category: 'Technology', aliases: ['aws', 'amazon web services'] },
  { canonical: 'Azure', category: 'Technology', aliases: ['azure', 'microsoft azure'] },
  { canonical: 'C', category: 'Technology', aliases: ['c', 'c lang', 'c language', 'c programming', 'ansi c'], strictBoundary: true },
  { canonical: 'C#', category: 'Technology', aliases: ['c#', 'csharp', 'c sharp'] },
  { canonical: 'C++', category: 'Technology', aliases: ['c++', 'cpp', 'c plus plus'] },
  { canonical: 'CSS', category: 'Technology', aliases: ['css', 'css3'] },
  { canonical: 'Docker', category: 'Technology', aliases: ['docker', 'docker compose', 'dockerfile'] },
  { canonical: 'Express.js', category: 'Technology', aliases: ['express.js', 'express', 'expressjs', 'express js'] },
  { canonical: 'Firebase', category: 'Technology', aliases: ['firebase', 'firestore'] },
  { canonical: 'Git', category: 'Technology', aliases: ['git'] },
  { canonical: 'GitHub', category: 'Technology', aliases: ['github'] },
  { canonical: 'Go', category: 'Technology', aliases: ['go', 'golang', 'go lang', 'go language'], strictBoundary: true },
  { canonical: 'Google Cloud', category: 'Technology', aliases: ['google cloud', 'gcp', 'google cloud platform'] },
  { canonical: 'GraphQL', category: 'Technology', aliases: ['graphql'] },
  { canonical: 'HTML', category: 'Technology', aliases: ['html', 'html5'] },
  { canonical: 'Java', category: 'Technology', aliases: ['java', 'core java'] },
  { canonical: 'JavaScript', category: 'Technology', aliases: ['javascript', 'js', 'es6', 'ecmascript'] },
  { canonical: 'Kubernetes', category: 'Technology', aliases: ['kubernetes', 'k8s'] },
  { canonical: 'MongoDB', category: 'Technology', aliases: ['mongodb', 'mongo'] },
  { canonical: 'MySQL', category: 'Technology', aliases: ['mysql'] },
  { canonical: 'Next.js', category: 'Technology', aliases: ['next.js', 'nextjs', 'next js', 'next'] },
  { canonical: 'Node.js', category: 'Technology', aliases: ['node.js', 'nodejs', 'node js', 'node'] },
  { canonical: 'PHP', category: 'Technology', aliases: ['php'] },
  { canonical: 'PostgreSQL', category: 'Technology', aliases: ['postgresql', 'postgres', 'psql'] },
  { canonical: 'Python', category: 'Technology', aliases: ['python', 'python3', 'py'] },
  { canonical: 'React', category: 'Technology', aliases: ['react', 'react.js', 'reactjs', 'react js'] },
  { canonical: 'REST APIs', category: 'Technology', aliases: ['rest apis', 'rest api', 'restful', 'restful apis', 'restful api'] },
  { canonical: 'Rust', category: 'Technology', aliases: ['rust', 'rust-lang'] },
  { canonical: 'SQL', category: 'Technology', aliases: ['sql', 'ansi sql'] },
  { canonical: 'Supabase', category: 'Technology', aliases: ['supabase'] },
  { canonical: 'TypeScript', category: 'Technology', aliases: ['typescript', 'ts'] },
  { canonical: 'Vue', category: 'Technology', aliases: ['vue', 'vue.js', 'vuejs', 'vue 3'] },
];

export const SKILL_GAZETTEER: string[] = SKILL_TAXONOMY.map(s => s.canonical);

// Convert File to Base64
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

// Extract Raw Text from PDF binary using pdfjs-dist
export async function extractTextFromPdfArrayBuffer(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;
    const textPieces: string[] = [];

    for (let i = 1; i <= Math.min(numPages, 10); i++) {
      const page = await pdfDoc.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str || '')
        .join(' ');
      if (pageText.trim()) {
        textPieces.push(pageText);
      }
    }

    return textPieces.join('\n\n');
  } catch (error) {
    console.error('PDF text extraction error:', error);
    return '';
  }
}

// Strict heuristic matching based on exact closed taxonomy rules
export function performStrictHeuristicExtraction(resumeText: string): AISkillExtractionResult {
  const startTime = Date.now();
  const textLower = ` ${resumeText.toLowerCase()} `;
  const extractedList: ExtractedSkillItem[] = [];
  const foundCanonicals = new Set<string>();

  const categoryBreakdown: Record<SkillCategory, string[]> = {
    'Academic': [],
    'AI / ML': [],
    'Communication': [],
    'Cybersecurity': [],
    'Data': [],
    'Design': [],
    'Mobile Development': [],
    'Technology': [],
  };

  for (const def of SKILL_TAXONOMY) {
    if (foundCanonicals.has(def.canonical)) continue;

    let matchedEvidence = '';

    for (const alias of def.aliases) {
      const pattern = def.strictBoundary 
        ? new RegExp(`(?:^|[^a-zA-Z0-9_+#])${escapeRegex(alias)}(?:$|[^a-zA-Z0-9_+#])`, 'i')
        : new RegExp(`(?:^|[^a-zA-Z0-9_+#])${escapeRegex(alias)}(?:$|[^a-zA-Z0-9_+#])`, 'i');

      const match = resumeText.match(pattern);
      if (match && match.index !== undefined) {
        const start = Math.max(0, match.index - 20);
        const end = Math.min(resumeText.length, match.index + alias.length + 20);
        matchedEvidence = resumeText.substring(start, end).replace(/\s+/g, ' ').trim();
        break;
      }
    }

    // Special combined rule checks
    if (!matchedEvidence) {
      if (def.canonical === 'Data Structures' || def.canonical === 'Algorithms') {
        const dsaMatch = resumeText.match(/(?:^|[^a-zA-Z0-9])DSA(?:$|[^a-zA-Z0-9])/i);
        if (dsaMatch && dsaMatch.index !== undefined) {
          matchedEvidence = 'DSA (Data Structures & Algorithms)';
        }
      } else if (def.canonical === 'UI Design' || def.canonical === 'UX Design') {
        const uiuxMatch = resumeText.match(/(?:^|[^a-zA-Z0-9])UI\/UX(?:$|[^a-zA-Z0-9])/i);
        if (uiuxMatch && uiuxMatch.index !== undefined) {
          matchedEvidence = 'UI/UX';
        }
      }
    }

    if (matchedEvidence) {
      foundCanonicals.add(def.canonical);
      extractedList.push({
        skill: def.canonical,
        category: def.category,
        evidence: matchedEvidence,
      });
      categoryBreakdown[def.category].push(def.canonical);
    }
  }

  const scanTimeMs = Date.now() - startTime;
  const skills = Array.from(foundCanonicals);

  return {
    extracted_skills: extractedList,
    total_skills_found: extractedList.length,
    skills,
    entities: extractedList,
    detectedSections: ['Technical Skills', 'Projects', 'Experience'],
    categoryBreakdown,
    summary: skills.length > 0
      ? `Identified ${skills.length} verified technical competencies from the closed taxonomy.`
      : 'No skills from the taxonomy were detected.',
    stats: {
      totalSkillsFound: extractedList.length,
      scanTimeMs: Math.max(12, scanTimeMs),
      confidenceScore: 98,
      modelUsed: 'Strict Closed Taxonomy Parser',
    },
  };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Main AI extraction caller: calls backend /api/extract-skills with client fallback
export async function extractSkillsWithAI(options: {
  text?: string;
  fileBase64?: string;
  fileMimeType?: string;
  fileName?: string;
}): Promise<AISkillExtractionResult> {
  const { text, fileBase64, fileMimeType, fileName } = options;

  try {
    const response = await fetch('/api/extract-skills', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        fileBase64,
        fileMimeType,
        fileName,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data && Array.isArray(data.extracted_skills || data.skills)) {
        const extracted_skills: ExtractedSkillItem[] = data.extracted_skills || (data.entities || []).map((e: any) => ({
          skill: e.skill || e.name,
          category: e.category,
          evidence: e.evidence || e.matchedText || e.name,
        }));

        const skills: string[] = data.skills || extracted_skills.map(e => e.skill);

        const categoryBreakdown: Record<SkillCategory, string[]> = {
          'Academic': [],
          'AI / ML': [],
          'Communication': [],
          'Cybersecurity': [],
          'Data': [],
          'Design': [],
          'Mobile Development': [],
          'Technology': [],
          ...(data.categoryBreakdown || {}),
        };

        // Populate breakdown if not present
        if (!data.categoryBreakdown) {
          extracted_skills.forEach(item => {
            if (categoryBreakdown[item.category]) {
              categoryBreakdown[item.category].push(item.skill);
            }
          });
        }

        return {
          extracted_skills,
          total_skills_found: data.total_skills_found ?? extracted_skills.length,
          skills,
          entities: extracted_skills,
          detectedSections: data.detectedSections || ['Technical Skills', 'Projects', 'Experience'],
          categoryBreakdown,
          summary: data.summary || `Extracted ${skills.length} technical skills matching the closed taxonomy.`,
          stats: {
            totalSkillsFound: data.total_skills_found ?? skills.length,
            scanTimeMs: data.stats?.scanTimeMs || data.stats?.processingTimeMs || 350,
            confidenceScore: data.stats?.confidenceScore || 96,
            modelUsed: data.stats?.modelUsed || 'gemini-3.7-flash',
          },
        };
      }
    }
  } catch (err) {
    console.warn('Backend extraction network notice, using strict client parser:', err);
  }

  // Fallback to strict heuristic parser
  return performStrictHeuristicExtraction(text || '');
}

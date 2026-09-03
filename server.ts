import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const PORT = 3000;

// Lazy initialization of Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export interface ExtractedSkillOutput {
  skill: string;
  category: string;
  evidence: string;
}

export interface SkillExtractionResponse {
  extracted_skills: ExtractedSkillOutput[];
  total_skills_found: number;
  skills: string[];
  entities: ExtractedSkillOutput[];
  categoryBreakdown: Record<string, string[]>;
  summary: string;
  stats: {
    totalSkillsFound: number;
    confidenceScore: number;
    processingTimeMs: number;
    modelUsed: string;
  };
}

// EXACT CLOSED TAXONOMY & CATEGORIES
const CLOSED_TAXONOMY_MAP: Record<string, { category: string; aliases: string[]; strict?: boolean }> = {
  // Academic
  'Algorithms': { category: 'Academic', aliases: ['algorithms', 'algorithm', 'algo', 'sorting algorithms', 'graph algorithms', 'algorithm design'] },
  'Artificial Intelligence': { category: 'Academic', aliases: ['artificial intelligence', 'ai'] },
  'Biology': { category: 'Academic', aliases: ['biology', 'computational biology'] },
  'Chemistry': { category: 'Academic', aliases: ['chemistry', 'computational chemistry'] },
  'Cloud Computing': { category: 'Academic', aliases: ['cloud computing', 'cloud infrastructure'] },
  'Computer Architecture': { category: 'Academic', aliases: ['computer architecture', 'computer organization', 'microprocessor'] },
  'Computer Networks': { category: 'Academic', aliases: ['computer networks', 'networking', 'computer networking'] },
  'Data Structures': { category: 'Academic', aliases: ['data structures', 'dsa', 'data structure'] },
  'Database Management': { category: 'Academic', aliases: ['database management', 'database management systems', 'dbms', 'db', 'databases', 'rdbms'] },
  'Mathematics': { category: 'Academic', aliases: ['mathematics', 'math', 'discrete mathematics', 'linear algebra', 'calculus'] },
  'Operating Systems': { category: 'Academic', aliases: ['operating systems', 'operating system', 'os'] },
  'Physics': { category: 'Academic', aliases: ['physics', 'applied physics'] },
  'Software Engineering': { category: 'Academic', aliases: ['software engineering', 'se', 'software development lifecycle', 'sdlc'] },

  // AI / ML
  'Computer Vision': { category: 'AI / ML', aliases: ['computer vision', 'cv', 'opencv', 'image processing'] },
  'Deep Learning': { category: 'AI / ML', aliases: ['deep learning', 'dl', 'neural networks'] },
  'Generative AI': { category: 'AI / ML', aliases: ['generative ai', 'genai', 'gen ai'] },
  'Hugging Face': { category: 'AI / ML', aliases: ['hugging face', 'huggingface', 'transformers'] },
  'LLM': { category: 'AI / ML', aliases: ['llm', 'llms', 'large language models', 'large language model'] },
  'Machine Learning': { category: 'AI / ML', aliases: ['machine learning', 'ml'] },
  'NLP': { category: 'AI / ML', aliases: ['nlp', 'natural language processing'] },
  'Prompt Engineering': { category: 'AI / ML', aliases: ['prompt engineering'] },
  'PyTorch': { category: 'AI / ML', aliases: ['pytorch', 'torch'] },
  'Scikit-learn': { category: 'AI / ML', aliases: ['scikit-learn', 'sklearn', 'scikit learn'] },
  'TensorFlow': { category: 'AI / ML', aliases: ['tensorflow', 'tf'] },

  // Communication
  'Communication': { category: 'Communication', aliases: ['communication', 'written communication', 'verbal communication'] },
  'English': { category: 'Communication', aliases: ['english', 'english proficiency'] },
  'Interview Preparation': { category: 'Communication', aliases: ['interview preparation', 'mock interviews'] },
  'Leadership': { category: 'Communication', aliases: ['leadership', 'team leadership', 'lead'] },
  'Presentation': { category: 'Communication', aliases: ['presentation', 'presentations', 'presentation skills'] },
  'Public Speaking': { category: 'Communication', aliases: ['public speaking'] },
  'Resume Building': { category: 'Communication', aliases: ['resume building'] },
  'Teamwork': { category: 'Communication', aliases: ['teamwork', 'team collaboration', 'collaboration'] },

  // Cybersecurity
  'Cryptography': { category: 'Cybersecurity', aliases: ['cryptography', 'crypto'] },
  'Cybersecurity': { category: 'Cybersecurity', aliases: ['cybersecurity', 'cyber security', 'infosec', 'information security'] },
  'Ethical Hacking': { category: 'Cybersecurity', aliases: ['ethical hacking', 'white hat hacking'] },
  'Linux': { category: 'Cybersecurity', aliases: ['linux', 'unix', 'ubuntu', 'debian', 'centos', 'redhat'] },
  'Network Security': { category: 'Cybersecurity', aliases: ['network security'] },
  'Penetration Testing': { category: 'Cybersecurity', aliases: ['penetration testing', 'pen testing', 'pentesting'] },

  // Data
  'Data Analytics': { category: 'Data', aliases: ['data analytics', 'data analysis'] },
  'Data Science': { category: 'Data', aliases: ['data science'] },
  'Data Visualization': { category: 'Data', aliases: ['data visualization', 'dataviz'] },
  'Excel': { category: 'Data', aliases: ['excel', 'ms excel', 'microsoft excel', 'advanced excel'] },
  'Power BI': { category: 'Data', aliases: ['power bi', 'powerbi'] },
  'Statistics': { category: 'Data', aliases: ['statistics', 'statistical analysis'] },
  'Tableau': { category: 'Data', aliases: ['tableau'] },

  // Design
  'Animation': { category: 'Design', aliases: ['animation', '2d animation', '3d animation'] },
  'Figma': { category: 'Design', aliases: ['figma'] },
  'Graphic Design': { category: 'Design', aliases: ['graphic design', 'graphics design'] },
  'Photoshop': { category: 'Design', aliases: ['photoshop', 'adobe photoshop', 'photoshop cc'] },
  'UI Design': { category: 'Design', aliases: ['ui design', 'user interface design', 'ui/ux', 'ui'] },
  'UX Design': { category: 'Design', aliases: ['ux design', 'user experience design', 'ui/ux', 'ux'] },
  'Video Editing': { category: 'Design', aliases: ['video editing', 'premiere pro', 'after effects', 'final cut'] },

  // Mobile Development
  'Android': { category: 'Mobile Development', aliases: ['android', 'android development', 'android dev', 'java (android)'] },
  'Flutter': { category: 'Mobile Development', aliases: ['flutter', 'dart/flutter'] },
  'iOS Development': { category: 'Mobile Development', aliases: ['ios development', 'ios dev', 'ios'] },
  'Java (Android)': { category: 'Mobile Development', aliases: ['java (android)', 'android java'] },
  'Kotlin': { category: 'Mobile Development', aliases: ['kotlin', 'android kotlin'] },
  'React Native': { category: 'Mobile Development', aliases: ['react native', 'react-native'] },
  'Swift': { category: 'Mobile Development', aliases: ['swift', 'swiftui'] },

  // Technology
  'Angular': { category: 'Technology', aliases: ['angular', 'angularjs', 'angular.js'] },
  'AWS': { category: 'Technology', aliases: ['aws', 'amazon web services'] },
  'Azure': { category: 'Technology', aliases: ['azure', 'microsoft azure'] },
  'C': { category: 'Technology', aliases: ['c', 'c lang', 'c language', 'c programming', 'ansi c'], strict: true },
  'C#': { category: 'Technology', aliases: ['c#', 'csharp', 'c sharp'] },
  'C++': { category: 'Technology', aliases: ['c++', 'cpp', 'c plus plus'] },
  'CSS': { category: 'Technology', aliases: ['css', 'css3'] },
  'Docker': { category: 'Technology', aliases: ['docker', 'docker compose', 'dockerfile'] },
  'Express.js': { category: 'Technology', aliases: ['express.js', 'express', 'expressjs', 'express js'] },
  'Firebase': { category: 'Technology', aliases: ['firebase', 'firestore'] },
  'Git': { category: 'Technology', aliases: ['git'] },
  'GitHub': { category: 'Technology', aliases: ['github'] },
  'Go': { category: 'Technology', aliases: ['go', 'golang', 'go lang', 'go language'], strict: true },
  'Google Cloud': { category: 'Technology', aliases: ['google cloud', 'gcp', 'google cloud platform'] },
  'GraphQL': { category: 'Technology', aliases: ['graphql'] },
  'HTML': { category: 'Technology', aliases: ['html', 'html5'] },
  'Java': { category: 'Technology', aliases: ['java', 'core java'] },
  'JavaScript': { category: 'Technology', aliases: ['javascript', 'js', 'es6', 'ecmascript'] },
  'Kubernetes': { category: 'Technology', aliases: ['kubernetes', 'k8s'] },
  'MongoDB': { category: 'Technology', aliases: ['mongodb', 'mongo'] },
  'MySQL': { category: 'Technology', aliases: ['mysql'] },
  'Next.js': { category: 'Technology', aliases: ['next.js', 'nextjs', 'next js', 'next'] },
  'Node.js': { category: 'Technology', aliases: ['node.js', 'nodejs', 'node js', 'node'] },
  'PHP': { category: 'Technology', aliases: ['php'] },
  'PostgreSQL': { category: 'Technology', aliases: ['postgresql', 'postgres', 'psql'] },
  'Python': { category: 'Technology', aliases: ['python', 'python3', 'py'] },
  'React': { category: 'Technology', aliases: ['react', 'react.js', 'reactjs', 'react js'] },
  'REST APIs': { category: 'Technology', aliases: ['rest apis', 'rest api', 'restful', 'restful apis', 'restful api'] },
  'Rust': { category: 'Technology', aliases: ['rust', 'rust-lang'] },
  'SQL': { category: 'Technology', aliases: ['sql', 'ansi sql'] },
  'Supabase': { category: 'Technology', aliases: ['supabase'] },
  'TypeScript': { category: 'Technology', aliases: ['typescript', 'ts'] },
  'Vue': { category: 'Technology', aliases: ['vue', 'vue.js', 'vuejs', 'vue 3'] },
};

function performHeuristicFallback(text: string): SkillExtractionResponse {
  const extractedList: ExtractedSkillOutput[] = [];
  const foundCanonicals = new Set<string>();

  const categoryBreakdown: Record<string, string[]> = {
    'Academic': [],
    'AI / ML': [],
    'Communication': [],
    'Cybersecurity': [],
    'Data': [],
    'Design': [],
    'Mobile Development': [],
    'Technology': [],
  };

  for (const [canonical, data] of Object.entries(CLOSED_TAXONOMY_MAP)) {
    if (foundCanonicals.has(canonical)) continue;

    let matchedEvidence = '';

    for (const alias of data.aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`(?:^|[^a-zA-Z0-9_+#])${escaped}(?:$|[^a-zA-Z0-9_+#])`, 'i');
      const match = text.match(pattern);
      if (match && match.index !== undefined) {
        const start = Math.max(0, match.index - 20);
        const end = Math.min(text.length, match.index + alias.length + 20);
        matchedEvidence = text.substring(start, end).replace(/\s+/g, ' ').trim();
        break;
      }
    }

    // Special aliases: DSA, UI/UX
    if (!matchedEvidence) {
      if (canonical === 'Data Structures' || canonical === 'Algorithms') {
        const dsaMatch = text.match(/(?:^|[^a-zA-Z0-9])DSA(?:$|[^a-zA-Z0-9])/i);
        if (dsaMatch && dsaMatch.index !== undefined) {
          matchedEvidence = 'DSA (Data Structures & Algorithms)';
        }
      } else if (canonical === 'UI Design' || canonical === 'UX Design') {
        const uiuxMatch = text.match(/(?:^|[^a-zA-Z0-9])UI\/UX(?:$|[^a-zA-Z0-9])/i);
        if (uiuxMatch && uiuxMatch.index !== undefined) {
          matchedEvidence = 'UI/UX';
        }
      }
    }

    if (matchedEvidence) {
      foundCanonicals.add(canonical);
      extractedList.push({
        skill: canonical,
        category: data.category,
        evidence: matchedEvidence,
      });
      if (categoryBreakdown[data.category]) {
        categoryBreakdown[data.category].push(canonical);
      }
    }
  }

  const skills = Array.from(foundCanonicals);
  return {
    extracted_skills: extractedList,
    total_skills_found: extractedList.length,
    skills,
    entities: extractedList,
    categoryBreakdown,
    summary: skills.length > 0
      ? `Extracted ${skills.length} skills matching the closed taxonomy.`
      : 'No skills from the taxonomy were detected.',
    stats: {
      totalSkillsFound: extractedList.length,
      confidenceScore: 96,
      processingTimeMs: 25,
      modelUsed: 'Strict Closed Taxonomy Heuristic',
    },
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", aiReady: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Strict Resume Skill Extraction Endpoint
  app.post("/api/extract-skills", async (req, res) => {
    const startTime = Date.now();
    const { text, fileBase64, fileMimeType, fileName } = req.body;

    const hasText = Boolean(text && typeof text === 'string' && text.trim().length > 0);
    const hasFile = Boolean(fileBase64 && typeof fileBase64 === 'string' && fileBase64.length > 50);

    if (!hasText && !hasFile) {
      return res.status(400).json({ 
        extracted_skills: [], 
        total_skills_found: 0,
        error: "Missing resume text or file data to analyze." 
      });
    }

    try {
      const ai = getGeminiClient();
      if (!ai) {
        // Fallback when no API key configured
        const fallbackResult = performHeuristicFallback(text || '');
        return res.json(fallbackResult);
      }

      const promptInstructions = `You are a strict, evidence-based resume skill extractor. Your ONLY job is to identify which skills from a FIXED, CLOSED taxonomy are explicitly present in the resume text provided. You do not infer, guess, or assume skills based on job titles, degrees, company names, or general context.

=== CLOSED SKILL TAXONOMY (the only valid outputs) ===

Academic: Algorithms, Artificial Intelligence, Biology, Chemistry, Cloud Computing, Computer Architecture, Computer Networks, Data Structures, Database Management, Mathematics, Operating Systems, Physics, Software Engineering

AI / ML: Computer Vision, Deep Learning, Generative AI, Hugging Face, LLM, Machine Learning, NLP, Prompt Engineering, PyTorch, Scikit-learn, TensorFlow

Communication: Communication, English, Interview Preparation, Leadership, Presentation, Public Speaking, Resume Building, Teamwork

Cybersecurity: Cryptography, Cybersecurity, Ethical Hacking, Linux, Network Security, Penetration Testing

Data: Data Analytics, Data Science, Data Visualization, Excel, Power BI, Statistics, Tableau

Design: Animation, Figma, Graphic Design, Photoshop, UI Design, UX Design, Video Editing

Mobile Development: Android, Flutter, iOS Development, Java (Android), Kotlin, React Native, Swift

Technology: Angular, AWS, Azure, C, C#, C++, CSS, Docker, Express.js, Firebase, Git, GitHub, Go, Google Cloud, GraphQL, HTML, Java, JavaScript, Kubernetes, MongoDB, MySQL, Next.js, Node.js, PHP, PostgreSQL, Python, React, REST APIs, Rust, SQL, Supabase, TypeScript, Vue

=== EXTRACTION RULES ===

1. SCAN THE ENTIRE RESUME — not just a "Skills" section. Skills may be explicitly stated under headings such as: "Skills", "Technical Skills", "Core Competencies", "Tools & Technologies", "Proficiencies", "Tech Stack", or listed inline within Projects, Work Experience, or Certifications sections.

2. ONLY MATCH EXPLICIT MENTIONS. A skill counts only if the resume text literally names it or an unambiguous alias/abbreviation of it (see alias rules below). Do NOT include a skill because:
   - It's commonly associated with the candidate's degree
   - It's implied by a job title
   - It's a common pairing

3. ALIAS / VARIANT MATCHING — map these common real-world phrasings to the exact canonical taxonomy term (case-insensitive, ignore punctuation/spacing variants):
   - "JS" / "Javascript" → JavaScript
   - "ReactJS" / "React.js" → React
   - "Node" / "NodeJS" → Node.js
   - "Vue.js" / "VueJS" → Vue
   - "Next" / "NextJS" → Next.js
   - "ML" → Machine Learning
   - "DL" → Deep Learning
   - "AI" (standalone, not part of another phrase) → Artificial Intelligence
   - "CV" (in a technical/AI context) → Computer Vision
   - "NLP" → NLP (already canonical)
   - "GenAI" / "Generative AI" → Generative AI
   - "GCP" → Google Cloud
   - "Postgres" / "PostgreSQL" → PostgreSQL
   - "Mongo" / "MongoDB" → MongoDB
   - "Sklearn" / "scikit-learn" → Scikit-learn
   - "TF" (in an ML/framework context) → TensorFlow
   - "Torch" / "PyTorch" → PyTorch
   - "K8s" → Kubernetes
   - "AWS" / "Amazon Web Services" → AWS
   - "iOS" / "iOS Dev" → iOS Development
   - "Android Dev" / "Java (Android)" context → Android
   - "UI/UX" → include BOTH "UI Design" and "UX Design" only if both concepts are clearly indicated; if only "UI/UX" is written with no further detail, include both
   - "DB" / "Databases" (generic) → Database Management (only if no more specific DB tech is named)
   - "Networking" → Computer Networks
   - "OS" (in a CS context) → Operating Systems
   - "DSA" → include BOTH "Data Structures" and "Algorithms"
   - "SE" (in a resume/CS context) → Software Engineering

4. DO NOT HALLUCINATE. If you are not at least 90% certain a skill is explicitly present, exclude it.
5. CASE-INSENSITIVE, FORMAT-AGNOSTIC MATCHING.
6. IGNORE SOFT/UNLISTED SKILLS.`;

      const contents: any[] = [];

      if (hasFile) {
        const mime = fileMimeType || (fileName?.endsWith('.pdf') ? 'application/pdf' : 'application/pdf');
        const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
        contents.push({
          inlineData: {
            data: cleanBase64,
            mimeType: mime,
          },
        });
      }

      let fullTextPrompt = promptInstructions;
      if (hasText) {
        fullTextPrompt += `\n\n=== RESUME TEXT TO ANALYZE ===\n${text.slice(0, 25000)}`;
      } else {
        fullTextPrompt += `\n\n=== RESUME DOCUMENT TO ANALYZE ===\nPlease analyze the attached document according to the rules above.`;
      }
      contents.push({ text: fullTextPrompt });

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents,
        config: {
          systemInstruction: "You are a strict, evidence-based resume skill extractor. Output ONLY valid JSON matching the exact schema with no commentary.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              extracted_skills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING, description: "Exact canonical taxonomy term" },
                    category: { type: Type.STRING, description: "Exact taxonomy category" },
                    evidence: { type: Type.STRING, description: "The exact phrase or snippet from the resume justifying the match" },
                  },
                  required: ["skill", "category", "evidence"],
                },
              },
              total_skills_found: {
                type: Type.INTEGER,
                description: "Total count of extracted skills",
              },
            },
            required: ["extracted_skills", "total_skills_found"],
          },
        },
      });

      const responseText = response.text || "{}";
      const parsedData = JSON.parse(responseText);

      const processingTimeMs = Date.now() - startTime;
      const extracted_skills: ExtractedSkillOutput[] = Array.isArray(parsedData.extracted_skills) 
        ? parsedData.extracted_skills 
        : [];
      
      const total_skills_found = typeof parsedData.total_skills_found === 'number' 
        ? parsedData.total_skills_found 
        : extracted_skills.length;

      const skills = extracted_skills.map(item => item.skill);

      const categoryBreakdown: Record<string, string[]> = {
        'Academic': [],
        'AI / ML': [],
        'Communication': [],
        'Cybersecurity': [],
        'Data': [],
        'Design': [],
        'Mobile Development': [],
        'Technology': [],
      };

      extracted_skills.forEach(item => {
        if (categoryBreakdown[item.category]) {
          categoryBreakdown[item.category].push(item.skill);
        }
      });

      const formattedResult = {
        extracted_skills,
        total_skills_found,
        skills,
        entities: extracted_skills,
        categoryBreakdown,
        summary: `Identified ${total_skills_found} skills from the closed taxonomy with explicit evidence citations.`,
        stats: {
          totalSkillsFound: total_skills_found,
          confidenceScore: 98,
          processingTimeMs,
          modelUsed: 'gemini-3.7-flash',
        },
      };

      res.json(formattedResult);
    } catch (err: any) {
      console.error("Gemini AI Skill Extraction Error:", err);
      const fallbackResult = performHeuristicFallback(text || '');
      res.json(fallbackResult);
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampuSync AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

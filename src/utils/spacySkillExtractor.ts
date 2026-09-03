/**
 * Resume Skill Analyzer NLP Engine
 * High-precision rule-based phrase matcher and canonical entity gazetteer.
 * Simulates spaCy's EntityRuler & PhraseMatcher pipeline (en_core_web_sm)
 * running client-side with 0 external API quotas.
 */

export interface SkillDefinition {
  canonical: string;
  category: SkillCategory;
  aliases: string[];
  // If true, requires strict contextual punctuation/word boundary check (e.g. 'C', 'R', 'Go')
  strictBoundary?: boolean;
}

export type SkillCategory = 
  | 'Programming Languages'
  | 'Web & UI Frameworks'
  | 'Backend & Architecture'
  | 'Databases & Storage'
  | 'Cloud & DevOps'
  | 'AI, ML & Data Science'
  | 'Core CS & Engineering'
  | 'Embedded & Hardware'
  | 'Testing & Tooling';

export interface ExtractedSkillEntity {
  skill: string;
  category: SkillCategory;
  matchedText: string;
  confidence: number;
  occurrences: number;
}

export interface NLPAnalysisResult {
  skills: string[];
  entities: ExtractedSkillEntity[];
  categoryBreakdown: Record<SkillCategory, string[]>;
  stats: {
    totalTokens: number;
    entitiesFound: number;
    scanTimeMs: number;
    confidenceScore: number;
  };
}

export const SKILL_TAXONOMY: SkillDefinition[] = [
  // --- Programming Languages ---
  {
    canonical: 'Python',
    category: 'Programming Languages',
    aliases: ['python', 'python3', 'python2', 'py', 'cpython', 'pypy'],
  },
  {
    canonical: 'Java',
    category: 'Programming Languages',
    aliases: ['java', 'jdk', 'jre', 'core java', 'java 8', 'java 11', 'java 17', 'java 21'],
  },
  {
    canonical: 'C++',
    category: 'Programming Languages',
    aliases: ['c++', 'cpp', 'c plus plus', 'c/c++', 'modern c++', 'c++11', 'c++14', 'c++17', 'c++20'],
  },
  {
    canonical: 'C',
    category: 'Programming Languages',
    aliases: ['c language', 'ansi c', 'c programming', 'c lang'],
    strictBoundary: true,
  },
  {
    canonical: 'C#',
    category: 'Programming Languages',
    aliases: ['c#', 'csharp', 'c sharp', 'c-sharp'],
  },
  {
    canonical: 'JavaScript',
    category: 'Programming Languages',
    aliases: ['javascript', 'js', 'es6', 'es7', 'es8', 'ecmascript', 'vanilla js'],
  },
  {
    canonical: 'TypeScript',
    category: 'Programming Languages',
    aliases: ['typescript', 'ts'],
  },
  {
    canonical: 'Go',
    category: 'Programming Languages',
    aliases: ['golang', 'go language', 'go programming', 'go lang'],
    strictBoundary: true,
  },
  {
    canonical: 'Rust',
    category: 'Programming Languages',
    aliases: ['rust', 'rustlang', 'rust-lang'],
  },
  {
    canonical: 'Kotlin',
    category: 'Programming Languages',
    aliases: ['kotlin', 'android kotlin'],
  },
  {
    canonical: 'Swift',
    category: 'Programming Languages',
    aliases: ['swift', 'swiftui', 'ios swift'],
  },
  {
    canonical: 'PHP',
    category: 'Programming Languages',
    aliases: ['php', 'php7', 'php8', 'lamp'],
  },
  {
    canonical: 'Ruby',
    category: 'Programming Languages',
    aliases: ['ruby', 'ruby on rails', 'ror'],
  },
  {
    canonical: 'SQL',
    category: 'Programming Languages',
    aliases: ['sql', 't-sql', 'pl/sql', 'plsql', 'ansi sql', 'structured query language'],
  },
  {
    canonical: 'Shell / Bash',
    category: 'Programming Languages',
    aliases: ['bash', 'shell script', 'shell scripting', 'zsh', 'sh', 'powershell', 'shell'],
  },
  {
    canonical: 'R',
    category: 'Programming Languages',
    aliases: ['r language', 'r programming', 'r-project', 'r lang'],
    strictBoundary: true,
  },
  {
    canonical: 'Dart',
    category: 'Programming Languages',
    aliases: ['dart', 'dartlang'],
  },
  {
    canonical: 'Scala',
    category: 'Programming Languages',
    aliases: ['scala'],
  },
  {
    canonical: 'Solidity',
    category: 'Programming Languages',
    aliases: ['solidity', 'smart contracts', 'web3'],
  },

  // --- Web & UI Frameworks ---
  {
    canonical: 'React',
    category: 'Web & UI Frameworks',
    aliases: ['react', 'reactjs', 'react.js', 'react native', 'react-dom'],
  },
  {
    canonical: 'Next.js',
    category: 'Web & UI Frameworks',
    aliases: ['next.js', 'nextjs', 'next js', 'next 14', 'next 13', 'next 15'],
  },
  {
    canonical: 'Vue.js',
    category: 'Web & UI Frameworks',
    aliases: ['vue', 'vue.js', 'vuejs', 'vue 3', 'nuxt', 'nuxtjs', 'nuxt.js'],
  },
  {
    canonical: 'Angular',
    category: 'Web & UI Frameworks',
    aliases: ['angular', 'angularjs', 'angular 2+', 'angular 14', 'angular 16', 'angular 17'],
  },
  {
    canonical: 'Svelte',
    category: 'Web & UI Frameworks',
    aliases: ['svelte', 'sveltekit', 'svelte.js'],
  },
  {
    canonical: 'Tailwind CSS',
    category: 'Web & UI Frameworks',
    aliases: ['tailwind', 'tailwindcss', 'tailwind css'],
  },
  {
    canonical: 'HTML5',
    category: 'Web & UI Frameworks',
    aliases: ['html', 'html5', 'semantic html'],
  },
  {
    canonical: 'CSS3',
    category: 'Web & UI Frameworks',
    aliases: ['css', 'css3', 'sass', 'scss', 'less', 'flexbox', 'css grid'],
  },
  {
    canonical: 'Redux',
    category: 'Web & UI Frameworks',
    aliases: ['redux', 'redux toolkit', 'rtk', 'zustand', 'mobx', 'recoil'],
  },
  {
    canonical: 'Bootstrap',
    category: 'Web & UI Frameworks',
    aliases: ['bootstrap', 'bootstrap 5', 'bootstrap 4'],
  },
  {
    canonical: 'Flutter',
    category: 'Web & UI Frameworks',
    aliases: ['flutter', 'flutter sdk', 'flutter mobile'],
  },

  // --- Backend & Architecture ---
  {
    canonical: 'Node.js',
    category: 'Backend & Architecture',
    aliases: ['node.js', 'nodejs', 'node js', 'node'],
  },
  {
    canonical: 'Express',
    category: 'Backend & Architecture',
    aliases: ['express', 'express.js', 'expressjs'],
  },
  {
    canonical: 'Django',
    category: 'Backend & Architecture',
    aliases: ['django', 'django rest framework', 'drf'],
  },
  {
    canonical: 'FastAPI',
    category: 'Backend & Architecture',
    aliases: ['fastapi', 'fast api', 'uvicorn', 'starlette'],
  },
  {
    canonical: 'Flask',
    category: 'Backend & Architecture',
    aliases: ['flask', 'flask-restful'],
  },
  {
    canonical: 'Spring Boot',
    category: 'Backend & Architecture',
    aliases: ['spring boot', 'spring framework', 'springboot', 'spring mvc', 'spring cloud', 'hibernate', 'spring'],
  },
  {
    canonical: '.NET / ASP.NET',
    category: 'Backend & Architecture',
    aliases: ['.net', '.net core', 'asp.net', 'asp.net core', 'dotnet', 'entity framework', 'wpf', 'c#.net'],
  },
  {
    canonical: 'GraphQL',
    category: 'Backend & Architecture',
    aliases: ['graphql', 'apollo', 'apollo client', 'relay', 'graphql api'],
  },
  {
    canonical: 'REST API',
    category: 'Backend & Architecture',
    aliases: ['rest api', 'rest apis', 'restful', 'restful api', 'restful apis', 'restful web services', 'rest web services', 'rest services', 'rest'],
  },
  {
    canonical: 'Microservices',
    category: 'Backend & Architecture',
    aliases: ['microservices', 'microservice', 'micro-services', 'soa', 'service-oriented architecture'],
  },
  {
    canonical: 'gRPC',
    category: 'Backend & Architecture',
    aliases: ['grpc', 'protobuf', 'protocol buffers'],
  },
  {
    canonical: 'Kafka',
    category: 'Backend & Architecture',
    aliases: ['kafka', 'apache kafka', 'event-driven architecture', 'event streaming'],
  },
  {
    canonical: 'RabbitMQ',
    category: 'Backend & Architecture',
    aliases: ['rabbitmq', 'amqp', 'activemq', 'message queue', 'celery'],
  },
  {
    canonical: 'NestJS',
    category: 'Backend & Architecture',
    aliases: ['nestjs', 'nest.js', 'nest js'],
  },

  // --- Databases & Storage ---
  {
    canonical: 'PostgreSQL',
    category: 'Databases & Storage',
    aliases: ['postgresql', 'postgres', 'psql', 'pgadmin'],
  },
  {
    canonical: 'MySQL',
    category: 'Databases & Storage',
    aliases: ['mysql', 'mariadb', 'mysql server'],
  },
  {
    canonical: 'MongoDB',
    category: 'Databases & Storage',
    aliases: ['mongodb', 'mongo', 'mongoose', 'nosql mongodb', 'nosql'],
  },
  {
    canonical: 'Redis',
    category: 'Databases & Storage',
    aliases: ['redis', 'redis cache', 'in-memory database', 'valkey'],
  },
  {
    canonical: 'SQLite',
    category: 'Databases & Storage',
    aliases: ['sqlite', 'sqlite3'],
  },
  {
    canonical: 'Cassandra',
    category: 'Databases & Storage',
    aliases: ['cassandra', 'apache cassandra'],
  },
  {
    canonical: 'Elasticsearch',
    category: 'Databases & Storage',
    aliases: ['elasticsearch', 'elk stack', 'elk', 'opensearch', 'kibana', 'logstash'],
  },
  {
    canonical: 'DynamoDB',
    category: 'Databases & Storage',
    aliases: ['dynamodb', 'aws dynamodb'],
  },
  {
    canonical: 'Oracle DB',
    category: 'Databases & Storage',
    aliases: ['oracle db', 'oracle database', 'oracle sql', 'pl/sql oracle'],
  },
  {
    canonical: 'Firebase',
    category: 'Databases & Storage',
    aliases: ['firebase', 'firestore', 'firebase realtime database', 'supabase'],
  },

  // --- Cloud & DevOps ---
  {
    canonical: 'Docker',
    category: 'Cloud & DevOps',
    aliases: ['docker', 'dockerfile', 'docker-compose', 'containerization', 'containers'],
  },
  {
    canonical: 'Kubernetes',
    category: 'Cloud & DevOps',
    aliases: ['kubernetes', 'k8s', 'helm', 'kubectl', 'k8s cluster'],
  },
  {
    canonical: 'AWS',
    category: 'Cloud & DevOps',
    aliases: ['aws', 'amazon web services', 'aws ec2', 's3', 'aws lambda', 'ecs', 'eks', 'cloudwatch', 'iam', 'cloudfront'],
  },
  {
    canonical: 'GCP',
    category: 'Cloud & DevOps',
    aliases: ['gcp', 'google cloud', 'google cloud platform', 'bigquery', 'cloud run', 'gke', 'cloud functions', 'app engine'],
  },
  {
    canonical: 'Azure',
    category: 'Cloud & DevOps',
    aliases: ['azure', 'microsoft azure', 'azure devops', 'azure vm', 'azure functions'],
  },
  {
    canonical: 'CI/CD',
    category: 'Cloud & DevOps',
    aliases: ['ci/cd', 'cicd', 'continuous integration', 'continuous deployment', 'github actions', 'gitlab ci', 'jenkins', 'circleci', 'argo cd'],
  },
  {
    canonical: 'Linux',
    category: 'Cloud & DevOps',
    aliases: ['linux', 'ubuntu', 'debian', 'centos', 'redhat', 'rhel', 'unix', 'posix'],
  },
  {
    canonical: 'Git',
    category: 'Cloud & DevOps',
    aliases: ['git', 'github', 'gitlab', 'bitbucket', 'version control'],
  },
  {
    canonical: 'Terraform',
    category: 'Cloud & DevOps',
    aliases: ['terraform', 'iac', 'infrastructure as code', 'ansible', 'pulumi'],
  },
  {
    canonical: 'Nginx',
    category: 'Cloud & DevOps',
    aliases: ['nginx', 'reverse proxy', 'apache http server'],
  },

  // --- AI, ML & Data Science ---
  {
    canonical: 'Machine Learning',
    category: 'AI, ML & Data Science',
    aliases: ['machine learning', 'ml', 'supervised learning', 'unsupervised learning', 'reinforcement learning', 'xgboost', 'random forest', 'regression', 'classification'],
  },
  {
    canonical: 'Deep Learning',
    category: 'AI, ML & Data Science',
    aliases: ['deep learning', 'dl', 'neural networks', 'ann', 'cnn', 'rnn', 'lstm', 'transformers'],
  },
  {
    canonical: 'PyTorch',
    category: 'AI, ML & Data Science',
    aliases: ['pytorch', 'torch', 'torchvision', 'torchaudio'],
  },
  {
    canonical: 'TensorFlow',
    category: 'AI, ML & Data Science',
    aliases: ['tensorflow', 'tf', 'keras'],
  },
  {
    canonical: 'NLP',
    category: 'AI, ML & Data Science',
    aliases: ['nlp', 'natural language processing', 'text analytics', 'tokenization', 'bert', 'gpt', 'nltk', 'word2vec', 'tf-idf'],
  },
  {
    canonical: 'spaCy',
    category: 'AI, ML & Data Science',
    aliases: ['spacy', 'spacy nlp', 'en_core_web_sm', 'spacy pipeline', 'entity ruler', 'phrasematcher'],
  },
  {
    canonical: 'Generative AI / LLMs',
    category: 'AI, ML & Data Science',
    aliases: ['generative ai', 'genai', 'llm', 'llms', 'large language models', 'langchain', 'llamaindex', 'rag', 'retrieval augmented generation', 'openai', 'gemini', 'hugging face', 'prompt engineering', 'fine-tuning'],
  },
  {
    canonical: 'Computer Vision',
    category: 'AI, ML & Data Science',
    aliases: ['computer vision', 'opencv', 'cv', 'yolo', 'object detection', 'image segmentation', 'image processing'],
  },
  {
    canonical: 'Pandas',
    category: 'AI, ML & Data Science',
    aliases: ['pandas', 'dataframes', 'data manipulation'],
  },
  {
    canonical: 'NumPy',
    category: 'AI, ML & Data Science',
    aliases: ['numpy', 'numerical computing', 'scipy'],
  },
  {
    canonical: 'Scikit-Learn',
    category: 'AI, ML & Data Science',
    aliases: ['scikit-learn', 'sklearn', 'scikit learn'],
  },
  {
    canonical: 'Data Analytics',
    category: 'AI, ML & Data Science',
    aliases: ['data analytics', 'data analysis', 'power bi', 'tableau', 'excel', 'data visualization', 'eda'],
  },

  // --- Core CS & Engineering ---
  {
    canonical: 'Data Structures',
    category: 'Core CS & Engineering',
    aliases: ['data structures', 'dsa', 'data structure', 'trees', 'graphs', 'linked list', 'heaps', 'hash maps'],
  },
  {
    canonical: 'Algorithms',
    category: 'Core CS & Engineering',
    aliases: ['algorithms', 'algorithm', 'dynamic programming', 'greedy algorithms', 'divide and conquer', 'sorting algorithms', 'graph algorithms', 'leetcode'],
  },
  {
    canonical: 'System Design',
    category: 'Core CS & Engineering',
    aliases: ['system design', 'hld', 'lld', 'high level design', 'low level design', 'scalability', 'load balancing', 'caching strategies', 'rate limiting'],
  },
  {
    canonical: 'Distributed Systems',
    category: 'Core CS & Engineering',
    aliases: ['distributed systems', 'distributed computing', 'consensus algorithms', 'cap theorem', 'raft', 'paxos'],
  },
  {
    canonical: 'Object-Oriented Programming (OOP)',
    category: 'Core CS & Engineering',
    aliases: ['oop', 'oops', 'object-oriented programming', 'object oriented programming', 'solid principles', 'design patterns'],
  },
  {
    canonical: 'Operating Systems',
    category: 'Core CS & Engineering',
    aliases: ['operating systems', 'operating system', 'os concepts', 'concurrency', 'multithreading', 'deadlocks', 'memory management', 'process scheduling', 'virtual memory'],
  },
  {
    canonical: 'Computer Networks',
    category: 'Core CS & Engineering',
    aliases: ['computer networks', 'networking', 'computer network', 'tcp/ip', 'udp', 'http', 'https', 'websockets', 'dns', 'osi model', 'socket programming'],
  },
  {
    canonical: 'DBMS',
    category: 'Core CS & Engineering',
    aliases: ['dbms', 'rdbms', 'database management systems', 'database management system', 'acid properties', 'indexing', 'query optimization', 'database normalization', 'transactions'],
  },
  {
    canonical: 'Cybersecurity',
    category: 'Core CS & Engineering',
    aliases: ['cybersecurity', 'information security', 'infosec', 'owasp', 'penetration testing', 'ethical hacking', 'cryptography', 'auth0', 'oauth2', 'jwt', 'ssl/tls'],
  },

  // --- Embedded & Hardware ---
  {
    canonical: 'Embedded C',
    category: 'Embedded & Hardware',
    aliases: ['embedded c', 'embedded systems', 'microcontrollers', 'arm cortex', 'stm32', '8051', 'avr', 'pic'],
  },
  {
    canonical: 'Verilog',
    category: 'Embedded & Hardware',
    aliases: ['verilog', 'systemverilog', 'vhdl', 'fpga', 'rtl design', 'vlsi', 'digital design', 'asic'],
  },
  {
    canonical: 'MATLAB',
    category: 'Embedded & Hardware',
    aliases: ['matlab', 'simulink', 'signal processing', 'control systems'],
  },
  {
    canonical: 'IoT',
    category: 'Embedded & Hardware',
    aliases: ['iot', 'internet of things', 'esp32', 'esp8266', 'arduino', 'raspberry pi', 'mqtt', 'sensors'],
  },
  {
    canonical: 'RTOS',
    category: 'Embedded & Hardware',
    aliases: ['rtos', 'freertos', 'real-time operating system', 'embedded rtos'],
  },
  {
    canonical: 'SolidWorks',
    category: 'Embedded & Hardware',
    aliases: ['solidworks', '3d modeling', 'cad design', 'parametric modeling'],
  },
  {
    canonical: 'AutoCAD',
    category: 'Embedded & Hardware',
    aliases: ['autocad', '2d drafting', 'engineering drawing'],
  },
  {
    canonical: 'ANSYS',
    category: 'Embedded & Hardware',
    aliases: ['ansys', 'fea', 'finite element analysis', 'cfd', 'computational fluid dynamics'],
  },
  {
    canonical: 'Robotics',
    category: 'Embedded & Hardware',
    aliases: ['robotics', 'ros', 'robot operating system', 'kinematics', 'autonomous robots', 'slam'],
  },

  // --- Testing & Tooling ---
  {
    canonical: 'Testing / QA',
    category: 'Testing & Tooling',
    aliases: ['unit testing', 'integration testing', 'jest', 'cypress', 'selenium', 'playwright', 'pytest', 'junit', 'mocha', 'chai', 'tdd', 'test automation', 'testing', 'qa'],
  },
  {
    canonical: 'Postman',
    category: 'Testing & Tooling',
    aliases: ['postman', 'swagger', 'openapi', 'api testing'],
  },
];

// Precomputed full flat list of unique canonical skills
export const SKILL_GAZETTEER = Array.from(new Set(SKILL_TAXONOMY.map(s => s.canonical)));

/**
 * Escapes regex special characters safely
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Boundary check helper matching spaCy token patterns.
 * Uses zero-width lookbehind and lookahead to avoid consuming adjacent punctuation/delimiters.
 */
function buildPatternForAlias(alias: string, strictBoundary = false): RegExp {
  const escaped = escapeRegex(alias);

  // If alias contains special characters (+, #, ., /, -)
  const hasSpecialChars = /[\+\#\.\/\-]/.test(alias);

  if (hasSpecialChars) {
    // Zero-width boundary: preceded by non-alphanumeric or start, followed by non-alphanumeric or end
    return new RegExp(`(?<=^|[^a-zA-Z0-9_])(${escaped})(?=$|[^a-zA-Z0-9_])`, 'gi');
  }

  if (strictBoundary || alias.length <= 2) {
    // Strict isolation for short tokens like 'C', 'R', 'Go', 'JS', 'TS', 'OS', 'ML', 'DL'
    return new RegExp(`(?<=^|[\\s,;:()\\[\\]{}"'\\/\\|•*\\-\\n\\r])(${escaped})(?=$|[\\s,;:()\\[\\]{}"'\\/\\|•*\\-\\n\\r])`, 'gi');
  }

  // Standard word boundary for multi-letter keywords
  return new RegExp(`\\b(${escaped})\\b`, 'gi');
}

/**
 * Executes a spaCy EntityRuler + PhraseMatcher pipeline locally.
 * Tokenizes text, matches against canonical Skill Taxonomy, normalizes aliases,
 * computes confidence, occurrences, and category breakdowns.
 */
export function parseResumeSkillsNLP(rawText: string): NLPAnalysisResult {
  const startTime = performance.now();
  if (!rawText || !rawText.trim()) {
    return {
      skills: [],
      entities: [],
      categoryBreakdown: {
        'Programming Languages': [],
        'Web & UI Frameworks': [],
        'Backend & Architecture': [],
        'Databases & Storage': [],
        'Cloud & DevOps': [],
        'AI, ML & Data Science': [],
        'Core CS & Engineering': [],
        'Embedded & Hardware': [],
        'Testing & Tooling': [],
      },
      stats: {
        totalTokens: 0,
        entitiesFound: 0,
        scanTimeMs: 0,
        confidenceScore: 100,
      },
    };
  }

  const cleanText = rawText.replace(/\r\n/g, '\n');
  const tokens = cleanText.split(/[\s,;|/()[\]{}:•\n\r]+/).filter(t => t.trim().length > 0);
  const totalTokens = tokens.length;

  const foundEntitiesMap = new Map<string, ExtractedSkillEntity>();

  SKILL_TAXONOMY.forEach(def => {
    let totalOccurrences = 0;
    let bestMatchedAlias = '';

    // Check canonical name first
    const canonicalRegex = buildPatternForAlias(def.canonical, def.strictBoundary);
    const canonicalMatches = cleanText.match(canonicalRegex);
    if (canonicalMatches && canonicalMatches.length > 0) {
      totalOccurrences += canonicalMatches.length;
      bestMatchedAlias = def.canonical;
    }

    // Check aliases
    def.aliases.forEach(alias => {
      // Don't duplicate canonical checks
      if (alias.toLowerCase() === def.canonical.toLowerCase() && totalOccurrences > 0) return;

      const aliasRegex = buildPatternForAlias(alias, def.strictBoundary);
      const matches = cleanText.match(aliasRegex);
      if (matches && matches.length > 0) {
        totalOccurrences += matches.length;
        if (!bestMatchedAlias) {
          bestMatchedAlias = alias;
        }
      }
    });

    if (totalOccurrences > 0) {
      // Base confidence calculation
      const confidence = Math.min(99, Math.round(90 + Math.min(totalOccurrences * 3, 9)));
      foundEntitiesMap.set(def.canonical, {
        skill: def.canonical,
        category: def.category,
        matchedText: bestMatchedAlias || def.canonical,
        confidence,
        occurrences: totalOccurrences,
      });
    }
  });

  const entities = Array.from(foundEntitiesMap.values());
  const skills = entities.map(e => e.skill);

  // Group by category
  const categoryBreakdown: Record<SkillCategory, string[]> = {
    'Programming Languages': [],
    'Web & UI Frameworks': [],
    'Backend & Architecture': [],
    'Databases & Storage': [],
    'Cloud & DevOps': [],
    'AI, ML & Data Science': [],
    'Core CS & Engineering': [],
    'Embedded & Hardware': [],
    'Testing & Tooling': [],
  };

  entities.forEach(entity => {
    if (categoryBreakdown[entity.category]) {
      categoryBreakdown[entity.category].push(entity.skill);
    }
  });

  const endTime = performance.now();
  const scanTimeMs = Math.round((endTime - startTime) * 10) / 10;
  const confidenceScore = entities.length > 0 
    ? Math.round(entities.reduce((acc, curr) => acc + curr.confidence, 0) / entities.length)
    : 100;

  return {
    skills,
    entities,
    categoryBreakdown,
    stats: {
      totalTokens,
      entitiesFound: entities.length,
      scanTimeMs: Math.max(1, scanTimeMs),
      confidenceScore,
    },
  };
}

/**
 * Standard simple string[] parser for backward compatibility
 */
export function extractSkillsSimple(text: string): string[] {
  return parseResumeSkillsNLP(text).skills;
}


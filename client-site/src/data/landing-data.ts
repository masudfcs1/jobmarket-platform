export interface FallbackCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  color: string;
  questionCount: number;
  topicCount: number;
  hotTopics: string[];
}

export interface ExamTrack {
  name: string;
  bn: string;
  descEn: string;
  descBn: string;
  marks: string;
  negMark: string;
  badge: string;
  color: string;
  href: string;
}

export interface SyllabusSubject {
  nameEn: string;
  nameBn: string;
  marks: number;
  slug: string;
  color: string;
  topics: string;
}

export interface SyllabusTrack {
  id: string;
  labelEn: string;
  labelBn: string;
  totalMarks: number;
  durationEn: string;
  durationBn: string;
  negativeMark: string;
  subjects: SyllabusSubject[];
}

export interface SampleQuizQuestion {
  id: string;
  categoryEn: string;
  categoryBn: string;
  examTag: string;
  stemEn: string;
  stemBn: string;
  options: { key: string; en: string; bn: string }[];
  correctKey: string;
  explanationEn: string;
  explanationBn: string;
}

export interface FallbackExam {
  id: string;
  slug: string;
  titleEn: string;
  titleBn: string;
  examGroup: string;
  examType: string;
  status: 'LIVE' | 'SCHEDULED';
  durationMinutes: number;
  negativeMarkPerWrong: number;
  isPremium: boolean;
  _count: { questions: number; attempts: number };
}

export interface FallbackPlan {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
  priceBdt: number;
  durationDays: number;
  features: string[];
  isPopular: boolean;
}

export interface FallbackFaq {
  id: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
}

export const FALLBACK_CATEGORIES: FallbackCategory[] = [
  {
    id: 'cat-bangla',
    slug: 'bangla',
    nameEn: 'Bangla Language & Literature',
    nameBn: 'বাংলা ভাষা ও সাহিত্য',
    descriptionEn: 'Grammar, Charyapada, Medieval & Modern eras, Sandhi, Samas',
    descriptionBn: 'ব্যাকরণ, চর্যাপদ, মধ্য ও আধুনিক যুগ, সন্ধি, সমাস',
    color: '#0d9488',
    questionCount: 4200,
    topicCount: 28,
    hotTopics: ['সন্ধি ও সমাস', 'চর্যাপদ', 'রবীন্দ্রনাথ'],
  },
  {
    id: 'cat-english',
    slug: 'english',
    nameEn: 'English Language & Literature',
    nameBn: 'English Language & Literature',
    descriptionEn: 'Grammar, Vocabulary, Idioms, Voice, Narration & Periods',
    descriptionBn: 'গ্রামার, ভোকাবুলারি, ইডিয়মস ও ইংরেজি সাহিত্য',
    color: '#2563eb',
    questionCount: 4650,
    topicCount: 32,
    hotTopics: ['Prepositions', 'Shakespeare', 'Idioms'],
  },
  {
    id: 'cat-bd',
    slug: 'bangladesh-affairs',
    nameEn: 'Bangladesh Affairs',
    nameBn: 'বাংলাদেশ বিষয়াবলি',
    descriptionEn: 'Liberation War 1971, Economy, Culture, Agriculture & History',
    descriptionBn: 'মুক্তিযুদ্ধ, অর্থনীতি, সংস্কৃতি, কৃষি ও ইতিহাস',
    color: '#059669',
    questionCount: 3900,
    topicCount: 26,
    hotTopics: ['মুক্তিযুদ্ধ ১৯৭১', 'মেগা প্রকল্প', 'কৃষি'],
  },
  {
    id: 'cat-intl',
    slug: 'international-affairs',
    nameEn: 'International Affairs',
    nameBn: 'আন্তর্জাতিক বিষয়াবলি',
    descriptionEn: 'UN Agencies, Treaties, Geopolitics, Organizations & Summits',
    descriptionBn: 'জাতিসংঘ, চুক্তি, ভূ-রাজনীতি ও বৈশ্বিক সংস্থা',
    color: '#4f46e5',
    questionCount: 2950,
    topicCount: 22,
    hotTopics: ['UN & WTO', 'Treaties', 'COP Summits'],
  },
  {
    id: 'cat-science',
    slug: 'general-science',
    nameEn: 'General Science',
    nameBn: 'সাধারণ বিজ্ঞান',
    descriptionEn: 'Physics, Chemistry, Biology, Nutrition & Everyday Science',
    descriptionBn: 'পদার্থ, রসায়ন, জীববিজ্ঞান ও প্রাত্যহিক বিজ্ঞান',
    color: '#7c3aed',
    questionCount: 2400,
    topicCount: 20,
    hotTopics: ['Vitamins', 'Optics', 'Genetics'],
  },
  {
    id: 'cat-ict',
    slug: 'ict-computer',
    nameEn: 'ICT & Computer',
    nameBn: 'আইসিটি ও কম্পিউটার',
    descriptionEn: 'Networking, Database, Cybersecurity, OS, Hardware & AI',
    descriptionBn: 'নেটওয়ার্কিং, ডাটাবেস, সাইবার নিরাপত্তা ও AI',
    color: '#0284c7',
    questionCount: 1950,
    topicCount: 18,
    hotTopics: ['OSI Model', 'SQL & DBMS', 'Cybersecurity'],
  },
  {
    id: 'cat-math',
    slug: 'mathematics',
    nameEn: 'Mathematics',
    nameBn: 'গণিত',
    descriptionEn: 'Arithmetic, Algebra, Geometry, Trigonometry & Statistics',
    descriptionBn: 'পাটিগণিত, বীজগণিত, জ্যামিতি ও ত্রিকোণমিতি',
    color: '#ea580c',
    questionCount: 3100,
    topicCount: 24,
    hotTopics: ['Profit & Loss', 'Series', 'Triangles'],
  },
  {
    id: 'cat-mental',
    slug: 'mental-ability',
    nameEn: 'Mental Ability',
    nameBn: 'মানসিক দক্ষতা',
    descriptionEn: 'Logical Reasoning, Puzzles, Number Series & Spatial Aptitude',
    descriptionBn: 'যৌক্তিক বিশ্লেষণ, ধাঁধা ও সংখ্যা সিরিজ',
    color: '#db2777',
    questionCount: 1800,
    topicCount: 15,
    hotTopics: ['Blood Relation', 'Mirror Image', 'Coding'],
  },
  {
    id: 'cat-geo',
    slug: 'geography-environment',
    nameEn: 'Geography & Environment',
    nameBn: 'ভূগোল ও পরিবেশ',
    descriptionEn: 'Rivers, Climate Change, Biodiversity & Disaster Management',
    descriptionBn: 'নদ-নদী, জলবায়ু পরিবর্তন ও দুর্যোগ ব্যবস্থাপনা',
    color: '#16a34a',
    questionCount: 1450,
    topicCount: 14,
    hotTopics: ['নদ-নদী', 'বায়ুমণ্ডল', 'দুর্যোগ'],
  },
  {
    id: 'cat-ethics',
    slug: 'ethics-governance',
    nameEn: 'Ethics, Values & Governance',
    nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন',
    descriptionEn: 'Good Governance, Civic Values, Public Administration & Rights',
    descriptionBn: 'সুশাসন, মূল্যবোধ, নাগরিক অধিকার ও জনপ্রশাসন',
    color: '#ca8a04',
    questionCount: 1200,
    topicCount: 12,
    hotTopics: ['Good Governance', 'Values', 'Accountability'],
  },
  {
    id: 'cat-law',
    slug: 'constitution-law',
    nameEn: 'Constitution & Law',
    nameBn: 'সংবিধান ও আইন',
    descriptionEn: 'BD Constitution, Penal Code, CPC, CrPC, Evidence & Bar Council',
    descriptionBn: 'সংবিধান, দণ্ডবিধি, সিপিসি, সিআরপিসি ও বার কাউন্সিল',
    color: '#b91c1c',
    questionCount: 2300,
    topicCount: 19,
    hotTopics: ['অনুচ্ছেদসমূহ', 'Penal Code', 'CrPC'],
  },
  {
    id: 'cat-econ',
    slug: 'economics',
    nameEn: 'Economics',
    nameBn: 'অর্থনীতি',
    descriptionEn: 'Macro/Micro Economics, National Budget, Monetary Policy & Banking',
    descriptionBn: 'বাজেট, মুদ্রানীতি, জিডিপি ও ব্যাংকিং ব্যবস্থা',
    color: '#0f766e',
    questionCount: 1650,
    topicCount: 16,
    hotTopics: ['GDP & Inflation', 'Monetary Policy', 'Budget'],
  },
  {
    id: 'cat-gk',
    slug: 'general-knowledge',
    nameEn: 'General Knowledge',
    nameBn: 'সাধারণ জ্ঞান',
    descriptionEn: 'Awards, Sports, Inventions, Capitals, Books & Authors',
    descriptionBn: 'পুরস্কার, খেলাধুলা, আবিষ্কার ও রাজধানী',
    color: '#9333ea',
    questionCount: 2800,
    topicCount: 21,
    hotTopics: ['Nobel Prize', 'World Cup', 'Records'],
  },
  {
    id: 'cat-current',
    slug: 'current-affairs',
    nameEn: 'Current Affairs (2025–26)',
    nameBn: 'সাম্প্রতিক বিষয়াবলি (২০২৫–২৬)',
    descriptionEn: 'Latest national & global events, reforms, rankings & updates',
    descriptionBn: 'বাংলাদেশ ও বিশ্বের সাম্প্রতিক ঘটনা ও আপডেট',
    color: '#e11d48',
    questionCount: 1150,
    topicCount: 10,
    hotTopics: ['2026 Budget', 'Global Indices', 'Summits'],
  },
];

export const EXAM_TRACKS: ExamTrack[] = [
  {
    name: 'BCS Preliminary',
    bn: 'বিসিএস প্রিলিমিনারি',
    descEn: '47th BCS live sprints, full 200-mark model tests & subject drills',
    descBn: '৪৭তম বিসিএস লাইভ স্প্রিন্ট ও ২০০ নম্বরের মডেল টেস্ট',
    marks: '200 Marks',
    negMark: '-0.50',
    badge: 'Most Popular',
    color: 'from-teal-500 to-emerald-600',
    href: '/exams',
  },
  {
    name: 'Bank Recruitment',
    bn: 'ব্যাংক নিয়োগ',
    descEn: 'Bangladesh Bank AD, Sonali, Rupali & Combined Bank MCQ sets',
    descBn: 'বাংলাদেশ ব্যাংক এডি ও সমন্বিত ব্যাংক নিয়োগ প্রস্তুতি',
    marks: '100 Marks',
    negMark: '-0.25',
    badge: 'High Demand',
    color: 'from-blue-500 to-indigo-600',
    href: '/exams',
  },
  {
    name: 'Primary Teacher',
    bn: 'প্রাথমিক শিক্ষক',
    descEn: 'DPE assistant teacher full revision, shortcuts & previous papers',
    descBn: 'সহকারী শিক্ষক নিয়োগ রিভিশন ও বিগত সালের প্রশ্ন',
    marks: '80 Marks',
    negMark: '-0.25',
    badge: 'Active Batch',
    color: 'from-amber-500 to-orange-600',
    href: '/exams',
  },
  {
    name: 'NTRCA',
    bn: 'এনটিআরসিএ',
    descEn: 'School, school-2 & college level registration exam model tests',
    descBn: 'স্কুল ও কলেজ পর্যায় নিবন্ধন পরীক্ষার মডেল টেস্ট',
    marks: '100 Marks',
    negMark: '-0.25',
    badge: '18th–19th',
    color: 'from-purple-500 to-violet-600',
    href: '/exams',
  },
  {
    name: '9th–20th Grade Govt',
    bn: '৯ম–২০তম গ্রেড',
    descEn: 'Ministries, Directorates, NSI, Auditor & Sub-Inspector tracks',
    descBn: 'মন্ত্রণালয়, অধিদপ্তর, NSI ও অডিটর প্রস্তুতি',
    marks: '70–100 Marks',
    negMark: '-0.25',
    badge: 'Job Circulars',
    color: 'from-rose-500 to-pink-600',
    href: '/exams',
  },
  {
    name: 'Bar Council',
    bn: 'বার কাউন্সিল',
    descEn: 'Enrolment MCQ covering CPC, CrPC, Penal Code, Evidence & SR Act',
    descBn: 'দেওয়ানি, ফৌজদারি, দণ্ডবিধি ও সাক্ষ্য আইন MCQ',
    marks: '100 Marks',
    negMark: '-0.25',
    badge: 'Law Track',
    color: 'from-red-600 to-rose-700',
    href: '/exams',
  },
  {
    name: 'BJS Judicial',
    bn: 'জুডিশিয়াল সার্ভিস',
    descEn: 'Assistant Judge preliminary practice with case references',
    descBn: 'সহকারী জজ প্রিলিমিনারি ও কেস রেফারেন্স প্র্যাকটিস',
    marks: '100 Marks',
    negMark: '-0.25',
    badge: 'Specialist',
    color: 'from-cyan-600 to-teal-700',
    href: '/exams',
  },
  {
    name: 'Railway & Police',
    bn: 'রেলওয়ে ও পুলিশ',
    descEn: 'Bangladesh Railway, SI, Sergeant & uniform service mock tests',
    descBn: 'রেলওয়ে, এসআই ও সার্জেন্ট নিয়োগ মক টেস্ট',
    marks: '80–100 Marks',
    negMark: '-0.25',
    badge: 'Quick Prep',
    color: 'from-slate-600 to-slate-800',
    href: '/exams',
  },
];

export const SYLLABUS_TRACKS: SyllabusTrack[] = [
  {
    id: 'bcs',
    labelEn: '47th BCS Prelim',
    labelBn: '৪৭তম বিসিএস প্রিলি',
    totalMarks: 200,
    durationEn: '120 min',
    durationBn: '১২০ মিনিট',
    negativeMark: '-0.50',
    subjects: [
      { nameEn: 'Bangla Language & Literature', nameBn: 'বাংলা ভাষা ও সাহিত্য', marks: 35, slug: 'bangla', color: '#0d9488', topics: 'ব্যাকরণ (১৫), সাহিত্য (২০)' },
      { nameEn: 'English Language & Literature', nameBn: 'English Language & Literature', marks: 35, slug: 'english', color: '#2563eb', topics: 'Grammar (20), Literature (15)' },
      { nameEn: 'Bangladesh Affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', marks: 30, slug: 'bangladesh-affairs', color: '#059669', topics: 'ইতিহাস, মুক্তিযুদ্ধ, সংবিধান, অর্থনীতি' },
      { nameEn: 'International Affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', marks: 20, slug: 'international-affairs', color: '#4f46e5', topics: 'ভূ-রাজনীতি, জাতিসংঘ, চুক্তি' },
      { nameEn: 'General Science', nameBn: 'সাধারণ বিজ্ঞান', marks: 15, slug: 'general-science', color: '#7c3aed', topics: 'পদার্থ, রসায়ন, জীববিজ্ঞান' },
      { nameEn: 'Computer & ICT', nameBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি', marks: 15, slug: 'ict-computer', color: '#0284c7', topics: 'নেটওয়ার্ক, DBMS, নিরাপত্তা' },
      { nameEn: 'Mathematical Reasoning', nameBn: 'গাণিতিক যুক্তি', marks: 15, slug: 'mathematics', color: '#ea580c', topics: 'পাটিগণিত, বীজগণিত, জ্যামিতি' },
      { nameEn: 'Mental Ability', nameBn: 'মানসিক দক্ষতা', marks: 15, slug: 'mental-ability', color: '#db2777', topics: 'যুক্তি, ধাঁধা, স্থানিক দক্ষতা' },
      { nameEn: 'Geography & Disaster Mgmt', nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ', marks: 10, slug: 'geography-environment', color: '#16a34a', topics: 'বাংলাদেশ ও বিশ্বের ভূগোল' },
      { nameEn: 'Ethics, Values & Governance', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', marks: 10, slug: 'ethics-governance', color: '#ca8a04', topics: 'সুশাসন ও নাগরিক মূল্যবোধ' },
    ],
  },
  {
    id: 'bank',
    labelEn: 'Bangladesh Bank AD',
    labelBn: 'বাংলাদেশ ব্যাংক এডি',
    totalMarks: 100,
    durationEn: '60 min',
    durationBn: '৬০ মিনিট',
    negativeMark: '-0.25',
    subjects: [
      { nameEn: 'English Proficiency', nameBn: 'English Proficiency', marks: 25, slug: 'english', color: '#2563eb', topics: 'Reading, Vocabulary, Error Detection' },
      { nameEn: 'Quantitative Mathematics', nameBn: 'গণিত ও বিশ্লেষণ', marks: 25, slug: 'mathematics', color: '#ea580c', topics: 'Arithmetic, Algebra, Probability' },
      { nameEn: 'Bangla Grammar & Usage', nameBn: 'বাংলা', marks: 20, slug: 'bangla', color: '#0d9488', topics: 'সন্ধি, সমাস, বানান, পারিভাষিক শব্দ' },
      { nameEn: 'General Knowledge & Economy', nameBn: 'সাধারণ জ্ঞান ও অর্থনীতি', marks: 20, slug: 'economics', color: '#0f766e', topics: 'Banking, Inflation, Monetary Policy' },
      { nameEn: 'ICT & Computer Systems', nameBn: 'কম্পিউটার ও আইসিটি', marks: 10, slug: 'ict-computer', color: '#0284c7', topics: 'Networking, Software, Cybersecurity' },
    ],
  },
  {
    id: 'primary',
    labelEn: 'Primary Teacher',
    labelBn: 'প্রাথমিক শিক্ষক',
    totalMarks: 80,
    durationEn: '60 min',
    durationBn: '৬০ মিনিট',
    negativeMark: '-0.25',
    subjects: [
      { nameEn: 'Bangla', nameBn: 'বাংলা', marks: 20, slug: 'bangla', color: '#0d9488', topics: 'ব্যাকরণ, বানান, সমার্থক শব্দ' },
      { nameEn: 'English', nameBn: 'ইংরেজি', marks: 20, slug: 'english', color: '#2563eb', topics: 'Right Form of Verbs, Voice, Narration' },
      { nameEn: 'Mathematics', nameBn: 'গণিত', marks: 20, slug: 'mathematics', color: '#ea580c', topics: 'শতকরা, সুদকষা, অনুপাত, জ্যামিতি' },
      { nameEn: 'General Knowledge & Science', nameBn: 'সাধারণ জ্ঞান ও বিজ্ঞান', marks: 20, slug: 'general-knowledge', color: '#9333ea', topics: 'বাংলাদেশ, সাম্প্রতিক ও বিজ্ঞান' },
    ],
  },
  {
    id: 'ntrca',
    labelEn: '18th NTRCA',
    labelBn: '১৮তম এনটিআরসিএ',
    totalMarks: 100,
    durationEn: '60 min',
    durationBn: '৬০ মিনিট',
    negativeMark: '-0.25',
    subjects: [
      { nameEn: 'Bangla', nameBn: 'বাংলা', marks: 25, slug: 'bangla', color: '#0d9488', topics: 'ভাষা ও ব্যাকরণ, শুদ্ধিকরণ' },
      { nameEn: 'English', nameBn: 'ইংরেজি', marks: 25, slug: 'english', color: '#2563eb', topics: 'Completing Sentences, Phrases, Translation' },
      { nameEn: 'General Mathematics', nameBn: 'সাধারণ গণিত', marks: 25, slug: 'mathematics', color: '#ea580c', topics: 'বীজগণিত, জ্যামিতি, সংখ্যা পদ্ধতি' },
      { nameEn: 'General Knowledge', nameBn: 'সাধারণ জ্ঞান', marks: 25, slug: 'general-knowledge', color: '#9333ea', topics: 'বাংলাদেশ, আন্তর্জাতিক ও সাম্প্রতিক' },
    ],
  },
];

export const SAMPLE_QUIZ_QUESTIONS: SampleQuizQuestion[] = [
  {
    id: 'q-1',
    categoryEn: 'Constitution & Law',
    categoryBn: 'সংবিধান ও আইন',
    examTag: '45th BCS',
    stemEn: 'Which article of the Constitution of Bangladesh guarantees freedom of thought and conscience?',
    stemBn: 'বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে চিন্তা ও বিবেকের স্বাধীনতার নিশ্চয়তা দেওয়া হয়েছে?',
    options: [
      { key: 'A', en: 'Article 36', bn: 'অনুচ্ছেদ ৩৬' },
      { key: 'B', en: 'Article 39', bn: 'অনুচ্ছেদ ৩৯' },
      { key: 'C', en: 'Article 41', bn: 'অনুচ্ছেদ ৪১' },
      { key: 'D', en: 'Article 27', bn: 'অনুচ্ছেদ ২৭' },
    ],
    correctKey: 'B',
    explanationEn: 'Article 39(1) guarantees freedom of thought and conscience, while 39(2) covers freedom of speech, expression, and the press.',
    explanationBn: 'সংবিধানের ৩৯(১) অনুচ্ছেদে চিন্তা ও বিবেকের স্বাধীনতা এবং ৩৯(২) অনুচ্ছেদে বাক ও ভাবপ্রকাশের এবং সংবাদক্ষেত্রের স্বাধীনতার নিশ্চয়তা দেওয়া হয়েছে।',
  },
  {
    id: 'q-2',
    categoryEn: 'ICT & Computer',
    categoryBn: 'আইসিটি ও কম্পিউটার',
    examTag: 'Bangladesh Bank AD',
    stemEn: 'Which layer of the OSI model is responsible for logical addressing and routing packets between networks?',
    stemBn: 'OSI মডেলের কোন লেয়ারটি লজিক্যাল অ্যাড্রেসিং এবং নেটওয়ার্কের মধ্যে প্যাকেট রাউটিংয়ের জন্য দায়ী?',
    options: [
      { key: 'A', en: 'Data Link Layer', bn: 'ডাটা লিংক লেয়ার' },
      { key: 'B', en: 'Transport Layer', bn: 'ট্রান্সপোর্ট লেয়ার' },
      { key: 'C', en: 'Network Layer', bn: 'নেটওয়ার্ক লেয়ার' },
      { key: 'D', en: 'Session Layer', bn: 'সেশন লেয়ার' },
    ],
    correctKey: 'C',
    explanationEn: 'The Network Layer (Layer 3) handles IP logical addressing and determines the best path to route packets across networks.',
    explanationBn: 'নেটওয়ার্ক লেয়ার (লেয়ার ৩) আইপি লজিক্যাল অ্যাড্রেসিং এবং এক নেটওয়ার্ক থেকে অন্য নেটওয়ার্কে প্যাকেট পাঠানোর সেরা পথ নির্ধারণ করে।',
  },
  {
    id: 'q-3',
    categoryEn: 'Bangla Literature',
    categoryBn: 'বাংলা সাহিত্য',
    examTag: '44th BCS',
    stemEn: 'Who discovered the manuscript of Charyapada from the Royal Court Library of Nepal in 1907?',
    stemBn: '১৯০৭ সালে নেপালের রাজদরবারের গ্রন্থাগার থেকে চর্যাপদের পুঁথি কে আবিষ্কার করেন?',
    options: [
      { key: 'A', en: 'Dr. Muhammad Shahidullah', bn: 'ড. মুহম্মদ শহীদুল্লাহ' },
      { key: 'B', en: 'Haraprasad Shastri', bn: 'হরপ্রসাদ শাস্ত্রী' },
      { key: 'C', en: 'Suniti Kumar Chatterji', bn: 'সুনীতিকুমার চট্টোপাধ্যায়' },
      { key: 'D', en: 'Rabindranath Tagore', bn: 'রবীন্দ্রনাথ ঠাকুর' },
    ],
    correctKey: 'B',
    explanationEn: 'Mahamahopadhyaya Haraprasad Shastri discovered Charyapada in Nepal in 1907 and published it in 1916 under Bangiya Sahitya Parishad.',
    explanationBn: 'মহামহোপাধ্যায় হরপ্রসাদ শাস্ত্রী ১৯০৭ সালে নেপাল থেকে চর্যাপদের পুঁথি আবিষ্কার করেন এবং ১৯১৬ সালে বঙ্গীয় সাহিত্য পরিষদ থেকে প্রকাশ করেন।',
  },
];

export const FALLBACK_EXAMS: FallbackExam[] = [
  {
    id: 'bcs-47-sprint',
    slug: '47th-bcs-prelim-live-sprint',
    titleEn: '47th BCS Preliminary — Daily Live Sprint #42',
    titleBn: '৪৭তম বিসিএস প্রিলিমিনারি — দৈনিক লাইভ স্প্রিন্ট #৪২',
    examGroup: 'BCS',
    examType: 'DAILY_LIVE',
    status: 'LIVE',
    durationMinutes: 40,
    negativeMarkPerWrong: 0.5,
    isPremium: false,
    _count: { questions: 50, attempts: 1842 },
  },
  {
    id: 'bb-ad-model',
    slug: 'bangladesh-bank-ad-full-model-test',
    titleEn: 'Bangladesh Bank AD — Full Model Test #14',
    titleBn: 'বাংলাদেশ ব্যাংক এডি — পূর্ণাঙ্গ মডেল টেস্ট #১৪',
    examGroup: 'BANK',
    examType: 'FULL_MODEL_TEST',
    status: 'LIVE',
    durationMinutes: 60,
    negativeMarkPerWrong: 0.25,
    isPremium: true,
    _count: { questions: 100, attempts: 964 },
  },
  {
    id: 'primary-revision',
    slug: 'primary-assistant-teacher-grand-revision',
    titleEn: 'Primary Assistant Teacher — Grand Revision Test',
    titleBn: 'প্রাথমিক সহকারী শিক্ষক — গ্র্যান্ড রিভিশন পরীক্ষা',
    examGroup: 'PRIMARY',
    examType: 'WEEKLY',
    status: 'SCHEDULED',
    durationMinutes: 60,
    negativeMarkPerWrong: 0.25,
    isPremium: false,
    _count: { questions: 80, attempts: 1215 },
  },
  {
    id: 'ntrca-18-special',
    slug: '18th-ntrca-school-college-special',
    titleEn: '18th NTRCA — School & College Special Mock',
    titleBn: '১৮তম এনটিআরসিএ — স্কুল ও কলেজ স্পেশাল মক টেস্ট',
    examGroup: 'NTRCA',
    examType: 'SPECIAL_PRACTICE',
    status: 'SCHEDULED',
    durationMinutes: 60,
    negativeMarkPerWrong: 0.25,
    isPremium: false,
    _count: { questions: 100, attempts: 780 },
  },
];

export const ARCHIVE_YEAR_HIGHLIGHTS = [
  { year: 2026, papers: 14, label: 'Latest' },
  { year: 2025, papers: 28, label: 'BCS · Bank' },
  { year: 2024, papers: 34, label: '46th BCS' },
  { year: 2023, papers: 31, label: '45th BCS' },
  { year: 2022, papers: 26, label: '44th BCS' },
  { year: 2021, papers: 24, label: '43rd BCS' },
  { year: 2020, papers: 19, label: '41st BCS' },
  { year: 2019, papers: 22, label: '40th BCS' },
  { year: 2018, papers: 18, label: '38th BCS' },
  { year: 2017, papers: 16, label: '37th BCS' },
];

export const SAMPLE_LEADERBOARD = [
  { rank: 1, name: 'Tanvir Hossain', target: '47th BCS', score: '174.5 / 200', accuracy: '94.7%', badge: 'Gold' },
  { rank: 2, name: 'Sadia Afrin', target: 'Bank AD', score: '171.0 / 200', accuracy: '93.2%', badge: 'Silver' },
  { rank: 3, name: 'Ariful Islam', target: '47th BCS', score: '168.5 / 200', accuracy: '91.8%', badge: 'Bronze' },
  { rank: 4, name: 'Mehedi Hasan', target: 'Primary', score: '165.0 / 200', accuracy: '90.4%', badge: 'Top 5' },
  { rank: 5, name: 'Taslima Nasrin', target: '18th NTRCA', score: '162.5 / 200', accuracy: '89.1%', badge: 'Top 5' },
];

export const CURRENT_AFFAIRS_HIGHLIGHTS = [
  {
    tagEn: 'Economy',
    tagBn: 'অর্থনীতি',
    date: 'Dec 2026',
    titleEn: 'FY 2026–27 National Budget & Inflation Targets — Key Exam Notes',
    titleBn: '২০২৬–২৭ অর্থবছরের জাতীয় বাজেট ও মূল্যস্ফীতির লক্ষ্যমাত্রা — গুরুত্বপূর্ণ নোট',
    descEn: 'Quick summary of GDP projections, revenue collection, ADP allocation, and banking reforms.',
    descBn: 'জিডিপি প্রবৃদ্ধি, রাজস্ব লক্ষ্যমাত্রা, এডিপি বরাদ্দ ও ব্যাংকিং সংস্কারের সারসংক্ষেপ।',
  },
  {
    tagEn: 'International',
    tagBn: 'আন্তর্জাতিক',
    date: 'Dec 2026',
    titleEn: 'UN Climate Summit & Global Indices Ranking Updates (2025–26)',
    titleBn: 'জাতিসংঘ জলবায়ু সম্মেলন ও বৈশ্বিক সূচকে বাংলাদেশের অবস্থান (২০২৫–২৬)',
    descEn: 'Important updates on Human Development Index, Peace Index, and major international treaties.',
    descBn: 'মানব উন্নয়ন সূচক, শান্তি সূচক এবং গুরুত্বপূর্ণ আন্তর্জাতিক চুক্তি ও সম্মেলন।',
  },
  {
    tagEn: 'Constitution',
    tagBn: 'সংবিধান',
    date: 'Nov 2026',
    titleEn: 'Most Repeated Bangladesh Constitution Articles (2017–2026)',
    titleBn: 'বিগত ১০ বছরে সর্বাধিক আসা সংবিধানের অনুচ্ছেদসমূহ (২০১৭–২০২৬)',
    descEn: 'High-yield articles covering Fundamental Rights, Executive, Judiciary, and Election Commission.',
    descBn: 'মৌলিক অধিকার, নির্বাহী বিভাগ, বিচার বিভাগ ও নির্বাচন কমিশন সম্পর্কিত অনুচ্ছেদ।',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Rakibul Hasan',
    roleEn: 'Recommended — 44th BCS (Admin)',
    roleBn: 'সুপারিশপ্রাপ্ত — ৪৪তম বিসিএস (প্রশাসন)',
    city: 'Dhaka',
    quoteEn: 'Daily negative-marking live exams cured my guesswork habit. The verified attendance card kept my routine disciplined for 10 straight months.',
    quoteBn: 'প্রতিদিনের নেগেটিভ মার্কিং লাইভ পরীক্ষা আমার অনুমানে দাগানোর অভ্যাস দূর করেছে। অ্যাটেইনডেন্স কার্ড আমাকে ধারাবাহিকভাবে পড়তে সাহায্য করেছে।',
  },
  {
    name: 'Nadia Sultana',
    roleEn: 'Assistant Director — Bangladesh Bank',
    roleBn: 'সহকারী পরিচালক — বাংলাদেশ ব্যাংক',
    city: 'Chattogram',
    quoteEn: 'The 2017–2026 archive with repeated-question tracking saved me weeks of manual sorting across Bank AD and BCS papers.',
    quoteBn: '২০১৭–২০২৬ সালের আর্কাইভ এবং রিপিটেড প্রশ্ন ট্র্যাকার ব্যাংক এডি ও বিসিএস প্রস্তুতিতে আমার অনেক সময় বাঁচিয়েছে।',
  },
  {
    name: 'Mahfuzur Rahman',
    roleEn: 'Assistant Teacher — DPE Primary',
    roleBn: 'সহকারী শিক্ষক — প্রাথমিক শিক্ষা অধিদপ্তর',
    city: 'Rajshahi',
    quoteEn: 'Studying with instant bilingual explanations and wrong-answer review helped me jump from 58% to 88% accuracy in 6 weeks.',
    quoteBn: 'বাংলা ও ইংরেজি ব্যাখ্যা এবং ভুল প্রশ্নের রিভিউ ফিচারের মাধ্যমে ৬ সপ্তাহেই আমার সঠিক উত্তরের হার ৫৮% থেকে ৮৮%-এ পৌঁছায়।',
  },
];

export const FALLBACK_PLANS: FallbackPlan[] = [
  {
    id: 'plan-free',
    code: 'FREE',
    nameEn: 'Free Starter',
    nameBn: 'ফ্রি স্টার্টার',
    priceBdt: 0,
    durationDays: 30,
    isPopular: false,
    features: [
      'Daily free live MCQ exams',
      'Access to 14 core categories',
      'Basic leaderboard & rank tracking',
      'Digital attendance verification code',
    ],
  },
  {
    id: 'plan-monthly',
    code: 'MONTHLY_PRO',
    nameEn: 'Monthly Pro',
    nameBn: 'মান্থলি প্রো',
    priceBdt: 299,
    durationDays: 30,
    isPopular: true,
    features: [
      'Unlimited live & full model tests',
      'Full 2017–2026 question archive',
      'Bilingual AI Tutor explanations & hints',
      'Wrong-answer review & bookmark folders',
      'Weak-topic analytics & streaks',
    ],
  },
  {
    id: 'plan-yearly',
    code: 'YEARLY_PRO',
    nameEn: 'Yearly All-Access',
    nameBn: 'বার্ষিক অল-অ্যাক্সেস',
    priceBdt: 1999,
    durationDays: 365,
    isPopular: false,
    features: [
      'Everything in Monthly Pro',
      'BCS + Bank + Primary + NTRCA packs',
      'Priority grand model tests & PDF archives',
      'AI 7-day personalized study plans',
      'Best value — save over 44%',
    ],
  },
];

export const FALLBACK_FAQS: FallbackFaq[] = [
  {
    id: 'faq-1',
    titleEn: 'How does negative marking work in Job Market exams?',
    titleBn: 'লাইভ এমসিকিউ পরীক্ষায় নেগেটিভ মার্কিং কীভাবে কাজ করে?',
    bodyEn: 'Each exam follows the official real-exam rule — for example, BCS Preliminary deducts 0.50 marks per wrong answer while Bank, Primary, and NTRCA exams deduct 0.25 marks. All scoring is calculated securely on the server.',
    bodyBn: 'প্রতিটি পরীক্ষা আসল পরীক্ষার নিয়ম অনুসরণ করে — যেমন বিসিএস প্রিলিমিনারিতে প্রতিটি ভুল উত্তরে ০.৫০ নম্বর এবং ব্যাংক, প্রাথমিক ও এনটিআরসিএ পরীক্ষায় ০.২৫ নম্বর কাটা হয়।',
  },
  {
    id: 'faq-2',
    titleEn: 'What is a Verified Digital Attendance Card?',
    titleBn: 'ভেরিফাইড ডিজিটাল অ্যাটেইনডেন্স কার্ড কী?',
    bodyEn: 'Every completed live exam generates a tamper-evident attendance card with a unique verification code (e.g. LMQ-2026-VER-1001). Anyone can verify authenticity publicly via the verification URL.',
    bodyBn: 'প্রতিটি লাইভ পরীক্ষা শেষে একটি ইউনিক ভেরিফিকেশন কোডসহ ডিজিটাল অ্যাটেইনডেন্স কার্ড তৈরি হয়, যা যে কেউ পাবলিক লিংকের মাধ্যমে যাচাই করতে পারেন।',
  },
  {
    id: 'faq-3',
    titleEn: 'Can I practice questions from previous years (2017–2026)?',
    titleBn: 'আমি কি ২০১৭–২০২৬ সালের বিগত প্রশ্ন অনুশীলন করতে পারবো?',
    bodyEn: 'Yes! Our Archive section organizes verified papers from 2017 through 2026 by year and exam group (BCS, Bank, Primary, NTRCA, Bar Council), highlighting repeated questions and appearance counts.',
    bodyBn: 'হ্যাঁ! আমাদের আর্কাইভ সেকশনে ২০১৭ থেকে ২০২৬ সাল পর্যন্ত সকল ভেরিফাইড প্রশ্নপত্র বছর ও পরীক্ষা অনুযায়ী সাজানো আছে এবং রিপিটেড প্রশ্ন চিহ্নিত করা থাকে।',
  },
  {
    id: 'faq-4',
    titleEn: 'Which payment methods are supported for Pro plans?',
    titleBn: 'প্রো প্যাকেজ কিনতে কোন কোন পেমেন্ট মাধ্যম সমর্থিত?',
    bodyEn: 'You can subscribe seamlessly using bKash, Nagad, or SSLCommerz (cards & mobile banking). Use coupon code LIVE2026 on the Pricing page for an instant 20% discount.',
    bodyBn: 'আপনি বিকাশ, নগদ অথবা SSLCommerz (কার্ড ও মোবাইল ব্যাংকিং) ব্যবহার করে সহজেই সাবস্ক্রাইব করতে পারবেন। Pricing পেজে LIVE2026 কুপন ব্যবহার করলে ২০% ছাড় পাবেন।',
  },
  {
    id: 'faq-5',
    titleEn: 'Are explanations available in both Bangla and English?',
    titleBn: 'প্রশ্নের ব্যাখ্যা কি বাংলা ও ইংরেজি উভয় ভাষায় পাওয়া যায়?',
    bodyEn: 'Yes. Toggle between EN and বাংলা anytime from the top navbar to read questions, syllabus guides, and AI-assisted explanations in your preferred language.',
    bodyBn: 'হ্যাঁ। উপরের নেভবার থেকে যেকোনো সময় EN এবং বাংলা ভাষায় পরিবর্তন করে প্রশ্ন, সিলেবাস ও AI ব্যাখ্যা পড়তে পারবেন।',
  },
];

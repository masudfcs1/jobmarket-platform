export type PlatformRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'MODERATOR'
  | 'QUESTION_EDITOR'
  | 'QUESTION_VERIFIER'
  | 'EXAM_MANAGER'
  | 'STUDENT';

export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';

export type QuestionStatus = 'DRAFT' | 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED' | 'ARCHIVED';

export type ExamType =
  | 'DAILY_LIVE'
  | 'WEEKLY'
  | 'MONTHLY'
  | 'SUBJECT_WISE'
  | 'FULL_MODEL_TEST'
  | 'PREVIOUS_YEAR'
  | 'SPECIAL_PRACTICE'
  | 'GRAND_MODEL_TEST'
  | 'CUSTOM_MOCK';

export type ExamCategoryGroup =
  | 'BCS'
  | 'BANK'
  | 'PRIMARY'
  | 'NTRCA'
  | 'GOVT_JOBS'
  | 'BAR_COUNCIL'
  | 'BJS'
  | 'RAILWAY'
  | 'POLICE'
  | 'MINISTRY'
  | 'UNIVERSITY_ADMISSION'
  | 'MEDICAL_ENGINEERING'
  | 'OTHER';

export type AttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'SUBMITTED'
  | 'IN_PROGRESS'
  | 'DISQUALIFIED'
  | 'VERIFIED';

export type PaymentGateway = 'BKASH' | 'NAGAD' | 'SSLCOMMERZ' | 'MANUAL';

export type SubscriptionPlanCode = 'FREE' | 'MONTHLY_PRO' | 'YEARLY_PRO' | 'BCS_PACK' | 'BANK_PACK' | 'PRIMARY_PACK';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  studentCode?: string | null;
  roles: string[];
  permissions: string[];
  avatarUrl?: string | null;
  isActive: boolean;
}

export const EXAM_GROUPS: { value: ExamCategoryGroup; labelEn: string; labelBn: string }[] = [
  { value: 'BCS', labelEn: 'BCS', labelBn: 'বিসিএস' },
  { value: 'BANK', labelEn: 'Bank Recruitment', labelBn: 'ব্যাংক নিয়োগ' },
  { value: 'PRIMARY', labelEn: 'Primary Teacher', labelBn: 'প্রাথমিক শিক্ষক' },
  { value: 'NTRCA', labelEn: 'NTRCA', labelBn: 'এনটিআরসিএ' },
  { value: 'GOVT_JOBS', labelEn: '9th–20th Grade Govt', labelBn: '৯ম–২০তম গ্রেড' },
  { value: 'BAR_COUNCIL', labelEn: 'Bar Council', labelBn: 'বার কাউন্সিল' },
  { value: 'BJS', labelEn: 'BJS', labelBn: 'বাংলাদেশ জুডিশিয়াল সার্ভিস' },
  { value: 'RAILWAY', labelEn: 'Railway', labelBn: 'রেলওয়ে' },
  { value: 'POLICE', labelEn: 'Police', labelBn: 'পুলিশ' },
  { value: 'MINISTRY', labelEn: 'Ministry', labelBn: 'মন্ত্রণালয়' },
  { value: 'UNIVERSITY_ADMISSION', labelEn: 'University Admission', labelBn: 'বিশ্ববিদ্যালয় ভর্তি' },
  { value: 'MEDICAL_ENGINEERING', labelEn: 'Medical & Engineering', labelBn: 'মেডিকেল ও ইঞ্জিনিয়ারিং' },
  { value: 'OTHER', labelEn: 'Other Exams', labelBn: 'অন্যান্য পরীক্ষা' },
];

export const ARCHIVE_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017] as const;

export const PLATFORM_ROLES: { value: PlatformRole; label: string; description: string }[] = [
  { value: 'SUPER_ADMIN', label: 'Super Admin', description: 'Unrestricted platform & RBAC control' },
  { value: 'ADMIN', label: 'Admin', description: 'Full operational management across users, exams & CMS' },
  { value: 'MODERATOR', label: 'Moderator', description: 'Content moderation, reports & attendance verification' },
  { value: 'QUESTION_EDITOR', label: 'Question Editor', description: 'Create, edit, and bulk import MCQs & archive papers' },
  { value: 'QUESTION_VERIFIER', label: 'Question Verifier', description: 'Review, verify, reject & audit question accuracy' },
  { value: 'EXAM_MANAGER', label: 'Exam Manager', description: 'Schedule live exams, configure scoring & monitor sessions' },
  { value: 'STUDENT', label: 'Student', description: 'Attend live exams, practice MCQs & track progress' },
];

export type DemoAccountGroup = 'STAFF' | 'STUDENT';

export interface DemoAccount {
  id: string;
  role: PlatformRole;
  group: DemoAccountGroup;
  name: string;
  email: string;
  password: string;
  studentCode: string;
  badgeEn: string;
  badgeBn: string;
  summaryEn: string;
  summaryBn: string;
  accentColor: 'teal' | 'blue' | 'indigo' | 'violet' | 'amber' | 'emerald' | 'rose';
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'super-admin',
    role: 'SUPER_ADMIN',
    group: 'STAFF',
    name: 'Rafiqul Islam',
    email: 'admin@livemcq.bd',
    password: 'Admin@123456!',
    studentCode: 'LM-ADM-0001',
    badgeEn: 'Super Admin',
    badgeBn: 'সুপার অ্যাডমিন',
    summaryEn: 'Full RBAC, users, exams, payments & system control',
    summaryBn: 'সম্পূর্ণ RBAC, ইউজার, পরীক্ষা, পেমেন্ট ও সিস্টেম নিয়ন্ত্রণ',
    accentColor: 'teal',
  },
  {
    id: 'question-editor',
    role: 'QUESTION_EDITOR',
    group: 'STAFF',
    name: 'Nusrat Jahan',
    email: 'editor@livemcq.bd',
    password: 'Admin@123456!',
    studentCode: 'LM-EDT-0002',
    badgeEn: 'Question Editor',
    badgeBn: 'প্রশ্ন সম্পাদক',
    summaryEn: 'Create, edit & bulk import MCQs and archive papers',
    summaryBn: 'MCQ তৈরি, সম্পাদনা, বাল্ক ইমপোর্ট ও আর্কাইভ ব্যবস্থাপনা',
    accentColor: 'blue',
  },
  {
    id: 'question-verifier',
    role: 'QUESTION_VERIFIER',
    group: 'STAFF',
    name: 'Dr. Mahmudul Hasan',
    email: 'verifier@livemcq.bd',
    password: 'Admin@123456!',
    studentCode: 'LM-VER-0003',
    badgeEn: 'Question Verifier',
    badgeBn: 'প্রশ্ন যাচাইকারী',
    summaryEn: 'Review, verify, reject & audit question accuracy',
    summaryBn: 'প্রশ্নের নির্ভুলতা ও ব্যাখ্যা যাচাই ও অনুমোদন',
    accentColor: 'violet',
  },
  {
    id: 'exam-manager',
    role: 'EXAM_MANAGER',
    group: 'STAFF',
    name: 'Kamrul Ahmed',
    email: 'exammanager@livemcq.bd',
    password: 'Admin@123456!',
    studentCode: 'LM-EXM-0004',
    badgeEn: 'Exam Manager',
    badgeBn: 'পরীক্ষা ব্যবস্থাপক',
    summaryEn: 'Schedule live exams, scoring rules & attendance',
    summaryBn: 'লাইভ পরীক্ষা নির্ধারণ, স্কোরিং ও উপস্থিতি পর্যবেক্ষণ',
    accentColor: 'indigo',
  },
  {
    id: 'moderator',
    role: 'MODERATOR',
    group: 'STAFF',
    name: 'Farhana Akter',
    email: 'moderator@livemcq.bd',
    password: 'Admin@123456!',
    studentCode: 'LM-MOD-0005',
    badgeEn: 'Moderator',
    badgeBn: 'মডারেটর',
    summaryEn: 'Question reports, CMS moderation & notifications',
    summaryBn: 'প্রশ্ন রিপোর্ট, CMS মডারেশন ও নোটিফিকেশন পরিচালনা',
    accentColor: 'amber',
  },
  {
    id: 'student-bcs',
    role: 'STUDENT',
    group: 'STUDENT',
    name: 'Tanvir Hossain',
    email: 'student@livemcq.bd',
    password: 'Student@123456!',
    studentCode: 'LM-2026-1001',
    badgeEn: '47th BCS',
    badgeBn: '৪৭তম বিসিএস',
    summaryEn: 'Primary BCS Preliminary aspirant · Analytics & bookmarks',
    summaryBn: 'বিসিএস প্রিলিমিনারি পরীক্ষার্থী · অ্যানালিটিক্স ও বুকমার্ক',
    accentColor: 'emerald',
  },
  {
    id: 'student-bank',
    role: 'STUDENT',
    group: 'STUDENT',
    name: 'Sadia Afrin',
    email: 'sadia@livemcq.bd',
    password: 'Student@123456!',
    studentCode: 'LM-2026-1002',
    badgeEn: 'Bank AD',
    badgeBn: 'ব্যাংক এডি',
    summaryEn: 'Bangladesh Bank AD candidate · Archive & model tests',
    summaryBn: 'বাংলাদেশ ব্যাংক এডি প্রার্থী · আর্কাইভ ও মডেল টেস্ট',
    accentColor: 'blue',
  },
  {
    id: 'student-bcs-2',
    role: 'STUDENT',
    group: 'STUDENT',
    name: 'Ariful Islam',
    email: 'arif@livemcq.bd',
    password: 'Student@123456!',
    studentCode: 'LM-2026-1003',
    badgeEn: '47th BCS',
    badgeBn: '৪৭তম বিসিএস',
    summaryEn: 'BCS cadre candidate · Leaderboard & live practice',
    summaryBn: 'বিসিএস ক্যাডার প্রার্থী · লিডারবোর্ড ও লাইভ অনুশীলন',
    accentColor: 'teal',
  },
  {
    id: 'student-primary',
    role: 'STUDENT',
    group: 'STUDENT',
    name: 'Mehedi Hasan',
    email: 'mehedi@livemcq.bd',
    password: 'Student@123456!',
    studentCode: 'LM-2026-1004',
    badgeEn: 'Primary',
    badgeBn: 'প্রাথমিক শিক্ষক',
    summaryEn: 'Primary Assistant Teacher aspirant · Daily live exams',
    summaryBn: 'প্রাথমিক সহকারী শিক্ষক প্রার্থী · দৈনিক লাইভ পরীক্ষা',
    accentColor: 'amber',
  },
  {
    id: 'student-ntrca',
    role: 'STUDENT',
    group: 'STUDENT',
    name: 'Taslima Nasrin',
    email: 'taslima@livemcq.bd',
    password: 'Student@123456!',
    studentCode: 'LM-2026-1005',
    badgeEn: '18th NTRCA',
    badgeBn: '১৮তম এনটিআরসিএ',
    summaryEn: 'NTRCA candidate · Subject-wise quizzes & review',
    summaryBn: 'এনটিআরসিএ প্রার্থী · বিষয়ভিত্তিক কুইজ ও রিভিউ',
    accentColor: 'rose',
  },
];

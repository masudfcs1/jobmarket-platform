import {
  PrismaClient,
  OrganizationMemberRole,
  DifficultyLevel,
  QuestionStatus,
  ExamCategoryGroup,
  ExamType,
  ExamStatus,
  AttemptStatus,
  AttendanceStatus,
  SubscriptionStatus,
  PaymentGateway,
  PaymentStatus,
  CmsContentType,
  NotificationType,
} from '@prisma/client';
import { createHash } from 'crypto';
import { hashPassword } from '../src/common/utils/hash.util';

const prisma = new PrismaClient();

function contentHash(text: string): string {
  return createHash('sha256').update(text.trim().toLowerCase()).digest('hex');
}

interface PermissionSeed {
  name: string;
  resource: string;
  action: string;
  description: string;
}

const PERMISSIONS: PermissionSeed[] = [
  { name: 'users.create', resource: 'users', action: 'create', description: 'Create new users' },
  { name: 'users.read', resource: 'users', action: 'read', description: 'Read user accounts' },
  { name: 'users.update', resource: 'users', action: 'update', description: 'Update user accounts' },
  { name: 'users.delete', resource: 'users', action: 'delete', description: 'Delete user accounts' },
  { name: 'roles.manage', resource: 'roles', action: 'manage', description: 'Create, update, delete, and assign roles' },
  { name: 'permissions.manage', resource: 'permissions', action: 'manage', description: 'Manage RBAC permissions' },
  { name: 'organizations.create', resource: 'organizations', action: 'create', description: 'Create organizations' },
  { name: 'organizations.read', resource: 'organizations', action: 'read', description: 'Read organizations' },
  { name: 'organizations.update', resource: 'organizations', action: 'update', description: 'Update organizations' },
  { name: 'organizations.delete', resource: 'organizations', action: 'delete', description: 'Delete organizations' },
  { name: 'notifications.read', resource: 'notifications', action: 'read', description: 'Read own notifications' },
  { name: 'notifications.manage', resource: 'notifications', action: 'manage', description: 'Send and manage notifications' },
  { name: 'files.upload', resource: 'files', action: 'upload', description: 'Upload files' },
  { name: 'files.read', resource: 'files', action: 'read', description: 'Read and download files' },
  { name: 'files.delete', resource: 'files', action: 'delete', description: 'Delete files' },
  { name: 'audit-logs.read', resource: 'audit-logs', action: 'read', description: 'View system audit logs' },
  { name: 'categories.manage', resource: 'categories', action: 'manage', description: 'Manage categories, subjects, topics, and chapters' },
  { name: 'questions.create', resource: 'questions', action: 'create', description: 'Create MCQ questions' },
  { name: 'questions.update', resource: 'questions', action: 'update', description: 'Edit MCQ questions' },
  { name: 'questions.delete', resource: 'questions', action: 'delete', description: 'Delete MCQ questions' },
  { name: 'questions.verify', resource: 'questions', action: 'verify', description: 'Verify or reject MCQ questions' },
  { name: 'questions.import', resource: 'questions', action: 'import', description: 'Bulk import MCQs from CSV/Excel/JSON' },
  { name: 'exams.manage', resource: 'exams', action: 'manage', description: 'Create, schedule, and publish exams' },
  { name: 'exams.monitor', resource: 'exams', action: 'monitor', description: 'Monitor live exam participants and results' },
  { name: 'archive.manage', resource: 'archive', action: 'manage', description: 'Manage 2017–2026 previous question papers' },
  { name: 'attendance.manage', resource: 'attendance', action: 'manage', description: 'Verify and manage exam attendance records' },
  { name: 'payments.manage', resource: 'payments', action: 'manage', description: 'Manage subscriptions, coupons, and payments' },
  { name: 'cms.manage', resource: 'cms', action: 'manage', description: 'Manage landing page, blogs, FAQs, and banners' },
  { name: 'analytics.read', resource: 'analytics', action: 'read', description: 'View platform analytics and reports' },
];

const ROLE_DEFINITIONS: Record<string, { description: string; permissions: string[] }> = {
  SUPER_ADMIN: {
    description: 'Full unrestricted platform control across all modules, RBAC, and settings',
    permissions: PERMISSIONS.map((p) => p.name),
  },
  ADMIN: {
    description: 'Administrative control over users, questions, exams, archive, payments, and CMS',
    permissions: PERMISSIONS.filter((p) => p.name !== 'permissions.manage').map((p) => p.name),
  },
  MODERATOR: {
    description: 'Content moderation, question reports, attendance checks, and notifications',
    permissions: [
      'users.read',
      'notifications.read',
      'notifications.manage',
      'questions.verify',
      'attendance.manage',
      'cms.manage',
      'analytics.read',
    ],
  },
  QUESTION_EDITOR: {
    description: 'Create, edit, and bulk import MCQs and previous year question papers',
    permissions: [
      'categories.manage',
      'questions.create',
      'questions.update',
      'questions.import',
      'archive.manage',
      'files.upload',
      'files.read',
      'notifications.read',
    ],
  },
  QUESTION_VERIFIER: {
    description: 'Review, verify, reject, and audit MCQ accuracy and explanations',
    permissions: [
      'questions.verify',
      'questions.update',
      'archive.manage',
      'notifications.read',
      'analytics.read',
    ],
  },
  EXAM_MANAGER: {
    description: 'Create, schedule, publish, and monitor live exams and attendance',
    permissions: [
      'exams.manage',
      'exams.monitor',
      'attendance.manage',
      'notifications.manage',
      'notifications.read',
      'analytics.read',
    ],
  },
  STUDENT: {
    description: 'Attend live exams, practice MCQs, track attendance, and manage bookmarks',
    permissions: ['notifications.read', 'files.read'],
  },
  MANAGER: {
    description: 'Legacy manager role',
    permissions: ['users.read', 'organizations.read', 'notifications.read', 'analytics.read'],
  },
  USER: {
    description: 'Legacy standard user role',
    permissions: ['notifications.read', 'files.read'],
  },
};

const CATEGORIES = [
  { slug: 'bangla', nameEn: 'Bangla Language & Literature', nameBn: 'বাংলা ভাষা ও সাহিত্য', icon: 'BookOpen', color: '#0d9488', desc: 'ব্যাকরণ, সাহিত্য, সন্ধি, সমাস, চর্যাপদ ও আধুনিক যুগ' },
  { slug: 'english', nameEn: 'English Language & Literature', nameBn: 'English Language & Literature', icon: 'Languages', color: '#2563eb', desc: 'Grammar, Vocabulary, Literature, Idioms & Comprehension' },
  { slug: 'bangladesh-affairs', nameEn: 'Bangladesh Affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', icon: 'Flag', color: '#059669', desc: 'মুক্তিযুদ্ধ, ইতিহাস, অর্থনীতি, কৃষি, প্রশাসন ও সংস্কৃতি' },
  { slug: 'international-affairs', nameEn: 'International Affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', icon: 'Globe', color: '#4f46e5', desc: 'বৈশ্বিক রাজনীতি, জাতিসংঘ, চুক্তি, ভূ-রাজনীতি ও সংস্থা' },
  { slug: 'general-science', nameEn: 'General Science', nameBn: 'সাধারণ বিজ্ঞান', icon: 'FlaskConical', color: '#7c3aed', desc: 'পদার্থ, রসায়ন, জীববিজ্ঞান ও প্রাত্যহিক বিজ্ঞান' },
  { slug: 'ict-computer', nameEn: 'ICT & Computer', nameBn: 'ICT & Computer', icon: 'Cpu', color: '#0284c7', desc: 'Hardware, Networking, Database, Cybersecurity & AI' },
  { slug: 'mathematics', nameEn: 'Mathematics', nameBn: 'গণিত', icon: 'Calculator', color: '#ea580c', desc: 'পাটিগণিত, বীজগণিত, জ্যামিতি, ত্রিকোণমিতি ও পরিসংখ্যান' },
  { slug: 'mental-ability', nameEn: 'Mental Ability', nameBn: 'মানসিক দক্ষতা', icon: 'Brain', color: '#db2777', desc: 'Logical reasoning, puzzles, number series & spatial aptitude' },
  { slug: 'geography-environment', nameEn: 'Geography & Environment', nameBn: 'ভূগোল ও পরিবেশ', icon: 'Mountain', color: '#16a34a', desc: 'বাংলাদেশ ও বিশ্বের ভূগোল, জলবায়ু ও দুর্যোগ ব্যবস্থাপনা' },
  { slug: 'ethics-governance', nameEn: 'Ethics, Values & Governance', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', icon: 'Scale', color: '#ca8a04', desc: 'সুশাসন, নৈতিকতা, নাগরিক অধিকার ও জনপ্রশাসন' },
  { slug: 'constitution-law', nameEn: 'Constitution & Law', nameBn: 'সংবিধান ও আইন', icon: 'Gavel', color: '#b91c1c', desc: 'বাংলাদেশের সংবিধান, পেনাল কোড, সিপিসি, সিআরপিসি ও বার কাউন্সিল' },
  { slug: 'economics', nameEn: 'Economics', nameBn: 'অর্থনীতি', icon: 'TrendingUp', color: '#0f766e', desc: 'ব্যষ্টিক ও সামষ্টিক অর্থনীতি, বাজেট, মুদ্রানীতি ও ব্যাংকিং' },
  { slug: 'general-knowledge', nameEn: 'General Knowledge', nameBn: 'সাধারণ জ্ঞান', icon: 'Sparkles', color: '#9333ea', desc: 'জাতীয় ও আন্তর্জাতিক তথ্য, পুরস্কার, খেলাধুলা ও আবিষ্কার' },
  { slug: 'current-affairs', nameEn: 'Current Affairs', nameBn: 'সাম্প্রতিক বিষয়াবলি', icon: 'Newspaper', color: '#e11d48', desc: '২০২৫–২০২৬ সাম্প্রতিক বাংলাদেশ ও বিশ্ব ঘটনাবলি' },
];

async function main(): Promise<void> {
  console.log('Seeding Live MCQ Platform...');

  // 1. Permissions & Roles
  const permissionRecords = new Map<string, string>();
  for (const perm of PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { name: perm.name },
      update: { resource: perm.resource, action: perm.action, description: perm.description },
      create: perm,
    });
    permissionRecords.set(record.name, record.id);
  }

  const roleRecords = new Map<string, string>();
  for (const [roleName, def] of Object.entries(ROLE_DEFINITIONS)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: { description: def.description, isSystem: true },
      create: { name: roleName, description: def.description, isSystem: true },
    });
    roleRecords.set(role.name, role.id);

    for (const permName of def.permissions) {
      const permissionId = permissionRecords.get(permName);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  // 2. Demo Users across all roles
  const passwordHash = await hashPassword(process.env.SEED_ADMIN_PASSWORD ?? 'Admin@123456!');
  const studentHash = await hashPassword('Student@123456!');

  const seedUsers = [
    { email: 'admin@livemcq.bd', name: 'Rafiqul Islam (Super Admin)', role: 'SUPER_ADMIN', hash: passwordHash, code: 'LM-ADM-0001', target: 'Platform Ops' },
    { email: 'editor@livemcq.bd', name: 'Nusrat Jahan (Question Editor)', role: 'QUESTION_EDITOR', hash: passwordHash, code: 'LM-EDT-0002', target: 'Question Bank' },
    { email: 'verifier@livemcq.bd', name: 'Dr. Mahmudul Hasan (Verifier)', role: 'QUESTION_VERIFIER', hash: passwordHash, code: 'LM-VER-0003', target: 'Quality Assurance' },
    { email: 'exammanager@livemcq.bd', name: 'Kamrul Ahmed (Exam Manager)', role: 'EXAM_MANAGER', hash: passwordHash, code: 'LM-EXM-0004', target: 'Live Exam Ops' },
    { email: 'moderator@livemcq.bd', name: 'Farhana Akter (Moderator)', role: 'MODERATOR', hash: passwordHash, code: 'LM-MOD-0005', target: 'Moderation' },
    { email: 'student@livemcq.bd', name: 'Tanvir Hossain', role: 'STUDENT', hash: studentHash, code: 'LM-2026-1001', target: '47th BCS Preliminary' },
    { email: 'sadia@livemcq.bd', name: 'Sadia Afrin', role: 'STUDENT', hash: studentHash, code: 'LM-2026-1002', target: 'Bangladesh Bank AD' },
    { email: 'arif@livemcq.bd', name: 'Ariful Islam', role: 'STUDENT', hash: studentHash, code: 'LM-2026-1003', target: '47th BCS Preliminary' },
    { email: 'mehedi@livemcq.bd', name: 'Mehedi Hasan', role: 'STUDENT', hash: studentHash, code: 'LM-2026-1004', target: 'Primary Assistant Teacher' },
    { email: 'taslima@livemcq.bd', name: 'Taslima Nasrin', role: 'STUDENT', hash: studentHash, code: 'LM-2026-1005', target: '18th NTRCA' },
  ];

  const userMap = new Map<string, string>();
  for (const u of seedUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, isActive: true, studentCode: u.code },
      create: {
        email: u.email,
        name: u.name,
        studentCode: u.code,
        passwordHash: u.hash,
        isActive: true,
        emailVerifiedAt: new Date(),
        profile: {
          create: {
            targetExam: u.target,
            district: 'Dhaka',
            institution: 'University of Dhaka',
            timezone: 'Asia/Dhaka',
            languagePref: 'bn',
          },
        },
      },
    });
    userMap.set(u.email, user.id);

    const roleId = roleRecords.get(u.role);
    if (roleId) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId } },
        update: {},
        create: { userId: user.id, roleId },
      });
    }
  }

  const adminId = userMap.get('admin@livemcq.bd')!;
  const editorId = userMap.get('editor@livemcq.bd')!;
  const verifierId = userMap.get('verifier@livemcq.bd')!;
  const studentId = userMap.get('student@livemcq.bd')!;

  // Default Organization
  const defaultOrg = await prisma.organization.upsert({
    where: { slug: 'live-mcq-hq' },
    update: { name: 'Live MCQ Bangladesh HQ' },
    create: {
      name: 'Live MCQ Bangladesh HQ',
      slug: 'live-mcq-hq',
      description: 'Official Live MCQ Bangladesh operations workspace',
      ownerId: adminId,
    },
  });
  await prisma.organizationMember.upsert({
    where: { organizationId_userId: { organizationId: defaultOrg.id, userId: adminId } },
    update: { role: OrganizationMemberRole.OWNER },
    create: { organizationId: defaultOrg.id, userId: adminId, role: OrganizationMemberRole.OWNER },
  });

  // 3. Categories -> Subcategories -> Subjects -> Topics -> Chapters
  const catMap = new Map<string, string>();
  const subjectMap = new Map<string, string>();
  const topicMap = new Map<string, string>();

  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { nameEn: c.nameEn, nameBn: c.nameBn, description: c.desc, icon: c.icon, color: c.color, orderIndex: i + 1 },
      create: { slug: c.slug, nameEn: c.nameEn, nameBn: c.nameBn, description: c.desc, icon: c.icon, color: c.color, orderIndex: i + 1 },
    });
    catMap.set(c.slug, cat.id);
  }

  const taxonomySeeds: Array<{
    catSlug: string;
    subSlug: string;
    subEn: string;
    subBn: string;
    subjSlug: string;
    subjEn: string;
    subjBn: string;
    topics: Array<{ slug: string; en: string; bn: string; featured?: boolean; chapters: Array<{ slug: string; en: string; bn: string }> }>;
  }> = [
    {
      catSlug: 'bangla',
      subSlug: 'bangla-grammar-sub',
      subEn: 'Grammar & Literature',
      subBn: 'ব্যাকরণ ও সাহিত্য',
      subjSlug: 'bangla-grammar',
      subjEn: 'Bangla Grammar',
      subjBn: 'বাংলা ব্যাকরণ',
      topics: [
        { slug: 'sandhi', en: 'Sandhi (সন্ধি)', bn: 'সন্ধি', featured: true, chapters: [{ slug: 'swar-sandhi', en: 'Swar Sandhi', bn: 'স্বরসন্ধি' }, { slug: 'byanjan-sandhi', en: 'Byanjan Sandhi', bn: 'ব্যঞ্জনসন্ধি' }] },
        { slug: 'somash', en: 'Somash (সমাস)', bn: 'সমাস', featured: true, chapters: [{ slug: 'dwandwa-somash', en: 'Dwandwa & Karmadharaya', bn: 'দ্বন্দ্ব ও কর্মধারয়' }] },
        { slug: 'karok-bibhokti', en: 'Karok & Bibhokti', bn: 'কারক ও বিভক্তি', featured: true, chapters: [{ slug: 'karok-basics', en: 'Karok Classification', bn: 'কারকের শ্রেণিবিভাগ' }] },
        { slug: 'bangla-literature-ancient', en: 'Ancient & Medieval Literature', bn: 'প্রাচীন ও মধ্যযুগের সাহিত্য', featured: false, chapters: [{ slug: 'charyapada', en: 'Charyapada', bn: 'চর্যাপদ' }] },
      ],
    },
    {
      catSlug: 'english',
      subSlug: 'english-core',
      subEn: 'Grammar & Vocabulary',
      subBn: 'গ্রামার ও ভোকাবুলারি',
      subjSlug: 'english-grammar',
      subjEn: 'English Grammar',
      subjBn: 'ইংরেজি ব্যাকরণ',
      topics: [
        { slug: 'grammar', en: 'Parts of Speech & Clauses', bn: 'পার্টস অব স্পিচ ও ক্লজ', featured: true, chapters: [{ slug: 'clauses', en: 'Clauses & Phrases', bn: 'ক্লজ ও ফ্রেজ' }] },
        { slug: 'prepositions', en: 'Appropriate Prepositions', bn: 'অ্যাপ্রোপ্রিয়েট প্রিপোজিশন', featured: true, chapters: [{ slug: 'verb-prep', en: 'Verb + Preposition', bn: 'ভার্ব + প্রিপোজিশন' }] },
        { slug: 'idioms-phrases', en: 'Idioms & Phrases', bn: 'ইডিয়মস ও ফ্রেজেস', featured: false, chapters: [{ slug: 'common-idioms', en: 'BCS Repeated Idioms', bn: 'বিসিএস ইডিয়মস' }] },
      ],
    },
    {
      catSlug: 'bangladesh-affairs',
      subSlug: 'bd-history-sub',
      subEn: 'History & Liberation War',
      subBn: 'ইতিহাস ও মুক্তিযুদ্ধ',
      subjSlug: 'bd-history',
      subjEn: 'Bangladesh History',
      subjBn: 'বাংলাদেশের ইতিহাস',
      topics: [
        { slug: 'liberation-war', en: 'Liberation War 1971', bn: 'মুক্তিযুদ্ধ ১৯৭১', featured: true, chapters: [{ slug: 'sectors', en: '11 Sectors & Commanders', bn: '১১টি সেক্টর' }] },
        { slug: 'language-movement', en: 'Language Movement 1952', bn: 'ভাষা আন্দোলন ১৯৫২', featured: true, chapters: [{ slug: 'events-1952', en: 'Key Events of 1952', bn: '১৯৫২ এর ঘটনাপ্রবাহ' }] },
      ],
    },
    {
      catSlug: 'international-affairs',
      subSlug: 'intl-org-sub',
      subEn: 'Global Organizations',
      subBn: 'আন্তর্জাতিক সংস্থা',
      subjSlug: 'intl-organizations',
      subjEn: 'United Nations & Treaties',
      subjBn: 'জাতিসংঘ ও চুক্তি',
      topics: [
        { slug: 'united-nations', en: 'United Nations System', bn: 'জাতিসংঘ ও অঙ্গসংগঠন', featured: true, chapters: [{ slug: 'un-hq', en: 'UN Headquarters', bn: 'সদর দপ্তর' }] },
        { slug: 'global-treaties', en: 'Major International Treaties', bn: 'আন্তর্জাতিক চুক্তি ও সম্মেলন', featured: false, chapters: [{ slug: 'climate-treaties', en: 'Climate Agreements', bn: 'জলবায়ু চুক্তি' }] },
      ],
    },
    {
      catSlug: 'mathematics',
      subSlug: 'math-arith-sub',
      subEn: 'Arithmetic & Algebra',
      subBn: 'পাটিগণিত ও বীজগণিত',
      subjSlug: 'arithmetic',
      subjEn: 'Arithmetic',
      subjBn: 'পাটিগণিত',
      topics: [
        { slug: 'percentage', en: 'Percentage & Profit-Loss', bn: 'শতকরা ও লাভ-ক্ষতি', featured: true, chapters: [{ slug: 'pct-basics', en: 'Percentage Problems', bn: 'শতকরা হিসাব' }] },
        { slug: 'interest-ratio', en: 'Simple & Compound Interest', bn: 'সরল ও যৌগিক মুনাফা', featured: true, chapters: [{ slug: 'compound', en: 'Compound Interest', bn: 'চক্রবৃদ্ধি মুনাফা' }] },
      ],
    },
    {
      catSlug: 'general-science',
      subSlug: 'science-physics-sub',
      subEn: 'Physics & Biology',
      subBn: 'পদার্থ ও জীববিজ্ঞান',
      subjSlug: 'daily-science',
      subjEn: 'Daily Science',
      subjBn: 'প্রাত্যহিক বিজ্ঞান',
      topics: [
        { slug: 'human-body', en: 'Human Body & Vitamins', bn: 'মানবদেহ ও ভিটামিন', featured: true, chapters: [{ slug: 'vitamins', en: 'Vitamins & Diseases', bn: 'ভিটামিন ও রোগ' }] },
      ],
    },
    {
      catSlug: 'ict-computer',
      subSlug: 'ict-core-sub',
      subEn: 'Computing & Networks',
      subBn: 'কম্পিউটার ও নেটওয়ার্কিং',
      subjSlug: 'computer-fundamentals',
      subjEn: 'Computer Fundamentals',
      subjBn: 'কম্পিউটার মৌলিক',
      topics: [
        { slug: 'networking-protocols', en: 'Networking & Internet', bn: 'নেটওয়ার্কিং ও ইন্টারনেট', featured: true, chapters: [{ slug: 'osi-tcp', en: 'OSI & TCP/IP', bn: 'OSI মডেল' }] },
      ],
    },
    {
      catSlug: 'constitution-law',
      subSlug: 'bd-const-sub',
      subEn: 'Constitutional & Penal Law',
      subBn: 'সাংবিধানিক ও ফৌজদারি আইন',
      subjSlug: 'bd-constitution',
      subjEn: 'Constitution of Bangladesh',
      subjBn: 'বাংলাদেশের সংবিধান',
      topics: [
        { slug: 'fundamental-rights', en: 'Fundamental Rights & Articles', bn: 'মৌলিক অধিকার ও অনুচ্ছেদ', featured: true, chapters: [{ slug: 'articles-26-44', en: 'Articles 26–44', bn: 'অনুচ্ছেদ ২৬–৪৪' }] },
      ],
    },
  ];

  for (const t of taxonomySeeds) {
    const categoryId = catMap.get(t.catSlug);
    if (!categoryId) continue;

    const sub = await prisma.subcategory.upsert({
      where: { categoryId_slug: { categoryId, slug: t.subSlug } },
      update: { nameEn: t.subEn, nameBn: t.subBn },
      create: { categoryId, slug: t.subSlug, nameEn: t.subEn, nameBn: t.subBn },
    });

    const subj = await prisma.subject.upsert({
      where: { subcategoryId_slug: { subcategoryId: sub.id, slug: t.subjSlug } },
      update: { nameEn: t.subjEn, nameBn: t.subjBn },
      create: { subcategoryId: sub.id, slug: t.subjSlug, nameEn: t.subjEn, nameBn: t.subjBn },
    });
    subjectMap.set(t.subjSlug, subj.id);

    for (let ti = 0; ti < t.topics.length; ti++) {
      const tp = t.topics[ti];
      const topic = await prisma.topic.upsert({
        where: { slug: tp.slug },
        update: { subjectId: subj.id, nameEn: tp.en, nameBn: tp.bn, isFeatured: !!tp.featured, orderIndex: ti + 1 },
        create: { subjectId: subj.id, slug: tp.slug, nameEn: tp.en, nameBn: tp.bn, isFeatured: !!tp.featured, orderIndex: ti + 1 },
      });
      topicMap.set(tp.slug, topic.id);

      for (let ci = 0; ci < tp.chapters.length; ci++) {
        const ch = tp.chapters[ci];
        await prisma.chapter.upsert({
          where: { topicId_slug: { topicId: topic.id, slug: ch.slug } },
          update: { nameEn: ch.en, nameBn: ch.bn, orderIndex: ci + 1 },
          create: { topicId: topic.id, slug: ch.slug, nameEn: ch.en, nameBn: ch.bn, orderIndex: ci + 1 },
        });
      }
    }
  }

  // 4. Realistic Bilingual MCQs across 2017–2026
  const mcqSeeds = [
    {
      cat: 'bangla', subj: 'bangla-grammar', topic: 'sandhi', examGroup: ExamCategoryGroup.BCS, year: 2025, diff: DifficultyLevel.EASY, repeated: true, count: 5,
      source: '46th BCS Preliminary', ref: 'BPSC Question Paper 2024/2025',
      stemBn: '‘গবেষণা’ শব্দের সঠিক সন্ধি-বিচ্ছেদ কোনটি?', stemEn: 'What is the correct Sandhi breakup of the word "Gobeshona" (গবেষণা)?',
      expBn: '‘গো + এষণা = গবেষণা’ একটি নিপাতনে সিদ্ধ নয় বরং নিয়মানুগ স্বরসন্ধি (ও + এ = অব্ + এ)।',
      expEn: '"Go + Eshona = Gobeshona" follows the vowel sandhi rule where ও + এ transforms into অব্ + এ.',
      correct: 'A', tags: ['sandhi', 'bcs-repeated', 'bangla-grammar'],
      options: [
        { k: 'A', bn: 'গো + এষণা', en: 'Go + Eshona' },
        { k: 'B', bn: 'গব + এষণা', en: 'Gob + Eshona' },
        { k: 'C', bn: 'গৌ + এষণা', en: 'Gou + Eshona' },
        { k: 'D', bn: 'গবে + ষনা', en: 'Gobe + Shona' },
      ],
    },
    {
      cat: 'bangla', subj: 'bangla-grammar', topic: 'somash', examGroup: ExamCategoryGroup.BCS, year: 2024, diff: DifficultyLevel.MEDIUM, repeated: true, count: 4,
      source: '45th BCS Preliminary', ref: 'BPSC Official Paper',
      stemBn: '‘সিংহপুরুষ’ কোন সমাসের উদাহরণ?', stemEn: '"Singhopurush" (সিংহপুরুষ) is an example of which Somash?',
      expBn: '‘পুরুষ সিংহের ন্যায় = সিংহপুরুষ’ এটি উপমিত কর্মধারয় সমাস, কারণ এখানে সাধারণ ধর্মের উল্লেখ নেই।',
      expEn: 'Because the common quality is omitted while comparing Purush to Singho, it is Upomito Karmadharaya.',
      correct: 'B', tags: ['somash', 'bcs', 'primary'],
      options: [
        { k: 'A', bn: 'উপমান কর্মধারয়', en: 'Upoman Karmadharaya' },
        { k: 'B', bn: 'উপমিত কর্মধারয়', en: 'Upomito Karmadharaya' },
        { k: 'C', bn: 'রূপক কর্মধারয়', en: 'Rupok Karmadharaya' },
        { k: 'D', bn: 'বহুব্রীহি সমাস', en: 'Bahubrihi Somash' },
      ],
    },
    {
      cat: 'bangla', subj: 'bangla-grammar', topic: 'bangla-literature-ancient', examGroup: ExamCategoryGroup.PRIMARY, year: 2023, diff: DifficultyLevel.EASY, repeated: true, count: 6,
      source: 'Primary Assistant Teacher 2023', ref: 'DPE Archive 2023',
      stemBn: 'বাংলা সাহিত্যের প্রাচীনতম নিদর্শন কোনটি?', stemEn: 'Which is the oldest surviving literary specimen of Bengali literature?',
      expBn: '১৯০৭ সালে হরপ্রসাদ শাস্ত্রী নেপালের রাজদরবার থেকে বাংলা সাহিত্যের প্রাচীনতম নিদর্শন চর্যাপদ আবিষ্কার করেন।',
      expEn: 'Charyapada was discovered by Haraprasad Shastri in 1907 from the Royal Library of Nepal.',
      correct: 'C', tags: ['charyapada', 'primary', 'bcs', 'ntrca'],
      options: [
        { k: 'A', bn: 'শ্রীকৃষ্ণকীর্তন', en: 'Srikrishnakirtan' },
        { k: 'B', bn: 'মৈমনসিংহ গীতিকা', en: 'Mymensingh Gitika' },
        { k: 'C', bn: 'চর্যাপদ', en: 'Charyapada' },
        { k: 'D', bn: 'মঙ্গলকাব্য', en: 'Mangalkavya' },
      ],
    },
    {
      cat: 'english', subj: 'english-grammar', topic: 'prepositions', examGroup: ExamCategoryGroup.BANK, year: 2025, diff: DifficultyLevel.MEDIUM, repeated: true, count: 4,
      source: 'Bangladesh Bank AD 2025', ref: 'BB Recruitment Exam',
      stemBn: 'সঠিক Preposition বসান: He is blind ___ his own faults.', stemEn: 'Choose the correct preposition: He is blind ___ his own faults.',
      expBn: '‘Blind to’ অর্থ কোনো দোষ বা ত্রুটির প্রতি উদাসীন থাকা; ‘blind of/in’ অর্থ চোখে অন্ধ।',
      expEn: '"Blind to" means indifferent or oblivious to faults, whereas "blind of/in" refers to physical blindness.',
      correct: 'B', tags: ['preposition', 'bank-ad', 'english'],
      options: [
        { k: 'A', bn: 'of', en: 'of' },
        { k: 'B', bn: 'to', en: 'to' },
        { k: 'C', bn: 'in', en: 'in' },
        { k: 'D', bn: 'with', en: 'with' },
      ],
    },
    {
      cat: 'english', subj: 'english-grammar', topic: 'idioms-phrases', examGroup: ExamCategoryGroup.BCS, year: 2022, diff: DifficultyLevel.EASY, repeated: true, count: 5,
      source: '44th BCS Preliminary', ref: 'BPSC Archive',
      stemBn: '“A bolt from the blue” idiom-টির সঠিক অর্থ কী?', stemEn: 'What does the idiom "A bolt from the blue" mean?',
      expBn: '‘A bolt from the blue’ অর্থ সম্পূর্ণ অপ্রত্যাশিত বা আকস্মিক ঘটনা।',
      expEn: 'It refers to a sudden, completely unexpected event or shock.',
      correct: 'A', tags: ['idioms', 'bcs', 'english'],
      options: [
        { k: 'A', bn: 'An unexpected calamity / event', en: 'An unexpected calamity / event' },
        { k: 'B', bn: 'Heavy rainfall', en: 'Heavy rainfall' },
        { k: 'C', bn: 'A long journey', en: 'A long journey' },
        { k: 'D', bn: 'A blue sky', en: 'A blue sky' },
      ],
    },
    {
      cat: 'english', subj: 'english-grammar', topic: 'grammar', examGroup: ExamCategoryGroup.NTRCA, year: 2024, diff: DifficultyLevel.HARD, repeated: false, count: 1,
      source: '18th NTRCA Preliminary', ref: 'NTRCA Archive 2024',
      stemBn: 'Identify the underlined clause: I know *where he lives*.', stemEn: 'Identify the type of clause: "I know where he lives."',
      expBn: 'এখানে ‘where he lives’ মূল verb ‘know’-এর object হিসেবে কাজ করছে, তাই এটি Noun clause।',
      expEn: 'The clause acts as the direct object of the transitive verb "know", making it a Noun clause.',
      correct: 'D', tags: ['clauses', 'ntrca', 'grammar'],
      options: [
        { k: 'A', bn: 'Adverbial clause', en: 'Adverbial clause' },
        { k: 'B', bn: 'Adjective clause', en: 'Adjective clause' },
        { k: 'C', bn: 'Principal clause', en: 'Principal clause' },
        { k: 'D', bn: 'Noun clause', en: 'Noun clause' },
      ],
    },
    {
      cat: 'bangladesh-affairs', subj: 'bd-history', topic: 'liberation-war', examGroup: ExamCategoryGroup.BCS, year: 2026, diff: DifficultyLevel.EASY, repeated: true, count: 7,
      source: '47th BCS Special Model & Archive', ref: 'Liberation War Museum Ref',
      stemBn: '১৯৭১ সালের মহান মুক্তিযুদ্ধে বাংলাদেশকে কয়টি সেক্টরে ভাগ করা হয়েছিল?', stemEn: 'Into how many sectors was Bangladesh divided during the Liberation War of 1971?',
      expBn: '১৯৭১ সালের মুক্তিযুদ্ধ পরিচালনার জন্য বাংলাদেশকে ১১টি সেক্টরে ভাগ করা হয়। ১০ নং সেক্টর ছিল নৌ-কমান্ডো সেক্টর।',
      expEn: 'Bangladesh was divided into 11 war sectors; Sector 10 was the naval commando sector with no fixed land boundary.',
      correct: 'B', tags: ['liberation-war', '1971', 'bcs-repeated'],
      options: [
        { k: 'A', bn: '১০টি', en: '10' },
        { k: 'B', bn: '১১টি', en: '11' },
        { k: 'C', bn: '১২টি', en: '12' },
        { k: 'D', bn: '১৪টি', en: '14' },
      ],
    },
    {
      cat: 'bangladesh-affairs', subj: 'bd-history', topic: 'language-movement', examGroup: ExamCategoryGroup.GOVT_JOBS, year: 2021, diff: DifficultyLevel.EASY, repeated: true, count: 4,
      source: 'Ministry Recruitment 2021', ref: 'Govt Job Archive',
      stemBn: 'ইউনেস্কো কত সালে ২১শে ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস হিসেবে ঘোষণা করে?', stemEn: 'In which year did UNESCO proclaim 21 February as International Mother Language Day?',
      expBn: '১৯৯৯ সালের ১৭ নভেম্বর ইউনেস্কোর ৩০তম সাধারণ অধিবেশনে ২১শে ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস ঘোষণা করা হয়।',
      expEn: 'UNESCO proclaimed 21 February as International Mother Language Day on 17 November 1999.',
      correct: 'C', tags: ['unesco', 'language-movement', 'govt-jobs'],
      options: [
        { k: 'A', bn: '১৯৯৭', en: '1997' },
        { k: 'B', bn: '১৯৯৮', en: '1998' },
        { k: 'C', bn: '১৯৯৯', en: '1999' },
        { k: 'D', bn: '২০০০', en: '2000' },
      ],
    },
    {
      cat: 'international-affairs', subj: 'intl-organizations', topic: 'united-nations', examGroup: ExamCategoryGroup.BCS, year: 2020, diff: DifficultyLevel.EASY, repeated: true, count: 5,
      source: '41st BCS Preliminary', ref: 'UN Official Charter',
      stemBn: 'আন্তর্জাতিক বিচার আদালতের (ICJ) সদর দপ্তর কোথায় অবস্থিত?', stemEn: 'Where is the headquarters of the International Court of Justice (ICJ) located?',
      expBn: 'ICJ-এর সদর দপ্তর নেদারল্যান্ডসের দ্য হেগ (Peace Palace) শহরে অবস্থিত।',
      expEn: 'The ICJ is seated at the Peace Palace in The Hague, Netherlands.',
      correct: 'A', tags: ['un', 'icj', 'international'],
      options: [
        { k: 'A', bn: 'দ্য হেগ, নেদারল্যান্ডস', en: 'The Hague, Netherlands' },
        { k: 'B', bn: 'জেনেভা, সুইজারল্যান্ড', en: 'Geneva, Switzerland' },
        { k: 'C', bn: 'নিউইয়র্ক, যুক্তরাষ্ট্র', en: 'New York, USA' },
        { k: 'D', bn: 'ভিয়েনা, অস্ট্রিয়া', en: 'Vienna, Austria' },
      ],
    },
    {
      cat: 'mathematics', subj: 'arithmetic', topic: 'percentage', examGroup: ExamCategoryGroup.BANK, year: 2024, diff: DifficultyLevel.MEDIUM, repeated: true, count: 3,
      source: 'Combined 8 Bank Senior Officer 2024', ref: 'Bank Math Archive',
      stemBn: 'একটি পণ্যের মূল্য ২০% বাড়ানোর পর আবার ২০% কমানো হলে মূল্যের কী পরিবর্তন হবে?', stemEn: 'If the price of an item is increased by 20% and then decreased by 20%, what is the net change?',
      expBn: 'সূত্র: x + y + (xy/100) = 20 - 20 - (400/100) = -4%, অর্থাৎ ৪% কমবে।',
      expEn: 'Using net change formula: 20 - 20 + (20 × -20)/100 = -4%, meaning a 4% decrease.',
      correct: 'C', tags: ['percentage', 'bank-math', 'arithmetic'],
      options: [
        { k: 'A', bn: 'কোনো পরিবর্তন হবে না', en: 'No change' },
        { k: 'B', bn: '৪% বৃদ্ধি পাবে', en: '4% increase' },
        { k: 'C', bn: '৪% হ্রাস পাবে', en: '4% decrease' },
        { k: 'D', bn: '২% হ্রাস পাবে', en: '2% decrease' },
      ],
    },
    {
      cat: 'mathematics', subj: 'arithmetic', topic: 'interest-ratio', examGroup: ExamCategoryGroup.RAILWAY, year: 2023, diff: DifficultyLevel.MEDIUM, repeated: false, count: 1,
      source: 'Bangladesh Railway Recruitment 2023', ref: 'Railway Archive',
      stemBn: 'বার্ষিক ১০% মুনাফায় ৫০০০ টাকার ২ বছরের সরল মুনাফা কত?', stemEn: 'What is the simple interest on BDT 5,000 at 10% per annum for 2 years?',
      expBn: 'I = P × n × r = 5000 × 2 × 0.10 = 1000 টাকা।',
      expEn: 'Simple Interest I = P × r × t = 5000 × 0.10 × 2 = BDT 1,000.',
      correct: 'B', tags: ['interest', 'railway', 'math'],
      options: [
        { k: 'A', bn: '৫০০ টাকা', en: 'BDT 500' },
        { k: 'B', bn: '১০০০ টাকা', en: 'BDT 1,000' },
        { k: 'C', bn: '১০৫০ টাকা', en: 'BDT 1,050' },
        { k: 'D', bn: '১২০০ টাকা', en: 'BDT 1,200' },
      ],
    },
    {
      cat: 'general-science', subj: 'daily-science', topic: 'human-body', examGroup: ExamCategoryGroup.BCS, year: 2019, diff: DifficultyLevel.EASY, repeated: true, count: 4,
      source: '40th BCS Preliminary', ref: 'Science Archive',
      stemBn: 'কোন ভিটামিনের অভাবে স্কার্ভি রোগ হয়?', stemEn: 'Deficiency of which vitamin causes scurvy?',
      expBn: 'ভিটামিন সি (অ্যাসকরবিক এসিড)-এর অভাবে স্কার্ভি রোগ হয়।',
      expEn: 'Vitamin C (ascorbic acid) deficiency causes scurvy.',
      correct: 'C', tags: ['vitamin', 'biology', 'bcs'],
      options: [
        { k: 'A', bn: 'ভিটামিন এ', en: 'Vitamin A' },
        { k: 'B', bn: 'ভিটামিন বি', en: 'Vitamin B' },
        { k: 'C', bn: 'ভিটামিন সি', en: 'Vitamin C' },
        { k: 'D', bn: 'ভিটামিন ডি', en: 'Vitamin D' },
      ],
    },
    {
      cat: 'ict-computer', subj: 'computer-fundamentals', topic: 'networking-protocols', examGroup: ExamCategoryGroup.BANK, year: 2022, diff: DifficultyLevel.MEDIUM, repeated: true, count: 3,
      source: 'Sonali Bank IT Officer 2022', ref: 'ICT Bank Archive',
      stemBn: 'OSI মডেলে মোট কয়টি স্তর (Layer) রয়েছে?', stemEn: 'How many layers are there in the OSI reference model?',
      expBn: 'OSI মডেলে ৭টি স্তর রয়েছে: Physical, Data Link, Network, Transport, Session, Presentation, Application।',
      expEn: 'The OSI model defines 7 distinct layers from Physical up to Application.',
      correct: 'D', tags: ['osi', 'networking', 'ict'],
      options: [
        { k: 'A', bn: '৪টি', en: '4' },
        { k: 'B', bn: '৫টি', en: '5' },
        { k: 'C', bn: '৬টি', en: '6' },
        { k: 'D', bn: '৭টি', en: '7' },
      ],
    },
    {
      cat: 'constitution-law', subj: 'bd-constitution', topic: 'fundamental-rights', examGroup: ExamCategoryGroup.BAR_COUNCIL, year: 2025, diff: DifficultyLevel.MEDIUM, repeated: true, count: 5,
      source: 'Bangladesh Bar Council MCQ 2025', ref: 'Constitution of Bangladesh',
      stemBn: 'বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে আইনের দৃষ্টিতে সমতার কথা বলা হয়েছে?', stemEn: 'Which article of the Constitution of Bangladesh guarantees equality before law?',
      expBn: 'সংবিধানের ২৭ নং অনুচ্ছেদে বলা হয়েছে: “সকল নাগরিক আইনের দৃষ্টিতে সমান এবং আইনের সমান আশ্রয় লাভের অধিকারী।”',
      expEn: 'Article 27 guarantees that all citizens are equal before law and entitled to equal protection of law.',
      correct: 'A', tags: ['constitution', 'bar-council', 'bjs'],
      options: [
        { k: 'A', bn: 'অনুচ্ছেদ ২৭', en: 'Article 27' },
        { k: 'B', bn: 'অনুচ্ছেদ ২৮', en: 'Article 28' },
        { k: 'C', bn: 'অনুচ্ছেদ ৩২', en: 'Article 32' },
        { k: 'D', bn: 'অনুচ্ছেদ ৪৪', en: 'Article 44' },
      ],
    },
    {
      cat: 'constitution-law', subj: 'bd-constitution', topic: 'fundamental-rights', examGroup: ExamCategoryGroup.BJS, year: 2018, diff: DifficultyLevel.HARD, repeated: true, count: 3,
      source: '12th BJS Preliminary 2018', ref: 'BJSC Archive',
      stemBn: 'মৌলিক অধিকার বলবৎ করার জন্য হাইকোর্ট বিভাগে রিট দায়ের করা হয় সংবিধানের কোন অনুচ্ছেদে?', stemEn: 'Under which article of the Bangladesh Constitution can writ petitions be filed in the High Court Division?',
      expBn: 'সংবিধানের ১০২ নং অনুচ্ছেদের অধীনে হাইকোর্ট বিভাগে রিট দায়ের করা যায় এবং ৪৪ নং অনুচ্ছেদে এর অধিকার নিশ্চিত করা হয়েছে।',
      expEn: 'Article 102 empowers the High Court Division to issue writs for enforcement of fundamental rights.',
      correct: 'B', tags: ['writ', 'bjs', 'bar-council'],
      options: [
        { k: 'A', bn: 'অনুচ্ছেদ ১০০', en: 'Article 100' },
        { k: 'B', bn: 'অনুচ্ছেদ ১০২', en: 'Article 102' },
        { k: 'C', bn: 'অনুচ্ছেদ ১০৫', en: 'Article 105' },
        { k: 'D', bn: 'অনুচ্ছেদ ১১০', en: 'Article 110' },
      ],
    },
    {
      cat: 'bangladesh-affairs', subj: 'bd-history', topic: 'liberation-war', examGroup: ExamCategoryGroup.BCS, year: 2017, diff: DifficultyLevel.EASY, repeated: true, count: 6,
      source: '38th BCS Preliminary 2017', ref: 'BPSC Archive 2017',
      stemBn: 'মুজিবনগর সরকার গঠিত হয় কবে?', stemEn: 'When was the Mujibnagar Government formed?',
      expBn: '১৯৭১ সালের ১০ এপ্রিল মুজিবনগর সরকার গঠিত হয় এবং ১৭ এপ্রিল শপথ গ্রহণ করে।',
      expEn: 'The Provisional Government of Bangladesh (Mujibnagar Government) was formed on 10 April 1971 and sworn in on 17 April 1971.',
      correct: 'A', tags: ['mujibnagar', '1971', 'bcs-2017'],
      options: [
        { k: 'A', bn: '১০ এপ্রিল ১৯৭১', en: '10 April 1971' },
        { k: 'B', bn: '১৭ এপ্রিল ১৯৭১', en: '17 April 1971' },
        { k: 'C', bn: '২৬ মার্চ ১৯৭১', en: '26 March 1971' },
        { k: 'D', bn: '১৬ ডিসেম্বর ১৯৭১', en: '16 December 1971' },
      ],
    },
    {
      cat: 'current-affairs', subj: undefined, topic: undefined, examGroup: ExamCategoryGroup.BCS, year: 2026, diff: DifficultyLevel.MEDIUM, repeated: false, count: 1,
      source: 'Live MCQ Editorial 2026', ref: 'Current Affairs Digest 2026',
      stemBn: 'বাংলাদেশের প্রথম মেট্রোরেল লাইন (MRT Line-6) কোন দুটি স্টেশনের মধ্যে সম্পূর্ণ চালু রয়েছে?', stemEn: 'Between which two terminal stations does Dhaka Metro Rail MRT Line-6 operate?',
      expBn: 'MRT Line-6 উত্তরা উত্তর থেকে মতিঝিল পর্যন্ত যাত্রী পরিবহন করছে এবং কমলাপুর পর্যন্ত সম্প্রসারণ কাজ চলমান।',
      expEn: 'MRT Line-6 connects Uttara North to Motijheel, transforming Dhaka urban transit.',
      correct: 'B', tags: ['metro-rail', 'current-affairs', '2026'],
      options: [
        { k: 'A', bn: 'গাজীপুর থেকে মতিঝিল', en: 'Gazipur to Motijheel' },
        { k: 'B', bn: 'উত্তরা উত্তর থেকে মতিঝিল', en: 'Uttara North to Motijheel' },
        { k: 'C', bn: 'মিরপুর ১০ থেকে শাহবাগ', en: 'Mirpur 10 to Shahbagh' },
        { k: 'D', bn: 'আগারগাঁও থেকে সায়দাবাদ', en: 'Agargaon to Sayedabad' },
      ],
    },
    {
      cat: 'economics', subj: undefined, topic: undefined, examGroup: ExamCategoryGroup.BANK, year: 2025, diff: DifficultyLevel.MEDIUM, repeated: true, count: 3,
      source: 'Bangladesh Bank Officer 2025', ref: 'Monetary Policy Statement',
      stemBn: 'বাংলাদেশে মুদ্রানীতি (Monetary Policy) প্রণয়ন করে কোন প্রতিষ্ঠান?', stemEn: 'Which institution formulates the Monetary Policy in Bangladesh?',
      expBn: 'বাংলাদেশের কেন্দ্রীয় ব্যাংক ‘বাংলাদেশ ব্যাংক’ মুদ্রানীতি প্রণয়ন ও বাস্তবায়ন করে।',
      expEn: 'Bangladesh Bank, the central bank of Bangladesh, formulates and implements monetary policy.',
      correct: 'C', tags: ['economics', 'monetary-policy', 'bank'],
      options: [
        { k: 'A', bn: 'অর্থ মন্ত্রণালয়', en: 'Ministry of Finance' },
        { k: 'B', bn: 'জাতীয় রাজস্ব বোর্ড (NBR)', en: 'National Board of Revenue' },
        { k: 'C', bn: 'বাংলাদেশ ব্যাংক', en: 'Bangladesh Bank' },
        { k: 'D', bn: 'পরিকল্পনা কমিশন', en: 'Planning Commission' },
      ],
    },
    {
      cat: 'geography-environment', subj: undefined, topic: undefined, examGroup: ExamCategoryGroup.PRIMARY, year: 2024, diff: DifficultyLevel.EASY, repeated: true, count: 4,
      source: 'Primary Teacher 2024', ref: 'Geography Archive',
      stemBn: 'বাংলাদেশের একমাত্র প্রবাল দ্বীপ কোনটি?', stemEn: 'Which is the only coral island in Bangladesh?',
      expBn: 'সেন্টমার্টিন দ্বীপ (নারিকেল জিঞ্জিরা) বাংলাদেশের একমাত্র প্রবাল দ্বীপ।',
      expEn: 'St. Martin’s Island (Narikel Jinjira) is Bangladesh’s only coral island, located in the Bay of Bengal.',
      correct: 'A', tags: ['geography', 'island', 'primary'],
      options: [
        { k: 'A', bn: 'সেন্টমার্টিন দ্বীপ', en: 'St. Martin’s Island' },
        { k: 'B', bn: 'মহেশখালী', en: 'Maheshkhali' },
        { k: 'C', bn: 'সন্দ্বীপ', en: 'Sandwip' },
        { k: 'D', bn: 'হাতিয়া', en: 'Hatiya' },
      ],
    },
    {
      cat: 'ethics-governance', subj: undefined, topic: undefined, examGroup: ExamCategoryGroup.BCS, year: 2023, diff: DifficultyLevel.MEDIUM, repeated: true, count: 2,
      source: '45th BCS Preliminary', ref: 'Governance Ethics Paper',
      stemBn: '‘সুশাসন’ (Good Governance) প্রত্যয়টি সর্বপ্রথম কোন সংস্থা ব্যবহার করে?', stemEn: 'Which organization first popularized the concept of "Good Governance"?',
      expBn: '১৯৮৯ সালে বিশ্বব্যাংক সর্বপ্রথম সাব-সাহারান আফ্রিকার প্রেক্ষাপটে ‘সুশাসন’ প্রত্যয়টি ব্যবহার করে।',
      expEn: 'The World Bank first introduced the concept of "Good Governance" in its 1989 report.',
      correct: 'B', tags: ['governance', 'ethics', 'bcs'],
      options: [
        { k: 'A', bn: 'জাতিসংঘ', en: 'United Nations' },
        { k: 'B', bn: 'বিশ্বব্যাংক', en: 'World Bank' },
        { k: 'C', bn: 'IMF', en: 'IMF' },
        { k: 'D', bn: 'UNDP', en: 'UNDP' },
      ],
    },
  ];

  const questionIds: string[] = [];
  for (const q of mcqSeeds) {
    const categoryId = catMap.get(q.cat);
    if (!categoryId) continue;
    const hash = contentHash(q.stemEn);
    const existing = await prisma.question.findUnique({ where: { contentHash: hash } });
    if (existing) {
      questionIds.push(existing.id);
      continue;
    }

    const created = await prisma.question.create({
      data: {
        categoryId,
        subjectId: q.subj ? subjectMap.get(q.subj) : null,
        topicId: q.topic ? topicMap.get(q.topic) : null,
        stemBn: q.stemBn,
        stemEn: q.stemEn,
        correctOptionKey: q.correct,
        explanationBn: q.expBn,
        explanationEn: q.expEn,
        difficulty: q.diff,
        status: QuestionStatus.VERIFIED,
        examGroup: q.examGroup,
        year: q.year,
        source: q.source,
        reference: q.ref,
        tags: q.tags,
        isRepeated: q.repeated,
        appearanceCount: q.count,
        contentHash: hash,
        createdById: editorId,
        verifiedById: verifierId,
        verifiedAt: new Date(),
        options: {
          create: q.options.map((o, idx) => ({
            optionKey: o.k,
            textBn: o.bn,
            textEn: o.en,
            isCorrect: o.k === q.correct,
            orderIndex: idx,
          })),
        },
        appearances: {
          create: [{ examName: q.source, examGroup: q.examGroup, year: q.year }],
        },
      },
    });
    questionIds.push(created.id);
  }

  // 5. Archive Papers (2017–2026)
  const archiveSeeds = [
    { slug: '47th-bcs-prelim-model-2026', titleEn: '47th BCS Special Preliminary Archive', titleBn: '৪৭তম বিসিএস প্রিলিমিনারি প্রশ্নপত্র', group: ExamCategoryGroup.BCS, year: 2026, marks: 200, dur: 120, neg: 0.5, isPremium: true },
    { slug: '46th-bcs-prelim-2025', titleEn: '46th BCS Preliminary Exam', titleBn: '৪৬তম বিসিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BCS, year: 2025, marks: 200, dur: 120, neg: 0.5, isPremium: false },
    { slug: 'bb-ad-2025', titleEn: 'Bangladesh Bank AD Recruitment 2025', titleBn: 'বাংলাদেশ ব্যাংক সহকারী পরিচালক ২০২৫', group: ExamCategoryGroup.BANK, year: 2025, marks: 100, dur: 60, neg: 0.25, isPremium: true },
    { slug: '45th-bcs-prelim-2024', titleEn: '45th BCS Preliminary Exam', titleBn: '৪৫তম বিসিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BCS, year: 2024, marks: 200, dur: 120, neg: 0.5, isPremium: false },
    { slug: '18th-ntrca-2024', titleEn: '18th NTRCA Preliminary Test', titleBn: '১৮তম শিক্ষক নিবন্ধন প্রিলিমিনারি', group: ExamCategoryGroup.NTRCA, year: 2024, marks: 100, dur: 60, neg: 0.25, isPremium: false },
    { slug: 'primary-teacher-2023', titleEn: 'Primary Assistant Teacher Recruitment 2023', titleBn: 'প্রাথমিক সহকারী শিক্ষক নিয়োগ ২০২৩', group: ExamCategoryGroup.PRIMARY, year: 2023, marks: 80, dur: 60, neg: 0.25, isPremium: false },
    { slug: 'bar-council-2025', titleEn: 'Bangladesh Bar Council MCQ 2025', titleBn: 'বাংলাদেশ বার কাউন্সিল এমসিকিউ ২০২৫', group: ExamCategoryGroup.BAR_COUNCIL, year: 2025, marks: 100, dur: 60, neg: 0.25, isPremium: true },
    { slug: '44th-bcs-prelim-2022', titleEn: '44th BCS Preliminary Exam', titleBn: '৪৪তম বিসিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BCS, year: 2022, marks: 200, dur: 120, neg: 0.5, isPremium: false },
    { slug: '43rd-bcs-prelim-2021', titleEn: '43rd BCS Preliminary Exam', titleBn: '৪৩তম বিসিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BCS, year: 2021, marks: 200, dur: 120, neg: 0.5, isPremium: false },
    { slug: '41st-bcs-prelim-2020', titleEn: '41st BCS Preliminary Exam', titleBn: '৪১তম বিসিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BCS, year: 2020, marks: 200, dur: 120, neg: 0.5, isPremium: false },
    { slug: '40th-bcs-prelim-2019', titleEn: '40th BCS Preliminary Exam', titleBn: '৪০তম বিসিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BCS, year: 2019, marks: 200, dur: 120, neg: 0.5, isPremium: false },
    { slug: '12th-bjs-prelim-2018', titleEn: '12th BJS Preliminary Exam', titleBn: '১২তম বিজিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BJS, year: 2018, marks: 100, dur: 60, neg: 0.25, isPremium: true },
    { slug: '38th-bcs-prelim-2017', titleEn: '38th BCS Preliminary Exam', titleBn: '৩৮তম বিসিএস প্রিলিমিনারি পরীক্ষা', group: ExamCategoryGroup.BCS, year: 2017, marks: 200, dur: 120, neg: 0.5, isPremium: false },
  ];

  for (const ap of archiveSeeds) {
    const paper = await prisma.archivePaper.upsert({
      where: { slug: ap.slug },
      update: { totalQuestions: Math.min(questionIds.length, 10) },
      create: {
        slug: ap.slug,
        titleEn: ap.titleEn,
        titleBn: ap.titleBn,
        examGroup: ap.group,
        year: ap.year,
        examDate: new Date(`${ap.year}-05-15T10:00:00Z`),
        session: `${ap.year} Morning Session`,
        durationMinutes: ap.dur,
        totalMarks: ap.marks,
        totalQuestions: Math.min(questionIds.length, 10),
        negativeMark: ap.neg,
        source: 'Official Public Commission Archive',
        description: `Verified question paper and solutions for ${ap.titleEn}.`,
        isPremium: ap.isPremium,
        isPublished: true,
      },
    });

    for (let idx = 0; idx < Math.min(questionIds.length, 8); idx++) {
      await prisma.archivePaperQuestion.upsert({
        where: { archivePaperId_questionId: { archivePaperId: paper.id, questionId: questionIds[idx] } },
        update: {},
        create: { archivePaperId: paper.id, questionId: questionIds[idx], orderIndex: idx, marks: 1 },
      });
    }
  }

  // 6. Live & Model Exams
  const now = new Date();
  const examSeeds = [
    {
      slug: 'daily-live-bcs-sprint',
      titleEn: 'Daily Live BCS Preliminary Sprint #248',
      titleBn: 'দৈনিক লাইভ বিসিএস প্রিলিমিনারি পরীক্ষা #২৪৮',
      type: ExamType.DAILY_LIVE,
      group: ExamCategoryGroup.BCS,
      status: ExamStatus.LIVE,
      dur: 20,
      neg: 0.5,
      startAt: new Date(now.getTime() - 10 * 60 * 1000),
      endAt: new Date(now.getTime() + 6 * 60 * 60 * 1000),
      isPremium: false,
    },
    {
      slug: 'weekly-bank-ad-model',
      titleEn: 'Weekly Bank AD & Senior Officer Model Test',
      titleBn: 'সাপ্তাহিক ব্যাংক এডি ও সিনিয়র অফিসার মডেল টেস্ট',
      type: ExamType.WEEKLY,
      group: ExamCategoryGroup.BANK,
      status: ExamStatus.LIVE,
      dur: 30,
      neg: 0.25,
      startAt: new Date(now.getTime() - 30 * 60 * 1000),
      endAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      isPremium: false,
    },
    {
      slug: 'grand-47th-bcs-model-test',
      titleEn: '47th BCS Grand Full Model Test',
      titleBn: '৪৭তম বিসিএস গ্র্যান্ড ফুল মডেল টেস্ট',
      type: ExamType.GRAND_MODEL_TEST,
      group: ExamCategoryGroup.BCS,
      status: ExamStatus.SCHEDULED,
      dur: 120,
      neg: 0.5,
      startAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      endAt: new Date(now.getTime() + 48 * 60 * 60 * 1000),
      isPremium: true,
    },
    {
      slug: 'primary-special-revision-test',
      titleEn: 'Primary Teacher Final Revision Test',
      titleBn: 'প্রাথমিক শিক্ষক চূড়ান্ত রিভিশন পরীক্ষা',
      type: ExamType.FULL_MODEL_TEST,
      group: ExamCategoryGroup.PRIMARY,
      status: ExamStatus.LIVE,
      dur: 25,
      neg: 0.25,
      startAt: new Date(now.getTime() - 60 * 60 * 1000),
      endAt: new Date(now.getTime() + 72 * 60 * 60 * 1000),
      isPremium: false,
    },
    {
      slug: 'ntrca-subject-special',
      titleEn: '18th NTRCA Special Practice Exam',
      titleBn: '১৮তম এনটিআরসিএ স্পেশাল প্র্যাকটিস পরীক্ষা',
      type: ExamType.SPECIAL_PRACTICE,
      group: ExamCategoryGroup.NTRCA,
      status: ExamStatus.COMPLETED,
      dur: 20,
      neg: 0.25,
      startAt: new Date(now.getTime() - 48 * 60 * 60 * 1000),
      endAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      isPremium: false,
    },
  ];

  const examIds: string[] = [];
  for (const e of examSeeds) {
    const exam = await prisma.exam.upsert({
      where: { slug: e.slug },
      update: { status: e.status, isPublished: true, totalMarks: questionIds.length },
      create: {
        slug: e.slug,
        titleEn: e.titleEn,
        titleBn: e.titleBn,
        description: `Real-time competitive examination modeled after official ${e.group} standards.`,
        instructions: '1. Each correct answer awards 1 mark.\n2. Negative marking applies for wrong answers.\n3. Auto-submission occurs when timer reaches 00:00.\n4. Answers auto-save instantly.',
        examType: e.type,
        examGroup: e.group,
        status: e.status,
        startAt: e.startAt,
        endAt: e.endAt,
        durationMinutes: e.dur,
        totalMarks: questionIds.length,
        passMarks: Math.round(questionIds.length * 0.4),
        negativeMarkPerWrong: e.neg,
        randomizeQuestions: true,
        randomizeOptions: true,
        isPublished: true,
        isPremium: e.isPremium,
        createdById: userMap.get('exammanager@livemcq.bd') ?? adminId,
      },
    });
    examIds.push(exam.id);

    for (let idx = 0; idx < questionIds.length; idx++) {
      await prisma.examQuestion.upsert({
        where: { examId_questionId: { examId: exam.id, questionId: questionIds[idx] } },
        update: {},
        create: { examId: exam.id, questionId: questionIds[idx], orderIndex: idx, marks: 1 },
      });
    }
  }

  // 7. Sample Completed Exam Attempts & Verified Attendance Cards (for Leaderboard & Dashboard)
  const studentEmails = ['student@livemcq.bd', 'sadia@livemcq.bd', 'arif@livemcq.bd', 'mehedi@livemcq.bd', 'taslima@livemcq.bd'];
  const sampleScores = [
    { correct: 18, wrong: 1, un: 1, marks: 17.5, acc: 94.7, rank: 1 },
    { correct: 17, wrong: 2, un: 1, marks: 16.0, acc: 89.5, rank: 2 },
    { correct: 16, wrong: 2, un: 2, marks: 15.0, acc: 88.9, rank: 3 },
    { correct: 14, wrong: 4, un: 2, marks: 12.0, acc: 77.8, rank: 4 },
    { correct: 13, wrong: 3, un: 4, marks: 11.5, acc: 81.3, rank: 5 },
  ];

  const completedExamId = examIds[4] ?? examIds[0];
  for (let i = 0; i < studentEmails.length; i++) {
    const uid = userMap.get(studentEmails[i]);
    if (!uid || !completedExamId) continue;
    const s = sampleScores[i];
    const verCode = `LMQ-2026-VER-${1001 + i}`;

    const existingAtt = await prisma.attendanceRecord.findUnique({
      where: { userId_examId: { userId: uid, examId: completedExamId } },
    });
    if (!existingAtt) {
      const attempt = await prisma.examAttempt.create({
        data: {
          examId: completedExamId,
          userId: uid,
          status: AttemptStatus.SUBMITTED,
          startedAt: new Date(now.getTime() - 36 * 60 * 60 * 1000),
          submittedAt: new Date(now.getTime() - 35.5 * 60 * 60 * 1000),
          timeSpentSeconds: 780 + i * 45,
          totalQuestions: questionIds.length,
          answeredCount: s.correct + s.wrong,
          correctCount: s.correct,
          wrongCount: s.wrong,
          unansweredCount: s.un,
          obtainedMarks: s.marks,
          totalMarks: questionIds.length,
          accuracy: s.acc,
          rank: s.rank,
          percentile: Math.round((1 - i / studentEmails.length) * 100),
        },
      });

      await prisma.attendanceRecord.create({
        data: {
          verificationCode: verCode,
          userId: uid,
          examId: completedExamId,
          attemptId: attempt.id,
          status: AttendanceStatus.VERIFIED,
          examDate: attempt.startedAt,
          submittedAt: attempt.submittedAt,
          obtainedMarks: s.marks,
          totalMarks: questionIds.length,
          accuracy: s.acc,
          rank: s.rank,
          verifiedById: adminId,
          verifiedAt: new Date(),
        },
      });
    }

    await prisma.dailyGoal.upsert({
      where: { userId: uid },
      update: { currentStreak: 12 - i, longestStreak: 21 - i },
      create: {
        userId: uid,
        targetQuestions: 50,
        targetMinutes: 45,
        currentStreak: 12 - i,
        longestStreak: 21 - i,
        lastActiveDate: new Date(),
      },
    });
  }

  // 8. Subscription Plans & Coupons
  const planSeeds = [
    {
      code: 'FREE', nameEn: 'Free Starter', nameBn: 'ফ্রি স্টার্টার', price: 0, days: 3650, isPopular: false, order: 1,
      desc: 'Essential daily live quizzes & core MCQ practice.',
      features: ['Daily Live Mini Exams', 'Public Category Library', '2020–2024 Selected Archive', 'Basic Leaderboard'],
    },
    {
      code: 'MONTHLY_PRO', nameEn: 'Monthly Pro', nameBn: 'মান্থলি প্রো', price: 299, days: 30, isPopular: true, order: 2,
      desc: 'Full access to all live exams, archive papers & AI assistant.',
      features: ['All Daily, Weekly & Grand Live Exams', 'Full 2017–2026 Verified Archive + PDF', 'Unlimited Custom Mock Tests', 'AI Learning Assistant (Bn & En)', 'Verified Attendance Card PDF & Share'],
    },
    {
      code: 'YEARLY_PRO', nameEn: 'Yearly Pro', nameBn: 'ইয়ারলি প্রো', price: 1999, days: 365, isPopular: false, order: 3,
      desc: 'Best value full-year preparation across BCS, Bank, Primary & NTRCA.',
      features: ['Everything in Monthly Pro', '44% Annual Discount', 'Priority Result Analytics & Weak Topic Engine', 'All Exam-Specific Model Test Packs', 'Dedicated Mentor Announcements'],
    },
    {
      code: 'BCS_PACK', nameEn: '47th BCS Special Pack', nameBn: '৪৭তম বিসিএস স্পেশাল প্যাক', price: 599, days: 180, isPopular: false, order: 4,
      desc: 'Focused BCS preliminary archive, full 200-mark model tests & subject analytics.',
      features: ['35th–46th BCS Full Question Bank', '50+ BCS Full Model Tests', 'Subject-wise BCS Weakness Report'],
    },
    {
      code: 'BANK_PACK', nameEn: 'Bank Recruitment Pack', nameBn: 'ব্যাংক নিয়োগ স্পেশাল প্যাক', price: 499, days: 180, isPopular: false, order: 5,
      desc: 'Bangladesh Bank & Combined Bank AD math, English & ICT mastery.',
      features: ['2017–2026 Bank Job Papers', 'Negative-Mark Math Drills', 'English & ICT Focus Tests'],
    },
  ];

  const planMap = new Map<string, string>();
  for (const p of planSeeds) {
    const plan = await prisma.subscriptionPlan.upsert({
      where: { code: p.code },
      update: { nameEn: p.nameEn, nameBn: p.nameBn, priceBdt: p.price, durationDays: p.days, features: p.features, isPopular: p.isPopular, orderIndex: p.order },
      create: { code: p.code, nameEn: p.nameEn, nameBn: p.nameBn, description: p.desc, priceBdt: p.price, durationDays: p.days, features: p.features, isPopular: p.isPopular, orderIndex: p.order },
    });
    planMap.set(p.code, plan.id);
  }

  await prisma.coupon.upsert({
    where: { code: 'LIVE2026' },
    update: { discountPercent: 20, maxDiscountBdt: 400, isActive: true },
    create: { code: 'LIVE2026', discountPercent: 20, maxDiscountBdt: 400, usageLimit: 1000, isActive: true },
  });

  // Sample Paid Subscription & Payment for Demo Student
  const monthlyPlanId = planMap.get('MONTHLY_PRO');
  if (monthlyPlanId) {
    const existingSub = await prisma.userSubscription.findFirst({ where: { userId: studentId, planId: monthlyPlanId } });
    if (!existingSub) {
      const sub = await prisma.userSubscription.create({
        data: {
          userId: studentId,
          planId: monthlyPlanId,
          status: SubscriptionStatus.ACTIVE,
          startsAt: new Date(),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
      await prisma.paymentTransaction.create({
        data: {
          invoiceNumber: 'INV-LMQ-2026-0001',
          userId: studentId,
          planId: monthlyPlanId,
          subscriptionId: sub.id,
          gateway: PaymentGateway.BKASH,
          amountBdt: 299,
          discountBdt: 0,
          netAmountBdt: 299,
          status: PaymentStatus.PAID,
          gatewayTxnId: 'BKX2026DEMO91',
          verifiedById: adminId,
          verifiedAt: new Date(),
          paidAt: new Date(),
        },
      });
    }
  }

  // 9. CMS Content (Hero, Announcement, FAQs, Blog, Policy Pages)
  const cmsSeeds = [
    {
      type: CmsContentType.HERO, slug: 'main-hero',
      titleEn: 'Master Bangladesh’s Competitive Exams Live.',
      titleBn: 'লাইভ এমসিকিউ — দেশের সেরা প্রতিযোগিতামূলক পরীক্ষার প্রস্তুতি প্ল্যাটফর্ম',
      subtitleEn: 'BCS, Bank, Primary, NTRCA, Bar Council, BJS & Railway — real-time exams, 2017–2026 verified archives, AI tutor & verified attendance cards.',
      subtitleBn: 'বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক, এনটিআরসিএ, বার কাউন্সিল ও সরকারি চাকরির প্রস্তুতির সম্পূর্ণ সমাধান।',
      order: 1,
    },
    {
      type: CmsContentType.ANNOUNCEMENT, slug: 'ann-47th-bcs',
      titleEn: '47th BCS Grand Model Test opens Friday at 8:00 PM BST',
      titleBn: '৪৭তম বিসিএস গ্র্যান্ড মডেল টেস্ট শুরু হচ্ছে শুক্রবার রাত ৮টায়',
      subtitleEn: 'Negative marking 0.50 · Verified digital attendance card issued automatically upon submission.',
      order: 1,
    },
    {
      type: CmsContentType.FAQ, slug: 'faq-negative-mark',
      titleEn: 'How does negative marking work in Live MCQ?',
      titleBn: 'লাইভ এমসিকিউ-তে নেগেটিভ মার্কিং কীভাবে হিসাব হয়?',
      bodyEn: 'BCS exams apply 0.50 penalty per incorrect answer, while Bank, Primary, and NTRCA tests typically apply 0.25. All scoring is validated server-side upon submission.',
      order: 1,
    },
    {
      type: CmsContentType.FAQ, slug: 'faq-attendance-card',
      titleEn: 'What is the Digital Attendance Card?',
      titleBn: 'ডিজিটাল অ্যাটেইনডেন্স কার্ড কী?',
      bodyEn: 'Every completed live exam generates a tamper-evident digital attendance record with your unique verification code, score, accuracy, rank, and printable PDF view.',
      order: 2,
    },
    {
      type: CmsContentType.FAQ, slug: 'faq-ai-verified',
      titleEn: 'Are AI-generated explanations official verified answers?',
      titleBn: 'AI-এর ব্যাখ্যা কি অফিসিয়াল ভেরিফাইড উত্তর?',
      bodyEn: 'No. AI explanations, hints, and generated practice questions are always clearly labeled as AI-assisted and never presented as officially verified answers without human verifier review.',
      order: 3,
    },
    {
      type: CmsContentType.BLOG, slug: 'blog-bcs-strategy-2026',
      titleEn: '90-Day Smart Strategy for 47th BCS Preliminary',
      titleBn: '৪৭তম বিসিএস প্রিলিমিনারির ৯০ দিনের স্মার্ট প্রস্তুতি কৌশল',
      subtitleEn: 'Use repeated question frequency analytics and daily live sprints to push past the cutoff mark.',
      bodyEn: 'Analyze the 2017–2026 BCS question distribution to identify high-yield chapters in Bangla Grammar, Bangladesh Affairs, and English Vocabulary.',
      order: 1,
    },
    {
      type: CmsContentType.PAGE, slug: 'terms',
      titleEn: 'Terms & Conditions', titleBn: 'শর্তাবলি',
      bodyEn: 'Live MCQ operates fairly with strict anti-cheating policies, server-side scoring validation, and academic integrity standards for all candidates.',
      order: 1,
    },
    {
      type: CmsContentType.PAGE, slug: 'privacy',
      titleEn: 'Privacy Policy', titleBn: 'গোপনীয়তা নীতি',
      bodyEn: 'Your personal profile, exam history, attendance verification data, and payment records are securely encrypted and never sold to third parties.',
      order: 2,
    },
  ];

  for (const item of cmsSeeds) {
    await prisma.cmsContent.upsert({
      where: { slug: item.slug },
      update: { titleEn: item.titleEn, titleBn: item.titleBn, subtitleEn: item.subtitleEn, bodyEn: item.bodyEn, isPublished: true },
      create: {
        type: item.type,
        slug: item.slug,
        titleEn: item.titleEn,
        titleBn: item.titleBn,
        subtitleEn: item.subtitleEn,
        bodyEn: item.bodyEn,
        isPublished: true,
        orderIndex: item.order,
        publishedAt: new Date(),
        authorId: adminId,
      },
    });
  }

  // 10. Sample Student Notifications
  const existingNotifCount = await prisma.notification.count({ where: { userId: studentId } });
  if (existingNotifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: studentId,
          title: 'Live Exam Active Now',
          message: 'Daily Live BCS Preliminary Sprint #248 is now open. Join before timer ends!',
          type: NotificationType.EXAM_REMINDER,
        },
        {
          userId: studentId,
          title: 'Attendance Card Verified',
          message: 'Your attendance card LMQ-2026-VER-1001 for 18th NTRCA Special Practice Exam has been verified.',
          type: NotificationType.ATTENDANCE,
        },
        {
          userId: studentId,
          title: 'Monthly Pro Activated',
          message: 'Invoice INV-LMQ-2026-0001 paid via bKash (৳299). Enjoy unlimited archive access!',
          type: NotificationType.SUBSCRIPTION,
        },
      ],
    });
  }

  console.log('✅ Live MCQ seed complete!');
  console.log('   Super Admin: admin@livemcq.bd / Admin@123456!');
  console.log('   Question Editor: editor@livemcq.bd / Admin@123456!');
  console.log('   Question Verifier: verifier@livemcq.bd / Admin@123456!');
  console.log('   Exam Manager: exammanager@livemcq.bd / Admin@123456!');
  console.log('   Student Demo: student@livemcq.bd / Student@123456!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error('Database seed failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  });

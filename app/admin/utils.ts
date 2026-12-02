
// File: app/admin/utils.ts
import { CategoryItem, StaffRole, AdminPermission, StaffUser } from './types';

export const MAX_HTML_BYTES = 150000;

export const sanitizeSeoSlug = (rawInput: string, trimHyphens = true): string => {
  if (!rawInput) return '';
  let cleaned = rawInput
    .toString()
    .replace(/^https?:\/\/[^/]+\/(posts|category|pages|courses|books|mock-tests)\//i, '')
    .replace(/^https?:\/\/[^/]+\//i, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, '-and-')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-');

  cleaned = trimHyphens ? cleaned.replace(/^-+|-+$/g, '') : cleaned.replace(/^-+/g, '');
  return cleaned.slice(0, 90);
};

export const sanitizeSafeHtml = (dirtyHtml: string): string => {
  if (!dirtyHtml) return '';
  return dirtyHtml
    .toString()
    .slice(0, MAX_HTML_BYTES)
    .replace(/<\s*(script|iframe|object|embed|applet|meta|link|style|form|input|button|textarea|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|applet|meta|link|style|form|input|button|textarea|base)[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|action)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi, '$1="#"');
};

export function readLatestStorage<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function getLocalStorageUsageKB(): { usedKB: number; limitKB: number; percent: number } {
  if (typeof window === 'undefined') return { usedKB: 0, limitKB: 5120, percent: 0 };
  let totalChars = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const val = localStorage.getItem(key) || '';
      totalChars += key.length + val.length;
    }
  } catch {
    return { usedKB: 0, limitKB: 5120, percent: 0 };
  }
  const usedKB = Number(((totalChars * 2) / 1024).toFixed(1));
  const limitKB = 5120;
  const percent = Math.min(100, Math.round((usedKB / limitKB) * 100));
  return { usedKB, limitKB, percent };
}

export function checkStaffPermission(role: StaffRole, perm: AdminPermission): boolean {
  if (role === 'superadmin') return true;
  if (role === 'seo_manager') return ['programmatic_seo', 'manage_tools'].includes(perm);
  if (role === 'moderator') return ['manage_partners'].includes(perm);
  return false;
}

export const DEFAULT_STAFF: StaffUser[] = [
  { id: 's1', name: 'Main Super Admin', email: 'admin@careersathi.com', role: 'superadmin', active: true },
  { id: 's2', name: 'Priya Sharma (SEO Lead)', email: 'seo@careersathi.com', role: 'seo_manager', active: true },
  { id: 's3', name: 'Rahul Verma (Content Editor)', email: 'editor@careersathi.com', role: 'editor', active: true },
];

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-1', name: 'Latest Jobs', slug: 'latest-jobs', parentId: null, targetExamTag: 'ALL',
    h1Title: 'Latest Sarkari Jobs 2026 — Apply Online & Official Notifications',
    metaTitle: 'Latest Government Jobs 2026 | Sarkari Naukri Online Form | CareerSathi',
    metaDesc: 'Check all latest government jobs 2026, SSC, Railway, Banking, Police & State PSC online forms, age limit, vacancy details and free photo/signature resizer tool.',
    focusKeyword: 'Latest Sarkari Jobs 2026',
    shortIntro: 'Find all newly announced Central and State Government Recruitment notifications for 2026. Check eligibility, vacancy tables, important dates, and format your documents in 1 click.',
    seoBottomContent: '<h2>Why Check Latest Government Jobs on CareerSathi?</h2><p>CareerSathi provides verified official notifications for SSC, UPSC, Railway RRB, IBPS Banking, and State Police recruitment exams along with built-in photo, 6x2cm signature, and PDF compression utilities.</p>',
    faqs: [
      { question: 'Which are the top upcoming government jobs in 2026?', answer: 'Major upcoming exams include SSC CGL, SSC GD Constable, RRB NTPC, IBPS PO, and Bihar/UP Police recruitments.' },
      { question: 'How can I resize my photo and signature for online job forms?', answer: 'Use the free CareerSathi All-in-One Form Tool to automatically format your photo and 6x2cm signature in exact KB.' },
    ],
    count: 0, version: 1,
  },
  {
    id: 'cat-2', name: 'Admit Card', slug: 'admit-card', parentId: null, targetExamTag: 'ALL',
    h1Title: 'Sarkari Exam Admit Card 2026 — Download Hall Ticket & Exam City',
    metaTitle: 'Download Admit Card 2026 | SSC, Railway, Bank & State Exam Hall Ticket',
    metaDesc: 'Direct official links to download 2026 exam admit cards, application status, and exam city intimation slips for SSC, RRB, UPSC, and State exams.',
    focusKeyword: 'Admit Card 2026 Download',
    shortIntro: 'Download your official CBT exam hall ticket, check application status, shift timing, and exam city intimation slips directly.',
    seoBottomContent: '<h2>How to Download Your Exam Admit Card Online?</h2><p>Select your exam from the list above, click on the regional or official login link, and enter your Registration Number and Date of Birth to print your A4 Admit Card.</p>',
    faqs: [
      { question: 'What documents are required at the exam center along with the Admit Card?', answer: 'You must carry a printed copy of your Admit Card, 2 passport size photographs, and an original valid Photo ID.' },
    ],
    count: 0, version: 1,
  },
  {
    id: 'cat-3', name: 'Results', slug: 'results', parentId: null, targetExamTag: 'ALL',
    h1Title: 'Sarkari Exam Results 2026 — Merit List, Cut-Off & Scorecard',
    metaTitle: 'Sarkari Result 2026 | Check Exam Merit List, Cut Off Marks & Scorecard',
    metaDesc: 'Check latest government exam results 2026, roll number wise merit lists, category-wise cut-off marks, and normalized scorecards online.',
    focusKeyword: 'Sarkari Result 2026 Merit List',
    shortIntro: 'Instant direct links to official exam results, selection PDF merit lists, tier-wise cut-off marks, and final scorecards.',
    seoBottomContent: '<h2>Check Roll Number Wise Merit List & Cut-Off</h2><p>All official result PDFs and scorecard login links are updated in real time as soon as the recruiting board announces them.</p>',
    faqs: [
      { question: 'How to check my name in the Result Merit List PDF?', answer: 'Download the official Result PDF, press Ctrl+F, and type your Roll Number.' },
    ],
    count: 0, version: 1,
  },
  {
    id: 'cat-4', name: 'Answer Key', slug: 'answer-key', parentId: null, targetExamTag: 'SSC',
    h1Title: 'Official Answer Key 2026 — Response Sheet & Instant Score Calculator',
    metaTitle: 'Exam Answer Key 2026 | Calculate Marks from Digialm Response Sheet URL',
    metaDesc: 'Download official provisional and final answer keys for SSC, RRB, and State exams. Paste your response sheet URL to calculate exact marks.',
    focusKeyword: 'Exam Answer Key 2026',
    shortIntro: 'Download your CBT response sheet and check your exact raw score, negative marking, and accuracy using our Answer Key Analyzer.',
    seoBottomContent: '<h2>Calculate Marks Instantly from Your Answer Key URL</h2><p>Copy your Digialm candidate response URL and paste it into the CareerSathi Answer Key Analyzer tool for instant score calculation.</p>',
    faqs: [], count: 0, version: 1,
  },
  {
    id: 'cat-5', name: 'Admission', slug: 'admission', parentId: null, targetExamTag: 'NEET',
    h1Title: 'Entrance Exam & University Admission 2026 — NEET, JEE, CUET & ITI',
    metaTitle: 'Online Admission 2026 | CUET, NEET, JEE, B.Ed, ITI & Polytechnic Forms',
    metaDesc: 'Apply online for 2026 national and state entrance exams, university admissions, counselling schedules, and seat allotment results.',
    focusKeyword: 'Online Admission Form 2026',
    shortIntro: 'Complete admission notifications, entrance form dates, counselling schedules, and document specifications.',
    seoBottomContent: '<h2>Documents Required for Online Admission & Counselling</h2><p>Keep your scanned marksheet, caste/EWS certificate, and passport photo ready before filling entrance forms.</p>',
    faqs: [], count: 0, version: 1,
  },
  {
    id: 'cat-6', name: 'Sarkari Yojana', slug: 'sarkari-yojana', parentId: null, targetExamTag: 'STATE',
    h1Title: 'Sarkari Yojana & Scholarship 2026 — Online Registration & Beneficiary Status',
    metaTitle: 'Sarkari Yojana 2026 | Student Scholarships, Fellowship & Govt Schemes',
    metaDesc: 'Apply online for Central and State Government welfare schemes, student scholarships, and check DBT payment status.',
    focusKeyword: 'Sarkari Yojana 2026 Apply Online',
    shortIntro: 'Verified guides and official portal links for National Scholarship Portal (NSP), Post-Matric Scholarships, and welfare schemes.',
    seoBottomContent: '<h2>Student Scholarships & DBT Schemes</h2><p>Check eligibility criteria, income certificate limits, and direct registration links.</p>',
    faqs: [], count: 0, version: 1,
  },
  {
    id: 'sub-101', name: 'SSC Exams', slug: 'ssc-exams', parentId: 'cat-1', parentName: 'Latest Jobs', parentSlug: 'latest-jobs', targetExamTag: 'SSC',
    h1Title: 'SSC Recruitment 2026 — CGL, CHSL, GD Constable, MTS & CPO Online Forms',
    metaTitle: 'SSC Jobs 2026 | SSC CGL, GD, CHSL, MTS Notification & 6x2cm Sign Tool',
    metaDesc: 'Apply online for all Staff Selection Commission (SSC) 2026 recruitments. Includes OTR guide and 6x2cm signature resizer.',
    focusKeyword: 'SSC Recruitment 2026',
    shortIntro: 'All Staff Selection Commission (SSC) recruitment notifications, OTR guides, and 6x2cm signature formatting tools.',
    seoBottomContent: '<h2>SSC 2026 Photo & 6x2cm Signature Guidelines</h2><p>Ensure your signature is resized to 6.0 cm × 2.0 cm (10KB–20KB) using the CareerSathi SSC Form Tool.</p>',
    faqs: [], count: 0, version: 1,
  },
  {
    id: 'sub-102', name: 'Railway RRB Jobs', slug: 'railway-rrb-jobs', parentId: 'cat-1', parentName: 'Latest Jobs', parentSlug: 'latest-jobs', targetExamTag: 'RAILWAY',
    h1Title: 'Railway Recruitment 2026 (RRB) — NTPC, Group D, ALP & Technician Jobs',
    metaTitle: 'Railway RRB Jobs 2026 | NTPC, Group D, ALP Online Form & Eligibility',
    metaDesc: 'Latest Indian Railways RRB & RRC recruitment 2026 notifications for NTPC, Group D, ALP, and JE posts.',
    focusKeyword: 'Railway RRB Recruitment 2026',
    shortIntro: 'Zone-wise Indian Railway Recruitment Board (RRB) notifications, vacancy tables, and online application links.',
    seoBottomContent: '<h2>How to Apply for Railway RRB Exams</h2><p>Prepare your white-background passport photo and running signature before submitting your RRB online application.</p>',
    faqs: [], count: 0, version: 1,
  },
  {
    id: 'sub-103', name: 'Bihar Sarkari Jobs', slug: 'bihar-sarkari-jobs', parentId: 'cat-1', parentName: 'Latest Jobs', parentSlug: 'latest-jobs', targetExamTag: 'STATE',
    h1Title: 'Bihar Government Jobs 2026 — BPSC, BSSC, CSBC Bihar Police & Beltron',
    metaTitle: 'Bihar Sarkari Naukri 2026 | BPSC, BSSC, Bihar Police Online Form',
    metaDesc: 'Get fastest updates on Bihar Government Jobs 2026 including BPSC TRE, BSSC, Bihar Police Constable, and Daroga.',
    focusKeyword: 'Bihar Sarkari Jobs 2026',
    shortIntro: 'Dedicated hub for Bihar State Government recruitment notifications (BPSC, BSSC, CSBC, BPSSC, and BCECE).',
    seoBottomContent: '<h2>Bihar State Exam Document Requirements</h2><p>Keep your Bihar Domicile Certificate, NCL/EWS Certificate, and Marksheet PDFs compressed under 100KB–200KB.</p>',
    faqs: [], count: 0, version: 1,
  },
  {
    id: 'sub-104', name: 'Banking & Insurance', slug: 'banking-jobs', parentId: 'cat-1', parentName: 'Latest Jobs', parentSlug: 'latest-jobs', targetExamTag: 'BANKING',
    h1Title: 'Banking Jobs 2026 — IBPS PO, Clerk, SBI, RBI & LIC Recruitment',
    metaTitle: 'Banking Jobs 2026 | IBPS, SBI, RBI, NABARD & LIC Online Form',
    metaDesc: 'Apply online for 2026 Bank PO, Clerk, and SO exams with IBPS Left Thumb & Handwritten Declaration resizer tool.',
    focusKeyword: 'Banking Jobs 2026',
    shortIntro: 'Latest public sector bank and insurance exam notifications with built-in IBPS formatting tools.',
    seoBottomContent: '<h2>IBPS Handwritten Declaration & Thumb Specifications</h2><p>Banking exams require 4.5×3.5 cm photo, 140×60 px signature, 240×240 px left thumb, and 800×400 px declaration.</p>',
    faqs: [], count: 0, version: 1,
  },
];
// File: app/admin/types.ts
import { ToolRegistryItem } from '../config/toolsRegistry';

export type ToolConfigItem = ToolRegistryItem;

export interface DateRow {
  label: string;
  date: string;
}

export interface LinkRow {
  text: string;
  url: string;
}

export interface FaqRow {
  question: string;
  answer: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  category: string;
  categorySlug?: string;
  subCategory?: string;
  subCategorySlug?: string;
  targetExamTag?: string;
  vacancyOrSeats?: string;
  publisherName: string;
  publishedAt: string;
  updatedAt?: string;
  version?: number;
  featuredImage: string;
  shortDescription: string;
  importantDates: DateRow[];
  classicContent: string;
  importantLinks: LinkRow[];
  faqs: FaqRow[];
  metaTitle: string;
  metaDesc: string;
  focusKeyword?: string;
  indexedPinged?: boolean;
}

export interface PostRevision {
  revisionId: string;
  postId: string;
  savedAt: string;
  savedBy: string;
  snapshot: Post;
}

export interface CustomPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  publishedAt: string;
  version?: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  parentName?: string;
  parentSlug?: string;
  targetExamTag: string;
  h1Title: string;
  metaTitle: string;
  metaDesc: string;
  focusKeyword: string;
  shortIntro: string;
  seoBottomContent: string;
  faqs: FaqRow[];
  count: number;
  version?: number;
}

export type StaffRole = 'superadmin' | 'seo_manager' | 'editor' | 'moderator';

export type AdminPermission =
  | 'delete_content'
  | 'manage_partners'
  | 'manage_rbac'
  | 'programmatic_seo'
  | 'manage_tools'
  | 'rollback';

export interface StaffUser {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  active: boolean;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: StaffRole;
  action: string;
  target: string;
}

export interface Question {
  id: string;
  section?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  questionText: string;
  questionTextHi?: string;
  imageUrl?: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  marks?: number;
  negativeMarks?: number;
}

export interface MockTest {
  id: string;
  slug: string;
  title: string;
  testTitle: string;
  category: string;
  examCategory: string;
  subCategory?: string;
  duration: number;
  totalTimeMinutes: number;
  positiveMarksPerQ?: number;
  negativeMarksPerQ?: number;
  totalMarks: number;
  isFree?: boolean;
  isIndexed?: boolean;
  seoIntro?: string;
  questions: Question[];
  publishedAt: string;
}

export interface PartnerItem {
  id: string;
  instituteName: string;
  ownerName?: string;
  phone?: string;
  city?: string;
  email?: string;
  status: string;
}

export interface PartnerCourse {
  id: string;
  instituteName: string;
  courseTitle: string;
  slug: string;
  category: string;
  examTarget: string;
  thumbnailUrl: string;
  price: string;
  validity: string;
  instructorName: string;
  redirectUrl: string;
  description: string;
  metaTitle: string;
  metaDesc: string;
  status: string;
  publishedAt: string;
}

export type AdminTab =
  | 'dashboard'
  | 'posts'
  | 'add-post'
  | 'categories'
  | 'programmatic-seo'
  | 'tools-manager'
  | 'mock-tests'
  | 'add-mock-test'
  | 'partners-approval'
  | 'pages'
  | 'rbac-staff'
  | 'settings-backup';

export type ToastType = 'success' | 'error' | 'info' | 'warning';
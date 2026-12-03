
// File: app/lib/dataService.ts
import { TOOLS_REGISTRY } from '../config/toolsRegistry';
import {
  AuditLogItem,
  CategoryItem,
  CustomPage,
  MockTest,
  PartnerCourse,
  PartnerItem,
  Post,
  PostRevision,
  StaffUser,
  ToolConfigItem,
} from '../admin/types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STAFF,
  sanitizeSafeHtml,
  sanitizeSeoSlug,
} from '../admin/utils';

// ==========================================
// 1. STORAGE KEYS (SINGLE SOURCE OF TRUTH)
// ==========================================
export const STORAGE_KEYS = {
  POSTS: 'careersathi_posts',
  REVISIONS: 'careersathi_post_revisions',
  CATEGORIES: 'careersathi_categories',
  PAGES: 'careersathi_pages',
  PAGES_LEGACY: 'cs_pages',
  MOCK_TESTS: 'careersathi_mock_tests',
  MOCK_TESTS_LEGACY: 'cs_mock_tests',
  TOOLS: 'careersathi_tools_config',
  STAFF: 'careersathi_staff',
  AUDIT_LOGS: 'careersathi_audit_logs',
  PARTNERS: 'careersathi_partners',
  PARTNER_COURSES: 'careersathi_partner_courses',
} as const;

export interface FullBackupSnapshot {
  exportedAt: string;
  platform: string;
  posts: Post[];
  categories: CategoryItem[];
  revisions: PostRevision[];
  pages: CustomPage[];
  mockTests: MockTest[];
  toolsConfig: ToolConfigItem[];
  staffList: StaffUser[];
  auditLogs: AuditLogItem[];
  partnersList: PartnerItem[];
  partnerCourses: PartnerCourse[];
}

// ==========================================
// 2. DATA PROVIDER CONTRACT (DB-AGNOSTIC)
// ==========================================
export interface IDataProvider {
  // Posts
  getPosts(): Promise<Post[]>;
  getPostBySlug(slug: string): Promise<Post | null>;
  getPostsByCategory(categorySlugOrName: string): Promise<Post[]>;
  savePosts(posts: Post[]): Promise<Post[]>;
  upsertPost(post: Post): Promise<Post>;
  deletePost(id: string): Promise<void>;

  // Revisions
  getRevisions(): Promise<PostRevision[]>;
  saveRevisions(revisions: PostRevision[]): Promise<PostRevision[]>;

  // Categories
  getCategories(): Promise<CategoryItem[]>;
  getCategoryBySlug(slug: string): Promise<CategoryItem | null>;
  saveCategories(categories: CategoryItem[]): Promise<CategoryItem[]>;

  // Student Tools (Merged with toolsRegistry.ts)
  getTools(): Promise<ToolConfigItem[]>;
  getActiveTools(): Promise<ToolConfigItem[]>;
  saveTools(tools: ToolConfigItem[]): Promise<ToolConfigItem[]>;

  // CBT Mock Tests
  getMockTests(): Promise<MockTest[]>;
  getMockTestBySlug(slug: string): Promise<MockTest | null>;
  saveMockTests(tests: MockTest[]): Promise<MockTest[]>;

  // Static & Legal Pages
  getStaticPages(): Promise<CustomPage[]>;
  getStaticPageBySlug(slug: string): Promise<CustomPage | null>;
  saveStaticPages(pages: CustomPage[]): Promise<CustomPage[]>;

  // Partners & Coaching Courses
  getPartners(): Promise<PartnerItem[]>;
  savePartners(partners: PartnerItem[]): Promise<PartnerItem[]>;
  getPartnerCourses(): Promise<PartnerCourse[]>;
  getApprovedCourses(): Promise<PartnerCourse[]>;
  getCourseBySlug(slug: string): Promise<PartnerCourse | null>;
  savePartnerCourses(courses: PartnerCourse[]): Promise<PartnerCourse[]>;

  // Staff RBAC & Audit Logs
  getStaff(): Promise<StaffUser[]>;
  saveStaff(staff: StaffUser[]): Promise<StaffUser[]>;
  getAuditLogs(): Promise<AuditLogItem[]>;
  appendAuditLog(entry: AuditLogItem): Promise<AuditLogItem[]>;

  // Backup & Realtime Sync
  exportFullSnapshot(): Promise<FullBackupSnapshot>;
  importFullSnapshot(data: Partial<FullBackupSnapshot>): Promise<void>;
  subscribe(onChange: (changedKey?: string) => void): () => void;
}

// ==========================================
// 3. INTERNAL SAFE BROWSER STORAGE HELPERS
// ==========================================
const isBrowser = (): boolean => typeof window !== 'undefined';

function readJson<T>(key: string, fallback: T, legacyKey?: string): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key) || (legacyKey ? localStorage.getItem(legacyKey) : null);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  localStorage.setItem(key, JSON.stringify(value));
  // Notify same-tab listeners as well (native 'storage' event only fires across tabs)
  window.dispatchEvent(new CustomEvent('careersathi:data-changed', { detail: { key } }));
}

function syncCategoryCounts(cats: CategoryItem[], posts: Post[]): CategoryItem[] {
  return cats.map((cat) => ({
    ...cat,
    slug: sanitizeSeoSlug(cat.slug || cat.name, true),
    shortIntro: sanitizeSafeHtml(cat.shortIntro),
    seoBottomContent: sanitizeSafeHtml(cat.seoBottomContent),
    count:
      cat.parentId === null
        ? posts.filter((p) => p.category.toLowerCase() === cat.name.toLowerCase()).length
        : posts.filter((p) => (p.subCategory || '').toLowerCase() === cat.name.toLowerCase()).length,
  }));
}

const DEFAULT_SEED_POSTS: Post[] = [
  {
    id: '1',
    title: 'SSC GD Constable Recruitment 2026 Online Form',
    slug: 'ssc-gd-constable-recruitment-2026',
    category: 'Latest Jobs',
    categorySlug: 'latest-jobs',
    subCategory: 'SSC Exams',
    subCategorySlug: 'ssc-exams',
    targetExamTag: 'SSC',
    vacancyOrSeats: '39,481 Posts',
    publisherName: 'Admin Team',
    publishedAt: '24 Oct 2026',
    version: 1,
    featuredImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
    shortDescription: 'Official SSC GD Constable 2026 notification, eligibility, dates, and apply link.',
    importantDates: [
      { label: 'Application Begin', date: '01 Nov 2026' },
      { label: 'Last Date to Apply', date: '30 Nov 2026' },
    ],
    classicContent:
      '<h2>SSC GD Constable 2026 Overview</h2><p>Check complete vacancy breakdown, physical standards, and format your photo &amp; 6x2cm signature using CareerSathi Form Tool.</p>',
    importantLinks: [
      { text: 'Apply Online', url: 'https://ssc.gov.in' },
      { text: 'Resize Photo & 6x2cm Signature', url: '/tools/form-tool' },
    ],
    faqs: [
      {
        question: 'What is the signature size for SSC GD 2026?',
        answer: '6.0 cm x 2.0 cm between 10 KB and 20 KB in JPG format.',
      },
    ],
    metaTitle: 'SSC GD Constable Recruitment 2026 Online Form | CareerSathi',
    metaDesc: 'Apply online for SSC GD Constable 2026 (39,481 Posts). Check dates, eligibility, and free form photo/signature tool.',
  },
];

// ==========================================
// 4. ADAPTER A: LOCALSTORAGE PROVIDER (ACTIVE)
// ==========================================
class LocalStorageProvider implements IDataProvider {
  // --- POSTS ---
  async getPosts(): Promise<Post[]> {
    if (!isBrowser()) return DEFAULT_SEED_POSTS;
    const raw = localStorage.getItem(STORAGE_KEYS.POSTS);
    if (!raw) {
      writeJson(STORAGE_KEYS.POSTS, DEFAULT_SEED_POSTS);
      return DEFAULT_SEED_POSTS;
    }
    const parsed = readJson<Post[]>(STORAGE_KEYS.POSTS, []);
    return Array.isArray(parsed) ? parsed : [];
  }

  async getPostBySlug(slug: string): Promise<Post | null> {
    const clean = sanitizeSeoSlug(slug, true);
    const posts = await this.getPosts();
    return posts.find((p) => sanitizeSeoSlug(p.slug, true) === clean) || null;
  }

  async getPostsByCategory(categorySlugOrName: string): Promise<Post[]> {
    const target = categorySlugOrName.trim().toLowerCase();
    const targetSlug = sanitizeSeoSlug(target, true);
    const posts = await this.getPosts();
    return posts.filter(
      (p) =>
        p.category.toLowerCase() === target ||
        sanitizeSeoSlug(p.categorySlug || p.category, true) === targetSlug ||
        (p.subCategory && p.subCategory.toLowerCase() === target) ||
        (p.subCategorySlug && sanitizeSeoSlug(p.subCategorySlug, true) === targetSlug)
    );
  }

  async savePosts(posts: Post[]): Promise<Post[]> {
    const cleanPosts = posts.map((p) => ({
      ...p,
      slug: sanitizeSeoSlug(p.slug || p.title, true),
      classicContent: sanitizeSafeHtml(p.classicContent),
    }));
    writeJson(STORAGE_KEYS.POSTS, cleanPosts);

    const existingCats = readJson<CategoryItem[]>(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    writeJson(STORAGE_KEYS.CATEGORIES, syncCategoryCounts(existingCats, cleanPosts));
    return cleanPosts;
  }

  async upsertPost(post: Post): Promise<Post> {
    const current = await this.getPosts();
    const exists = current.some((p) => p.id === post.id);
    const updatedList = exists
      ? current.map((p) => (p.id === post.id ? post : p))
      : [post, ...current];
    const saved = await this.savePosts(updatedList);
    return saved.find((p) => p.id === post.id) || post;
  }

  async deletePost(id: string): Promise<void> {
    const current = await this.getPosts();
    await this.savePosts(current.filter((p) => p.id !== id));
  }

  // --- REVISIONS ---
  async getRevisions(): Promise<PostRevision[]> {
    return readJson<PostRevision[]>(STORAGE_KEYS.REVISIONS, []);
  }

  async saveRevisions(revisions: PostRevision[]): Promise<PostRevision[]> {
    const capped = revisions.slice(0, 50);
    writeJson(STORAGE_KEYS.REVISIONS, capped);
    return capped;
  }

  // --- CATEGORIES ---
  async getCategories(): Promise<CategoryItem[]> {
    const cats = readJson<CategoryItem[]>(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    const safeCats = Array.isArray(cats) && cats.length > 0 ? cats : DEFAULT_CATEGORIES;
    if (isBrowser() && !localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      writeJson(STORAGE_KEYS.CATEGORIES, safeCats);
    }
    const posts = await this.getPosts();
    return syncCategoryCounts(safeCats, posts);
  }

  async getCategoryBySlug(slug: string): Promise<CategoryItem | null> {
    const clean = sanitizeSeoSlug(slug, true);
    const cats = await this.getCategories();
    return cats.find((c) => sanitizeSeoSlug(c.slug, true) === clean) || null;
  }

  async saveCategories(categories: CategoryItem[]): Promise<CategoryItem[]> {
    const posts = await this.getPosts();
    const synced = syncCategoryCounts(categories, posts);
    writeJson(STORAGE_KEYS.CATEGORIES, synced);
    return synced;
  }

  // --- TOOLS (AUTO-MERGED WITH toolsRegistry.ts) ---
  async getTools(): Promise<ToolConfigItem[]> {
    const saved = readJson<ToolConfigItem[]>(STORAGE_KEYS.TOOLS, []);
    if (!Array.isArray(saved) || saved.length === 0) {
      if (isBrowser()) writeJson(STORAGE_KEYS.TOOLS, TOOLS_REGISTRY);
      return TOOLS_REGISTRY;
    }
    const savedIds = new Set(saved.map((t) => t.id));
    const newlyRegistered = TOOLS_REGISTRY.filter((reg) => !savedIds.has(reg.id));
    const merged = [...saved, ...newlyRegistered];
    if (newlyRegistered.length > 0) {
      writeJson(STORAGE_KEYS.TOOLS, merged);
    }
    return merged;
  }

  async getActiveTools(): Promise<ToolConfigItem[]> {
    const all = await this.getTools();
    return all.filter((t) => t.isActive !== false);
  }

  async saveTools(tools: ToolConfigItem[]): Promise<ToolConfigItem[]> {
    writeJson(STORAGE_KEYS.TOOLS, tools);
    return tools;
  }

  // --- MOCK TESTS ---
  async getMockTests(): Promise<MockTest[]> {
    const parsed = readJson<MockTest[]>(
      STORAGE_KEYS.MOCK_TESTS,
      [],
      STORAGE_KEYS.MOCK_TESTS_LEGACY
    );
    return Array.isArray(parsed)
      ? parsed.filter((m) => m && (m.testTitle || m.title) && m.slug)
      : [];
  }

  async getMockTestBySlug(slug: string): Promise<MockTest | null> {
    const clean = sanitizeSeoSlug(slug, true);
    const tests = await this.getMockTests();
    return tests.find((t) => sanitizeSeoSlug(t.slug, true) === clean) || null;
  }

  async saveMockTests(tests: MockTest[]): Promise<MockTest[]> {
    const clean = tests.map((t) => ({
      ...t,
      slug: sanitizeSeoSlug(t.slug || t.testTitle || t.title, true),
    }));
    writeJson(STORAGE_KEYS.MOCK_TESTS, clean);
    return clean;
  }

  // --- STATIC PAGES ---
  async getStaticPages(): Promise<CustomPage[]> {
    const parsed = readJson<CustomPage[]>(STORAGE_KEYS.PAGES, [], STORAGE_KEYS.PAGES_LEGACY);
    return Array.isArray(parsed) ? parsed.filter((p) => p && p.title && p.slug) : [];
  }

  async getStaticPageBySlug(slug: string): Promise<CustomPage | null> {
    const clean = sanitizeSeoSlug(slug, true);
    const pages = await this.getStaticPages();
    return pages.find((p) => sanitizeSeoSlug(p.slug, true) === clean) || null;
  }

  async saveStaticPages(pages: CustomPage[]): Promise<CustomPage[]> {
    const clean = pages.map((pg) => ({
      ...pg,
      slug: sanitizeSeoSlug(pg.slug || pg.title, true),
      content: sanitizeSafeHtml(pg.content),
    }));
    writeJson(STORAGE_KEYS.PAGES, clean);
    return clean;
  }

  // --- PARTNERS & COURSES ---
  async getPartners(): Promise<PartnerItem[]> {
    return readJson<PartnerItem[]>(STORAGE_KEYS.PARTNERS, []);
  }

  async savePartners(partners: PartnerItem[]): Promise<PartnerItem[]> {
    writeJson(STORAGE_KEYS.PARTNERS, partners);
    return partners;
  }

  async getPartnerCourses(): Promise<PartnerCourse[]> {
    return readJson<PartnerCourse[]>(STORAGE_KEYS.PARTNER_COURSES, []);
  }

  async getApprovedCourses(): Promise<PartnerCourse[]> {
    const all = await this.getPartnerCourses();
    return all.filter((c) => c.status === 'approved');
  }

  async getCourseBySlug(slug: string): Promise<PartnerCourse | null> {
    const clean = sanitizeSeoSlug(slug, true);
    const courses = await this.getPartnerCourses();
    return courses.find((c) => sanitizeSeoSlug(c.slug, true) === clean) || null;
  }

  async savePartnerCourses(courses: PartnerCourse[]): Promise<PartnerCourse[]> {
    writeJson(STORAGE_KEYS.PARTNER_COURSES, courses);
    return courses;
  }

  // --- STAFF & AUDIT LOGS ---
  async getStaff(): Promise<StaffUser[]> {
    const saved = readJson<StaffUser[]>(STORAGE_KEYS.STAFF, DEFAULT_STAFF);
    return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_STAFF;
  }

  async saveStaff(staff: StaffUser[]): Promise<StaffUser[]> {
    writeJson(STORAGE_KEYS.STAFF, staff);
    return staff;
  }

  async getAuditLogs(): Promise<AuditLogItem[]> {
    return readJson<AuditLogItem[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  }

  async appendAuditLog(entry: AuditLogItem): Promise<AuditLogItem[]> {
    const latest = await this.getAuditLogs();
    const updated = [entry, ...latest].slice(0, 100);
    writeJson(STORAGE_KEYS.AUDIT_LOGS, updated);
    return updated;
  }

  // --- BACKUP & RESTORE ---
  async exportFullSnapshot(): Promise<FullBackupSnapshot> {
    const [
      posts,
      categories,
      revisions,
      pages,
      mockTests,
      toolsConfig,
      staffList,
      auditLogs,
      partnersList,
      partnerCourses,
    ] = await Promise.all([
      this.getPosts(),
      this.getCategories(),
      this.getRevisions(),
      this.getStaticPages(),
      this.getMockTests(),
      this.getTools(),
      this.getStaff(),
      this.getAuditLogs(),
      this.getPartners(),
      this.getPartnerCourses(),
    ]);

    return {
      exportedAt: new Date().toISOString(),
      platform: 'CareerSathi Enterprise CMS',
      posts,
      categories,
      revisions,
      pages,
      mockTests,
      toolsConfig,
      staffList,
      auditLogs,
      partnersList,
      partnerCourses,
    };
  }

  async importFullSnapshot(data: Partial<FullBackupSnapshot>): Promise<void> {
    if (data.posts) await this.savePosts(data.posts);
    if (data.categories) await this.saveCategories(data.categories);
    if (data.revisions) await this.saveRevisions(data.revisions);
    if (data.pages) await this.saveStaticPages(data.pages);
    if (data.mockTests) await this.saveMockTests(data.mockTests);
    if (data.toolsConfig) await this.saveTools(data.toolsConfig);
    if (data.staffList) await this.saveStaff(data.staffList);
    if (data.partnersList) await this.savePartners(data.partnersList);
    if (data.partnerCourses) await this.savePartnerCourses(data.partnerCourses);
  }

  // --- REALTIME / CROSS-TAB SUBSCRIPTION ---
  subscribe(onChange: (changedKey?: string) => void): () => void {
    if (!isBrowser()) return () => {};
    const onCrossTab = (e: StorageEvent) => onChange(e.key || undefined);
    const onSameTab = (e: Event) => {
      const key = (e as CustomEvent<{ key?: string }>).detail?.key;
      onChange(key);
    };
    window.addEventListener('storage', onCrossTab);
    window.addEventListener('careersathi:data-changed', onSameTab);
    return () => {
      window.removeEventListener('storage', onCrossTab);
      window.removeEventListener('careersathi:data-changed', onSameTab);
    };
  }
}

// ==========================================
// 5. ADAPTER B: SUPABASE / POSTGRESQL (FUTURE READY)
// ==========================================
// Jab aap Supabase connect karein:
// 1. `npm install @supabase/supabase-js`
// 2. `app/lib/supabaseClient.ts` banayein
// 3. Niche wale class mein `LocalStorageProvider` ke methods override karke
//    `supabase.from('posts').select('*')` likh dein.
// 4. `.env.local` mein `NEXT_PUBLIC_DATA_PROVIDER=supabase` set kar dein.
class SupabaseProvider extends LocalStorageProvider {
  // Example override jab DB ready ho:
  // async getPosts(): Promise<Post[]> {
  //   const { data, error } = await supabase
  //     .from('posts')
  //     .select('*')
  //     .order('created_at', { ascending: false });
  //   if (error) throw error;
  //   return data ?? [];
  // }
}

// ==========================================
// 6. EXPORTED SINGLETON SERVICE
// ==========================================
const providerMode = process.env.NEXT_PUBLIC_DATA_PROVIDER || 'local';

export const dataService: IDataProvider =
  providerMode === 'supabase' ? new SupabaseProvider() : new LocalStorageProvider();
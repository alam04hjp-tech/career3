// File: app/admin/page.tsx
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { TOOLS_REGISTRY } from '../config/toolsRegistry';
import {
  AdminPermission,
  AdminTab,
  AuditLogItem,
  CategoryItem,
  CustomPage,
  MockTest,
  PartnerCourse,
  PartnerItem,
  Post,
  PostRevision,
  StaffUser,
  ToastType,
  ToolConfigItem,
} from './types';
import {
  checkStaffPermission,
  DEFAULT_CATEGORIES,
  DEFAULT_STAFF,
  readLatestStorage,
  sanitizeSafeHtml,
  sanitizeSeoSlug,
} from './utils';

import AdminLoginGuard, {
  ChangeAdminPasswordCard,
  clearAdminSession,
  isAdminSessionValid,
} from './components/AdminLoginGuard';
import AdminDashboard from './components/AdminDashboard';
import PostsStudio from './components/PostsStudio';
import CategoriesStudio from './components/CategoriesStudio';
import MockTestsStudio from './components/MockTestsStudio';
import { ProgrammaticSeoTab, ToolsManagerTab } from './components/ToolsAndGrowthTabs';
import { PartnersTab, RbacStaffTab, SettingsBackupTab, StaticPagesTab } from './components/SystemTabs';

export default function ClassicExecutiveAdminCenter() {
  // Auth Guard States
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Toast State
  const [toast, setToast] = useState<{ msg: string; type: ToastType } | null>(null);
  const notify = useCallback((msg: string, type: ToastType = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3800);
  }, []);

  // Core Data States
  const [staffList, setStaffList] = useState<StaffUser[]>(DEFAULT_STAFF);
  const [currentStaff, setCurrentStaff] = useState<StaffUser>(DEFAULT_STAFF[0]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [revisions, setRevisions] = useState<PostRevision[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [pages, setPages] = useState<CustomPage[]>([]);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [editingTest, setEditingTest] = useState<MockTest | null>(null);
  const [toolsConfig, setToolsConfig] = useState<ToolConfigItem[]>(TOOLS_REGISTRY);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [partnersList, setPartnersList] = useState<PartnerItem[]>([]);
  const [partnerCourses, setPartnerCourses] = useState<PartnerCourse[]>([]);

  // Check Admin Session on Mount
  useEffect(() => {
    setIsAuthenticated(isAdminSessionValid());
    setAuthChecked(true);
  }, []);

  const hasPermission = useCallback(
    (perm: AdminPermission) => checkStaffPermission(currentStaff.role, perm),
    [currentStaff.role]
  );

  const logAudit = useCallback(
    (action: string, target: string) => {
      const entry: AuditLogItem = {
        id: Date.now().toString() + Math.random().toString(36).slice(2, 5),
        timestamp: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
        actorName: currentStaff.name,
        actorRole: currentStaff.role,
        action,
        target,
      };
      const latest = readLatestStorage<AuditLogItem>('careersathi_audit_logs', []);
      const updated = [entry, ...latest].slice(0, 100);
      setAuditLogs(updated);
      localStorage.setItem('careersathi_audit_logs', JSON.stringify(updated));
    },
    [currentStaff]
  );

  // Persistence Helpers
  const saveCategories = useCallback(
    (updated: CategoryItem[], currentPosts: Post[] = posts) => {
      const clean = updated.map((cat) => ({
        ...cat,
        slug: sanitizeSeoSlug(cat.slug || cat.name, true),
        shortIntro: sanitizeSafeHtml(cat.shortIntro),
        seoBottomContent: sanitizeSafeHtml(cat.seoBottomContent),
        count:
          cat.parentId === null
            ? currentPosts.filter((p) => p.category === cat.name).length
            : currentPosts.filter((p) => p.subCategory === cat.name).length,
      }));
      setCategories(clean);
      localStorage.setItem('careersathi_categories', JSON.stringify(clean));
    },
    [posts]
  );

  const savePosts = useCallback((updated: Post[]) => {
    const clean = updated.map((p) => ({
      ...p,
      slug: sanitizeSeoSlug(p.slug || p.title, true),
      classicContent: sanitizeSafeHtml(p.classicContent),
    }));
    setPosts(clean);
    localStorage.setItem('careersathi_posts', JSON.stringify(clean));
    setCategories((prevCats) => {
      const withCounts = prevCats.map((cat) => ({
        ...cat,
        count:
          cat.parentId === null
            ? clean.filter((p) => p.category === cat.name).length
            : clean.filter((p) => p.subCategory === cat.name).length,
      }));
      localStorage.setItem('careersathi_categories', JSON.stringify(withCounts));
      return withCounts;
    });
  }, []);

  const saveRevisions = (updated: PostRevision[]) => {
    setRevisions(updated);
    localStorage.setItem('careersathi_post_revisions', JSON.stringify(updated));
  };

  const savePages = (updated: CustomPage[]) => {
    const clean = updated.map((pg) => ({
      ...pg,
      slug: sanitizeSeoSlug(pg.slug || pg.title, true),
      content: sanitizeSafeHtml(pg.content),
    }));
    setPages(clean);
    localStorage.setItem('careersathi_pages', JSON.stringify(clean));
  };

  const saveMockTests = (updated: MockTest[]) => {
    const clean = updated.map((t) => ({
      ...t,
      slug: sanitizeSeoSlug(t.slug || t.testTitle || t.title, true),
    }));
    setMockTests(clean);
    localStorage.setItem('careersathi_mock_tests', JSON.stringify(clean));
  };

  const saveTools = (updated: ToolConfigItem[]) => {
    setToolsConfig(updated);
    localStorage.setItem('careersathi_tools_config', JSON.stringify(updated));
  };

  const saveStaff = (updated: StaffUser[]) => {
    setStaffList(updated);
    localStorage.setItem('careersathi_staff', JSON.stringify(updated));
  };

  // Initialization + Cross-Tab Sync + Ctrl+K Shortcut
  useEffect(() => {
    const loadedCats = readLatestStorage<CategoryItem>('careersathi_categories', DEFAULT_CATEGORIES);
    if (!localStorage.getItem('careersathi_categories')) {
      localStorage.setItem('careersathi_categories', JSON.stringify(DEFAULT_CATEGORIES));
    }
    const loadedPosts = readLatestStorage<Post>('careersathi_posts', []);
    setPosts(loadedPosts);
    const syncedCats = loadedCats.map((cat) => ({
      ...cat,
      count:
        cat.parentId === null
          ? loadedPosts.filter((p) => p.category === cat.name).length
          : loadedPosts.filter((p) => p.subCategory === cat.name).length,
    }));
    setCategories(syncedCats);

    setRevisions(readLatestStorage('careersathi_post_revisions', []));
    setPages(readLatestStorage('careersathi_pages', []));
    setMockTests(readLatestStorage('careersathi_mock_tests', []));
    setAuditLogs(readLatestStorage('careersathi_audit_logs', []));
    setPartnersList(readLatestStorage('careersathi_partners', []));
    setPartnerCourses(readLatestStorage('careersathi_partner_courses', []));

    const savedStaff = readLatestStorage<StaffUser>('careersathi_staff', DEFAULT_STAFF);
    if (savedStaff.length > 0) setStaffList(savedStaff);

    // Sync Tools with app/config/toolsRegistry.ts (Auto-merges any newly added tool)
    const savedTools = readLatestStorage<ToolConfigItem>('careersathi_tools_config', []);
    if (savedTools.length > 0) {
      const existingIds = new Set(savedTools.map((t) => t.id));
      const newRegistryItems = TOOLS_REGISTRY.filter((reg) => !existingIds.has(reg.id));
      const merged = [...savedTools, ...newRegistryItems];
      setToolsConfig(merged);
      if (newRegistryItems.length > 0) {
        localStorage.setItem('careersathi_tools_config', JSON.stringify(merged));
      }
    } else {
      setToolsConfig(TOOLS_REGISTRY);
      localStorage.setItem('careersathi_tools_config', JSON.stringify(TOOLS_REGISTRY));
    }

    const handleCrossTabSync = (e: StorageEvent) => {
      if (!e.key || !e.newValue) return;
      try {
        if (e.key === 'careersathi_posts') setPosts(JSON.parse(e.newValue));
        else if (e.key === 'careersathi_categories') setCategories(JSON.parse(e.newValue));
        else if (e.key === 'careersathi_pages') setPages(JSON.parse(e.newValue));
        else if (e.key === 'careersathi_mock_tests') setMockTests(JSON.parse(e.newValue));
        else if (e.key === 'careersathi_tools_config') setToolsConfig(JSON.parse(e.newValue));
        notify('Synced live updates from another admin tab.', 'info');
      } catch {}
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('storage', handleCrossTabSync);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('storage', handleCrossTabSync);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notify]);

  const handleRollbackRevision = (rev: PostRevision) => {
    if (!hasPermission('rollback')) {
      notify('Only Super Admin can rollback revisions.', 'error');
      return;
    }
    const latest = readLatestStorage<Post>('careersathi_posts', posts);
    savePosts(
      latest.map((p) => (p.id === rev.postId ? { ...rev.snapshot, version: (p.version || 1) + 1 } : p))
    );
    logAudit('Rolled Back Post Revision', rev.snapshot.title);
    notify(`Rolled back "${rev.snapshot.title}" to ${rev.savedAt}`, 'success');
  };

  const handleExportFullBackup = () => {
    const payload = {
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
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careersathi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAudit('Exported Full JSON Backup', 'Database Snapshot');
    notify('Backup JSON downloaded!', 'success');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.categories) saveCategories(data.categories, data.posts || posts);
        if (data.posts) savePosts(data.posts);
        if (data.pages) savePages(data.pages);
        if (data.mockTests) saveMockTests(data.mockTests);
        if (data.toolsConfig) saveTools(data.toolsConfig);
        logAudit('Restored Database Backup', file.name);
        notify('Full backup restored successfully!', 'success');
      } catch {
        notify('Invalid backup JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const pendingPartnersCount = partnersList.filter((p) => p.status === 'pending').length;

  const navItems: { id: AdminTab; label: string; icon: string; badge?: string | number }[] = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: '📊' },
    { id: 'posts', label: 'Exam Posts', icon: '📝', badge: posts.length },
    { id: 'add-post', label: 'New Post Studio', icon: '➕' },
    { id: 'categories', label: 'Categories & SEO Silo', icon: '🗂️', badge: categories.length },
    { id: 'programmatic-seo', label: 'Programmatic SEO', icon: '🚀' },
    {
      id: 'tools-manager',
      label: 'Student Tools & SEO',
      icon: '🛠️',
      badge: `${toolsConfig.filter((t) => t.isActive).length}/${toolsConfig.length}`,
    },
    { id: 'mock-tests', label: 'CBT Mock Tests', icon: '🎯', badge: mockTests.length },
    { id: 'partners-approval', label: 'Partners & Courses', icon: '🏛️', badge: pendingPartnersCount || undefined },
    { id: 'pages', label: 'Static & Legal Pages', icon: '📄', badge: pages.length },
    { id: 'rbac-staff', label: 'Team RBAC & Logs', icon: '🛡️' },
    { id: 'settings-backup', label: 'Backup & System', icon: '💾' },
  ];

  // Quick Search Suggestions
  const qLower = quickSearch.trim().toLowerCase();
  const quickHits = qLower
    ? [
        ...navItems
          .filter((n) => n.label.toLowerCase().includes(qLower))
          .map((n) => ({ label: `Go to ${n.label}`, action: () => setActiveTab(n.id) })),
        ...posts
          .filter((p) => p.title.toLowerCase().includes(qLower))
          .slice(0, 3)
          .map((p) => ({
            label: `Edit Post: ${p.title}`,
            action: () => {
              setEditingPost(p);
              setActiveTab('add-post');
            },
          })),
        ...mockTests
          .filter((m) => (m.testTitle || m.title).toLowerCase().includes(qLower))
          .slice(0, 2)
          .map((m) => ({
            label: `Edit Mock: ${m.testTitle || m.title}`,
            action: () => {
              setEditingTest(m);
              setActiveTab('add-mock-test');
            },
          })),
      ].slice(0, 6)
    : [];

  // Auth Guard Render (Placed strictly after all Hooks)
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="w-7 h-7 border-4 border-blue-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLoginGuard onSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex font-sans">
      {/* CLASSIC DEEP ROYAL NAVY SIDEBAR */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden md:flex'
        } w-64 lg:w-72 bg-[#0f172a] text-slate-200 flex-col justify-between p-4 shrink-0 shadow-xl`}
      >
        <div className="space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                CareerSathi <span className="text-amber-400">Admin</span>
              </h2>
              <p className="text-[11px] text-slate-400">Classic Executive CMS v5.0</p>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-slate-400 text-sm font-bold"
            >
              ✕
            </button>
          </div>

          {/* Active Staff Role Switcher */}
          <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Session Role</span>
              <span className="px-2 py-0.5 rounded bg-blue-900/70 text-blue-200 font-bold uppercase text-[9px]">
                {currentStaff.role.replace('_', ' ')}
              </span>
            </div>
            <select
              value={currentStaff.id}
              onChange={(e) => {
                const found = staffList.find((s) => s.id === e.target.value);
                if (found) setCurrentStaff(found);
              }}
              className="w-full p-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-semibold text-xs outline-none"
            >
              {staffList.map((st) => (
                <option key={st.id} value={st.id}>
                  👤 {st.name}
                </option>
              ))}
            </select>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs font-semibold">
            {navItems.map((item) => {
              const isActive =
                activeTab === item.id || (item.id === 'mock-tests' && activeTab === 'add-mock-test');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'add-post') setEditingPost(null);
                    if (item.id === 'mock-tests') setEditingTest(null);
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl transition flex items-center justify-between ${
                    isActive
                      ? 'bg-blue-800 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-blue-950 text-blue-100' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-2">
          <Link
            href="/"
            className="block text-center w-full py-2.5 bg-white hover:bg-slate-100 text-slate-900 text-xs rounded-xl font-bold transition shadow-sm"
          >
            🌐 Open Live Portal ↗
          </Link>
          <button
            type="button"
            onClick={() => {
              clearAdminSession();
              setIsAuthenticated(false);
            }}
            className="block text-center w-full py-2.5 bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-800/60 text-xs rounded-xl font-bold transition"
          >
            🔒 Lock / Logout Admin
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Executive Bar */}
        <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden px-2.5 py-1.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-bold"
            >
              ☰ Menu
            </button>
            <span className="text-xs font-bold text-slate-400 hidden sm:inline">CareerSathi OS /</span>
            <span className="text-sm font-extrabold text-slate-900 capitalize">
              {activeTab.replace('-', ' ')}
            </span>
          </div>

          {/* Quick Command Search (Ctrl+K) */}
          <div className="relative w-full max-w-xs sm:max-w-sm">
            <input
              ref={searchInputRef}
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="🔍 Quick jump (Ctrl+K)..."
              className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-700 rounded-xl text-xs text-slate-900 outline-none"
            />
            {quickHits.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-40 divide-y divide-slate-100 overflow-hidden">
                {quickHits.map((hit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      hit.action();
                      setQuickSearch('');
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-900"
                  >
                    {hit.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Floating Toast Notification */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-900 text-white border-emerald-700'
                : toast.type === 'error'
                ? 'bg-rose-900 text-white border-rose-700'
                : toast.type === 'warning'
                ? 'bg-amber-100 text-amber-950 border-amber-300'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            <span>{toast.msg}</span>
            <button type="button" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100 ml-2">
              ✕
            </button>
          </div>
        )}

        {/* Active Workspace View */}
        <main className="p-4 md:p-8 flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <AdminDashboard
              currentStaff={currentStaff}
              posts={posts}
              categories={categories}
              toolsConfig={toolsConfig}
              mockTests={mockTests}
              auditLogs={auditLogs}
              revisions={revisions}
              pendingPartnersCount={pendingPartnersCount}
              onNavigate={setActiveTab}
              onNewPost={() => {
                setEditingPost(null);
                setActiveTab('add-post');
              }}
              onNewMockTest={() => {
                setEditingTest(null);
                setActiveTab('add-mock-test');
              }}
              onRollbackRevision={handleRollbackRevision}
            />
          )}

          {(activeTab === 'posts' || activeTab === 'add-post') && (
            <PostsStudio
              mode={activeTab === 'posts' ? 'list' : 'editor'}
              posts={posts}
              categories={categories}
              revisions={revisions}
              currentStaff={currentStaff}
              editingPost={editingPost}
              hasPermission={hasPermission}
              onSwitchMode={(m) => setActiveTab(m === 'list' ? 'posts' : 'add-post')}
              onStartCreate={() => {
                setEditingPost(null);
                setActiveTab('add-post');
              }}
              onStartEdit={(p) => {
                setEditingPost(p);
                setActiveTab('add-post');
              }}
              onOpenCategories={() => setActiveTab('categories')}
              onSavePosts={savePosts}
              onSaveRevisions={saveRevisions}
              onAudit={logAudit}
              onNotify={notify}
            />
          )}

          {activeTab === 'categories' && (
            <CategoriesStudio
              categories={categories}
              hasPermission={hasPermission}
              onSaveCategories={saveCategories}
              onAudit={logAudit}
              onNotify={notify}
            />
          )}

          {activeTab === 'programmatic-seo' && (
            <ProgrammaticSeoTab
              categories={categories}
              posts={posts}
              currentStaff={currentStaff}
              hasPermission={hasPermission}
              onSavePosts={savePosts}
              onAudit={logAudit}
              onNotify={notify}
            />
          )}

          {activeTab === 'tools-manager' && (
            <ToolsManagerTab
              toolsConfig={toolsConfig}
              hasPermission={hasPermission}
              onSaveTools={saveTools}
              onAudit={logAudit}
              onNotify={notify}
            />
          )}

          {(activeTab === 'mock-tests' || activeTab === 'add-mock-test') && (
            <MockTestsStudio
              mode={activeTab === 'mock-tests' ? 'list' : 'editor'}
              mockTests={mockTests}
              editingTest={editingTest}
              hasPermission={hasPermission}
              onSwitchMode={(m) => setActiveTab(m === 'list' ? 'mock-tests' : 'add-mock-test')}
              onStartCreate={() => {
                setEditingTest(null);
                setActiveTab('add-mock-test');
              }}
              onStartEdit={(t) => {
                setEditingTest(t);
                setActiveTab('add-mock-test');
              }}
              onSaveMockTests={saveMockTests}
              onAudit={logAudit}
              onNotify={notify}
            />
          )}

          {activeTab === 'partners-approval' && (
            <PartnersTab
              partnersList={partnersList}
              partnerCourses={partnerCourses}
              hasPermission={hasPermission}
              onUpdatePartners={(up) => {
                setPartnersList(up);
                localStorage.setItem('careersathi_partners', JSON.stringify(up));
              }}
              onUpdateCourses={(up) => {
                setPartnerCourses(up);
                localStorage.setItem('careersathi_partner_courses', JSON.stringify(up));
              }}
              onAudit={logAudit}
              onNotify={notify}
            />
          )}

          {activeTab === 'pages' && (
            <StaticPagesTab pages={pages} onSavePages={savePages} onAudit={logAudit} onNotify={notify} />
          )}

          {activeTab === 'rbac-staff' && (
            <RbacStaffTab
              staffList={staffList}
              auditLogs={auditLogs}
              hasPermission={hasPermission}
              onSaveStaff={saveStaff}
              onAudit={logAudit}
              onNotify={notify}
            />
          )}

          {activeTab === 'settings-backup' && (
            <div className="space-y-6 max-w-4xl">
              <ChangeAdminPasswordCard
                onChanged={(msg) => {
                  logAudit('Changed Admin Password', 'Security Settings');
                  notify(msg, 'success');
                }}
              />
              <SettingsBackupTab
                onExportBackup={handleExportFullBackup}
                onImportBackup={handleImportBackup}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
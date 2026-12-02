
// File: app/admin/components/AdminDashboard.tsx
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  AdminTab,
  AuditLogItem,
  CategoryItem,
  MockTest,
  Post,
  PostRevision,
  StaffUser,
  ToolConfigItem,
} from '../types';
import { getLocalStorageUsageKB } from '../utils';

interface AdminDashboardProps {
  currentStaff: StaffUser;
  posts: Post[];
  categories: CategoryItem[];
  toolsConfig: ToolConfigItem[];
  mockTests: MockTest[];
  auditLogs: AuditLogItem[];
  revisions: PostRevision[];
  pendingPartnersCount: number;
  onNavigate: (tab: AdminTab) => void;
  onNewPost: () => void;
  onNewMockTest: () => void;
  onRollbackRevision: (rev: PostRevision) => void;
}

export default function AdminDashboard({
  currentStaff,
  posts,
  categories,
  toolsConfig,
  mockTests,
  auditLogs,
  revisions,
  pendingPartnersCount,
  onNavigate,
  onNewPost,
  onNewMockTest,
  onRollbackRevision,
}: AdminDashboardProps) {
  const mainCategoriesCount = categories.filter((c) => c.parentId === null).length;
  const subCategoriesCount = categories.length - mainCategoriesCount;
  const activeToolsCount = toolsConfig.filter((t) => t.isActive).length;
  const storageStats = useMemo(() => getLocalStorageUsageKB(), [posts, categories, mockTests, revisions]);

  return (
    <div className="space-y-6">
      {/* Classic Executive Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
              Overview
            </span>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              ● System Healthy
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2 tracking-tight">
            Welcome back, {currentStaff.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Role: <strong className="uppercase text-slate-700">{currentStaff.role.replace('_', ' ')}</strong> • Multi-Tab Concurrency &amp; XSS Protection Active
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNewPost}
            className="px-4 py-2.5 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold shadow-sm transition"
          >
            + New Exam Post
          </button>
          <button
            type="button"
            onClick={onNewMockTest}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition"
          >
            🎯 + Create Mock Test
          </button>
          <button
            type="button"
            onClick={() => onNavigate('programmatic-seo')}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold transition"
          >
            🚀 Bulk SEO Generator
          </button>
        </div>
      </div>

      {/* 4 Classic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('posts')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Live Exam Posts</span>
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center text-sm">📝</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{posts.length}</div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">Schema &amp; SEO Ready</div>
        </div>

        <div
          onClick={() => onNavigate('categories')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">SEO Silo Categories</span>
            <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center text-sm">🗂️</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {mainCategoriesCount} <span className="text-lg font-semibold text-slate-400">/ {subCategoriesCount}</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Main / Subcategory Silos</div>
        </div>

        <div
          onClick={() => onNavigate('tools-manager')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Student Utility Tools</span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-sm">🛠️</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {activeToolsCount} <span className="text-lg font-semibold text-slate-400">/ {toolsConfig.length}</span>
          </div>
          <div className="text-[11px] text-amber-700 font-semibold mt-1">Synced with toolsRegistry.ts</div>
        </div>

        <div
          onClick={() => onNavigate('mock-tests')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">CBT Mock Tests</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm">🎯</span>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{mockTests.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {pendingPartnersCount > 0 ? `${pendingPartnersCount} pending partner approvals` : 'TCS iON Fullscreen Ready'}
          </div>
        </div>
      </div>

      {/* Browser CMS Storage Health & Quick Status Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-7 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">💾 Local CMS Storage Health</span>
            <span className="font-mono text-slate-600 font-semibold">
              {storageStats.usedKB} KB / {storageStats.limitKB} KB ({storageStats.percent}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                storageStats.percent > 80
                  ? 'bg-rose-600'
                  : storageStats.percent > 50
                  ? 'bg-amber-500'
                  : 'bg-blue-800'
              }`}
              style={{ width: `${Math.max(3, storageStats.percent)}%` }}
            />
          </div>
        </div>
        <div className="md:col-span-5 flex flex-wrap md:justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('settings-backup')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold transition"
          >
            📥 Export JSON Backup
          </button>
          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg font-bold transition"
          >
            🌐 Open Live Portal ↗
          </Link>
        </div>
      </div>

      {/* Activity Audit Logs & Revision Rollback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">🛡️ Staff Activity Audit Trail</h3>
            <button
              type="button"
              onClick={() => onNavigate('rbac-staff')}
              className="text-xs text-blue-700 hover:underline font-semibold"
            >
              Manage RBAC →
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No staff activity logged yet.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
              {auditLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900">{log.actorName}</span>{' '}
                    <span className="text-slate-600">{log.action}:</span>{' '}
                    <strong className="text-blue-800">{log.target}</strong>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">{log.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">⏪ Post Revision History (1-Click Rollback)</h3>
            <span className="text-[11px] font-semibold text-slate-500">{revisions.length} Snapshots</span>
          </div>
          {revisions.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              Editing any live post automatically saves a restore point here.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
              {revisions.slice(0, 6).map((rev) => (
                <div key={rev.revisionId} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{rev.snapshot.title}</div>
                    <div className="text-[11px] text-slate-500">
                      Saved by {rev.savedBy} • {rev.savedAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRollbackRevision(rev)}
                    className="px-3 py-1.5 bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 rounded-lg font-bold text-[11px] shrink-0 transition"
                  >
                    ⏪ Rollback
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
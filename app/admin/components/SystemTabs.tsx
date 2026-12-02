
// File: app/admin/components/SystemTabs.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import GutenbergSmartEditor from './GutenbergSmartEditor';
import {
  AdminPermission,
  AuditLogItem,
  CustomPage,
  PartnerCourse,
  PartnerItem,
  StaffRole,
  StaffUser,
  ToastType,
} from '../types';
import { getLocalStorageUsageKB, readLatestStorage, sanitizeSafeHtml, sanitizeSeoSlug } from '../utils';

// ==========================================
// 1. PARTNERS & COURSES APPROVAL TAB
// ==========================================
export function PartnersTab({
  partnersList,
  partnerCourses,
  hasPermission,
  onUpdatePartners,
  onUpdateCourses,
  onAudit,
  onNotify,
}: {
  partnersList: PartnerItem[];
  partnerCourses: PartnerCourse[];
  hasPermission: (p: AdminPermission) => boolean;
  onUpdatePartners: (list: PartnerItem[]) => void;
  onUpdateCourses: (list: PartnerCourse[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}) {
  if (!hasPermission('manage_partners')) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center text-rose-800 font-bold text-xs">
        🔒 Restricted Area: Only Super Admin or Moderator can approve coaching partners &amp; courses.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl text-xs">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <h1 className="text-xl font-extrabold text-slate-900">🏛️ Coaching Partners &amp; Course Marketplace</h1>
        <p className="text-slate-500 mt-0.5">Verify institute applications and moderate sponsored batches.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-100 font-bold text-slate-800">Registered Institutes ({partnersList.length})</div>
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2.5 text-left text-slate-500">Institute</th>
              <th className="px-4 py-2.5 text-left text-slate-500">Contact &amp; City</th>
              <th className="px-4 py-2.5 text-left text-slate-500">Status</th>
              <th className="px-4 py-2.5 text-right text-slate-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {partnersList.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-6 text-slate-400">No partner requests yet.</td></tr>
            ) : (
              partnersList.map((partner) => (
                <tr key={partner.id}>
                  <td className="px-4 py-3 font-bold text-slate-900">{partner.instituteName} ({partner.ownerName || 'Owner'})</td>
                  <td className="px-4 py-3 text-slate-500">{partner.phone || '—'} • {partner.city || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${partner.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                      {partner.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {partner.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => {
                          const up = partnersList.map((p) => (p.id === partner.id ? { ...p, status: 'approved' } : p));
                          onUpdatePartners(up);
                          onAudit('Approved Partner', partner.instituteName);
                          onNotify(`Approved ${partner.instituteName}`, 'success');
                        }}
                        className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold"
                      >
                        Approve ✓
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {partnerCourses.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-slate-100 font-bold text-slate-800">Partner Courses ({partnerCourses.length})</div>
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-2.5 text-left text-slate-500">Course Title</th>
                <th className="px-4 py-2.5 text-left text-slate-500">Institute &amp; Price</th>
                <th className="px-4 py-2.5 text-left text-slate-500">Status</th>
                <th className="px-4 py-2.5 text-right text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {partnerCourses.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-bold text-slate-900">{c.courseTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{c.instituteName} • <strong>{c.price}</strong></td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-slate-100 font-bold uppercase text-[10px]">{c.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus = c.status === 'approved' ? 'pending' : 'approved';
                        onUpdateCourses(partnerCourses.map((x) => (x.id === c.id ? { ...x, status: nextStatus } : x)));
                        onAudit(`Set Course ${nextStatus}`, c.courseTitle);
                        onNotify(`Course "${c.courseTitle}" set to ${nextStatus}`, 'info');
                      }}
                      className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg font-bold"
                    >
                      {c.status === 'approved' ? 'Pause' : 'Approve ✓'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 2. STATIC PAGES STUDIO TAB
// ==========================================
export function StaticPagesTab({
  pages,
  onSavePages,
  onAudit,
  onNotify,
}: {
  pages: CustomPage[];
  onSavePages: (updated: CustomPage[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}) {
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [pageTitle, setPageTitle] = useState('');
  const [pageSlug, setPageSlug] = useState('');
  const [pageContent, setPageContent] = useState('<h2>About This Page</h2><p>Write content here...</p>');

  const resetPageForm = () => {
    setEditingPageId(null);
    setPageTitle('');
    setPageSlug('');
    setPageContent('<h2>About This Page</h2><p>Write content here...</p>');
  };

  const handleSave = () => {
    const cleanSlug = sanitizeSeoSlug(pageSlug || pageTitle, true);
    if (!pageTitle.trim() || !cleanSlug) {
      onNotify('Valid Page Title enter karein.', 'error');
      return;
    }
    const latest = readLatestStorage<CustomPage>('careersathi_pages', pages);
    if (editingPageId) {
      const updated = latest.map((pg) =>
        pg.id === editingPageId
          ? { ...pg, title: pageTitle.trim(), slug: cleanSlug, content: sanitizeSafeHtml(pageContent), version: (pg.version || 1) + 1 }
          : pg
      );
      onSavePages(updated);
      onAudit('Updated Static Page', `${pageTitle} (/pages/${cleanSlug})`);
      onNotify(`Static Page "${pageTitle}" updated!`, 'success');
    } else {
      const np: CustomPage = {
        id: Date.now().toString(),
        title: pageTitle.trim(),
        slug: cleanSlug,
        content: sanitizeSafeHtml(pageContent),
        publishedAt: new Date().toLocaleDateString('en-IN'),
        version: 1,
      };
      onSavePages([...latest, np]);
      onAudit('Published Static Page', `${pageTitle} (/pages/${cleanSlug})`);
      onNotify(`Published /pages/${cleanSlug}`, 'success');
    }
    resetPageForm();
  };

  return (
    <div className="space-y-5 max-w-5xl text-xs">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">📄 Static &amp; Legal Pages Studio ({pages.length})</h1>
          <p className="text-slate-500">Essential pages for Google AdSense &amp; E-E-A-T trust (Privacy, Disclaimer, About, Contact).</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { setPageTitle('Privacy Policy'); setPageSlug('privacy-policy'); setPageContent('<h2>Privacy Policy for CareerSathi</h2><p>All student document tools run 100% locally inside your browser without uploading files to external servers.</p>'); }} className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold">⚡ Privacy Template</button>
          <button type="button" onClick={() => { setPageTitle('Disclaimer'); setPageSlug('disclaimer'); setPageContent('<h2>Official Disclaimer</h2><p>CareerSathi is an independent student exam portal not affiliated with any government agency.</p>'); }} className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold">⚡ Disclaimer Template</button>
          <button type="button" onClick={() => { setPageTitle('About Us'); setPageSlug('about-us'); setPageContent('<h2>About CareerSathi</h2><p>Empowering Indian government exam aspirants with verified alerts, free CBT mock tests, and instant form utilities.</p>'); }} className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold">⚡ About Template</button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Page Title *</label>
            <input type="text" placeholder="e.g. Privacy Policy" value={pageTitle} onChange={(e) => { setPageTitle(e.target.value); if (!editingPageId) setPageSlug(sanitizeSeoSlug(e.target.value, true)); }} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold" />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Clean URL Slug *</label>
            <input type="text" placeholder="privacy-policy" value={pageSlug} onChange={(e) => setPageSlug(sanitizeSeoSlug(e.target.value, false))} onBlur={(e) => setPageSlug(sanitizeSeoSlug(e.target.value, true))} className="w-full p-2.5 bg-slate-50 border border-emerald-300 rounded-xl text-emerald-800 font-mono" />
          </div>
        </div>

        <GutenbergSmartEditor label="Page Content" value={pageContent} onChange={setPageContent} minHeight="240px" />

        <div className="flex gap-2">
          <button type="button" onClick={handleSave} className="px-6 py-3 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl shadow-sm">
            {editingPageId ? '💾 Update Page' : '🚀 Publish Page'}
          </button>
          {editingPageId && (
            <button type="button" onClick={resetPageForm} className="px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl">Cancel</button>
          )}
        </div>
      </div>

      {pages.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">
          {pages.map((pg) => (
            <div key={pg.id} className="p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-slate-900 text-sm">{pg.title}</div>
                <div className="text-[11px] text-blue-700 font-mono">/pages/{pg.slug}</div>
              </div>
              <div className="flex gap-2">
                <Link href={`/pages/${pg.slug}`} target="_blank" className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-bold">View ↗</Link>
                <button type="button" onClick={() => { setEditingPageId(pg.id); setPageTitle(pg.title); setPageSlug(pg.slug); setPageContent(sanitizeSafeHtml(pg.content)); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="px-3 py-1.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-lg font-bold">Edit</button>
                <button type="button" onClick={() => onSavePages(pages.filter((x) => x.id !== pg.id))} className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. TEAM RBAC & AUDIT LOGS TAB
// ==========================================
export function RbacStaffTab({
  staffList,
  auditLogs,
  hasPermission,
  onSaveStaff,
  onAudit,
  onNotify,
}: {
  staffList: StaffUser[];
  auditLogs: AuditLogItem[];
  hasPermission: (p: AdminPermission) => boolean;
  onSaveStaff: (list: StaffUser[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('editor');

  const handleAdd = () => {
    if (!hasPermission('manage_rbac')) {
      onNotify('Only Super Admin can add staff members.', 'error');
      return;
    }
    if (!name.trim() || !email.trim()) {
      onNotify('Name aur Email dono enter karein.', 'warning');
      return;
    }
    const ns: StaffUser = { id: `st-${Date.now()}`, name: name.trim(), email: email.trim(), role, active: true };
    onSaveStaff([...staffList, ns]);
    onAudit('Added Staff Member', `${name} (${role})`);
    onNotify(`Added ${name} as ${role}`, 'success');
    setName('');
    setEmail('');
  };

  return (
    <div className="space-y-6 max-w-5xl text-xs">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <h1 className="text-xl font-extrabold text-slate-900">🛡️ Team RBAC &amp; Security Audit Trail</h1>
        <p className="text-slate-500">Manage role-based permissions and review every admin action.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900">➕ Add Team Member</h3>
          <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold" />
          <input type="email" placeholder="Official Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900" />
          <select value={role} onChange={(e) => setRole(e.target.value as StaffRole)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800">
            <option value="editor">Content Editor (Create / Update)</option>
            <option value="seo_manager">SEO Manager (Tools &amp; Programmatic SEO)</option>
            <option value="moderator">Moderator (Partner Approvals)</option>
            <option value="superadmin">Super Admin (Full Control)</option>
          </select>
          <button type="button" onClick={handleAdd} className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl">Grant Access ✓</button>
        </div>

        <div className="md:col-span-7 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900">👥 Authorized Team ({staffList.length})</h3>
          <div className="space-y-2">
            {staffList.map((st) => (
              <div key={st.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{st.name}</div>
                  <div className="text-[11px] text-slate-500">{st.email}</div>
                </div>
                <span className="px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full font-bold uppercase text-[10px]">{st.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900">📜 Complete Audit Trail ({auditLogs.length})</h3>
        <div className="space-y-1.5 max-h-72 overflow-y-auto">
          {auditLogs.length === 0 ? (
            <p className="text-slate-400 text-center py-6">No actions logged yet.</p>
          ) : (
            auditLogs.map((l) => (
              <div key={l.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex justify-between gap-2">
                <span><strong>{l.actorName}</strong> ({l.actorRole}) — {l.action}: <span className="text-blue-800 font-semibold">{l.target}</span></span>
                <span className="text-slate-400 font-mono text-[10px] shrink-0">{l.timestamp}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. BACKUP & GLOBAL SETTINGS TAB
// ==========================================
export function SettingsBackupTab({
  onExportBackup,
  onImportBackup,
}: {
  onExportBackup: () => void;
  onImportBackup: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const usage = getLocalStorageUsageKB();
  return (
    <div className="max-w-4xl space-y-6 text-xs">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h1 className="text-xl font-extrabold text-slate-900">💾 Database Backup &amp; System Health</h1>
        <p className="text-slate-500">
          Export a single `.JSON` snapshot of all Posts, Categories, Revisions, CBT Mock Tests, Static Pages, Tools Config &amp; Staff Roles.
        </p>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex justify-between font-bold text-slate-700">
            <span>Browser LocalStorage Usage</span>
            <span className="font-mono">{usage.usedKB} KB / {usage.limitKB} KB ({usage.percent}%)</span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-900 rounded-full" style={{ width: `${Math.max(3, usage.percent)}%` }} />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={onExportBackup} className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-sm">
            📥 Download Full Backup (.JSON)
          </button>
          <label className="px-6 py-3 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl shadow-sm cursor-pointer">
            📤 Restore from Backup (.JSON)
            <input type="file" accept="application/json" onChange={onImportBackup} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
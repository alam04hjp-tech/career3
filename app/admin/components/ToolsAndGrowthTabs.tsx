
// File: app/admin/components/ToolsAndGrowthTabs.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { TOOLS_REGISTRY, ToolRegistryItem } from '../../config/toolsRegistry';
import { AdminPermission, CategoryItem, Post, StaffUser, ToastType, ToolConfigItem } from '../types';
import { readLatestStorage, sanitizeSafeHtml, sanitizeSeoSlug } from '../utils';

interface ToolsManagerProps {
  toolsConfig: ToolConfigItem[];
  hasPermission: (perm: AdminPermission) => boolean;
  onSaveTools: (updated: ToolConfigItem[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

export function ToolsManagerTab({
  toolsConfig,
  hasPermission,
  onSaveTools,
  onAudit,
  onNotify,
}: ToolsManagerProps) {
  const [filterCat, setFilterCat] = useState<string>('ALL');
  const categories = ['ALL', ...Array.from(new Set(toolsConfig.map((t) => t.category)))];
  const visibleTools = filterCat === 'ALL' ? toolsConfig : toolsConfig.filter((t) => t.category === filterCat);

  const updateToolById = (id: string, patch: Partial<ToolConfigItem>) => {
    const updated = toolsConfig.map((t) => (t.id === id ? { ...t, ...patch } : t));
    onSaveTools(updated);
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Synced with app/config/toolsRegistry.ts
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 mt-1.5">
            🛠️ Student Utility Tools &amp; SEO Controller
          </h1>
          <p className="text-xs text-slate-500">
            Control Live/Maintenance visibility, Featured top-strip status, Target Exam tags, and Google SEO Meta.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!hasPermission('manage_tools')) {
              onNotify('Only Super Admin or SEO Manager can sync tools.', 'error');
              return;
            }
            if (confirm('Reset all tools metadata & status to default app/config/toolsRegistry.ts values?')) {
              onSaveTools(TOOLS_REGISTRY);
              onAudit('Synced Tools with Master Registry', `${TOOLS_REGISTRY.length} Tools`);
              onNotify(`Synced ${TOOLS_REGISTRY.length} tools from toolsRegistry.ts`, 'success');
            }
          }}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
        >
          🔄 Sync Registry Defaults
        </button>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap gap-1.5 text-xs">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition border ${
              filterCat === cat
                ? 'bg-blue-900 text-white border-blue-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat === 'ALL' ? `All Tools (${toolsConfig.length})` : cat}
          </button>
        ))}
      </div>

      {/* Tool Cards */}
      <div className="space-y-3">
        {visibleTools.map((tool) => (
          <div key={tool.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${
                    tool.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {tool.isActive ? '● LIVE' : '● MAINTENANCE'}
                </span>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-semibold text-[10px]">
                  {tool.category}
                </span>
                <Link href={tool.path} target="_blank" className="text-sm font-bold text-slate-900 hover:text-blue-800 underline">
                  {tool.name} ↗
                </Link>
                <span className="text-slate-400 font-mono text-[11px]">{tool.path}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!hasPermission('manage_tools')) {
                      onNotify('Permission denied for modifying tools.', 'error');
                      return;
                    }
                    const nextVal = !tool.isFeatured;
                    updateToolById(tool.id, { isFeatured: nextVal });
                    onAudit(nextVal ? 'Featured Tool' : 'Unfeatured Tool', tool.name);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold border transition ${
                    tool.isFeatured
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-white text-slate-500 border-slate-200 hover:text-slate-800'
                  }`}
                >
                  {tool.isFeatured ? '⭐ Featured' : '☆ Feature'}
                </button>

                <select
                  value={tool.targetExam}
                  onChange={(e) =>
                    updateToolById(tool.id, { targetExam: e.target.value as ToolRegistryItem['targetExam'] })
                  }
                  className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold outline-none"
                >
                  <option value="SSC">Target: SSC</option>
                  <option value="BANKING">Target: Banking</option>
                  <option value="RAILWAY">Target: Railway</option>
                  <option value="UPSC">Target: UPSC</option>
                  <option value="NEET">Target: NEET/JEE</option>
                  <option value="ALL">Target: All Exams</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    if (!hasPermission('manage_tools')) {
                      onNotify('Only Super Admin or SEO Manager can toggle tool status.', 'error');
                      return;
                    }
                    const nextActive = !tool.isActive;
                    updateToolById(tool.id, { isActive: nextActive });
                    onAudit(nextActive ? 'Enabled Tool' : 'Maintenance Mode', tool.name);
                    onNotify(`${tool.name} is now ${nextActive ? 'LIVE' : 'in Maintenance Mode'}`, 'info');
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold transition border ${
                    tool.isActive
                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-700'
                  }`}
                >
                  {tool.isActive ? 'Set Maintenance' : 'Turn Live'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">SEO Meta Title</label>
                <input
                  type="text"
                  value={tool.metaTitle}
                  onChange={(e) => updateToolById(tool.id, { metaTitle: e.target.value })}
                  className="w-full p-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 rounded-lg text-slate-800 outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">SEO Meta Description</label>
                <input
                  type="text"
                  value={tool.metaDesc}
                  onChange={(e) => updateToolById(tool.id, { metaDesc: e.target.value })}
                  className="w-full p-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-600 rounded-lg text-slate-800 outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ProgrammaticSeoProps {
  categories: CategoryItem[];
  posts: Post[];
  currentStaff: StaffUser;
  hasPermission: (perm: AdminPermission) => boolean;
  onSavePosts: (updated: Post[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

export function ProgrammaticSeoTab({
  categories,
  posts,
  currentStaff,
  hasPermission,
  onSavePosts,
  onAudit,
  onNotify,
}: ProgrammaticSeoProps) {
  const [pSeoExams, setPSeoExams] = useState('SSC CGL, SSC GD Constable, RRB NTPC, Bihar Police Constable, SBI PO');
  const [pSeoCategory, setPSeoCategory] = useState('Latest Jobs');
  const [pSeoSubCategory, setPSeoSubCategory] = useState('');
  const [pSeoYear, setPSeoYear] = useState('2026');
  const [pSeoVacancyNote, setPSeoVacancyNote] = useState('Various Posts');

  const mainCategories = categories.filter((c) => c.parentId === null);
  const subCategoriesForSelected = (() => {
    const parentObj = mainCategories.find((m) => m.name === pSeoCategory);
    return parentObj ? categories.filter((c) => c.parentId === parentObj.id) : [];
  })();

  const handleRunBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPermission('programmatic_seo')) {
      onNotify('Only Super Admin or SEO Manager can run Programmatic SEO batches.', 'error');
      return;
    }

    const examNames = pSeoExams.split(',').map((s) => s.trim()).filter(Boolean);
    if (examNames.length === 0) return;

    const latestPosts = readLatestStorage<Post>('careersathi_posts', posts);
    const mainCatObj = mainCategories.find((c) => c.name === pSeoCategory);
    const subCatObj = categories.find((c) => c.parentId !== null && c.name === pSeoSubCategory);
    const nowStr = new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    const generatedBatch: Post[] = examNames.map((examName, idx) => {
      const fullTitle = `${examName} ${pSeoCategory} ${pSeoYear} — Apply Online & Notification`;
      const slugVal = sanitizeSeoSlug(`${examName}-${pSeoCategory}-${pSeoYear}`, true);

      return {
        id: `${Date.now()}-${idx}`,
        title: fullTitle,
        slug: slugVal,
        category: pSeoCategory,
        categorySlug: sanitizeSeoSlug(mainCatObj?.slug || 'latest-jobs', true),
        subCategory: pSeoSubCategory || undefined,
        subCategorySlug: subCatObj?.slug ? sanitizeSeoSlug(subCatObj.slug, true) : undefined,
        targetExamTag: examName.toUpperCase().includes('SSC')
          ? 'SSC'
          : examName.toUpperCase().includes('RRB')
          ? 'RAILWAY'
          : examName.toUpperCase().includes('IBPS') || examName.toUpperCase().includes('SBI')
          ? 'BANKING'
          : 'STATE',
        vacancyOrSeats: pSeoVacancyNote,
        publisherName: `${currentStaff.name} (Programmatic SEO)`,
        publishedAt: nowStr,
        version: 1,
        featuredImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
        shortDescription: `Official ${fullTitle}. Check eligibility, age limit, syllabus, and resize photo/signature using CareerSathi Form Tool.`,
        importantDates: [
          { label: 'Notification Released', date: `Nov ${pSeoYear}` },
          { label: 'Last Date to Apply', date: `Dec ${pSeoYear}` },
        ],
        classicContent: sanitizeSafeHtml(
          `<h2>${fullTitle}</h2><p>Candidates applying for <strong>${examName} ${pSeoYear}</strong> can verify official dates, vacancy breakdown (${pSeoVacancyNote}), and format required documents using our free tools below.</p>`
        ),
        importantLinks: [
          { text: 'Official Portal Link', url: 'https://ssc.gov.in' },
          { text: 'Resize Photo & Signature (All-in-One Form Tool)', url: '/tools/form-tool' },
          { text: 'Passport Size Photo & A4 Sheet Maker', url: '/tools/passport-photo-maker' },
        ],
        faqs: [
          {
            question: `How to resize photo and signature for ${examName} ${pSeoYear}?`,
            answer: `Open CareerSathi Form Tool, select ${examName}, and upload your photo/signature for automatic KB & DPI formatting.`,
          },
          {
            question: `Where to download ${examName} ${pSeoCategory} ${pSeoYear}?`,
            answer: 'Use the direct official link in the Important Links table above.',
          },
        ],
        metaTitle: `${fullTitle} | CareerSathi`,
        metaDesc: `Apply online for ${fullTitle}. Check dates, ${pSeoVacancyNote} vacancies, and free form photo/signature resizer tool.`,
        focusKeyword: `${examName} ${pSeoYear}`,
        indexedPinged: true,
      };
    });

    onSavePosts([...generatedBatch, ...latestPosts]);
    onAudit('Ran Programmatic SEO Batch', `${generatedBatch.length} Landing Posts Created`);
    onNotify(`Generated ${generatedBatch.length} SEO-optimized exam pages successfully!`, 'success');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
            Growth Engine
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 mt-1.5">🚀 Programmatic SEO Bulk Page Generator</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter comma-separated exam names to generate clean-slug, FAQ-schema-ready landing pages in one click.
          </p>
        </div>

        <form onSubmit={handleRunBatch} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">1. Target Exam Names (Comma Separated)</label>
            <textarea
              rows={3}
              value={pSeoExams}
              onChange={(e) => setPSeoExams(e.target.value)}
              placeholder="e.g. SSC CGL, SSC CHSL, RRB Group D, UP Police Constable"
              className="w-full p-3 bg-slate-50 focus:bg-white border border-slate-300 focus:border-blue-700 rounded-xl text-slate-900 font-semibold outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">2. Main Category</label>
              <select
                value={pSeoCategory}
                onChange={(e) => {
                  setPSeoCategory(e.target.value);
                  setPSeoSubCategory('');
                }}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold"
              >
                {mainCategories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">3. Subcategory</label>
              <select
                value={pSeoSubCategory}
                onChange={(e) => setPSeoSubCategory(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold"
              >
                <option value="">-- All / None --</option>
                {subCategoriesForSelected.map((sub) => (
                  <option key={sub.id} value={sub.name}>{sub.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">4. Target Year</label>
              <input
                type="text"
                value={pSeoYear}
                onChange={(e) => setPSeoYear(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">5. Vacancy Note</label>
              <input
                type="text"
                value={pSeoVacancyNote}
                onChange={(e) => setPSeoVacancyNote(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-blue-900 hover:bg-blue-950 text-white font-bold text-sm rounded-xl shadow-sm transition"
          >
            ⚡ Generate Bulk SEO Pages Now
          </button>
        </form>
      </div>
    </div>
  );
}
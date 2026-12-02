
// File: app/admin/components/CategoriesStudio.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import GutenbergSmartEditor from './GutenbergSmartEditor';
import { AdminPermission, CategoryItem, FaqRow, ToastType } from '../types';
import { readLatestStorage, sanitizeSafeHtml, sanitizeSeoSlug } from '../utils';

interface CategoriesStudioProps {
  categories: CategoryItem[];
  hasPermission: (perm: AdminPermission) => boolean;
  onSaveCategories: (updated: CategoryItem[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

export default function CategoriesStudio({
  categories,
  hasPermission,
  onSaveCategories,
  onAudit,
  onNotify,
}: CategoriesStudioProps) {
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatVersion, setEditingCatVersion] = useState(1);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catParentId, setCatParentId] = useState<string>('MAIN');
  const [catTargetExam, setCatTargetExam] = useState('ALL');
  const [catH1, setCatH1] = useState('');
  const [catMetaTitle, setCatMetaTitle] = useState('');
  const [catMetaDesc, setCatMetaDesc] = useState('');
  const [catFocusKeyword, setCatFocusKeyword] = useState('');
  const [catShortIntro, setCatShortIntro] = useState('');
  const [catSeoBottom, setCatSeoBottom] = useState('');
  const [catFaqs, setCatFaqs] = useState<FaqRow[]>([{ question: '', answer: '' }]);

  const mainCategories = categories.filter((c) => c.parentId === null);

  const resetForm = () => {
    setEditingCatId(null);
    setEditingCatVersion(1);
    setCatName('');
    setCatSlug('');
    setCatParentId('MAIN');
    setCatTargetExam('ALL');
    setCatH1('');
    setCatMetaTitle('');
    setCatMetaDesc('');
    setCatFocusKeyword('');
    setCatShortIntro('');
    setCatSeoBottom('');
    setCatFaqs([{ question: '', answer: '' }]);
  };

  const handleAISeoFill = () => {
    if (!catName.trim()) {
      onNotify('Pehle Category ya Subcategory ka naam likhein.', 'warning');
      return;
    }
    const cleanName = catName.trim();
    setCatSlug(sanitizeSeoSlug(catSlug.trim() || cleanName, true));
    setCatH1(`${cleanName} 2026 — Official Notifications, Dates & Apply Online`);
    setCatMetaTitle(`${cleanName} 2026 | Check Dates, Eligibility & Online Form | CareerSathi`);
    setCatMetaDesc(`Get latest updates on ${cleanName} 2026. Check official notification PDF, vacancy table, eligibility, and free photo/signature resizer.`);
    setCatFocusKeyword(`${cleanName} 2026`);
    setCatShortIntro(`Explore verified updates for <strong>${cleanName} 2026</strong> including start/last dates, age limit, and free document formatting tools.`);
    setCatSeoBottom(`<h2>Complete Guide to ${cleanName} 2026</h2><p>All official links, syllabus details, and document specifications for <strong>${cleanName}</strong> are maintained here. Use our <a href="/tools/form-tool" class="text-blue-700 font-bold underline">Form Tool</a> before applying.</p>`);
    setCatFaqs([
      { question: `How to apply online for ${cleanName} 2026?`, answer: `Open any active recruitment listed under ${cleanName}, verify eligibility, and apply via the official link.` },
    ]);
    onNotify('Category SEO fields auto-filled!', 'success');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = sanitizeSeoSlug(catSlug || catName, true);
    if (!catName.trim() || !cleanSlug) {
      onNotify('Category Name aur Slug zaroori hai.', 'error');
      return;
    }

    const latestCats = readLatestStorage<CategoryItem>('careersathi_categories', categories);
    const parentObj = catParentId !== 'MAIN' ? latestCats.find((m) => m.id === catParentId && m.parentId === null) : null;

    if (editingCatId) {
      const existing = latestCats.find((c) => c.id === editingCatId);
      if (existing && (existing.version || 1) > editingCatVersion) {
        if (!confirm('Concurrency Alert: Category was updated in another tab. Overwrite?')) {
          onSaveCategories(latestCats);
          return;
        }
      }

      const updated = latestCats.map((c) =>
        c.id === editingCatId
          ? {
              ...c,
              name: catName.trim(),
              slug: cleanSlug,
              parentId: parentObj ? parentObj.id : null,
              parentName: parentObj ? parentObj.name : undefined,
              parentSlug: parentObj ? sanitizeSeoSlug(parentObj.slug, true) : undefined,
              targetExamTag: catTargetExam,
              h1Title: catH1 || `${catName.trim()} 2026`,
              metaTitle: catMetaTitle || `${catName.trim()} 2026 | CareerSathi`,
              metaDesc: catMetaDesc || catShortIntro.replace(/<[^>]*>/g, '').slice(0, 155),
              focusKeyword: catFocusKeyword || catName.trim(),
              shortIntro: sanitizeSafeHtml(catShortIntro),
              seoBottomContent: sanitizeSafeHtml(catSeoBottom),
              faqs: catFaqs.filter((f) => f.question.trim() && f.answer.trim()),
              version: (c.version || 1) + 1,
            }
          : c
      );
      onSaveCategories(updated);
      onAudit('Updated Category SEO', `${catName} (/category/${cleanSlug})`);
      onNotify(`Updated Category "${catName}"`, 'success');
    } else {
      const newCat: CategoryItem = {
        id: `cat-${Date.now()}`,
        name: catName.trim(),
        slug: cleanSlug,
        parentId: parentObj ? parentObj.id : null,
        parentName: parentObj ? parentObj.name : undefined,
        parentSlug: parentObj ? sanitizeSeoSlug(parentObj.slug, true) : undefined,
        targetExamTag: catTargetExam,
        h1Title: catH1 || `${catName.trim()} 2026 — Official Updates`,
        metaTitle: catMetaTitle || `${catName.trim()} 2026 | CareerSathi`,
        metaDesc: catMetaDesc || `Latest updates and dates for ${catName.trim()} 2026.`,
        focusKeyword: catFocusKeyword || `${catName.trim()} 2026`,
        shortIntro: sanitizeSafeHtml(catShortIntro || `All official notifications for <strong>${catName.trim()} 2026</strong>.`),
        seoBottomContent: sanitizeSafeHtml(catSeoBottom || `<h2>About ${catName.trim()} 2026</h2><p>Stay updated with official announcements.</p>`),
        faqs: catFaqs.filter((f) => f.question.trim() && f.answer.trim()),
        count: 0,
        version: 1,
      };
      onSaveCategories([...latestCats, newCat]);
      onAudit(parentObj ? `Created Subcategory (${parentObj.name})` : 'Created Main Category', catName);
      onNotify(`Created "${catName}" (/category/${cleanSlug})`, 'success');
    }
    resetForm();
  };

  const handleEditClick = (cat: CategoryItem) => {
    setEditingCatId(cat.id);
    setEditingCatVersion(cat.version || 1);
    setCatName(cat.name);
    setCatSlug(sanitizeSeoSlug(cat.slug, true));
    setCatParentId(cat.parentId || 'MAIN');
    setCatTargetExam(cat.targetExamTag || 'ALL');
    setCatH1(cat.h1Title || '');
    setCatMetaTitle(cat.metaTitle || '');
    setCatMetaDesc(cat.metaDesc || '');
    setCatFocusKeyword(cat.focusKeyword || '');
    setCatShortIntro(cat.shortIntro || '');
    setCatSeoBottom(cat.seoBottomContent || '');
    setCatFaqs(cat.faqs?.length ? cat.faqs : [{ question: '', answer: '' }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (cat: CategoryItem) => {
    if (!hasPermission('delete_content')) {
      onNotify('Only Super Admin can delete categories.', 'error');
      return;
    }
    if (confirm(`Delete "${cat.name}"?`)) {
      const latest = readLatestStorage<CategoryItem>('careersathi_categories', categories);
      onSaveCategories(latest.filter((c) => c.id !== cat.id && c.parentId !== cat.id));
      onAudit('Deleted Category', cat.name);
      onNotify(`Deleted "${cat.name}"`, 'info');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
      <div className="lg:col-span-7">
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                SEO Silo Architecture
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 mt-1">
                {editingCatId ? '✏️ Edit Category / Subcategory' : '➕ Create Category / Subcategory'}
              </h2>
            </div>
            <button type="button" onClick={handleAISeoFill} className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg font-bold text-[11px]">
              ✨ AI SEO Auto-Fill
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hierarchy Level</label>
              <select value={catParentId} onChange={(e) => setCatParentId(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold">
                <option value="MAIN">📁 Main Primary Category</option>
                {mainCategories.map((mc) => (
                  <option key={mc.id} value={mc.id}>↳ Subcategory under: {mc.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Target Exam Tag</label>
              <select value={catTargetExam} onChange={(e) => setCatTargetExam(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold">
                <option value="ALL">ALL EXAMS</option>
                <option value="SSC">SSC</option>
                <option value="RAILWAY">RAILWAY</option>
                <option value="BANKING">BANKING</option>
                <option value="UPSC">UPSC</option>
                <option value="STATE">STATE PSC / POLICE</option>
                <option value="NEET">NEET / JEE</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => {
                  setCatName(e.target.value);
                  if (!editingCatId) setCatSlug(sanitizeSeoSlug(e.target.value, true));
                }}
                placeholder="e.g. UP Sarkari Jobs"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">SEO URL Slug *</label>
              <input
                type="text"
                required
                value={catSlug}
                onChange={(e) => setCatSlug(sanitizeSeoSlug(e.target.value, false))}
                onBlur={(e) => setCatSlug(sanitizeSeoSlug(e.target.value, true))}
                placeholder="up-sarkari-jobs"
                className="w-full p-2.5 bg-slate-50 border border-emerald-300 rounded-xl text-emerald-800 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Page H1 Heading</label>
            <input type="text" value={catH1} onChange={(e) => setCatH1(e.target.value)} placeholder="Main H1 shown on landing page" className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Google Meta Title</label>
              <input type="text" value={catMetaTitle} onChange={(e) => setCatMetaTitle(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Focus Keyword</label>
              <input type="text" value={catFocusKeyword} onChange={(e) => setCatFocusKeyword(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900" />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Google Meta Description</label>
            <textarea rows={2} value={catMetaDesc} onChange={(e) => setCatMetaDesc(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900" />
          </div>

          <GutenbergSmartEditor label="Top Intro Summary" variant="compact" minHeight="100px" value={catShortIntro} onChange={setCatShortIntro} />
          <GutenbergSmartEditor label="Bottom Long-Form SEO Content" variant="full" minHeight="200px" value={catSeoBottom} onChange={setCatSeoBottom} />

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">❓ Category FAQ Schema</span>
              <button type="button" onClick={() => setCatFaqs([...catFaqs, { question: '', answer: '' }])} className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg font-bold">+ Add FAQ</button>
            </div>
            {catFaqs.map((fq, idx) => (
              <div key={idx} className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <input type="text" placeholder="Question" value={fq.question} onChange={(e) => { const up = [...catFaqs]; up[idx] = { ...up[idx], question: e.target.value }; setCatFaqs(up); }} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-semibold" />
                <input type="text" placeholder="Answer" value={fq.answer} onChange={(e) => { const up = [...catFaqs]; up[idx] = { ...up[idx], answer: e.target.value }; setCatFaqs(up); }} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-700" />
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-3 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl shadow-sm transition">
              {editingCatId ? '💾 Update Category SEO' : '🚀 Save Category / Subcategory'}
            </button>
            {editingCatId && (
              <button type="button" onClick={resetForm} className="px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl">Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* Right Column: Live SEO Tree */}
      <div className="lg:col-span-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-extrabold text-slate-900">🌳 Live SEO Silo Tree ({categories.length})</h3>
            <p className="text-[11px] text-slate-500">URL pattern: `/category/[main]` &amp; `/category/[main]/[sub]`</p>
          </div>

          <div className="space-y-3">
            {mainCategories.map((mc) => {
              const subs = categories.filter((c) => c.parentId === mc.id);
              return (
                <div key={mc.id} className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">📁 {mc.name}</span>
                        <span className="px-2 py-0.5 bg-white border border-slate-200 text-slate-600 rounded-full text-[10px] font-bold">
                          {mc.count} Posts
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">/category/{mc.slug}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Link href={`/category/${mc.slug}`} target="_blank" className="px-2 py-1 bg-white border border-slate-200 text-emerald-700 rounded font-semibold text-[10px]">View ↗</Link>
                      <button type="button" onClick={() => handleEditClick(mc)} className="px-2 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded font-bold text-[10px]">Edit</button>
                      <button type="button" onClick={() => { resetForm(); setCatParentId(mc.id); }} className="px-2 py-1 bg-slate-900 text-white rounded font-bold text-[10px]">+ Sub</button>
                    </div>
                  </div>

                  {subs.length > 0 && (
                    <div className="pl-3 border-l-2 border-slate-300 space-y-1.5">
                      {subs.map((sub) => (
                        <div key={sub.id} className="p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 truncate">
                              ↳ {sub.name} <span className="text-[10px] text-slate-400">({sub.count})</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono truncate">/category/{mc.slug}/{sub.slug}</div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Link href={`/category/${mc.slug}/${sub.slug}`} target="_blank" className="px-1.5 py-0.5 bg-slate-100 text-emerald-700 rounded font-semibold text-[10px]">↗</Link>
                            <button type="button" onClick={() => handleEditClick(sub)} className="px-2 py-0.5 bg-blue-50 text-blue-800 rounded font-bold text-[10px]">Edit</button>
                            <button type="button" onClick={() => handleDelete(sub)} className="px-1.5 py-0.5 bg-rose-50 text-rose-700 rounded font-bold text-[10px]">✕</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
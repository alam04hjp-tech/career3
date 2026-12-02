
// File: app/admin/components/PostsStudio.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import GutenbergSmartEditor from './GutenbergSmartEditor';
import {
  AdminPermission,
  CategoryItem,
  DateRow,
  FaqRow,
  LinkRow,
  Post,
  PostRevision,
  StaffUser,
  ToastType,
} from '../types';
import { readLatestStorage, sanitizeSafeHtml, sanitizeSeoSlug } from '../utils';

interface PostsStudioProps {
  mode: 'list' | 'editor';
  posts: Post[];
  categories: CategoryItem[];
  revisions: PostRevision[];
  currentStaff: StaffUser;
  editingPost: Post | null;
  hasPermission: (perm: AdminPermission) => boolean;
  onSwitchMode: (mode: 'list' | 'editor') => void;
  onStartCreate: () => void;
  onStartEdit: (post: Post) => void;
  onOpenCategories: () => void;
  onSavePosts: (updated: Post[]) => void;
  onSaveRevisions: (updated: PostRevision[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

export default function PostsStudio({
  mode,
  posts,
  categories,
  revisions,
  currentStaff,
  editingPost,
  hasPermission,
  onSwitchMode,
  onStartCreate,
  onStartEdit,
  onOpenCategories,
  onSavePosts,
  onSaveRevisions,
  onAudit,
  onNotify,
}: PostsStudioProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [showPreview, setShowPreview] = useState(false);

  // Editor form states
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Latest Jobs');
  const [subCategory, setSubCategory] = useState('');
  const [targetExamTag, setTargetExamTag] = useState('SSC');
  const [vacancyOrSeats, setVacancyOrSeats] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [editingVersion, setEditingVersion] = useState(1);

  const [importantDates, setImportantDates] = useState<DateRow[]>([
    { label: 'Application Begin', date: '01 Nov 2026' },
    { label: 'Last Date for Apply Online', date: '30 Nov 2026' },
  ]);
  const [classicContent, setClassicContent] = useState(
    '<h2>Official Notification &amp; Exam Overview</h2><p>Write detailed information about eligibility, dates, and selection process here...</p>'
  );
  const [importantLinks, setImportantLinks] = useState<LinkRow[]>([
    { text: 'Apply Online', url: 'https://ssc.gov.in' },
    { text: 'Resize Photo & 6x2cm Signature (Form Tool)', url: '/tools/form-tool' },
  ]);
  const [faqs, setFaqs] = useState<FaqRow[]>([
    { question: 'What is the last date to apply?', answer: 'Check the Important Dates table above.' },
  ]);

  const mainCategories = categories.filter((c) => c.parentId === null);
  const getSubcategories = (parentName: string) => {
    const parent = mainCategories.find((m) => m.name === parentName);
    return parent ? categories.filter((c) => c.parentId === parent.id) : [];
  };

  useEffect(() => {
    if (editingPost) {
      setTitle(editingPost.title);
      setSlug(sanitizeSeoSlug(editingPost.slug || editingPost.title, true));
      setCategory(editingPost.category || 'Latest Jobs');
      setSubCategory(editingPost.subCategory || '');
      setTargetExamTag(editingPost.targetExamTag || 'SSC');
      setVacancyOrSeats(editingPost.vacancyOrSeats || '');
      setFeaturedImage(editingPost.featuredImage || '');
      setShortDescription(editingPost.shortDescription || '');
      setFocusKeyword(editingPost.focusKeyword || '');
      setMetaTitle(editingPost.metaTitle || '');
      setMetaDesc(editingPost.metaDesc || '');
      setImportantDates(editingPost.importantDates?.length ? editingPost.importantDates : [{ label: '', date: '' }]);
      setClassicContent(sanitizeSafeHtml(editingPost.classicContent || ''));
      setImportantLinks(editingPost.importantLinks?.length ? editingPost.importantLinks : [{ text: '', url: '' }]);
      setFaqs(editingPost.faqs?.length ? editingPost.faqs : [{ question: '', answer: '' }]);
      setEditingVersion(editingPost.version || 1);
      setShowPreview(false);
    } else {
      setTitle('');
      setSlug('');
      setCategory('Latest Jobs');
      setSubCategory('');
      setTargetExamTag('SSC');
      setVacancyOrSeats('');
      setFeaturedImage('');
      setShortDescription('');
      setFocusKeyword('');
      setMetaTitle('');
      setMetaDesc('');
      setImportantDates([
        { label: 'Application Begin', date: '' },
        { label: 'Last Date to Apply', date: '' },
      ]);
      setClassicContent('<h2>Official Notification &amp; Overview</h2><p>Write detailed exam information here...</p>');
      setImportantLinks([
        { text: 'Apply Online', url: '' },
        { text: 'Resize Photo & 6x2cm Signature (Form Tool)', url: '/tools/form-tool' },
      ]);
      setFaqs([{ question: '', answer: '' }]);
      setEditingVersion(1);
      setShowPreview(false);
    }
  }, [editingPost, mode]);

  // Live SEO Health Score
  const seoChecks = (() => {
    const tLen = (metaTitle || title).trim().length;
    const dLen = (metaDesc || shortDescription).trim().length;
    const checks = [
      { label: `SEO Title Length (${tLen}/60)`, passed: tLen >= 35 && tLen <= 75, points: 20 },
      { label: `Meta Description (${dLen}/160)`, passed: dLen >= 80 && dLen <= 170, points: 20 },
      { label: 'H2/H3 Subheadings Used', passed: /<h[23]>/i.test(classicContent), points: 20 },
      {
        label: 'FAQ Schema (2+ Q&A)',
        passed: faqs.filter((f) => f.question.trim() && f.answer.trim()).length >= 2,
        points: 20,
      },
      {
        label: 'Internal Student Tool Link',
        passed: importantLinks.some((l) => l.url.includes('/tools/')) || classicContent.includes('/tools/'),
        points: 20,
      },
    ];
    const score = checks.reduce((sum, c) => sum + (c.passed ? c.points : 0), 0);
    return { score, checks };
  })();

  const handleAIGenerate = () => {
    if (!title.trim()) {
      onNotify('Pehle Post Title enter karein, tab AI auto-fill chalega.', 'warning');
      return;
    }
    const cleanSlug = sanitizeSeoSlug(title, true);
    setSlug(cleanSlug);
    const low = title.toLowerCase();

    let detCat = 'Latest Jobs';
    if (low.includes('admit card') || low.includes('hall ticket')) detCat = 'Admit Card';
    else if (low.includes('result') || low.includes('score')) detCat = 'Results';
    else if (low.includes('answer key')) detCat = 'Answer Key';
    else if (low.includes('admission')) detCat = 'Admission';
    else if (low.includes('yojana') || low.includes('scheme')) detCat = 'Sarkari Yojana';

    let detExam = 'SSC';
    let detSub = subCategory;
    if (low.includes('ibps') || low.includes('sbi') || low.includes('bank')) {
      detExam = 'BANKING';
      detSub = 'Banking & Insurance';
    } else if (low.includes('rrb') || low.includes('railway') || low.includes('ntpc')) {
      detExam = 'RAILWAY';
      detSub = 'Railway RRB Jobs';
    } else if (low.includes('bihar') || low.includes('bpsc') || low.includes('bssc')) {
      detExam = 'STATE';
      detSub = 'Bihar Sarkari Jobs';
    } else if (low.includes('ssc')) {
      detExam = 'SSC';
      detSub = 'SSC Exams';
    } else if (low.includes('upsc')) {
      detExam = 'UPSC';
    } else if (low.includes('neet')) {
      detExam = 'NEET';
    }

    setCategory(detCat);
    if (detSub) setSubCategory(detSub);
    setTargetExamTag(detExam);
    setFocusKeyword(title.split(' ').slice(0, 4).join(' '));
    setShortDescription(
      `Official notification, eligibility, age limit, important dates, and online link for ${title}. Resize photo & signature easily on CareerSathi.`
    );
    setImportantDates([
      { label: 'Notification Released', date: 'Nov 2026' },
      { label: 'Application Start Date', date: '05 Nov 2026' },
      { label: 'Last Date to Apply', date: '04 Dec 2026' },
      { label: 'CBT Exam Date', date: 'As Per Schedule' },
    ]);
    setClassicContent(`<h2>${title} — Official Overview</h2>
<p>The recruitment board has released the official update for <strong>${title}</strong>. Candidates preparing for <strong>${detExam}</strong> exams can check eligibility, age limit, and document specs below.</p>
<div style="background-color:#eff6ff; border-left:4px solid #1d4ed8; padding:12px 16px; border-radius:8px; margin:12px 0; color:#1e3a8a;"><strong>Candidate Note:</strong> Format your Passport Photo, 6.0×2.0 cm Signature, and Marksheet PDF in 1 click using the <a href="/tools/form-tool" class="text-blue-700 font-bold underline">CareerSathi Form Tool</a>.</div>
<h3>Document Upload Specifications</h3>
<ul>
  <li><strong>Signature:</strong> Running signature on white paper (10 KB–20 KB, 6×2 cm for SSC).</li>
  <li><strong>Photo:</strong> Clear passport photo with plain light background (20 KB–50 KB).</li>
  <li><strong>Certificates PDF:</strong> Compressed under 100 KB–300 KB.</li>
</ul>`);
    setImportantLinks([
      { text: 'Apply Online / Official Portal', url: 'https://ssc.gov.in' },
      { text: 'Resize Photo, 6x2cm Sign & PDF (Form Tool)', url: '/tools/form-tool' },
      { text: 'Passport Photo & A4 Print Maker', url: '/tools/passport-photo-maker' },
    ]);
    setFaqs([
      { question: `What is the last date for ${title}?`, answer: 'Candidates can submit online applications till 04 Dec 2026.' },
      { question: `How to resize photo and signature for ${title}?`, answer: 'Use the free CareerSathi Form Tool to auto-format photo and 6x2cm signature in exact KB.' },
    ]);
    setMetaTitle(`${title} — Apply Online, Eligibility & Dates`);
    setMetaDesc(`Official details for ${title}. Check vacancy breakdown, important dates, eligibility, and free form photo/signature resizer on CareerSathi.`);
    onNotify('AI Auto-Fill complete! SEO score 100/100 ready.', 'success');
  };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = sanitizeSeoSlug(slug || title, true);
    if (!title.trim() || !cleanSlug) {
      onNotify('Valid Post Title aur Slug required hai.', 'error');
      return;
    }

    const latestPosts = readLatestStorage<Post>('careersathi_posts', posts);
    const mainCatObj = mainCategories.find((c) => c.name === category);
    const subCatObj = categories.find((c) => c.parentId !== null && c.name === subCategory);
    const nowStr = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    if (editingPost) {
      const oldInStorage = latestPosts.find((p) => p.id === editingPost.id);
      if (oldInStorage && (oldInStorage.version || 1) > editingVersion) {
        if (!confirm(`Concurrency Alert: "${oldInStorage.title}" was edited in another tab. Overwrite anyway?`)) {
          onSavePosts(latestPosts);
          return;
        }
      }
      if (oldInStorage) {
        const latestRevs = readLatestStorage<PostRevision>('careersathi_post_revisions', revisions);
        const snap: PostRevision = {
          revisionId: `rev-${Date.now()}`,
          postId: oldInStorage.id,
          savedAt: nowStr,
          savedBy: currentStaff.name,
          snapshot: oldInStorage,
        };
        onSaveRevisions([snap, ...latestRevs].slice(0, 50));
      }

      const updated = latestPosts.map((p) =>
        p.id === editingPost.id
          ? {
              ...p,
              title: title.trim(),
              slug: cleanSlug,
              category,
              categorySlug: sanitizeSeoSlug(mainCatObj?.slug || category, true),
              subCategory: subCategory || undefined,
              subCategorySlug: subCategory ? sanitizeSeoSlug(subCatObj?.slug || subCategory, true) : undefined,
              targetExamTag,
              vacancyOrSeats,
              publisherName: currentStaff.name,
              updatedAt: nowStr,
              version: (p.version || 1) + 1,
              featuredImage: featuredImage || p.featuredImage,
              shortDescription: shortDescription || p.shortDescription,
              importantDates,
              classicContent: sanitizeSafeHtml(classicContent),
              importantLinks,
              faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
              metaTitle: metaTitle || title.trim(),
              metaDesc: metaDesc || shortDescription,
              focusKeyword,
              indexedPinged: true,
            }
          : p
      );
      onSavePosts(updated);
      onAudit('Updated Post (Revision Saved)', `${title} (/posts/${cleanSlug})`);
      onNotify(`Post updated! Revision backup saved.`, 'success');
    } else {
      const newPost: Post = {
        id: Date.now().toString(),
        title: title.trim(),
        slug: cleanSlug,
        category,
        categorySlug: sanitizeSeoSlug(mainCatObj?.slug || category, true),
        subCategory: subCategory || undefined,
        subCategorySlug: subCategory ? sanitizeSeoSlug(subCatObj?.slug || subCategory, true) : undefined,
        targetExamTag,
        vacancyOrSeats,
        publisherName: currentStaff.name,
        publishedAt: nowStr,
        version: 1,
        featuredImage: featuredImage || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
        shortDescription: shortDescription || 'Official notification and online form details.',
        importantDates,
        classicContent: sanitizeSafeHtml(classicContent),
        importantLinks,
        faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
        metaTitle: metaTitle || title.trim(),
        metaDesc: metaDesc || shortDescription,
        focusKeyword,
        indexedPinged: true,
      };
      onSavePosts([newPost, ...latestPosts]);
      onAudit('Published New Post', `${title} (/posts/${cleanSlug})`);
      onNotify(`Post published live at /posts/${cleanSlug}`, 'success');
    }

    onSwitchMode('list');
  };

  const handleDeletePost = (p: Post) => {
    if (!hasPermission('delete_content')) {
      onNotify('Access Denied: Only Super Admin can delete live posts.', 'error');
      return;
    }
    if (confirm(`Delete "${p.title}" permanently?`)) {
      const latest = readLatestStorage<Post>('careersathi_posts', posts);
      onSavePosts(latest.filter((x) => x.id !== p.id));
      onAudit('Deleted Post', p.title);
      onNotify(`Deleted "${p.title}"`, 'info');
    }
  };

  if (mode === 'list') {
    const filtered = posts.filter((p) => {
      const matchCat = catFilter === 'ALL' || p.category === catFilter;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subCategory && p.subCategory.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });

    return (
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">📝 Exam Posts &amp; Notifications ({posts.length})</h1>
            <p className="text-xs text-slate-500">Manage all Sarkari job updates, admit cards, results, and revision history.</p>
          </div>
          <button
            type="button"
            onClick={onStartCreate}
            className="px-4 py-2.5 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold shadow-sm transition"
          >
            + Create New Post
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="🔍 Search posts by title, category, or subcategory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 min-w-[220px] p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 outline-none focus:border-blue-700"
          />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="ALL">All Categories ({posts.length})</option>
            {mainCategories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-[11px]">Title &amp; Clean URL</th>
                <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-[11px]">Silo Category</th>
                <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase tracking-wider text-[11px]">Author / Date</th>
                <th className="px-4 py-3 text-right font-bold text-slate-500 uppercase tracking-wider text-[11px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                    No matching posts found. Click &quot;+ Create New Post&quot; to publish.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 text-sm">{p.title}</div>
                      <div className="text-[11px] text-blue-700 font-mono">/posts/{p.slug}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-700 font-semibold">
                        {p.category}
                      </span>
                      {p.subCategory && (
                        <span className="ml-1.5 px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded font-semibold text-[10px]">
                          ↳ {p.subCategory}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      <div className="font-semibold text-slate-700">{p.publisherName}</div>
                      <div className="text-[10px]">{p.publishedAt}</div>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <Link href={`/posts/${p.slug}`} target="_blank" className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold">
                        View ↗
                      </Link>
                      <button type="button" onClick={() => onStartEdit(p)} className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg font-bold">
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDeletePost(p)} className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold">
                        Delete {!hasPermission('delete_content') && '🔒'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap justify-between items-center gap-2">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">
              {editingPost ? '✏️ Edit Post (Auto-Saves Revision)' : '➕ Create SEO-Optimized Exam Post'}
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onSwitchMode('list')}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
            >
              ← All Posts
            </button>
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold"
            >
              {showPreview ? '← Back to Editor' : '👁️ Live Preview'}
            </button>
          </div>
        </div>

        {!showPreview ? (
          <form onSubmit={handleSubmitPost} className="space-y-5 text-xs">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Main Category *</label>
                  <select value={category} onChange={(e) => { setCategory(e.target.value); setSubCategory(''); }} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold">
                    {mainCategories.map((c) => (<option key={c.id} value={c.name}>{c.name}</option>))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">Subcategory</label>
                    <button type="button" onClick={onOpenCategories} className="text-[10px] text-blue-700 hover:underline font-bold">+ Manage</button>
                  </div>
                  <select value={subCategory} onChange={(e) => setSubCategory(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold">
                    <option value="">-- General --</option>
                    {getSubcategories(category).map((sub) => (<option key={sub.id} value={sub.name}>{sub.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Exam</label>
                  <select value={targetExamTag} onChange={(e) => setTargetExamTag(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold">
                    <option value="SSC">SSC</option>
                    <option value="BANKING">BANKING</option>
                    <option value="RAILWAY">RAILWAY</option>
                    <option value="UPSC">UPSC</option>
                    <option value="NEET">NEET / JEE</option>
                    <option value="STATE">STATE PSC / POLICE</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vacancy Badge</label>
                  <input type="text" value={vacancyOrSeats} onChange={(e) => setVacancyOrSeats(e.target.value)} placeholder="e.g. 39,481 Posts" className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold" />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap justify-between items-center gap-2 mb-1">
                  <label className="font-bold text-slate-700">Post Title (H1) *</label>
                  <button type="button" onClick={handleAIGenerate} className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg font-bold text-[11px]">
                    ✨ 1-Click AI Auto-Fill Post &amp; SEO
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!editingPost) setSlug(sanitizeSeoSlug(e.target.value, true));
                  }}
                  placeholder="e.g. Bihar BPSC 72nd Combined Exam 2026 Online Form"
                  className="w-full p-3 bg-slate-50 focus:bg-white border border-slate-300 focus:border-blue-700 rounded-xl text-slate-900 font-bold text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Clean SEO URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(sanitizeSeoSlug(e.target.value, false))}
                    onBlur={(e) => setSlug(sanitizeSeoSlug(e.target.value, true))}
                    placeholder="auto-clean-slug"
                    className="w-full p-2.5 bg-slate-50 border border-emerald-300 rounded-xl text-emerald-800 font-mono"
                  />
                  <div className="text-[10px] text-slate-400 font-mono mt-1 truncate">/posts/{slug || 'your-post-slug'}</div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Short Summary</label>
                  <input type="text" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="2-line intro shown at top..." className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900" />
                </div>
              </div>
            </div>

            {/* Important Dates */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900">📅 Important Dates Table</span>
                <button type="button" onClick={() => setImportantDates([...importantDates, { label: '', date: '' }])} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold">+ Add Row</button>
              </div>
              {importantDates.map((row, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input type="text" placeholder="Event Label" value={row.label} onChange={(e) => { const up = [...importantDates]; up[idx] = { ...up[idx], label: e.target.value }; setImportantDates(up); }} className="sm:col-span-6 p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900" />
                  <input type="text" placeholder="Date (e.g. 30 Nov 2026)" value={row.date} onChange={(e) => { const up = [...importantDates]; up[idx] = { ...up[idx], date: e.target.value }; setImportantDates(up); }} className="sm:col-span-5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-blue-900 font-bold" />
                  <button type="button" onClick={() => setImportantDates(importantDates.filter((_, i) => i !== idx))} className="sm:col-span-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold p-2">✕</button>
                </div>
              ))}
            </div>

            <GutenbergSmartEditor
              label="📝 Post Detailed Content"
              value={classicContent}
              onChange={setClassicContent}
              minHeight="300px"
            />

            {/* Important Links */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900">🔗 Important Links Table</span>
                <button type="button" onClick={() => setImportantLinks([...importantLinks, { text: '', url: '' }])} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold">+ Add Link</button>
              </div>
              {importantLinks.map((lnk, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input type="text" placeholder="Link Title" value={lnk.text} onChange={(e) => { const up = [...importantLinks]; up[idx] = { ...up[idx], text: e.target.value }; setImportantLinks(up); }} className="sm:col-span-5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900" />
                  <input type="text" placeholder="URL (https://... or /tools/form-tool)" value={lnk.url} onChange={(e) => { const up = [...importantLinks]; up[idx] = { ...up[idx], url: e.target.value }; setImportantLinks(up); }} className="sm:col-span-6 p-2 bg-slate-50 border border-slate-200 rounded-lg text-blue-700 font-mono" />
                  <button type="button" onClick={() => setImportantLinks(importantLinks.filter((_, i) => i !== idx))} className="sm:col-span-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold p-2">✕</button>
                </div>
              ))}
            </div>

            {/* FAQs */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900">❓ Post FAQ Schema</span>
                <button type="button" onClick={() => setFaqs([...faqs, { question: '', answer: '' }])} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold">+ Add FAQ</button>
              </div>
              {faqs.map((fq, idx) => (
                <div key={idx} className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="flex gap-2">
                    <input type="text" placeholder="Question..." value={fq.question} onChange={(e) => { const up = [...faqs]; up[idx] = { ...up[idx], question: e.target.value }; setFaqs(up); }} className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold" />
                    <button type="button" onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))} className="px-2.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold">✕</button>
                  </div>
                  <input type="text" placeholder="Answer..." value={fq.answer} onChange={(e) => { const up = [...faqs]; up[idx] = { ...up[idx], answer: e.target.value }; setFaqs(up); }} className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-700" />
                </div>
              ))}
            </div>

            {/* Meta Tags */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <span className="font-bold text-slate-900 block">🔍 Google Search Meta Tags</span>
              <input type="text" placeholder="SEO Meta Title (40-65 chars)" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold" />
              <textarea rows={2} placeholder="SEO Meta Description (100-160 chars)" value={metaDesc} onChange={(e) => setMetaDesc(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" placeholder="Focus Keyword" value={focusKeyword} onChange={(e) => setFocusKeyword(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900" />
                <input type="text" placeholder="Featured Image URL (Optional)" value={featuredImage} onChange={(e) => setFeaturedImage(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono" />
              </div>
            </div>

            <button type="submit" className="w-full py-3.5 bg-blue-900 hover:bg-blue-950 text-white font-bold text-sm rounded-xl shadow-sm transition">
              {editingPost ? '💾 Save Changes & Snapshot Revision' : '🚀 Publish Exam Post Live'}
            </button>
          </form>
        ) : (
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-blue-50 text-blue-800">{category}</span>
            <h1 className="text-2xl font-extrabold text-slate-900">{title || 'Untitled Post'}</h1>
            <p className="text-xs text-slate-600">{shortDescription}</p>
            <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeSafeHtml(classicContent) }} />
          </div>
        )}
      </div>

      {/* Right Sticky SEO Score Sidebar */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 sticky top-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-extrabold text-slate-900 uppercase">📈 Live SEO Score</span>
            <span
              className={`px-3 py-1 rounded-full font-extrabold text-xs ${
                seoChecks.score >= 80
                  ? 'bg-emerald-100 text-emerald-800'
                  : seoChecks.score >= 50
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {seoChecks.score} / 100
            </span>
          </div>

          <div className="space-y-2 text-xs">
            {seoChecks.checks.map((chk, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className={chk.passed ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                  {chk.passed ? '✓ ' : '○ '} {chk.label}
                </span>
                <span className="text-[10px] font-bold text-slate-400">+{chk.points}</span>
              </div>
            ))}
          </div>

          {/* Live Google SERP Preview */}
          <div className="pt-3 border-t border-slate-100 space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400">Google Search Preview</span>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="text-[11px] text-emerald-700 font-mono truncate">
                careersathi.in › posts › {slug || 'post-slug'}
              </div>
              <div className="text-sm font-bold text-blue-800 line-clamp-1">
                {metaTitle || title || 'Your SEO Post Title Will Appear Here'}
              </div>
              <div className="text-[11px] text-slate-600 line-clamp-2">
                {metaDesc || shortDescription || 'Write a concise meta description to improve click-through rate on Google.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
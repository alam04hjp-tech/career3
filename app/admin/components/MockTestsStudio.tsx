// File: app/admin/components/MockTestsStudio.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AdminPermission, MockTest, Question, ToastType } from '../types';
import { readLatestStorage, sanitizeSafeHtml, sanitizeSeoSlug } from '../utils';

interface MockTestsStudioProps {
  mode: 'list' | 'editor';
  mockTests: MockTest[];
  editingTest: MockTest | null;
  hasPermission: (perm: AdminPermission) => boolean;
  onSwitchMode: (mode: 'list' | 'editor') => void;
  onStartCreate: () => void;
  onStartEdit: (test: MockTest) => void;
  onSaveMockTests: (updated: MockTest[]) => void;
  onAudit: (action: string, target: string) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

const createBlankQuestion = (section = 'General Intelligence & Reasoning'): Question => ({
  id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
  section,
  difficulty: 'Medium',
  questionText: '',
  imageUrl: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  explanation: '',
});

export default function MockTestsStudio({
  mode,
  mockTests,
  editingTest,
  hasPermission,
  onSwitchMode,
  onStartCreate,
  onStartEdit,
  onSaveMockTests,
  onAudit,
  onNotify,
}: MockTestsStudioProps) {
  const [testTitle, setTestTitle] = useState('');
  const [testSlug, setTestSlug] = useState('');
  const [testCategory, setTestCategory] = useState('SSC');
  const [testTimeMinutes, setTestTimeMinutes] = useState(60);
  const [positiveMarks, setPositiveMarks] = useState(2);
  const [negativeMarks, setNegativeMarks] = useState(0.5);
  const [isTestFree, setIsTestFree] = useState(true);
  const [isTestIndexed, setIsTestIndexed] = useState(true);
  const [testSeoIntro, setTestSeoIntro] = useState(
    'Practice full-length TCS iON pattern CBT Mock Test with real-time exam timer, negative marking, and step-by-step solutions.'
  );
  const [activeSectionFilter, setActiveSectionFilter] = useState('ALL');
  const [showBulkParserModal, setShowBulkParserModal] = useState(false);
  const [rawBulkText, setRawBulkText] = useState('');
  const [questionsList, setQuestionsList] = useState<Question[]>([createBlankQuestion()]);

  useEffect(() => {
    if (editingTest) {
      setTestTitle(editingTest.testTitle || editingTest.title);
      setTestSlug(sanitizeSeoSlug(editingTest.slug || editingTest.title, true));
      setTestCategory(editingTest.category || editingTest.examCategory || 'SSC');
      setTestTimeMinutes(editingTest.totalTimeMinutes || editingTest.duration || 60);
      setPositiveMarks(editingTest.positiveMarksPerQ ?? 2);
      setNegativeMarks(editingTest.negativeMarksPerQ ?? 0.5);
      setIsTestFree(editingTest.isFree ?? true);
      setIsTestIndexed(editingTest.isIndexed ?? true);
      setTestSeoIntro(editingTest.seoIntro || '');
      setQuestionsList(editingTest.questions?.length ? editingTest.questions : [createBlankQuestion()]);
    } else {
      setTestTitle('');
      setTestSlug('');
      setTestCategory('SSC');
      setTestTimeMinutes(60);
      setPositiveMarks(2);
      setNegativeMarks(0.5);
      setIsTestFree(true);
      setIsTestIndexed(true);
      setTestSeoIntro('Practice full-length TCS iON pattern CBT Mock Test with real-time exam timer and detailed solutions.');
      setQuestionsList([createBlankQuestion()]);
    }
    setActiveSectionFilter('ALL');
    setShowBulkParserModal(false);
  }, [editingTest, mode]);

  const handleLoadSamples = () => {
    setQuestionsList([
      {
        id: `q-${Date.now()}-1`,
        section: 'General Awareness',
        difficulty: 'Easy',
        questionText: 'Which Article of the Indian Constitution deals with the Right to Equality?',
        imageUrl: '',
        options: ['Article 14 to 18', 'Article 19 to 22', 'Article 23 to 24', 'Article 32'],
        correctOptionIndex: 0,
        explanation: 'Part III (Articles 14–18) guarantees the Right to Equality.',
      },
      {
        id: `q-${Date.now()}-2`,
        section: 'Quantitative Aptitude',
        difficulty: 'Medium',
        questionText: 'If CP : SP = 4 : 5, what is the profit percentage?',
        imageUrl: '',
        options: ['20%', '25%', '15%', '30%'],
        correctOptionIndex: 1,
        explanation: 'Profit % = ((5 - 4) / 4) × 100 = 25%.',
      },
      {
        id: `q-${Date.now()}-3`,
        section: 'General Intelligence & Reasoning',
        difficulty: 'Hard',
        questionText: 'Find the missing number in the series: 7, 15, 31, 63, ?',
        imageUrl: '',
        options: ['125', '127', '129', '131'],
        correctOptionIndex: 1,
        explanation: 'Pattern is ×2 + 1, so (63 × 2) + 1 = 127.',
      },
    ]);
    onNotify('Loaded 3 sample CBT questions.', 'info');
  };

  const handleDownloadCsvTemplate = () => {
    const csv =
      'Section,Difficulty,Question,OptionA,OptionB,OptionC,OptionD,CorrectOption(A/B/C/D),Explanation,ImageURL\n' +
      '"General Awareness","Easy","Where is ISRO headquarters located?","New Delhi","Mumbai","Bengaluru","Hyderabad","C","ISRO HQ is in Bengaluru.",""\n' +
      '"Quantitative Aptitude","Medium","What is 25% of 400?","50","100","120","150","B","(25/100)*400 = 100",""';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'careersathi-mock-test-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = (ev.target?.result as string) || '';
      if (file.name.endsWith('.json')) {
        try {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setQuestionsList((prev) => [...prev.filter((q) => q.questionText.trim() !== ''), ...parsed]);
            onNotify(`Imported ${parsed.length} questions from JSON.`, 'success');
          }
        } catch {
          onNotify('Invalid JSON file format.', 'error');
        }
        return;
      }

      const lines = content.split(/\r?\n/).filter((l) => l.trim() !== '');
      if (lines.length < 2) {
        onNotify('CSV file is empty or missing rows.', 'error');
        return;
      }
      const imported: Question[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols =
          lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g)?.map((s) => s.replace(/^"|"$/g, '').trim()) ||
          lines[i].split(',');
        if (cols.length >= 7) {
          const ansChar = (cols[7] || 'A').toUpperCase().trim();
          const ansIdx = ansChar === 'B' ? 1 : ansChar === 'C' ? 2 : ansChar === 'D' ? 3 : 0;
          imported.push({
            id: `csv-${Date.now()}-${i}`,
            section: cols[0] || 'General Awareness',
            difficulty: (['Easy', 'Medium', 'Hard'].includes(cols[1]) ? cols[1] : 'Medium') as Question['difficulty'],
            questionText: cols[2] || '',
            options: [cols[3] || '', cols[4] || '', cols[5] || '', cols[6] || ''],
            correctOptionIndex: ansIdx,
            explanation: cols[8] || '',
            imageUrl: cols[9] || '',
          });
        }
      }
      if (imported.length > 0) {
        setQuestionsList((prev) => [...prev.filter((q) => q.questionText.trim() !== ''), ...imported]);
        onNotify(`Imported ${imported.length} questions from CSV!`, 'success');
      } else {
        onNotify('Could not parse CSV. Use the sample template.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleParseRawText = () => {
    if (!rawBulkText.trim()) return;
    const blocks = rawBulkText.trim().split(/\n\s*\n/);
    const parsedQs: Question[] = [];

    blocks.forEach((block, idx) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length >= 5) {
        const qLine = lines[0].replace(/^(Q\d*[.:)]|\d+[.:)])\s*/i, '');
        const opts = [1, 2, 3, 4].map((n) => lines[n].replace(/^[A-D1-4][.)\-:]\s*/i, ''));
        let ansIndex = 0;
        let expText = '';
        lines.slice(5).forEach((extra) => {
          if (/^(ans|answer|correct)/i.test(extra)) {
            const match = extra.match(/[A-D]/i);
            if (match) {
              const ch = match[0].toUpperCase();
              ansIndex = ch === 'B' ? 1 : ch === 'C' ? 2 : ch === 'D' ? 3 : 0;
            }
          } else if (/^(exp|explanation|sol|solution)/i.test(extra)) {
            expText = extra.replace(/^(exp|explanation|sol|solution)[.:-]?\s*/i, '');
          }
        });
        parsedQs.push({
          id: `paste-${Date.now()}-${idx}`,
          section: 'General Awareness',
          difficulty: 'Medium',
          questionText: qLine,
          imageUrl: '',
          options: opts,
          correctOptionIndex: ansIndex,
          explanation: expText,
        });
      }
    });

    if (parsedQs.length > 0) {
      setQuestionsList((prev) => [...prev.filter((q) => q.questionText.trim() !== ''), ...parsedQs]);
      setRawBulkText('');
      setShowBulkParserModal(false);
      onNotify(`Parsed ${parsedQs.length} questions from text!`, 'success');
    } else {
      onNotify('Format invalid. Leave an empty line between questions.', 'warning');
    }
  };

  const handleImageUpload = (qIdx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      onNotify('Image 300 KB se kam rakhein taaki CBT fast load ho.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const up = [...questionsList];
      up[qIdx] = { ...up[qIdx], imageUrl: ev.target?.result as string };
      setQuestionsList(up);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = sanitizeSeoSlug(testSlug || testTitle, true);
    const validQs = questionsList.filter((q) => q.questionText.trim() !== '');
    if (!testTitle.trim() || !cleanSlug) {
      onNotify('Valid Mock Test Title zaroori hai.', 'error');
      return;
    }
    if (validQs.length === 0) {
      onNotify('Kam se kam 1 question add karein.', 'error');
      return;
    }

    const latestTests = readLatestStorage<MockTest>('careersathi_mock_tests', mockTests);
    const mins = Number(testTimeMinutes) || 60;
    const pos = Number(positiveMarks) || 2;
    const neg = Number(negativeMarks) || 0;

    const payload: MockTest = {
      id: editingTest?.id || Date.now().toString(),
      slug: cleanSlug,
      title: testTitle.trim(),
      testTitle: testTitle.trim(),
      category: testCategory,
      examCategory: testCategory,
      duration: mins,
      totalTimeMinutes: mins,
      positiveMarksPerQ: pos,
      negativeMarksPerQ: neg,
      totalMarks: validQs.length * pos,
      isFree: isTestFree,
      isIndexed: isTestIndexed,
      seoIntro: sanitizeSafeHtml(testSeoIntro),
      questions: validQs,
      publishedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };

    if (editingTest) {
      onSaveMockTests(latestTests.map((t) => (t.id === editingTest.id ? payload : t)));
      onAudit('Updated CBT Mock Test', `${testTitle} (${validQs.length} Qs)`);
      onNotify(`Updated Mock Test "${testTitle}"`, 'success');
    } else {
      onSaveMockTests([payload, ...latestTests]);
      onAudit('Published CBT Mock Test', `${testTitle} (/mock-tests/${cleanSlug})`);
      onNotify(`Published CBT Mock Test at /mock-tests/${cleanSlug}`, 'success');
    }
    onSwitchMode('list');
  };

  if (mode === 'list') {
    return (
      <div className="space-y-5 max-w-6xl">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap justify-between items-center gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              TCS iON / Testbook Studio
            </span>
            <h1 className="text-xl font-extrabold text-slate-900 mt-1.5">🎯 CBT Mock Tests Library ({mockTests.length})</h1>
            <p className="text-xs text-slate-500">Full-screen exam timer, section switching, negative marking &amp; detailed solutions.</p>
          </div>
          <button type="button" onClick={onStartCreate} className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition">
            + Create CBT Mock Test
          </button>
        </div>

        {mockTests.length === 0 ? (
          <div className="bg-white border border-slate-200 p-12 rounded-2xl text-center space-y-2">
            <div className="text-3xl">🎯</div>
            <h3 className="text-sm font-bold text-slate-900">No CBT Mock Tests Published Yet</h3>
            <p className="text-xs text-slate-500">Create your first test manually or import via CSV / Copy-Paste Parser.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockTests.map((t) => (
              <div key={t.id} className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-4 transition">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded">{t.category || t.examCategory}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${t.isFree !== false ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                      {t.isFree !== false ? 'FREE' : 'PRO'}
                    </span>
                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {t.isIndexed !== false ? '🔍 Indexed' : '🔒 Noindex'}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{t.testTitle || t.title}</h3>
                  <p className="text-[11px] text-blue-700 font-mono">/mock-tests/{t.slug}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-600 pt-1">
                    <span>⏱️ <strong>{t.totalTimeMinutes || t.duration}</strong> Mins</span>
                    <span>❓ <strong>{t.questions?.length || 0}</strong> Qs</span>
                    <span>🏆 <strong>{t.totalMarks || (t.questions?.length || 0) * 2}</strong> Marks</span>
                    <span className="text-slate-800 font-semibold">(+{t.positiveMarksPerQ ?? 2} / -{t.negativeMarksPerQ ?? 0.5})</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="text-[11px] text-slate-400">{t.publishedAt}</span>
                  <div className="flex items-center gap-2">
                    <Link href={`/mock-tests/${t.slug}`} target="_blank" className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold rounded-lg">
                      Live CBT ↗
                    </Link>
                    <button type="button" onClick={() => onStartEdit(t)} className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-bold rounded-lg">
                      Edit Qs
                    </button>
                    {hasPermission('delete_content') && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete "${t.testTitle || t.title}"?`)) {
                            onSaveMockTests(mockTests.filter((x) => x.id !== t.id));
                            onAudit('Deleted Mock Test', t.testTitle || t.title);
                            onNotify('Mock test deleted.', 'info');
                          }
                        }}
                        className="px-2.5 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 font-bold rounded-lg"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-5xl text-xs">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900">
            {editingTest ? '✏️ Edit CBT Mock Test' : '🎯 Create CBT Mock Test'}
          </h1>
          <p className="text-[11px] text-slate-500">Manual builder, CSV/JSON upload, or Smart Copy-Paste Parser.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onSwitchMode('list')} className="px-3 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl">← Library</button>
          <button type="button" onClick={handleDownloadCsvTemplate} className="px-3 py-2 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50">📥 CSV Template</button>
          <label className="px-3 py-2 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl cursor-pointer">
            📤 Upload CSV/JSON
            <input type="file" accept=".csv,.json" onChange={handleBulkFileUpload} className="hidden" />
          </label>
          <button type="button" onClick={() => setShowBulkParserModal(!showBulkParserModal)} className="px-3 py-2 bg-amber-50 text-amber-900 border border-amber-300 font-bold rounded-xl">
            📋 Paste Parser
          </button>
          <button type="button" onClick={handleLoadSamples} className="px-3 py-2 bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold rounded-xl">
            ✨ Sample Set
          </button>
        </div>
      </div>

      {showBulkParserModal && (
        <div className="bg-white border-2 border-blue-200 rounded-2xl p-5 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">📋 Smart Copy-Paste Question Parser</h3>
            <button type="button" onClick={() => setShowBulkParserModal(false)} className="text-slate-400 font-bold">✕</button>
          </div>
          <textarea
            rows={6}
            value={rawBulkText}
            onChange={(e) => setRawBulkText(e.target.value)}
            placeholder={`Q1. Who founded the Maurya Empire?\nA) Ashoka\nB) Chandragupta Maurya\nC) Bindusara\nD) Chanakya\nAns: B\nExp: Founded in 322 BCE.`}
            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs text-slate-900"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowBulkParserModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold">Cancel</button>
            <button type="button" onClick={handleParseRawText} className="px-5 py-2 bg-blue-900 text-white font-bold rounded-lg">⚡ Parse Questions</button>
          </div>
        </div>
      )}

      {/* Test Config */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Mock Test Title *</label>
            <input
              type="text"
              required
              value={testTitle}
              onChange={(e) => {
                setTestTitle(e.target.value);
                if (!editingTest) setTestSlug(sanitizeSeoSlug(e.target.value, true));
              }}
              placeholder="e.g. SSC CGL Tier-1 Full Mock Test 01"
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">SEO URL Slug *</label>
            <input
              type="text"
              required
              value={testSlug}
              onChange={(e) => setTestSlug(sanitizeSeoSlug(e.target.value, false))}
              onBlur={(e) => setTestSlug(sanitizeSeoSlug(e.target.value, true))}
              className="w-full p-2.5 bg-slate-50 border border-emerald-300 rounded-xl text-emerald-800 font-mono"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Exam Category</label>
            <select value={testCategory} onChange={(e) => setTestCategory(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold">
              <option value="SSC">SSC (CGL / GD / CHSL)</option>
              <option value="RAILWAY">Railway RRB</option>
              <option value="BANKING">Banking (IBPS / SBI)</option>
              <option value="STATE">State Exams (BPSC / UP Police)</option>
              <option value="UPSC">UPSC / Defence</option>
              <option value="NEET">CUET / NEET / JEE</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Duration (Mins)</label>
            <input type="number" min={5} max={240} value={testTimeMinutes} onChange={(e) => setTestTimeMinutes(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold" />
          </div>
          <div>
            <label className="block font-bold text-emerald-700 mb-1">Correct (+)</label>
            <select value={positiveMarks} onChange={(e) => setPositiveMarks(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold">
              <option value={1}>+1.0</option>
              <option value={2}>+2.0</option>
              <option value={4}>+4.0</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-rose-700 mb-1">Negative (-)</label>
            <select value={negativeMarks} onChange={(e) => setNegativeMarks(Number(e.target.value))} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold">
              <option value={0}>0 (None)</option>
              <option value={0.25}>-0.25</option>
              <option value={0.33}>-0.33</option>
              <option value={0.5}>-0.50</option>
              <option value={1}>-1.00</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Access</label>
            <select value={isTestFree ? 'FREE' : 'PRO'} onChange={(e) => setIsTestFree(e.target.value === 'FREE')} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold">
              <option value="FREE">Free for All</option>
              <option value="PRO">Pro Series</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Google Index</label>
            <select value={isTestIndexed ? 'INDEX' : 'NOINDEX'} onChange={(e) => setIsTestIndexed(e.target.value === 'INDEX')} className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold">
              <option value="INDEX">Index</option>
              <option value="NOINDEX">Noindex</option>
            </select>
          </div>
        </div>

        <textarea rows={2} value={testSeoIntro} onChange={(e) => setTestSeoIntro(e.target.value)} placeholder="Exam instructions & SEO summary..." className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-800" />
      </div>

      {/* Section Filter */}
      <div className="bg-white border border-slate-200 px-4 py-3 rounded-xl flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'General Intelligence & Reasoning', 'General Awareness', 'Quantitative Aptitude', 'English Comprehension'].map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setActiveSectionFilter(sec)}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition ${
                activeSectionFilter === sec ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sec === 'ALL' ? `All (${questionsList.length})` : sec}
            </button>
          ))}
        </div>
        <span className="font-bold text-emerald-700">Total Marks: {questionsList.length * positiveMarks}</span>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questionsList.map((q, qIdx) => {
          if (activeSectionFilter !== 'ALL' && q.section !== activeSectionFilter) return null;
          return (
            <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 bg-slate-900 text-white font-bold rounded-lg">Q#{qIdx + 1}</span>
                  <select value={q.section || 'General Awareness'} onChange={(e) => { const up = [...questionsList]; up[qIdx] = { ...up[qIdx], section: e.target.value }; setQuestionsList(up); }} className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-800">
                    <option value="General Intelligence & Reasoning">Reasoning</option>
                    <option value="General Awareness">General Awareness</option>
                    <option value="Quantitative Aptitude">Quantitative Aptitude</option>
                    <option value="English Comprehension">English</option>
                    <option value="Computer / Hindi / Optional">Computer / Hindi</option>
                  </select>
                  <select value={q.difficulty || 'Medium'} onChange={(e) => { const up = [...questionsList]; up[qIdx] = { ...up[qIdx], difficulty: e.target.value as Question['difficulty'] }; setQuestionsList(up); }} className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold">
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => { const up = [...questionsList]; up.splice(qIdx + 1, 0, { ...q, id: `dup-${Date.now()}`, options: [...q.options] }); setQuestionsList(up); }} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold">⧉ Duplicate</button>
                  {questionsList.length > 1 && (
                    <button type="button" onClick={() => setQuestionsList(questionsList.filter((_, i) => i !== qIdx))} className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg font-bold">Remove</button>
                  )}
                </div>
              </div>

              <textarea
                rows={2}
                required
                value={q.questionText}
                onChange={(e) => { const up = [...questionsList]; up[qIdx] = { ...up[qIdx], questionText: e.target.value }; setQuestionsList(up); }}
                placeholder="Type question statement..."
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold"
              />

              {/* Optional Diagram */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <input
                  type="text"
                  value={q.imageUrl || ''}
                  onChange={(e) => { const up = [...questionsList]; up[qIdx] = { ...up[qIdx], imageUrl: e.target.value }; setQuestionsList(up); }}
                  placeholder="Optional diagram URL or upload file..."
                  className="flex-1 p-1.5 bg-white border border-slate-200 rounded-lg font-mono text-[11px]"
                />
                <label className="px-2.5 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg font-bold cursor-pointer hover:bg-slate-100">
                  🖼️ Upload (&lt;300KB)
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(qIdx, e)} className="hidden" />
                </label>
                {q.imageUrl && (
                  <img src={q.imageUrl} alt="Diagram" className="h-10 rounded border border-slate-300 bg-white" />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const isCorrect = q.correctOptionIndex === oIdx;
                  const letter = String.fromCharCode(65 + oIdx);
                  return (
                    <div key={oIdx} className={`flex items-center gap-2 p-2 rounded-xl border ${isCorrect ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200'}`}>
                      <button
                        type="button"
                        onClick={() => { const up = [...questionsList]; up[qIdx] = { ...up[qIdx], correctOptionIndex: oIdx }; setQuestionsList(up); }}
                        className={`w-7 h-7 rounded-lg font-extrabold shrink-0 ${isCorrect ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-300 text-slate-600'}`}
                      >
                        {letter}
                      </button>
                      <input
                        type="text"
                        required
                        value={opt}
                        onChange={(e) => {
                          const up = [...questionsList];
                          const nextOpts = [...up[qIdx].options];
                          nextOpts[oIdx] = e.target.value;
                          up[qIdx] = { ...up[qIdx], options: nextOpts };
                          setQuestionsList(up);
                        }}
                        placeholder={`Option ${letter}`}
                        className="w-full bg-transparent text-slate-900 font-medium outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={q.explanation || ''}
                onChange={(e) => { const up = [...questionsList]; up[qIdx] = { ...up[qIdx], explanation: e.target.value }; setQuestionsList(up); }}
                placeholder="💡 Step-by-step solution / shortcut trick..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700"
              />
            </div>
          );
        })}
      </div>

      {/* Sticky Footer Action Bar */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-lg flex flex-wrap gap-3 sticky bottom-4">
        <button
          type="button"
          onClick={() => setQuestionsList([...questionsList, createBlankQuestion(activeSectionFilter === 'ALL' ? 'General Awareness' : activeSectionFilter)])}
          className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl"
        >
          + Add Question #{questionsList.length + 1}
        </button>
        <button type="submit" className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-sm">
          {editingTest ? `💾 Update Mock Test (${questionsList.length} Qs)` : `🚀 Publish Mock Test Live (${questionsList.length} Qs)`}
        </button>
      </div>
    </form>
  );
}
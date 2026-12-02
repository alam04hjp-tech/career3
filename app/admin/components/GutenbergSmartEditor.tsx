
// File: app/admin/components/GutenbergSmartEditor.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MAX_HTML_BYTES, sanitizeSafeHtml } from '../utils';

interface SmartBlockEditorProps {
  label: string;
  badgeText?: string;
  value: string;
  onChange: (html: string) => void;
  variant?: 'compact' | 'full';
  placeholder?: string;
  minHeight?: string;
}

export default function GutenbergSmartEditor({
  label,
  badgeText = 'Block Studio • XSS Shield',
  value,
  onChange,
  variant = 'full',
  placeholder = 'Write or insert blocks here...',
  minHeight = '240px',
}: SmartBlockEditorProps) {
  const [mode, setMode] = useState<'visual' | 'code'>('visual');
  const [showLinkPanel, setShowLinkPanel] = useState(false);
  const [showImagePanel, setShowImagePanel] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('https://');
  const [linkNewTab, setLinkNewTab] = useState(true);

  const [imgUrl, setImgUrl] = useState('');
  const [imgAlt, setImgAlt] = useState('');
  const [imgCaption, setImgCaption] = useState('');

  const visualRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (mode === 'visual' && visualRef.current) {
      const safeVal = sanitizeSafeHtml(value || '');
      if (document.activeElement !== visualRef.current && visualRef.current.innerHTML !== safeVal) {
        visualRef.current.innerHTML = safeVal;
      }
    }
  }, [value, mode]);

  const insertOrWrapHtml = (openTag: string, closeTag: string, defaultText: string) => {
    if (mode === 'code' && codeRef.current) {
      const ta = codeRef.current;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const selected = value.substring(start, end) || defaultText;
      const updated = sanitizeSafeHtml(
        value.substring(0, start) + `${openTag}${selected}${closeTag}` + value.substring(end)
      );
      onChange(updated);
      setTimeout(() => {
        ta.focus();
        ta.setSelectionRange(start + openTag.length, start + openTag.length + selected.length);
      }, 10);
    } else if (visualRef.current) {
      visualRef.current.focus();
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && visualRef.current.contains(selection.anchorNode)) {
        const selectedText = selection.toString() || defaultText;
        document.execCommand('insertHTML', false, `${openTag}${selectedText}${closeTag}`);
      } else {
        visualRef.current.innerHTML += `${openTag}${defaultText}${closeTag}`;
      }
      onChange(sanitizeSafeHtml(visualRef.current.innerHTML));
    }
  };

  const insertGutenbergBlock = (blockHtml: string) => {
    const cleanAddition = `\n${sanitizeSafeHtml(blockHtml)}\n`;
    if (mode === 'code' && codeRef.current) {
      const ta = codeRef.current;
      const start = ta.selectionStart || value.length;
      const updated = sanitizeSafeHtml(value.substring(0, start) + cleanAddition + value.substring(start));
      onChange(updated);
    } else if (visualRef.current) {
      visualRef.current.innerHTML = sanitizeSafeHtml((visualRef.current.innerHTML || '') + cleanAddition);
      onChange(visualRef.current.innerHTML);
      visualRef.current.scrollTop = visualRef.current.scrollHeight;
    } else {
      onChange(sanitizeSafeHtml((value || '') + cleanAddition));
    }
  };

  const handleInsertLink = () => {
    if (!linkUrl.trim()) return;
    const safeUrl = linkUrl.trim().replace(/^(javascript|vbscript|data):/i, '');
    const textToUse = linkText.trim() || safeUrl;
    const targetAttr = linkNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    const html = `<a href="${safeUrl}"${targetAttr} class="text-blue-700 font-semibold underline hover:text-blue-900">${textToUse}</a> `;
    insertOrWrapHtml(html, '', '');
    setLinkText('');
    setLinkUrl('https://');
    setShowLinkPanel(false);
  };

  const handleInsertImage = () => {
    if (!imgUrl.trim()) return;
    const safeUrl = imgUrl.trim().replace(/^(javascript|vbscript|data:text):/i, '');
    const safeAlt = (imgAlt.trim() || 'CareerSathi Exam Notification Image').replace(/"/g, '&quot;');
    const html = `<figure class="my-4"><img src="${safeUrl}" alt="${safeAlt}" class="rounded-lg max-w-full h-auto border border-slate-200 shadow-sm mx-auto" loading="lazy" />${
      imgCaption.trim()
        ? `<figcaption class="text-center text-xs text-slate-500 mt-1.5 font-medium">${imgCaption.trim()}</figcaption>`
        : ''
    }</figure>`;
    insertGutenbergBlock(html);
    setImgUrl('');
    setImgAlt('');
    setImgCaption('');
    setShowImagePanel(false);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm text-xs">
      {/* Header Strip */}
      <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900">{label}</span>
          <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-semibold">
            {badgeText}
          </span>
        </div>
        <div className="flex items-center gap-1 bg-slate-200/70 p-0.5 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('visual')}
            className={`px-3 py-1 rounded-md font-semibold transition ${
              mode === 'visual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            👁️ Visual
          </button>
          <button
            type="button"
            onClick={() => setMode('code')}
            className={`px-3 py-1 rounded-md font-semibold transition ${
              mode === 'code' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            💻 HTML Code
          </button>
        </div>
      </div>

      {/* Formatting Toolbar */}
      <div className="bg-white px-3 py-2 border-b border-slate-200 flex flex-wrap items-center gap-1.5">
        <button type="button" title="Bold" onClick={() => insertOrWrapHtml('<strong>', '</strong>', 'Bold Text')} className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-800 font-black rounded border border-slate-200">B</button>
        <button type="button" title="Italic" onClick={() => insertOrWrapHtml('<em>', '</em>', 'Italic Text')} className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-800 italic font-serif rounded border border-slate-200">I</button>
        <button type="button" title="Underline" onClick={() => insertOrWrapHtml('<u>', '</u>', 'Underlined Text')} className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-800 underline rounded border border-slate-200">U</button>

        <span className="h-4 w-px bg-slate-200 mx-0.5" />

        <select
          onChange={(e) => {
            if (!e.target.value) return;
            insertOrWrapHtml(`<span style="font-size: ${e.target.value};">`, '</span>', 'Sized Text');
            e.target.value = '';
          }}
          defaultValue=""
          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-slate-700 font-semibold outline-none"
        >
          <option value="" disabled>🔠 Size</option>
          <option value="12px">Small (12px)</option>
          <option value="14px">Normal (14px)</option>
          <option value="16px">Medium (16px)</option>
          <option value="18px">Large (18px)</option>
          <option value="22px">Heading (22px)</option>
        </select>

        <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded border border-slate-200">
          <span className="text-[10px] text-slate-500 font-semibold mr-0.5">Color:</span>
          {[
            { name: 'Navy', hex: '#1e3a8a', bg: 'bg-blue-900' },
            { name: 'Red', hex: '#dc2626', bg: 'bg-red-600' },
            { name: 'Green', hex: '#059669', bg: 'bg-emerald-600' },
            { name: 'Amber', hex: '#d97706', bg: 'bg-amber-600' },
            { name: 'Slate', hex: '#0f172a', bg: 'bg-slate-900' },
          ].map((col) => (
            <button
              key={col.hex}
              type="button"
              title={`Color: ${col.name}`}
              onClick={() => insertOrWrapHtml(`<span style="color: ${col.hex}; font-weight: 600;">`, '</span>', 'Colored Text')}
              className={`w-4 h-4 rounded-full ${col.bg} hover:scale-110 transition`}
            />
          ))}
          <input
            type="color"
            title="Custom Color"
            onChange={(e) => insertOrWrapHtml(`<span style="color: ${e.target.value};">`, '</span>', 'Colored Text')}
            className="w-4 h-4 bg-transparent border-0 cursor-pointer p-0"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            insertOrWrapHtml(
              '<mark style="background-color: #fef08a; color: #0f172a; padding: 1px 6px; border-radius: 4px; font-weight: 600;">',
              '</mark>',
              'Highlighted Note'
            )
          }
          className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded font-semibold"
        >
          🖍️ Highlight
        </button>

        <button
          type="button"
          onClick={() => {
            setShowLinkPanel(!showLinkPanel);
            setShowImagePanel(false);
          }}
          className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded font-semibold"
        >
          🔗 Link
        </button>

        <button
          type="button"
          onClick={() => {
            setShowImagePanel(!showImagePanel);
            setShowLinkPanel(false);
          }}
          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded font-semibold"
        >
          🖼️ Image
        </button>
      </div>

      {showLinkPanel && (
        <div className="bg-slate-50 p-3 border-b border-slate-200 flex flex-wrap items-center gap-2">
          <input type="text" placeholder="Link Text (e.g. Official Notification PDF)" value={linkText} onChange={(e) => setLinkText(e.target.value)} className="flex-1 min-w-[160px] p-2 bg-white border border-slate-300 rounded-lg text-slate-900" />
          <input type="text" placeholder="URL (https://... or /tools/form-tool)" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="flex-1 min-w-[180px] p-2 bg-white border border-slate-300 rounded-lg text-blue-700 font-mono" />
          <label className="flex items-center gap-1 text-slate-700 font-semibold cursor-pointer">
            <input type="checkbox" checked={linkNewTab} onChange={(e) => setLinkNewTab(e.target.checked)} /> New Tab
          </label>
          <button type="button" onClick={handleInsertLink} className="px-3 py-2 bg-blue-800 hover:bg-blue-900 text-white font-bold rounded-lg">Insert ✓</button>
          <button type="button" onClick={() => setShowLinkPanel(false)} className="px-2.5 py-2 bg-white border border-slate-300 text-slate-500 rounded-lg font-bold">✕</button>
        </div>
      )}

      {showImagePanel && (
        <div className="bg-slate-50 p-3 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          <input type="text" placeholder="Image URL (https://...)" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} className="sm:col-span-4 p-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono" />
          <input type="text" placeholder="SEO Alt Text (e.g. SSC CGL Vacancy Table)" value={imgAlt} onChange={(e) => setImgAlt(e.target.value)} className="sm:col-span-4 p-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-semibold" />
          <input type="text" placeholder="Caption (Optional)" value={imgCaption} onChange={(e) => setImgCaption(e.target.value)} className="sm:col-span-2 p-2 bg-white border border-slate-300 rounded-lg text-slate-700" />
          <div className="sm:col-span-2 flex gap-1">
            <button type="button" onClick={handleInsertImage} className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg">Insert ✓</button>
            <button type="button" onClick={() => setShowImagePanel(false)} className="px-2.5 py-2 bg-white border border-slate-300 text-slate-500 rounded-lg font-bold">✕</button>
          </div>
        </div>
      )}

      {variant === 'full' && (
        <div className="bg-slate-50/80 px-3 py-2 border-b border-slate-200 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1">Blocks:</span>
          <button type="button" onClick={() => insertGutenbergBlock('<h2>Section Heading (H2 for Google SEO)</h2>')} className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-800 font-semibold rounded border border-slate-200">+ H2</button>
          <button type="button" onClick={() => insertGutenbergBlock('<h3>Sub-Section Heading (H3)</h3>')} className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded border border-slate-200">+ H3</button>
          <button type="button" onClick={() => insertGutenbergBlock('<p>Write detailed paragraph content here with important exam keywords...</p>')} className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded border border-slate-200">+ Paragraph</button>
          <button type="button" onClick={() => insertGutenbergBlock('<ul>\n  <li><strong>Key Point 1:</strong> Check official eligibility criteria.</li>\n  <li><strong>Key Point 2:</strong> Resize photo and 6x2cm signature before applying.</li>\n</ul>')} className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded border border-slate-200">+ Bullets</button>
          <button type="button" onClick={() => insertGutenbergBlock('<ol>\n  <li>Visit the official recruitment website linked below.</li>\n  <li>Complete One-Time Registration (OTR) and fill application details.</li>\n  <li>Upload formatted photo, signature, and PDF certificates.</li>\n</ol>')} className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded border border-slate-200">+ Steps</button>
          <button type="button" onClick={() => insertGutenbergBlock('<div style="overflow-x:auto; margin: 14px 0;"><table style="width:100%; border-collapse: collapse; border: 1px solid #cbd5e1; font-size: 13px;"><thead><tr style="background-color: #1e293b; color: #ffffff;"><th style="padding: 10px; border: 1px solid #cbd5e1; text-align:left;">Post / Category</th><th style="padding: 10px; border: 1px solid #cbd5e1; text-align:left;">Vacancies</th><th style="padding: 10px; border: 1px solid #cbd5e1; text-align:left;">Qualification / Age</th></tr></thead><tbody><tr><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight:700;">General / UR</td><td style="padding: 10px; border: 1px solid #cbd5e1;">1,250 Posts</td><td style="padding: 10px; border: 1px solid #cbd5e1;">18 – 27 Years (Graduate)</td></tr><tr style="background-color: #f8fafc;"><td style="padding: 10px; border: 1px solid #cbd5e1; font-weight:700;">OBC / EWS / SC / ST</td><td style="padding: 10px; border: 1px solid #cbd5e1;">As Per Rules</td><td style="padding: 10px; border: 1px solid #cbd5e1;">Age Relaxation Applicable</td></tr></tbody></table></div>')} className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold rounded border border-blue-200">+ Exam Table</button>
          <button type="button" onClick={() => insertGutenbergBlock('<div style="background-color: #eff6ff; border-left: 4px solid #1d4ed8; padding: 12px 16px; border-radius: 8px; margin: 12px 0; color: #1e3a8a;"><strong>Important Note:</strong> Format your scanned signature to 6.0 cm × 2.0 cm (10KB–20KB) using our free CareerSathi Form Tool before submission.</div>')} className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold rounded border border-amber-200">+ Callout</button>
          <button type="button" onClick={() => insertGutenbergBlock('<p style="margin: 14px 0;"><a href="/tools/form-tool" style="display:inline-block; background-color:#1e3a8a; color:#ffffff; font-weight:700; padding:10px 20px; border-radius:8px; text-decoration:none;">Resize Photo, 6x2cm Sign & PDF Now ↗</a></p>')} className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold rounded border border-emerald-200">+ CTA Button</button>
        </div>
      )}

      {mode === 'visual' ? (
        <div className="p-3 bg-white">
          <div
            ref={visualRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => onChange(e.currentTarget.innerHTML)}
            onBlur={(e) => onChange(sanitizeSafeHtml(e.currentTarget.innerHTML))}
            style={{ minHeight }}
            data-placeholder={placeholder}
            className="w-full p-4 bg-slate-50/50 text-slate-900 rounded-lg border border-slate-200 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 prose prose-sm max-w-none overflow-y-auto leading-relaxed"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 px-1">
            <span>🛡️ XSS Shield Active • Highlight text to format or insert blocks.</span>
            <span className="font-mono">{value.replace(/<[^>]*>/g, '').length} chars</span>
          </div>
        </div>
      ) : (
        <div className="p-3 bg-slate-900">
          <textarea
            ref={codeRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={(e) => onChange(sanitizeSafeHtml(e.target.value))}
            style={{ minHeight }}
            placeholder={placeholder}
            className="w-full p-3.5 bg-slate-950 border border-slate-700 rounded-lg text-emerald-300 font-mono text-xs outline-none focus:border-blue-400 leading-relaxed"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 px-1">
            <span>💻 Raw HTML Mode — Scripts &amp; inline handlers stripped on save.</span>
            <span className="font-mono">{value.length} / {MAX_HTML_BYTES} bytes</span>
          </div>
        </div>
      )}
    </div>
  );
}
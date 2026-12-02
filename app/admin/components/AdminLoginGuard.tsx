// File: app/admin/components/AdminLoginGuard.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const SESSION_KEY = 'careersathi_admin_session_v1';
const PASS_HASH_KEY = 'careersathi_admin_pass_hash_v1';
const LOCK_KEY = 'careersathi_admin_lock_until';
const DEFAULT_PASS = process.env.NEXT_PUBLIC_ADMIN_PASS || 'CareerSathi@2026';

// Safe hash helper (uses Web Crypto SHA-256 on HTTPS/localhost, fallback on plain HTTP)
async function hashSecret(input: string): Promise<string> {
  const salted = `cs_salt_2026::${input.trim()}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const buf = new TextEncoder().encode(salted);
    const digest = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-HTTPS preview containers
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}`;
}

export function isAdminSessionValid(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { token: string; expiresAt: number };
    if (!parsed?.token || Date.now() > parsed.expiresAt) {
      clearAdminSession();
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
}

interface AdminLoginGuardProps {
  onSuccess: () => void;
}

export default function AdminLoginGuard({ onSuccess }: AdminLoginGuardProps) {
  const [passInput, setPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember24h, setRemember24h] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);

  // Check active cooldown lock on mount
  useEffect(() => {
    const lockUntil = Number(localStorage.getItem(LOCK_KEY) || '0');
    if (lockUntil > Date.now()) {
      setLockSeconds(Math.ceil((lockUntil - Date.now()) / 1000));
    }
  }, []);

  // Countdown timer when locked
  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          localStorage.removeItem(LOCK_KEY);
          setAttempts(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0 || !passInput.trim()) return;

    setIsVerifying(true);
    setErrorMsg('');

    try {
      let storedHash = localStorage.getItem(PASS_HASH_KEY);
      if (!storedHash) {
        storedHash = await hashSecret(DEFAULT_PASS);
        localStorage.setItem(PASS_HASH_KEY, storedHash);
      }

      const enteredHash = await hashSecret(passInput);

      if (enteredHash === storedHash) {
        const ttlMs = remember24h ? 24 * 60 * 60 * 1000 : 4 * 60 * 60 * 1000;
        const payload = JSON.stringify({
          token: `cs_auth_${Date.now()}`,
          expiresAt: Date.now() + ttlMs,
        });

        if (remember24h) {
          localStorage.setItem(SESSION_KEY, payload);
        } else {
          sessionStorage.setItem(SESSION_KEY, payload);
        }

        localStorage.removeItem(LOCK_KEY);
        setPassInput('');
        onSuccess();
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          const until = Date.now() + 30 * 1000;
          localStorage.setItem(LOCK_KEY, String(until));
          setLockSeconds(30);
          setErrorMsg('5 galat attempts. Security ke liye login 30 seconds ke liye lock hai.');
        } else {
          setErrorMsg(`Galat PIN / Password. (${5 - nextAttempts} attempts bache hain)`);
        }
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        {/* Classic Royal Navy Top Header */}
        <div className="bg-[#0f172a] text-white px-6 py-6 text-center space-y-1.5">
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-800/80 border border-blue-500/40 flex items-center justify-center text-2xl shadow">
            🔐
          </div>
          <h1 className="text-xl font-extrabold tracking-tight pt-1">
            CareerSathi <span className="text-amber-400">Admin</span>
          </h1>
          <p className="text-xs text-slate-400">
            Authorized Personnel Only • Protected CMS Access
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold text-center">
              ⚠️ {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700">
              Admin PIN / Password
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                autoFocus
                disabled={lockSeconds > 0 || isVerifying}
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter Admin PIN or Password"
                className="w-full px-3.5 py-3 pr-16 bg-slate-50 focus:bg-white border border-slate-300 focus:border-blue-800 rounded-xl text-sm font-semibold text-slate-900 outline-none disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-500 hover:text-slate-800"
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-slate-600 font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember24h}
              onChange={(e) => setRemember24h(e.target.checked)}
              className="w-4 h-4 accent-blue-900 rounded"
            />
            <span>Is device par 24 ghante tak logged-in rakhein</span>
          </label>

          <button
            type="submit"
            disabled={lockSeconds > 0 || isVerifying || !passInput.trim()}
            className="w-full py-3 bg-[#0f172a] hover:bg-blue-950 disabled:bg-slate-300 text-white font-bold text-sm rounded-xl shadow-sm transition"
          >
            {lockSeconds > 0
              ? `Locked (${lockSeconds}s)...`
              : isVerifying
              ? 'Verifying...'
              : 'Unlock Admin Panel →'}
          </button>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <Link href="/" className="text-blue-800 hover:underline font-semibold">
              ← Back to Homepage
            </Link>
            <span>SHA-256 Session Guard</span>
          </div>
        </form>
      </div>
    </div>
  );
}

// Reusable Password / PIN Change Card (Drop inside Backup & Settings tab)
export function ChangeAdminPasswordCard({
  onChanged,
}: {
  onChanged?: (msg: string) => void;
}) {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (newPass.trim().length < 4) {
      setStatus({ text: 'Naya PIN/Password kam se kam 4 characters ka hona chahiye.', ok: false });
      return;
    }
    if (newPass !== confirmPass) {
      setStatus({ text: 'New password aur Confirm password match nahi kar rahe.', ok: false });
      return;
    }

    const storedHash =
      localStorage.getItem(PASS_HASH_KEY) || (await hashSecret(DEFAULT_PASS));
    const currentHash = await hashSecret(currentPass);

    if (currentHash !== storedHash) {
      setStatus({ text: 'Current PIN / Password galat hai.', ok: false });
      return;
    }

    const nextHash = await hashSecret(newPass);
    localStorage.setItem(PASS_HASH_KEY, nextHash);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setStatus({ text: 'Admin PIN / Password successfully update ho gaya!', ok: true });
    onChanged?.('Admin PIN / Password updated successfully.');
  };

  return (
    <form
      onSubmit={handleUpdate}
      className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 text-xs"
    >
      <div>
        <h2 className="text-base font-extrabold text-slate-900">🔐 Change Admin PIN / Password</h2>
        <p className="text-slate-500 mt-0.5">
          Default password ko turant apne personal PIN ya strong password se replace kar lein.
        </p>
      </div>

      {status && (
        <div
          className={`p-3 rounded-xl border font-semibold ${
            status.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {status.text}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="password"
          required
          value={currentPass}
          onChange={(e) => setCurrentPass(e.target.value)}
          placeholder="Current PIN / Password"
          className="p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
        />
        <input
          type="password"
          required
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          placeholder="New PIN / Password"
          className="p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
        />
        <input
          type="password"
          required
          value={confirmPass}
          onChange={(e) => setConfirmPass(e.target.value)}
          placeholder="Confirm New PIN / Password"
          className="p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
        />
      </div>

      <button
        type="submit"
        className="px-5 py-2.5 bg-[#0f172a] hover:bg-blue-950 text-white font-bold rounded-xl transition"
      >
        Update Admin Password ✓
      </button>
    </form>
  );
}
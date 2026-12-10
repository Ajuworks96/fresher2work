'use client';

import React, { useState } from 'react';
import { Trash2, Mail, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';

export default function DeleteAccountForm() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'EMAIL' | 'OTP' | 'DONE'>('EMAIL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/request-erasure-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not initiate deletion request.');
      setMessage(data.message || 'Verification code sent if this email is registered.');
      setStep('OTP');
    } catch (err: any) {
      setError(err.message || 'Failed to send code.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmErasure = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/confirm-erasure-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid verification code.');
      setMessage(data.message || 'Account permanently deleted.');
      setStep('DONE');
    } catch (err: any) {
      setError(err.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50/40 p-5 space-y-4">
      <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
        <ShieldAlert className="h-4 w-4 text-rose-600" />
        Instant Self-Service Web Deletion (Email OTP Verified)
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {message && step !== 'DONE' && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          {message}
        </div>
      )}

      {step === 'DONE' ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-sm">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Permanent Erasure Completed
          </div>
          <p>{message}</p>
        </div>
      ) : step === 'EMAIL' ? (
        <form onSubmit={handleRequestOtp} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Registered Candidate or Recruiter Email
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {loading ? 'Sending Security Code...' : 'Send Deletion OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleConfirmErasure} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Enter 4-Digit Security Code sent to {email}
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="1234"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono tracking-widest focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-700 hover:bg-rose-800 px-4 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {loading ? 'Erasing Data...' : 'Confirm Permanent Deletion'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('EMAIL');
                setOtp('');
                setError(null);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Change Email
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

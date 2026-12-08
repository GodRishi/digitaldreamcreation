import React, { useState } from 'react';
import { Lock, ArrowRight, AlertCircle } from 'lucide-react';

export default function AdminLogin({ onLoginSuccess }) {
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Incorrect password.');
      } else {
        onLoginSuccess();
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F0E8] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#111113] border border-[rgba(244,240,232,0.1)] rounded-2xl p-8 sm:p-10 space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <img
              src="/assets/images/brand-logo.png"
              alt="Digital Dream Creation logo"
              className="w-10 h-10 rounded-full object-cover border border-[rgba(217,179,108,0.4)] bg-[#F4F0E8]"
            />
          </div>
          <div className="space-y-1.5">
            <p className="font-mono-code text-xs text-[#D9B36C]">Studio management</p>
            <h1 className="font-display text-3xl text-[#F4F0E8]">Digital Dream Admin</h1>
            <p className="text-xs text-[#898782] font-light">
              Enter your studio password to manage films, albums, and colour grades.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-800/50 text-red-200 text-xs flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" strokeWidth={1.5} />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono-code text-xs text-[#898782] mb-2"
            >
              Studio password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-[#898782] absolute left-4 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                id="admin-password"
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/40 focus:outline-none focus:border-[#D9B36C] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-cinema w-full py-3.5 rounded-xl bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Authenticating...' : 'Unlock studio CMS'}</span>
            {!loading && <ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
          </button>
        </form>

        <div className="pt-5 border-t border-[rgba(244,240,232,0.08)] flex items-center justify-between text-xs text-[#898782]">
          <a href="/" className="hover:text-[#F4F0E8] transition-colors">
            ← Back to website
          </a>
          <span className="font-mono-code text-[11px]">Session secured</span>
        </div>
      </div>
    </div>
  );
}

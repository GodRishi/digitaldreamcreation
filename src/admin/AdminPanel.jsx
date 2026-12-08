import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let metaTag = document.querySelector('meta[name="robots"]');
    let created = false;

    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.name = 'robots';
      created = true;
    }

    const previousContent = metaTag.content;
    metaTag.content = 'noindex, nofollow';

    if (created) {
      document.head.appendChild(metaTag);
    }

    return () => {
      if (created) {
        document.head.removeChild(metaTag);
      } else {
        metaTag.content = previousContent || 'index, follow';
      }
    };
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth-check', { credentials: 'include' });
      const data = await res.json();
      setIsAuthenticated(!!data.authenticated);
    } catch {
      setIsAuthenticated(false);
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-[#F4F0E8] flex items-center justify-center p-6">
        <div className="font-mono-code text-xs text-[#898782] flex items-center gap-3">
          <RefreshCw className="w-4 h-4 text-[#D9B36C] animate-spin" strokeWidth={1.5} />
          <span>Verifying studio session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return <AdminDashboard onLogout={() => setIsAuthenticated(false)} />;
}

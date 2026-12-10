/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PublicPortfolio } from './pages/PublicPortfolio';
import { ProjectDetail } from './pages/ProjectDetail';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';

function getNormalizedPath(): string {
  const base = import.meta.env.BASE_URL || '/';
  let pathname = window.location.pathname;
  if (base !== '/' && pathname.startsWith(base)) {
    pathname = '/' + pathname.slice(base.length);
  }
  return pathname.startsWith('/') ? pathname : '/' + pathname;
}

function AppContent() {
  const { currentUser, isAdmin, authReady } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(() => getNormalizedPath());

  // Handle SPA fallback routing from 404.html (?p=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get('p');
    if (p) {
      const base = import.meta.env.BASE_URL || '/';
      const cleanBase = base === '/' ? '' : base.replace(/\/$/, '');
      const fullPath = cleanBase + (p.startsWith('/') ? p : '/' + p);
      window.history.replaceState({}, '', fullPath);
      setCurrentPath(getNormalizedPath());
    }
  }, []);

  // Sync state on popstate (browser back/forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(getNormalizedPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    const base = import.meta.env.BASE_URL || '/';
    const cleanBase = base === '/' ? '' : base.replace(/\/$/, '');
    const cleanPath = path.startsWith('/') ? path : '/' + path;
    const fullPath = cleanBase + cleanPath;
    window.history.pushState({}, '', fullPath);
    setCurrentPath(getNormalizedPath());
    window.scrollTo(0, 0);
  };

  // 1. Admin Routes (/admin)
  if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
    if (!authReady) {
      return (
        <div className="admin-login-wrapper">
          <div className="mono" style={{ color: 'var(--muted)' }}>
            Đang tải xác thực hệ thống...
          </div>
        </div>
      );
    }

    if (currentUser && isAdmin) {
      return (
        <AdminDashboard
          onBackToSite={() => navigate('/')}
          onPreviewProject={(slug) => navigate(`/items/${slug}`)}
        />
      );
    }

    return <AdminLogin onBackToSite={() => navigate('/')} />;
  }

  // 2. Detail Routes (/projects/:slug and /items/:slug)
  if (currentPath.startsWith('/projects/') || currentPath.startsWith('/items/')) {
    const slug = currentPath.startsWith('/projects/')
      ? currentPath.replace('/projects/', '').split('/')[0]
      : currentPath.replace('/items/', '').split('/')[0];
    return (
      <ProjectDetail
        slug={slug}
        onBack={() => navigate('/')}
      />
    );
  }

  // 3. Public Portfolio Route (/)
  return (
    <PublicPortfolio
      onSelectProject={(slug, type) =>
        navigate(type && type !== 'project' ? `/items/${slug}` : `/projects/${slug}`)
      }
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

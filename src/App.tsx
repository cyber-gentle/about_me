import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ContentProvider } from '@/components/providers/content-provider';
import { Portfolio } from '@/components/portfolio';

const AdminPage = lazy(() =>
  import('@/components/admin/admin-page').then((m) => ({
    default: m.AdminPage,
  }))
);

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path || window.location.hash) {
      window.history.pushState(null, '', path);
    }
    setPathname(path);
  }, []);

  const isAdmin = pathname === '/ab-admin' || pathname.startsWith('/ab-admin/');

  return (
    <ContentProvider>
      {isAdmin ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#050505] text-sm text-white/50">
              Loading admin...
            </div>
          }
        >
          <AdminPage />
        </Suspense>
      ) : (
        <Portfolio pathname={pathname} onNavigate={navigate} />
      )}
    </ContentProvider>
  );
}

export default App;

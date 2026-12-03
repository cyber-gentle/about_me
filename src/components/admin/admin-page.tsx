import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Loader2, ShieldCheck } from 'lucide-react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { LoginForm } from '@/components/admin/login-form';
import { AdminDashboard } from '@/components/admin/admin-dashboard';

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(supabaseConfigured);

  useEffect(() => {
    if (!supabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  let body: React.ReactNode;
  if (!supabaseConfigured) {
    body = (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="max-w-md rounded-2xl glass-card p-8 text-center">
          <ShieldCheck size={32} className="mx-auto mb-4 text-[#7FE7FF]" />
          <h1 className="mb-2 text-xl font-semibold">Supabase not configured</h1>
          <p className="text-sm leading-relaxed text-white/50">
            Set{' '}
            <code className="font-mono text-[#7FE7FF]">
              VITE_SUPABASE_URL
            </code>{' '}
            (or{' '}
            <code className="font-mono text-[#7FE7FF]">
              NEXT_PUBLIC_SUPABASE_URL
            </code>
            ) and{' '}
            <code className="font-mono text-[#7FE7FF]">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            in your environment, then reload this page.
          </p>
        </div>
      </div>
    );
  } else if (loading) {
    body = (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#7FE7FF]" />
      </div>
    );
  } else if (!session) {
    body = <LoginForm />;
  } else {
    body = <AdminDashboard email={session.user.email ?? ''} />;
  }

  return <div className="admin-shell min-h-screen bg-[#050505] text-white">{body}</div>;
}

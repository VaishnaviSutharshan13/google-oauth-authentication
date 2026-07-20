'use client';

import { CheckCircle2, LogOut, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { AuthUser } from '@/types/auth';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('accessToken');

      if (!token) {
        router.replace('/login');
        return;
      }

      try {
        const response = await fetch(`${apiUrl}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.status === 401) {
          localStorage.removeItem('accessToken');
          router.replace('/login');
          return;
        }

        if (!response.ok) {
          throw new Error('Unable to load your profile.');
        }

        const profile = (await response.json()) as AuthUser;
        setUser(profile);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'A network error occurred.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadUser();
  }, [router]);

  function logout() {
    localStorage.removeItem('accessToken');
    router.replace('/login');
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#f8fbff_0%,#eef7f6_48%,#f7f4ff_100%)] px-6">
        <div className="rounded-lg border border-white/80 bg-white/90 px-5 py-4 shadow-sm">
          <p className="text-sm font-medium text-slate-600">Loading your dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#f8fbff_0%,#eef7f6_48%,#f7f4ff_100%)] px-6">
        <section className="w-full max-w-md rounded-lg border border-red-200 bg-white/95 p-6 text-center shadow-lg shadow-slate-200/70">
          <h1 className="text-xl font-semibold text-slate-950">Dashboard unavailable</h1>
          <p className="mt-3 text-sm text-red-700">{error}</p>
          <button className="mt-6 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white" onClick={logout}>
            Return to login
          </button>
        </section>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  const firstLetter = user.name.trim().charAt(0).toUpperCase() || user.email.trim().charAt(0).toUpperCase() || 'U';

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dff6f3,transparent_30%),linear-gradient(135deg,#f8fbff_0%,#edf7f5_46%,#f7f4ff_100%)] px-4 py-6 sm:px-6 sm:py-8">
      <section className="mx-auto w-full max-w-[900px]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">Dashboard</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">Welcome back</h1>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:px-4"
            onClick={logout}
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            Logout
          </button>
        </div>

        <article className="rounded-xl border border-white/80 bg-white/95 p-5 shadow-xl shadow-slate-200/70 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {user.picture ? (
                <Image
                  alt={`${user.name} avatar`}
                  className="h-[72px] w-[72px] rounded-full border border-slate-200 object-cover shadow-sm"
                  height={72}
                  src={user.picture}
                  width={72}
                  priority
                />
              ) : (
                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-teal-700 text-2xl font-bold text-white shadow-sm">
                  {firstLetter}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold text-slate-950 sm:text-2xl">{user.name}</h2>
                <p className="mt-1 break-all text-sm text-slate-600 sm:text-base">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-semibold text-slate-950">Account Information</h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/80 px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-teal-700 shadow-sm">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Login Method</dt>
                  <dd className="text-sm font-semibold text-slate-950">Google</dd>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/80 px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-emerald-700 shadow-sm">
                  <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Authentication</dt>
                  <dd className="text-sm font-semibold text-slate-950">Verified</dd>
                </div>
              </div>
            </dl>
          </div>
        </article>
      </section>
    </main>
  );
}

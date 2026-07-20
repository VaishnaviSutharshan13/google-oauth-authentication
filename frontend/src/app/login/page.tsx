'use client';

import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { GoogleAuthResponse } from '@/types/auth';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function LoginPage() {
  const router = useRouter();
  const loginRequestInFlight = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGoogleSuccess(response: CredentialResponse) {
    if (loginRequestInFlight.current) {
      return;
    }

    setError('');

    if (!response.credential) {
      setError('Google did not return a credential. Please try again.');
      return;
    }

    loginRequestInFlight.current = true;
    setIsLoading(true);

    try {
      const authResponse = await fetch(`${apiUrl}/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ idToken: response.credential })
      });

      const data = (await authResponse.json().catch(() => null)) as
        | GoogleAuthResponse
        | { message?: string | string[] }
        | null;

      if (!authResponse.ok) {
        const message = data && 'message' in data && data.message ? data.message : 'Google login failed.';
        throw new Error(Array.isArray(message) ? message.join(', ') : message);
      }

      if (!data || !('accessToken' in data)) {
        throw new Error('The server returned an invalid login response.');
      }

      localStorage.setItem('accessToken', data.accessToken);
      router.replace('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'A network error occurred. Please try again.';
      setError(message);
    } finally {
      loginRequestInFlight.current = false;
      setIsLoading(false);
    }
  }

  function handleGoogleError() {
    if (!loginRequestInFlight.current) {
      setError('Google login was cancelled or failed.');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,#dbeafe,transparent_34%),linear-gradient(135deg,#f8fafc_0%,#eef2f7_52%,#ecfeff_100%)] px-6 py-12">
      <section className="w-full max-w-md rounded-lg border border-white/80 bg-white p-8 shadow-xl shadow-slate-200/70">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">Secure Access</p>
          <h1 className="text-3xl font-bold text-slate-950">Google OAuth Login</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Sign in with your Google account to access the protected dashboard.
          </p>
        </div>

        <div className="flex min-h-11 flex-col items-center justify-center gap-3">
          <div className={isLoading ? 'pointer-events-none opacity-60' : undefined} aria-busy={isLoading}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              useOneTap={false}
              cancel_on_tap_outside={false}
              theme="outline"
              size="large"
              width="320"
            />
          </div>
          {isLoading ? <p className="text-sm font-medium text-slate-600">Signing you in...</p> : null}
        </div>

        {error ? (
          <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        ) : null}
      </section>
    </main>
  );
}

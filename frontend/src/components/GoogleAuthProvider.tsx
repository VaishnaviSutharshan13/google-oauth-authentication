'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';
import type { ReactNode } from 'react';

interface GoogleAuthProviderProps {
  children: ReactNode;
}

export default function GoogleAuthProviderWrapper({ children }: GoogleAuthProviderProps) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-xl font-bold text-slate-950">Google OAuth is not configured</h1>
          <p className="mt-2 max-w-md text-gray-600">
            Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to frontend/.env.local and restart the Next.js server.
          </p>
        </div>
      </main>
    );
  }

  return <GoogleOAuthProvider clientId={clientId}>{children}</GoogleOAuthProvider>;
}

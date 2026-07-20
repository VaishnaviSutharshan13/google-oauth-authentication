import type { Metadata } from 'next';
import GoogleAuthProviderWrapper from '@/components/GoogleAuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Google OAuth Login',
  description: 'Google OAuth login with Next.js and NestJS'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GoogleAuthProviderWrapper>{children}</GoogleAuthProviderWrapper>
      </body>
    </html>
  );
}

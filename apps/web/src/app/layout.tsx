import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IPA Hub — iOS IPA Management & Authorized Sideloading',
  description:
    'Analyze iOS IPA packages, manage authorized signing credentials, and track supported installation workflows.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-indigo-500/30">
        {children}
      </body>
    </html>
  );
}

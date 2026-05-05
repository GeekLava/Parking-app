import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AuthProvider } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Parkway — Park anywhere, pay from your phone',
  description:
    'Find parking, start a session, and never feed the meter again. Parkway works in thousands of zones across the country.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthProvider>
          <SiteHeader />
          <main className="min-h-[calc(100vh-160px)]">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}

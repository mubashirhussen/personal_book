import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

export const metadata = {
  title: 'BookShelf — Personal Book Manager',
  description: 'A calm, minimal digital library to manage your reading life.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#f7f7f4] font-[family-name:var(--font-inter)] text-[#242824] antialiased selection:bg-[#71866f]/20 selection:text-[#242824]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

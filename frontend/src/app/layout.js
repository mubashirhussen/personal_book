import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'Personal Book Manager',
  description: 'A quiet, personal space to track your reading life.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-amber-100 selection:text-stone-900">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

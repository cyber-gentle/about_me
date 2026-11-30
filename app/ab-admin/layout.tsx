import type { Metadata } from 'next';
import '../globals.css';
import { ContentProvider } from '@/components/providers/content-provider';

export const metadata: Metadata = {
  title: 'Admin | Abraham David',
  description: 'Portfolio admin dashboard',
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ContentProvider><div className="min-h-screen bg-[#050505] text-white">{children}</div></ContentProvider>;
}

// 2026-12-11 19:47 KST
import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import './globals.css';

export const metadata: Metadata = {
  title: '공정한 온라인 퀴즈 대회',
  description: '출제자가 대회를 열고 응시자가 5분 안에 푸는 퀴즈 대회',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Header />
        <main className="flex-1 px-4 py-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

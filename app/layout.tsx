import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { BackendGate } from '@/components/BackendGate';
import { Navbar } from '@/components/Navbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'CodePulse — AI Push Analysis & RAG Code Review',
  description:
    'Push-triggered, context-aware AI code analysis for GitHub powered by RAG and multi-agent LangGraph pipelines.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <div className="container">
              <BackendGate>{children}</BackendGate>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}

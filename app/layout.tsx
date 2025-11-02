import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ASMR Daily Short',
  description: 'Get a satisfying ASMR short every day at 1pm.',
  metadataBase: new URL('https://agentic-66d3b22d.vercel.app'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

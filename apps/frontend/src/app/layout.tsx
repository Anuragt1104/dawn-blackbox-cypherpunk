import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '@solana/wallet-adapter-react-ui/styles.css';
import './globals.css';
import { Providers } from '../components/providers';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin']
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin']
});

export const metadata: Metadata = {
  title: 'CipherMesh Sentinel Dashboard',
  description:
    'Monitor DAWN Black Box policies, Guardian AI attestations, and bandwidth proofs in real time.'
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-gradient-to-br from-black via-slate-900 to-slate-950">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}> 
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

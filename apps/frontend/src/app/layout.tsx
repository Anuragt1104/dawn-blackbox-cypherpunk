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
  title: 'CipherMesh Sentinel | DAWN Black Box Cypherpunk dApp',
  description:
    'Privacy-preserving bandwidth marketplace for DAWN Black Box. Monetize spare connectivity with on-device Guardian AI and zero-knowledge proofs. Praise the Sun.',
  keywords: ['DAWN', 'Black Box', 'DePIN', 'Solana', 'Cypherpunk', 'Bandwidth Marketplace', 'Privacy', 'Zero Knowledge'],
  authors: [{ name: 'DAWN CipherMesh Team' }],
  openGraph: {
    title: 'CipherMesh Sentinel | DAWN Black Box',
    description: 'Turn every DAWN Black Box into a sovereign bandwidth defense and intelligence node',
    type: 'website',
    images: ['/dawn-icon.svg']
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CipherMesh Sentinel | DAWN Black Box',
    description: 'Privacy-preserving bandwidth marketplace with Guardian AI'
  },
  icons: {
    icon: '/dawn-icon.svg',
    apple: '/dawn-icon.svg'
  }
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

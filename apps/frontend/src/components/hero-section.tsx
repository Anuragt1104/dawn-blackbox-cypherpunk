'use client';

import Image from 'next/image';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';

export const HeroSection = () => {
  const { publicKey } = useWallet();

  return (
    <section className="relative mb-16 overflow-hidden">
      {/* Background Glow Effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/4 top-0 h-96 w-96 animate-pulse-glow rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute right-1/4 top-0 h-96 w-96 animate-pulse-glow rounded-full bg-emerald-500/10 blur-3xl animation-delay-1000" />
      </div>

      <div className="animate-fade-in">
        {/* DAWN Logo & Praise the Sun Tagline */}
        <div className="mb-8 flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/dawn-logo.svg"
              alt="DAWN"
              width={120}
              height={40}
              className="drop-shadow-lg"
              priority
            />
            <span className="text-2xl font-bold text-white/60">×</span>
            <span className="text-2xl font-bold text-white">CipherMesh Sentinel</span>
          </div>
          <p className="text-center text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300/80">
            ☀️ Praise the Sun ☀️
          </p>
        </div>

        {/* Hero Content */}
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="mb-6 text-4xl font-bold leading-tight text-white md:text-6xl lg:text-7xl">
            Turn Every{' '}
            <span className="dawn-gradient-text">Black Box</span>
            <br />
            Into a Sovereign Bandwidth Node
          </h1>

          <p className="mx-auto mb-8 max-w-3xl text-lg text-white/80 md:text-xl">
            Privacy-preserving bandwidth marketplace powered by on-device Guardian AI and zero-knowledge proofs.
            Monetize spare connectivity while keeping network intelligence sovereign.
          </p>

          {/* CTA Section */}
          <div className="flex flex-col items-center gap-6">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <WalletMultiButton className="!dawn-gradient-primary !rounded-xl !px-8 !py-4 !text-lg !font-bold !text-black !shadow-2xl !shadow-cyan-500/40 !transition-transform hover:!scale-105" />
              {publicKey && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-3 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-wide text-emerald-300/80">Connected</p>
                  <p className="font-mono text-sm font-semibold text-emerald-200">
                    {publicKey.toBase58().slice(0, 4)}...{publicKey.toBase58().slice(-4)}
                  </p>
                </div>
              )}
            </div>

            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm backdrop-blur-sm">
                <span className="text-xl">🔐</span>
                <span className="font-medium text-white/90">On-Device AI</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm backdrop-blur-sm">
                <span className="text-xl">🧬</span>
                <span className="font-medium text-white/90">Zero-Knowledge Proofs</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm backdrop-blur-sm">
                <span className="text-xl">💰</span>
                <span className="font-medium text-white/90">Solana Rewards</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm backdrop-blur-sm">
                <span className="text-xl">🛡️</span>
                <span className="font-medium text-white/90">Cypherpunk Privacy</span>
              </div>
            </div>
          </div>
        </div>

        {/* Value Props Grid */}
        <div className="mx-auto mt-16 grid max-w-6xl gap-6 md:grid-cols-3">
          <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-500/10 to-transparent p-6 backdrop-blur-sm transition-all hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/20">
            <div className="mb-3 text-4xl">🏠</div>
            <h3 className="mb-2 text-lg font-semibold text-white">Household Revenue</h3>
            <p className="text-sm text-white/70">
              Earn Solana tokens by sharing encrypted bandwidth slices. Turn spare capacity into passive income.
            </p>
          </div>

          <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-500/10 to-transparent p-6 backdrop-blur-sm transition-all hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/20">
            <div className="mb-3 text-4xl">🤖</div>
            <h3 className="mb-2 text-lg font-semibold text-white">Guardian AI</h3>
            <p className="text-sm text-white/70">
              Black Box GPU runs fine-tuned models that detect anomalies without leaking data off-device.
            </p>
          </div>

          <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-orange-500/10 to-transparent p-6 backdrop-blur-sm transition-all hover:border-orange-500/30 hover:shadow-lg hover:shadow-orange-500/20">
            <div className="mb-3 text-4xl">🌐</div>
            <h3 className="mb-2 text-lg font-semibold text-white">Mesh Resilience</h3>
            <p className="text-sm text-white/70">
              Community-scale fallback when centralized ISPs fail. True decentralized broadband for all.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};


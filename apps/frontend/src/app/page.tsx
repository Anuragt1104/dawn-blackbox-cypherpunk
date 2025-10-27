'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';
import { listPolicies, listSessionsByPolicy } from '../lib/api';
import type { BandwidthPolicy, BandwidthSession, BroadcastEvent } from '../lib/types';
import { PolicyForm } from '../components/policy-form';
import { PolicyList } from '../components/policy-list';
import { SessionManager } from '../components/session-manager';
import { useRealtimeEvents } from '../hooks/use-realtime-events';

const statsFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export default function Home() {
  const { publicKey } = useWallet();
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | undefined>();

  const {
    data: policies = [],
    isLoading: policiesLoading,
    mutate: mutatePolicies
  } = useSWR<BandwidthPolicy[]>('/policies', listPolicies, {
    revalidateOnFocus: false
  });

  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    mutate: mutateSessions
  } = useSWR<BandwidthSession[]>(
    selectedPolicyId ? ['/sessions', selectedPolicyId] : null,
    () => listSessionsByPolicy(selectedPolicyId as string),
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    if (!selectedPolicyId && policies.length > 0) {
      setSelectedPolicyId(policies[0].id);
    }
  }, [policies, selectedPolicyId]);

  const handleRealtimeEvent = useCallback(
    (event: BroadcastEvent) => {
      if (event.type?.startsWith('session.') && selectedPolicyId) {
        mutateSessions();
      }
    },
    [mutateSessions, selectedPolicyId]
  );

  useRealtimeEvents(handleRealtimeEvent);

  const networkStats = useMemo(() => {
    const totalCapacity = policies.reduce((acc, policy) => acc + policy.maxMbps, 0);
    const avgPrice = policies.length
      ? policies.reduce((acc, policy) => acc + policy.priceMicrolamports, 0) / policies.length
      : 0;
    const activeSessions = sessions.filter((session) => session.status !== 'closed').length;

    return {
      totalCapacity,
      avgPrice,
      activeSessions
    };
  }, [policies, sessions]);

  const handlePolicyCreated = useCallback(
    (policy: BandwidthPolicy) => {
      mutatePolicies();
      setSelectedPolicyId(policy.id);
    },
    [mutatePolicies]
  );

  const handleSessionMutated = useCallback(() => {
    mutateSessions();
  }, [mutateSessions]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden pb-16">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-6 pt-12 md:px-10 lg:px-16">
        <header className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl md:flex-row md:items-center md:justify-between">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300/80">
              CipherMesh Sentinel
            </p>
            <h1 className="text-4xl font-bold text-white md:text-5xl">
              Privacy-preserving bandwidth marketplace for every DAWN Black Box.
            </h1>
            <p className="max-w-2xl text-base text-white/70">
              Publish bandwidth policies, negotiate zero-trust sessions, and seal bandwidth proofs while Guardian
              AI keeps hostile traffic from breaching your enclave.
            </p>
            <div className="flex flex-wrap gap-6 text-white/80">
              <div>
                <p className="text-xs uppercase text-white/50">Total shared capacity</p>
                <p className="text-2xl font-semibold">
                  {statsFormatter.format(networkStats.totalCapacity)} Mbps
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-white/50">Avg policy price</p>
                <p className="text-2xl font-semibold">
                  {statsFormatter.format(Math.round(networkStats.avgPrice))} μLAM
                </p>
              </div>
              <div>
                <p className="text-xs uppercase text-white/50">Live sessions</p>
                <p className="text-2xl font-semibold">{statsFormatter.format(networkStats.activeSessions)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3 text-sm text-white/80">
            <WalletMultiButton className="!bg-gradient-to-r !from-cyan-500 !to-emerald-500 !text-black !font-semibold !rounded-xl !px-4 !py-2 !shadow-lg !shadow-cyan-500/30" />
            {publicKey ? (
              <span className="font-mono text-xs text-white/70">
                Connected: {publicKey.toBase58().slice(0, 8)}…{publicKey.toBase58().slice(-4)}
              </span>
            ) : (
              <span className="text-white/60">Connect a Black Box wallet to auto-fill publisher details.</span>
            )}
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[2fr_3fr]">
          <PolicyForm onCreated={handlePolicyCreated} />
          <div className="space-y-4">
            <div className="flex items-center justify-between text-white/80">
              <h2 className="text-lg font-semibold">Mesh policies</h2>
              {policiesLoading && <span className="text-xs uppercase tracking-wide text-white/50">Syncing…</span>}
            </div>
            <PolicyList
              policies={policies}
              selectedPolicyId={selectedPolicyId}
              onSelectPolicy={setSelectedPolicyId}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between text-white/80">
            <h2 className="text-lg font-semibold">Sentinel control plane</h2>
            {sessionsLoading && <span className="text-xs uppercase tracking-wide text-white/50">Syncing…</span>}
          </div>
          {selectedPolicyId ? (
            <SessionManager
              policyId={selectedPolicyId}
              sessions={sessions}
              onSessionMutated={handleSessionMutated}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-10 text-center text-white/60">
              Publish a policy to begin negotiating trust-minimized sessions.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

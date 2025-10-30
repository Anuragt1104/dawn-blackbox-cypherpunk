'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';
import { listPolicies, listSessionsByPolicy } from '../lib/api';
import type { BandwidthPolicy, BandwidthSession, BroadcastEvent } from '../lib/types';
import { HeroSection } from '../components/hero-section';
import { PolicyForm } from '../components/policy-form';
import { PolicyList } from '../components/policy-list';
import { SessionManager } from '../components/session-manager';
import { useRealtimeEvents } from '../hooks/use-realtime-events';

const statsFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export default function Home() {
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
        {/* Hero Section */}
        <HeroSection />

        {/* Network Stats Dashboard */}
        <div className="animate-fade-in rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="mb-6">
            <h2 className="mb-2 text-2xl font-bold text-white">Network Overview</h2>
            <p className="text-sm text-white/60">Real-time metrics from the CipherMesh Sentinel network</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-black/40 to-transparent p-6 backdrop-blur-sm transition-all hover:border-cyan-500/30">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/50">Total Shared Capacity</p>
              <p className="text-3xl font-bold text-white">
                {statsFormatter.format(networkStats.totalCapacity)}
                <span className="ml-2 text-xl text-cyan-400">Mbps</span>
              </p>
            </div>
            <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-black/40 to-transparent p-6 backdrop-blur-sm transition-all hover:border-emerald-500/30">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/50">Average Policy Price</p>
              <p className="text-3xl font-bold text-white">
                {statsFormatter.format(Math.round(networkStats.avgPrice))}
                <span className="ml-2 text-xl text-emerald-400">μLAM</span>
              </p>
            </div>
            <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-black/40 to-transparent p-6 backdrop-blur-sm transition-all hover:border-orange-500/30">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/50">Active Sessions</p>
              <p className="text-3xl font-bold text-white">
                {statsFormatter.format(networkStats.activeSessions)}
                <span className="ml-2 text-xl text-orange-400">live</span>
              </p>
            </div>
          </div>
        </div>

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

'use client';

import clsx from 'clsx';
import type { BandwidthPolicy } from '../lib/types';

interface PolicyListProps {
  policies: BandwidthPolicy[];
  selectedPolicyId?: string;
  onSelectPolicy?: (policyId: string) => void;
}

export const PolicyList = ({ policies, selectedPolicyId, onSelectPolicy }: PolicyListProps) => {
  if (policies.length === 0) {
    return (
      <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/20 bg-white/5 text-white/60 animate-fade-in">
        <div className="text-5xl opacity-50">📡</div>
        <p className="text-center">No policies published yet.</p>
        <p className="text-center text-sm text-white/40">Share your node capacity to seed the mesh network.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {policies.map((policy, index) => {
        const isSelected = policy.id === selectedPolicyId;
        const throughputPrice = (policy.priceMicrolamports / policy.maxMbps).toFixed(2);

        return (
          <button
            key={policy.id}
            onClick={() => onSelectPolicy?.(policy.id)}
            style={{ animationDelay: `${index * 100}ms` }}
            className={clsx(
              'animate-fade-in rounded-2xl border px-5 py-4 text-left transition-all duration-200',
              'bg-gradient-to-br from-black/40 to-black/20 backdrop-blur-sm shadow-lg',
              'hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20',
              isSelected
                ? 'border-cyan-400/60 shadow-cyan-500/40 ring-2 ring-cyan-400/30'
                : 'border-white/10 shadow-black/30 hover:border-cyan-400/30'
            )}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {isSelected && '✓ '}Policy #{policy.id.slice(0, 6)}
              </h3>
              <span className="rounded-full bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase text-cyan-300 ring-1 ring-cyan-500/30">
                {policy.maxMbps} Mbps
              </span>
            </div>

            <p className="mb-4 font-mono text-xs text-white/60">
              🔑 {policy.hostPublicKey.slice(0, 8)}…{policy.hostPublicKey.slice(-4)}
            </p>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-white/5 p-2 backdrop-blur-sm">
                <dt className="text-xs font-medium uppercase tracking-wide text-white/50">Price</dt>
                <dd className="mt-1 font-bold text-cyan-300">{policy.priceMicrolamports.toLocaleString()} μLAM</dd>
              </div>
              <div className="rounded-lg bg-white/5 p-2 backdrop-blur-sm">
                <dt className="text-xs font-medium uppercase tracking-wide text-white/50">Clients</dt>
                <dd className="mt-1 font-bold text-emerald-300">{policy.maxClients}</dd>
              </div>
              <div className="rounded-lg bg-white/5 p-2 backdrop-blur-sm">
                <dt className="text-xs font-medium uppercase tracking-wide text-white/50">Per Mbps</dt>
                <dd className="mt-1 font-bold text-white">{throughputPrice}</dd>
              </div>
              <div className="rounded-lg bg-white/5 p-2 backdrop-blur-sm">
                <dt className="text-xs font-medium uppercase tracking-wide text-white/50">Geo</dt>
                <dd className="mt-1 font-bold text-white">{policy.geoFence ?? '🌍 Global'}</dd>
              </div>
            </dl>

            <p className="mt-4 border-t border-white/5 pt-3 text-xs text-white/40">
              📅 Updated {new Date(policy.updatedAt).toLocaleDateString()}
            </p>
          </button>
        );
      })}
    </div>
  );
};
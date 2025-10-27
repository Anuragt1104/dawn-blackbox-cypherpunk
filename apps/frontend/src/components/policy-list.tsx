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
      <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/5 text-white/60">
        No policies published yet. Share your node capacity to seed the network.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {policies.map((policy) => {
        const isSelected = policy.id === selectedPolicyId;
        const throughputPrice = (policy.priceMicrolamports / policy.maxMbps).toFixed(2);

        return (
          <button
            key={policy.id}
            onClick={() => onSelectPolicy?.(policy.id)}
            className={clsx(
              'rounded-2xl border px-5 py-4 text-left transition-all',
              'bg-black/30 hover:bg-black/40 border-white/10 shadow-lg shadow-black/30',
              isSelected && 'border-cyan-400/60 shadow-cyan-500/30'
            )}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">Policy #{policy.id.slice(0, 6)}</h3>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase text-white/70">
                {policy.maxMbps} Mbps
              </span>
            </div>

            <p className="mt-2 font-mono text-xs text-white/70">
              Host: {policy.hostPublicKey.slice(0, 8)}…{policy.hostPublicKey.slice(-4)}
            </p>

            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm text-white/80">
              <div>
                <dt className="text-xs uppercase text-white/50">Price</dt>
                <dd className="font-semibold">{policy.priceMicrolamports.toLocaleString()} μLAM</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-white/50">Clients</dt>
                <dd className="font-semibold">{policy.maxClients}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-white/50">Price / Mbps</dt>
                <dd className="font-semibold">{throughputPrice}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-white/50">Geo</dt>
                <dd className="font-semibold">{policy.geoFence ?? 'Global'}</dd>
              </div>
            </dl>

            <p className="mt-3 text-xs text-white/50">
              Updated {new Date(policy.updatedAt).toLocaleString()}
            </p>
          </button>
        );
      })}
    </div>
  );
};
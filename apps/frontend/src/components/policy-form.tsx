'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { createPolicy, type CreatePolicyInput } from '../lib/api';
import type { BandwidthPolicy } from '../lib/types';
import { useWallet } from '@solana/wallet-adapter-react';
import clsx from 'clsx';

interface PolicyFormProps {
  onCreated?: (policy: BandwidthPolicy) => void;
}

const initialState: CreatePolicyInput = {
  hostPublicKey: '',
  priceMicrolamports: 5_000,
  maxMbps: 100,
  maxClients: 5,
  geoFence: ''
};

export const PolicyForm = ({ onCreated }: PolicyFormProps) => {
  const { publicKey } = useWallet();
  const [form, setForm] = useState<CreatePolicyInput>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isValid = useMemo(() => {
    return (
      form.hostPublicKey.trim().length >= 32 &&
      form.priceMicrolamports > 0 &&
      form.maxMbps > 0 &&
      form.maxClients > 0
    );
  }, [form]);

  useEffect(() => {
    if (publicKey && form.hostPublicKey.trim().length === 0) {
      setForm((prev) => ({ ...prev, hostPublicKey: publicKey.toBase58() }));
    }
  }, [publicKey, form.hostPublicKey]);

  const handleChange = <K extends keyof CreatePolicyInput>(key: K, value: CreatePolicyInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) {
      setError('Fill in the required fields to publish a policy.');
      return;
    }

    setError(null);
    startTransition(() => {
      void (async () => {
        try {
          const policy = await createPolicy({
            ...form,
            geoFence: form.geoFence?.trim() ? form.geoFence.trim() : undefined
          });
          setSuccess('Policy published to CipherMesh Sentinel.');
          setForm((prev) => ({
            ...initialState,
            hostPublicKey: prev.hostPublicKey
          }));
          onCreated?.(policy);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to create policy');
        }
      })();
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-in rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/20 backdrop-blur transition-all hover:border-cyan-500/20 hover:shadow-cyan-500/10"
    >
      <div className="mb-6">
        <h2 className="mb-2 text-xl font-bold text-white">Publish Bandwidth Policy</h2>
        <p className="text-sm text-white/60">
          Define pricing and throughput guarantees for peers discovering your DAWN Black Box node.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm text-white/80">
          <span className="font-medium text-white">Host Solana Public Key</span>
          <input
            value={form.hostPublicKey}
            onChange={(event) => handleChange('hostPublicKey', event.target.value)}
            placeholder="Enter base58 public key"
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-white transition-all placeholder:text-white/30 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-white/80">
          <span className="font-medium text-white">Price (μLAM)</span>
          <input
            type="number"
            min={1}
            value={form.priceMicrolamports}
            onChange={(event) => handleChange('priceMicrolamports', Number(event.target.value))}
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white transition-all focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-white/80">
          <span className="font-medium text-white">Max Throughput (Mbps)</span>
          <input
            type="number"
            min={1}
            value={form.maxMbps}
            onChange={(event) => handleChange('maxMbps', Number(event.target.value))}
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white transition-all focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-white/80">
          <span className="font-medium text-white">Max Simultaneous Clients</span>
          <input
            type="number"
            min={1}
            value={form.maxClients}
            onChange={(event) => handleChange('maxClients', Number(event.target.value))}
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white transition-all focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm text-white/80 md:col-span-2">
          <span className="font-medium text-white">Optional Geofence (ISO Country Codes)</span>
          <input
            value={form.geoFence ?? ''}
            onChange={(event) => handleChange('geoFence', event.target.value)}
            placeholder="e.g. US,CA,DE"
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white transition-all placeholder:text-white/30 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
          />
        </label>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          ⚠️ {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          ✓ {success}
        </div>
      )}

      <button
        type="submit"
        disabled={!isValid || isPending}
        className={clsx(
          'dawn-gradient-primary w-full rounded-xl px-4 py-3 text-base font-bold text-black shadow-2xl shadow-cyan-500/50 transition-all',
          isValid && !isPending && 'hover:scale-[1.02] hover:shadow-cyan-500/60 active:scale-[0.98]',
          (!isValid || isPending) && 'cursor-not-allowed opacity-60'
        )}
      >
        {isPending ? '🔄 Broadcasting to Network…' : '🚀 Publish Policy'}
      </button>
    </form>
  );
};
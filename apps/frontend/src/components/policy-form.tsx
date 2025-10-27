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
      className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 shadow-lg shadow-black/20 backdrop-blur"
    >
      <div>
        <h2 className="text-lg font-semibold text-white">Publish a Bandwidth Policy</h2>
        <p className="text-sm text-white/70">
          Define pricing and throughput guarantees for peers discovering your DAWN Black Box node.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-white/80">
          Host Solana public key
          <input
            value={form.hostPublicKey}
            onChange={(event) => handleChange('hostPublicKey', event.target.value)}
            placeholder="Enter base58 public key"
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-white/80">
          Price (μLAM)
          <input
            type="number"
            min={1}
            value={form.priceMicrolamports}
            onChange={(event) => handleChange('priceMicrolamports', Number(event.target.value))}
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-white/80">
          Max throughput (Mbps)
          <input
            type="number"
            min={1}
            value={form.maxMbps}
            onChange={(event) => handleChange('maxMbps', Number(event.target.value))}
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-white/80">
          Max simultaneous clients
          <input
            type="number"
            min={1}
            value={form.maxClients}
            onChange={(event) => handleChange('maxClients', Number(event.target.value))}
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
          />
        </label>

        <label className="md:col-span-2 flex flex-col gap-1 text-sm text-white/80">
          Optional geofence (ISO country codes)
          <input
            value={form.geoFence ?? ''}
            onChange={(event) => handleChange('geoFence', event.target.value)}
            placeholder="e.g. US,CA,DE"
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
          />
        </label>
      </div>

      {error && <p className="text-sm text-rose-300">{error}</p>}
      {success && <p className="text-sm text-emerald-300">{success}</p>}

      <button
        type="submit"
        disabled={!isValid || isPending}
        className={clsx(
          'w-full rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-2 text-base font-semibold text-black shadow-lg shadow-cyan-500/40 transition-opacity',
          (!isValid || isPending) && 'opacity-60 cursor-not-allowed'
        )}
      >
        {isPending ? 'Broadcasting…' : 'Publish policy'}
      </button>
    </form>
  );
};
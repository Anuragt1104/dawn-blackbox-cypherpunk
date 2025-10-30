'use client';

import { useMemo, useState, useTransition } from 'react';
import type { BandwidthSession } from '../lib/types';
import { createSession, generateProof, runGuardianAssessment, updateSession } from '../lib/api';
import clsx from 'clsx';

interface SessionManagerProps {
  policyId: string;
  sessions: BandwidthSession[];
  onSessionMutated?: () => void;
}

export const SessionManager = ({ policyId, sessions, onSessionMutated }: SessionManagerProps) => {
  const [clientPublicKey, setClientPublicKey] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingSessionId, setPendingSessionId] = useState<string | null>(null);
  const [isCreating, startCreating] = useTransition();

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [sessions]
  );

  const handleCreateSession = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (clientPublicKey.trim().length < 32) {
      setError('Client public key must be at least 32 characters.');
      return;
    }

    setError(null);
    startCreating(() => {
      void (async () => {
        try {
          await createSession({ policyId, clientPublicKey: clientPublicKey.trim() });
          setClientPublicKey('');
          setFeedback('Bandwidth session negotiated.');
          onSessionMutated?.();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to create session');
        }
      })();
    });
  };

  const mutateSession = async (sessionId: string, action: () => Promise<unknown>) => {
    setPendingSessionId(sessionId);
    setError(null);
    setFeedback(null);
    try {
      await action();
      onSessionMutated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Session operation failed');
    } finally {
      setPendingSessionId(null);
    }
  };

  return (
    <section className="animate-fade-in rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/20 backdrop-blur">
      <header className="mb-6 flex flex-col gap-2">
        <h2 className="text-xl font-bold text-white">Sentinel Control Plane</h2>
        <p className="text-sm text-white/60">
          Negotiate access with clients, run Guardian AI attestations, and close loops with ZK bandwidth proofs.
        </p>
      </header>

      <form onSubmit={handleCreateSession} className="mb-6 grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-2 text-sm text-white/80">
          <span className="font-medium text-white">Client Public Key</span>
          <input
            value={clientPublicKey}
            onChange={(event) => setClientPublicKey(event.target.value)}
            placeholder="Enter client wallet (base58)"
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-sm text-white transition-all placeholder:text-white/30 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={isCreating}
          className={clsx(
            'self-end rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-2 font-bold text-black shadow-lg transition-all',
            !isCreating && 'hover:scale-105 hover:shadow-emerald-500/50 active:scale-95',
            isCreating && 'cursor-wait opacity-70'
          )}
        >
          {isCreating ? '⏳ Negotiating…' : '🤝 Open Session'}
        </button>
      </form>

      {feedback && (
        <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300 animate-fade-in">
          ✓ {feedback}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 animate-fade-in">
          ⚠️ {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/20 backdrop-blur-sm">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-gradient-to-r from-white/5 to-white/10 text-left">
            <tr>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white/60">Session</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white/60">Client</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white/60">Status</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white/60">AI Assessment</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white/60">Throughput</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white/60">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sortedSessions.length === 0 && (
              <tr>
                <td className="px-4 py-8 text-center text-white/50" colSpan={6}>
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-3xl opacity-50">🔐</span>
                    <p>No sessions yet.</p>
                    <p className="text-xs text-white/40">Start by negotiating access with a client public key.</p>
                  </div>
                </td>
              </tr>
            )}
            {sortedSessions.map((session) => {
              const isBusy = pendingSessionId === session.id;
              const [intent, confidence] = session.aiAssessment?.split(':') ?? [];

              return (
                <tr key={session.id} className="bg-black/30 transition-colors hover:bg-black/40">
                  <td className="px-4 py-3 font-mono text-xs text-white/70">
                    🆔 {session.id.slice(0, 8)}…{session.id.slice(-4)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-white/70">
                    👤 {session.clientPublicKey.slice(0, 8)}…{session.clientPublicKey.slice(-4)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={clsx('inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase ring-1', {
                        'bg-emerald-500/20 text-emerald-200 ring-emerald-500/40': session.status === 'active',
                        'bg-cyan-500/20 text-cyan-200 ring-cyan-500/40': session.status === 'pending',
                        'bg-amber-400/20 text-amber-200 ring-amber-400/40': session.status === 'disputed',
                        'bg-white/20 text-white/80 ring-white/30': session.status === 'closed'
                      })}
                    >
                      {session.status === 'active' && '●'}
                      {session.status === 'pending' && '⏳'}
                      {session.status === 'disputed' && '⚠'}
                      {session.status === 'closed' && '✓'}
                      {session.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {intent ? (
                      <div className="flex flex-col gap-1">
                        <span
                          className={clsx('font-bold', {
                            'text-emerald-300': intent === 'allow',
                            'text-amber-300': intent === 'flag',
                            'text-rose-300': intent === 'block'
                          })}
                        >
                          {intent === 'allow' && '✓ '}
                          {intent === 'flag' && '⚠ '}
                          {intent === 'block' && '⛔ '}
                          {intent.toUpperCase()}
                        </span>
                        {confidence && (
                          <span className="text-white/50">{Math.round(Number(confidence) * 100)}% confidence</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-white/40">⏳ Awaiting...</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {session.totalMegabytes ? (
                      <>
                        {session.totalMegabytes.toFixed(2)}
                        <span className="ml-1 text-xs text-white/60">MB</span>
                      </>
                    ) : (
                      <span className="text-white/40">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          mutateSession(session.id, async () => {
                            const inference = await runGuardianAssessment(session.id);
                            setFeedback(`Guardian intent: ${inference.intent.toUpperCase()} (${Math.round(inference.confidence * 100)}% confidence)`);
                          })
                        }
                        disabled={isBusy}
                        className={clsx(
                          'rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-cyan-200 transition-all hover:bg-cyan-500/20 hover:shadow-lg hover:shadow-cyan-500/30',
                          isBusy && 'cursor-wait opacity-40'
                        )}
                      >
                        {isBusy ? '⏳' : '🤖'} Assess
                      </button>

                      <button
                        onClick={() =>
                          mutateSession(session.id, async () => {
                            const proof = await generateProof(session.id);
                            await updateSession(session.id, {
                              status: 'closed',
                              endEpoch: Math.floor(Date.now() / 1000),
                              totalMegabytes: Number((Math.random() * 30 + 10).toFixed(2)),
                              proofHash: proof.hash
                            });
                            setFeedback('Session sealed with proof commitment.');
                          })
                        }
                        disabled={isBusy}
                        className={clsx(
                          'rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-200 transition-all hover:bg-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/30',
                          isBusy && 'cursor-wait opacity-40'
                        )}
                      >
                        {isBusy ? '⏳' : '🔐'} Close & Prove
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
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
    <section className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6 shadow-lg shadow-black/20 backdrop-blur">
      <header className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold text-white">Active sessions</h2>
        <p className="text-sm text-white/70">
          Negotiate access with clients, run Guardian AI attestations, and close loops with ZK bandwidth proofs.
        </p>
      </header>

      <form onSubmit={handleCreateSession} className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-1 text-sm text-white/80">
          Client public key
          <input
            value={clientPublicKey}
            onChange={(event) => setClientPublicKey(event.target.value)}
            placeholder="Client wallet base58"
            className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={isCreating}
          className={clsx(
            'self-end rounded-xl bg-cyan-500/80 px-4 py-2 text-sm font-semibold text-black shadow-md shadow-cyan-500/50 transition-opacity',
            isCreating && 'opacity-50 cursor-wait'
          )}
        >
          {isCreating ? 'Negotiating…' : 'Open session'}
        </button>
      </form>

      {feedback && <p className="text-sm text-emerald-300">{feedback}</p>}
      {error && <p className="text-sm text-rose-300">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead className="bg-white/5 text-left uppercase text-white/60 tracking-wide">
            <tr>
              <th className="px-4 py-3">Session</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">AI Assessment</th>
              <th className="px-4 py-3">Throughput (MB)</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-white/80">
            {sortedSessions.length === 0 && (
              <tr>
                <td className="px-4 py-4 text-center text-white/60" colSpan={6}>
                  No sessions yet. Start by negotiating access with a client public key.
                </td>
              </tr>
            )}
            {sortedSessions.map((session) => {
              const isBusy = pendingSessionId === session.id;
              const [intent, confidence] = session.aiAssessment?.split(':') ?? [];

              return (
                <tr key={session.id} className="bg-black/30">
                  <td className="px-4 py-3 font-mono text-xs text-white/70">
                    {session.id.slice(0, 8)}…{session.id.slice(-4)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-white/70">
                    {session.clientPublicKey.slice(0, 8)}…{session.clientPublicKey.slice(-4)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={clsx('rounded-full px-3 py-1 text-xs font-semibold uppercase', {
                        'bg-emerald-500/20 text-emerald-200': session.status === 'active',
                        'bg-cyan-500/20 text-cyan-200': session.status === 'pending',
                        'bg-amber-400/20 text-amber-200': session.status === 'disputed',
                        'bg-white/20 text-white': session.status === 'closed'
                      })}
                    >
                      {session.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {intent ? (
                      <div className="flex flex-col">
                        <span className="font-semibold text-white">{intent.toUpperCase()}</span>
                        {confidence && (
                          <span className="text-white/60">{Math.round(Number(confidence) * 100)}% confidence</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-white/50">Awaiting assessment</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {session.totalMegabytes ? `${session.totalMegabytes.toFixed(2)} MB` : '—'}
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
                          'rounded-lg border border-cyan-400/40 px-3 py-1 text-xs uppercase tracking-wide text-cyan-200 transition-colors hover:bg-cyan-500/10',
                          isBusy && 'opacity-40 cursor-wait'
                        )}
                      >
                        Assess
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
                          'rounded-lg border border-emerald-400/40 px-3 py-1 text-xs uppercase tracking-wide text-emerald-200 transition-colors hover:bg-emerald-500/10',
                          isBusy && 'opacity-40 cursor-wait'
                        )}
                      >
                        Close & prove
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
import { backendBaseUrl, defaultGuardianFeatureProfile } from './env';
import type { BandwidthPolicy, BandwidthSession, GuardianInference } from './types';

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = (errorBody as { error?: string }).error ?? response.statusText;
    throw new Error(message);
  }
  return response.json() as Promise<T>;
};

const request = async <T>(path: string, init?: RequestInit) => {
  const url = `${backendBaseUrl}${path}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    next: { revalidate: 0 }
  });

  return handleResponse<T>(response);
};

export interface CreatePolicyInput {
  hostPublicKey: string;
  priceMicrolamports: number;
  maxMbps: number;
  maxClients: number;
  geoFence?: string;
}

export const listPolicies = () =>
  request<{ policies: BandwidthPolicy[] }>('/policies').then((res) => res.policies);

export const createPolicy = (payload: CreatePolicyInput) =>
  request<{ policy: BandwidthPolicy }>('/policies', {
    method: 'POST',
    body: JSON.stringify(payload)
  }).then((res) => res.policy);

export const listSessionsByPolicy = (policyId: string) =>
  request<{ sessions: BandwidthSession[] }>(`/sessions?policyId=${encodeURIComponent(policyId)}`).then(
    (res) => res.sessions
  );

export const createSession = (input: { policyId: string; clientPublicKey: string }) =>
  request<{ session: BandwidthSession }>('/sessions', {
    method: 'POST',
    body: JSON.stringify(input)
  }).then((res) => res.session);

export const updateSession = (sessionId: string, payload: Partial<BandwidthSession>) =>
  request<{ session: BandwidthSession }>(`/sessions/${sessionId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  }).then((res) => res.session);

export const runGuardianAssessment = (sessionId: string, features?: Record<string, number>) =>
  request<{ inference: GuardianInference }>(`/sessions/${sessionId}/guardian`, {
    method: 'POST',
    body: JSON.stringify({ features: features ?? defaultGuardianFeatureProfile })
  }).then((res) => res.inference);

export const generateProof = (
  sessionId: string,
  samples: Array<{ timestamp: number; megabytes: number }> = [
    {
      timestamp: Math.floor(Date.now() / 1000),
      megabytes: Number((Math.random() * 5 + 5).toFixed(2))
    },
    {
      timestamp: Math.floor(Date.now() / 1000) + 60,
      megabytes: Number((Math.random() * 5 + 5).toFixed(2))
    }
  ]
) =>
  request<{ proof: { id: string; hash: string; merkleRoot: string } }>(`/sessions/${sessionId}/proofs`, {
    method: 'POST',
    body: JSON.stringify({ samples })
  }).then((res) => res.proof);
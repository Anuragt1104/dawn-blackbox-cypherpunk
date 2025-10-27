export type SessionStatus = 'pending' | 'active' | 'closed' | 'disputed';

export interface BandwidthPolicy {
  id: string;
  hostPublicKey: string;
  priceMicrolamports: number;
  maxMbps: number;
  maxClients: number;
  geoFence?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BandwidthSession {
  id: string;
  policyId: string;
  clientPublicKey: string;
  status: SessionStatus;
  startEpoch: number;
  endEpoch?: number;
  totalMegabytes?: number;
  aiAssessment?: string;
  proofHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GuardianInference {
  intent: 'allow' | 'flag' | 'block';
  confidence: number;
  summary: string;
}

export interface BroadcastEvent<TPayload = Record<string, unknown>> {
  type: string;
  timestamp: string;
  payload: TPayload;
}
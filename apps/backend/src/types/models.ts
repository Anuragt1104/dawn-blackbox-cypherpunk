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

export interface ProofCommitment {
  id: string;
  sessionId: string;
  hash: string;
  merkleRoot: string;
  generatedAt: string;
}

export interface GuardianInference {
  intent: 'allow' | 'flag' | 'block';
  confidence: number;
  summary: string;
}

export interface GuardianRequestPayload {
  sessionId: string;
  features: Record<string, number>;
  context: Record<string, unknown>;
}

export interface SolanaSettlementIntent {
  sessionId: string;
  hostPublicKey: string;
  clientPublicKey: string;
  amountMicrolamports: number;
  rewardMint: string;
  escrowAccount: string;
}
import { createHash, randomBytes } from 'node:crypto';
import { db } from '../database.js';
import { logger } from '../utils/logger.js';
import { BandwidthSession, ProofCommitment } from '../types/models.js';

export interface GenerateProofInput {
  session: BandwidthSession;
  bandwidthSamples: Array<{ timestamp: number; megabytes: number }>;
}

const hashPayload = (payload: unknown) => {
  const hash = createHash('sha256');
  hash.update(JSON.stringify(payload));
  return hash.digest('hex');
};

export class ProofService {
  generateProof({ session, bandwidthSamples }: GenerateProofInput): ProofCommitment {
    const salt = randomBytes(16).toString('hex');
    const proofHash = hashPayload({
      sessionId: session.id,
      policyId: session.policyId,
      client: session.clientPublicKey,
      samples: bandwidthSamples,
      salt
    });

    const merkleRoot = hashPayload({
      leaves: bandwidthSamples.map((sample) => hashPayload(sample)),
      sessionId: session.id,
      salt
    });

    const commitment = db.upsertProof({
      sessionId: session.id,
      hash: proofHash,
      merkleRoot
    });

    db.updateSession(session.id, {
      proofHash
    });

    logger.info('proof.generated', {
      sessionId: session.id
    });

    return commitment;
  }

  listProofs(sessionId: string) {
    return db.listProofsBySession(sessionId);
  }
}

export const proofService = new ProofService();
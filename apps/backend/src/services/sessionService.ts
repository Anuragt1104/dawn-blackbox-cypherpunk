import { randomUUID } from 'node:crypto';
import { db } from '../database.js';
import { broadcaster } from '../websocket/broadcaster.js';
import { logger } from '../utils/logger.js';
import { BandwidthSession, SessionStatus } from '../types/models.js';

export interface CreateSessionInput {
  policyId: string;
  clientPublicKey: string;
  startEpoch?: number;
}

export interface UpdateSessionInput {
  sessionId: string;
  status?: SessionStatus;
  endEpoch?: number;
  totalMegabytes?: number;
  aiAssessment?: string;
  proofHash?: string;
}

class SessionService {
  create(input: CreateSessionInput): BandwidthSession {
    const session: BandwidthSession = db.createSession({
      id: randomUUID(),
      policyId: input.policyId,
      clientPublicKey: input.clientPublicKey,
      status: 'pending',
      startEpoch: input.startEpoch ?? Math.floor(Date.now() / 1000)
    });

    broadcaster.emit({
      type: 'session.created',
      payload: { session }
    });

    logger.info('session.created', { sessionId: session.id });

    return session;
  }

  update(input: UpdateSessionInput): BandwidthSession | undefined {
    const session = db.updateSession(input.sessionId, {
      status: input.status,
      endEpoch: input.endEpoch,
      totalMegabytes: input.totalMegabytes,
      aiAssessment: input.aiAssessment,
      proofHash: input.proofHash
    });

    if (session) {
      broadcaster.emit({
        type: 'session.updated',
        payload: { session }
      });
      logger.info('session.updated', { sessionId: session.id });
    }

    return session;
  }

  get(sessionId: string) {
    return db.getSessionById(sessionId);
  }

  listByPolicy(policyId: string) {
    return db.listSessionsByPolicy(policyId);
  }

  listByClient(clientPublicKey: string) {
    return db.listSessionsByClient(clientPublicKey);
  }
}

export const sessionService = new SessionService();
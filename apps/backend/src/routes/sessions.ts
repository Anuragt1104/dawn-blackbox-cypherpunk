import { Router } from 'express';
import { z } from 'zod';
import { sessionService } from '../services/sessionService.js';
import { guardianService } from '../services/guardianService.js';
import { proofService } from '../services/proofService.js';
import { solanaService } from '../services/solanaService.js';
import { db } from '../database.js';

const createSessionSchema = z.object({
  policyId: z.string().uuid(),
  clientPublicKey: z.string().min(32),
  startEpoch: z.number().int().positive().optional()
});

const updateSessionSchema = z.object({
  status: z.enum(['pending', 'active', 'closed', 'disputed']).optional(),
  endEpoch: z.number().int().nonnegative().optional(),
  totalMegabytes: z.number().nonnegative().optional(),
  aiAssessment: z.string().optional(),
  proofHash: z.string().optional()
});

const proofSchema = z.object({
  samples: z
    .array(
      z.object({
        timestamp: z.number().int().nonnegative(),
        megabytes: z.number().nonnegative()
      })
    )
    .min(1)
});

const normalizeFeatureValues = (features: unknown) => {
  if (features === null || typeof features !== 'object') {
    return features;
  }

  return Object.fromEntries(
    Object.entries(features as Record<string, unknown>).map(([key, value]) => {
      if (typeof value === 'string') {
        const numeric = Number(value);
        return [key, numeric];
      }

      return [key, value];
    })
  );
};

const guardianSchema = z.object({
  features: z.record(z.string(), z.number().finite()),
  context: z.record(z.string(), z.any()).default({})
});

const settlementSchema = z.object({
  sessionId: z.string().uuid(),
  hostPublicKey: z.string().min(32),
  clientPublicKey: z.string().min(32),
  amountMicrolamports: z.number().int().positive(),
  rewardMint: z.string().min(32).optional(),
  escrowAccount: z.string().min(32)
});

const listQuerySchema = z.object({
  policyId: z.string().uuid().optional(),
  clientPublicKey: z.string().min(32).optional()
});

export const sessionsRouter = Router();

sessionsRouter.get('/', (req, res) => {
  const query = listQuerySchema.parse(req.query);
  if (query.policyId) {
    const sessions = sessionService.listByPolicy(query.policyId);
    res.json({ sessions });
    return;
  }

  if (query.clientPublicKey) {
    const sessions = sessionService.listByClient(query.clientPublicKey);
    res.json({ sessions });
    return;
  }

  res.status(400).json({ error: 'Provide policyId or clientPublicKey' });
});

sessionsRouter.get('/:sessionId', (req, res) => {
  const session = sessionService.get(req.params.sessionId);
  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }
  res.json({ session });
});

sessionsRouter.post('/', (req, res) => {
  const payload = createSessionSchema.parse(req.body);
  const session = sessionService.create(payload);
  res.status(201).json({ session });
});

sessionsRouter.patch('/:sessionId', (req, res) => {
  const payload = updateSessionSchema.parse(req.body);
  const session = sessionService.update({
    sessionId: req.params.sessionId,
    ...payload
  });

  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }

  res.json({ session });
});

sessionsRouter.post('/:sessionId/proofs', (req, res) => {
  const payload = proofSchema.parse(req.body);
  const session = db.getSessionById(req.params.sessionId);
  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }

  const proof = proofService.generateProof({
    session,
    bandwidthSamples: payload.samples
  });

  res.status(201).json({ proof });
});

sessionsRouter.post('/:sessionId/guardian', async (req, res, next) => {
  try {
    const session = db.getSessionById(req.params.sessionId);
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }

    const payload = guardianSchema.parse({
      ...req.body,
      features: normalizeFeatureValues((req.body as Record<string, unknown>)?.features)
    });
    const inference = await guardianService.infer({
      sessionId: session.id,
      features: payload.features,
      context: payload.context
    });

    sessionService.update({
      sessionId: session.id,
      aiAssessment: `${inference.intent}:${inference.confidence}`
    });

    res.json({ inference });
  } catch (error) {
    next(error);
  }
});

sessionsRouter.post('/settlements/intent', async (req, res, next) => {
  try {
    const payload = settlementSchema.parse(req.body);
    const transaction = await solanaService.createSettlementTransaction({
      ...payload,
      rewardMint: payload.rewardMint ?? ''
    });

    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
});
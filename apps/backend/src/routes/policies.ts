import { Router } from 'express';
import { z } from 'zod';
import { db } from '../database.js';

const policySchema = z.object({
  id: z.string().uuid().optional(),
  hostPublicKey: z.string().min(32),
  priceMicrolamports: z.number().int().positive(),
  maxMbps: z.number().int().positive(),
  maxClients: z.number().int().positive(),
  geoFence: z.string().min(2).max(240).optional()
});

const querySchema = z.object({
  hostPublicKey: z.string().min(32).optional()
});

export const policiesRouter = Router();

policiesRouter.get('/', (req, res) => {
  const { hostPublicKey } = querySchema.parse(req.query);
  const policies = db.listPolicies(hostPublicKey);
  res.json({ policies });
});

policiesRouter.post('/', (req, res) => {
  const payload = policySchema.parse(req.body);
  const policy = db.upsertPolicy(payload);
  res.status(201).json({ policy });
});
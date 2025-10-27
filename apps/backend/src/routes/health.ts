import { Router } from 'express';
import { config } from '../config.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ciphermesh-backend',
    timestamp: new Date().toISOString(),
    config: {
      guardianAiUrl: config.guardianAiUrl,
      solanaRpc: config.solana.rpcUrl
    }
  });
});
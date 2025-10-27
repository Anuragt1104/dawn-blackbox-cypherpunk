import express from 'express';
import cors from 'cors';
import { healthRouter } from './routes/health.js';
import { policiesRouter } from './routes/policies.js';
import { sessionsRouter } from './routes/sessions.js';
import { logger } from './utils/logger.js';

export const createApp = () => {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  app.use('/health', healthRouter);
  app.use('/policies', policiesRouter);
  app.use('/sessions', sessionsRouter);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    logger.error('http.unhandled_error', {
      error: err instanceof Error ? err.message : String(err)
    });

    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
};
import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json({ limit: '1mb' }));

const inferenceSchema = z.object({
  sessionId: z.string(),
  features: z.record(z.string(), z.number()),
  context: z.record(z.string(), z.any()).optional()
});

export const evaluateIntent = (features: Record<string, number>) => {
  const score = Object.entries(features).reduce((acc, [key, value]) => {
    if (key.toLowerCase().includes('burst')) {
      return acc + value * 0.4;
    }
    if (key.toLowerCase().includes('latency')) {
      return acc + Math.min(value / 100, 1) * 0.2;
    }
    if (key.toLowerCase().includes('threat')) {
      return acc + value * 0.8;
    }
    return acc + value * 0.1;
  }, 0);

  if (score >= 1.2) {
    return { intent: 'block' as const, confidence: Math.min(score / 2, 0.99) };
  }
  if (score >= 0.6) {
    return { intent: 'flag' as const, confidence: Math.min(score / 1.5, 0.85) };
  }
  return { intent: 'allow' as const, confidence: Math.max(0.1, 1 - score) };
};

app.post('/infer', (req, res) => {
  const payload = inferenceSchema.safeParse(req.body);
  if (!payload.success) {
    res.status(400).json({
      error: 'Invalid payload',
      issues: payload.error.issues
    });
    return;
  }

  const { features, sessionId } = payload.data;
  const { intent, confidence } = evaluateIntent(features);

  const summary = `Session ${sessionId} scored intent ${intent} with confidence ${confidence.toFixed(2)}`;
  res.json({ intent, confidence, summary });
});

const port = Number(process.env.GUARDIAN_AI_PORT ?? 5055);
const host = process.env.GUARDIAN_AI_HOST ?? '0.0.0.0';

app.listen(port, host, () => {
  console.log(JSON.stringify({ level: 'info', message: 'guardian-ai.started', host, port }));
});
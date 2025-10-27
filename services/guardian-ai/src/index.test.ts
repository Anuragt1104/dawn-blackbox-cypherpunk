import { describe, expect, it } from 'vitest';
import { evaluateIntent } from './index.js';

describe('evaluateIntent', () => {
  it('returns allow for low scores', () => {
    const result = evaluateIntent({ burst: 0.1, latency: 10, anomaly: 0.05 });
    expect(result.intent).toBe('allow');
    expect(result.confidence).toBeGreaterThan(0);
  });

  it('returns flag for medium scores', () => {
    const result = evaluateIntent({ burst: 0.8, latency: 80, threat: 0.4 });
    expect(result.intent).toBe('flag');
    expect(result.confidence).toBeGreaterThan(0.4);
  });

  it('returns block for high scores', () => {
    const result = evaluateIntent({ burst: 1.2, latency: 150, threat: 0.9 });
    expect(result.intent).toBe('block');
    expect(result.confidence).toBeLessThanOrEqual(0.99);
  });
});
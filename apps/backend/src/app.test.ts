process.env.BACKEND_DB_PATH = ':memory:';
process.env.GUARDIAN_AI_URL = 'http://127.0.0.1:5999';

import request from 'supertest';
import { createApp } from './app.js';
import { db } from './database.js';

const app = createApp();

describe('CipherMesh backend APIs', () => {
  beforeEach(() => {
    db.clearAll();
  });

  it('creates and lists policies', async () => {
    const createRes = await request(app).post('/policies').send({
      hostPublicKey: 'HostPublicKeyExample000000000000000000000000000000',
      priceMicrolamports: 5000,
      maxMbps: 200,
      maxClients: 5
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.policy?.id).toBeDefined();

    const listRes = await request(app).get('/policies');
    expect(listRes.status).toBe(200);
    expect(listRes.body.policies).toHaveLength(1);
  });

  it('manages session lifecycle and proofs', async () => {
    const policyRes = await request(app).post('/policies').send({
      hostPublicKey: 'HostPublicKeyExample000000000000000000000000000000',
      priceMicrolamports: 10000,
      maxMbps: 150,
      maxClients: 3
    });

    const policyId = policyRes.body.policy.id as string;

    const sessionRes = await request(app).post('/sessions').send({
      policyId,
      clientPublicKey: 'ClientPublicKeyExample0000000000000000000000000'
    });

    expect(sessionRes.status).toBe(201);

    const sessionId = sessionRes.body.session.id as string;

    const guardianRes = await request(app)
      .post(`/sessions/${sessionId}/guardian`)
      .send({
        features: { burst: 0.2, latency: 10 }
      });

    expect(guardianRes.status).toBe(200);
    expect(guardianRes.body.inference.intent).toBeDefined();

    const proofRes = await request(app)
      .post(`/sessions/${sessionId}/proofs`)
      .send({
        samples: [
          { timestamp: Math.floor(Date.now() / 1000), megabytes: 12.5 },
          { timestamp: Math.floor(Date.now() / 1000) + 60, megabytes: 8.2 }
        ]
      });

    expect(proofRes.status).toBe(201);
    expect(proofRes.body.proof.hash).toBeDefined();

    const updateRes = await request(app).patch(`/sessions/${sessionId}`).send({
      status: 'closed',
      endEpoch: Math.floor(Date.now() / 1000) + 3600,
      totalMegabytes: 25
    });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.session.status).toBe('closed');
  });
});
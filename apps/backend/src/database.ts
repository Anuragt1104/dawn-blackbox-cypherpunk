import DatabaseConstructor from 'better-sqlite3';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';
import {
  BandwidthPolicy,
  BandwidthSession,
  ProofCommitment,
  SessionStatus
} from './types/models.js';

const omitUndefined = <T extends Record<string, unknown>>(value: T) =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>;

export class CiphermeshDatabase {
  private db: DatabaseConstructor.Database;

  constructor() {
    this.ensureDatabaseDirectory();
    this.db = new DatabaseConstructor(config.databasePath);
    this.applyMigrations();
  }

  private ensureDatabaseDirectory() {
    if (config.databasePath === ':memory:') {
      return;
    }

    const dir = path.dirname(config.databasePath);
    fs.mkdirSync(dir, { recursive: true });
  }

  private applyMigrations() {
    this.db
      .prepare(
        `CREATE TABLE IF NOT EXISTS policies (
          id TEXT PRIMARY KEY,
          hostPublicKey TEXT NOT NULL,
          priceMicrolamports INTEGER NOT NULL,
          maxMbps INTEGER NOT NULL,
          maxClients INTEGER NOT NULL,
          geoFence TEXT,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        )`
      )
      .run();

    this.db
      .prepare(
        `CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          policyId TEXT NOT NULL,
          clientPublicKey TEXT NOT NULL,
          status TEXT NOT NULL,
          startEpoch INTEGER NOT NULL,
          endEpoch INTEGER,
          totalMegabytes REAL,
          aiAssessment TEXT,
          proofHash TEXT,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL,
          FOREIGN KEY (policyId) REFERENCES policies(id)
        )`
      )
      .run();

    this.db
      .prepare(
        `CREATE TABLE IF NOT EXISTS proofs (
          id TEXT PRIMARY KEY,
          sessionId TEXT NOT NULL,
          hash TEXT NOT NULL,
          merkleRoot TEXT NOT NULL,
          generatedAt TEXT NOT NULL,
          FOREIGN KEY (sessionId) REFERENCES sessions(id)
        )`
      )
      .run();
  }

  upsertPolicy(policy: Omit<BandwidthPolicy, 'createdAt' | 'updatedAt' | 'id'> & { id?: string }): BandwidthPolicy {
    const now = new Date().toISOString();
    const id = policy.id ?? randomUUID();
    const existing = this.db.prepare('SELECT * FROM policies WHERE id = ?').get(id) as
      | BandwidthPolicy
      | undefined;

    if (existing) {
      this.db
        .prepare(
          `UPDATE policies SET
            hostPublicKey = ?,
            priceMicrolamports = ?,
            maxMbps = ?,
            maxClients = ?,
            geoFence = ?,
            updatedAt = ?
          WHERE id = ?`
        )
        .run(
          policy.hostPublicKey,
          policy.priceMicrolamports,
          policy.maxMbps,
          policy.maxClients,
          policy.geoFence ?? null,
          now,
          id
        );

      return {
        ...existing,
        ...policy,
        updatedAt: now
      };
    }

    this.db
      .prepare(
        `INSERT INTO policies (
          id, hostPublicKey, priceMicrolamports, maxMbps, maxClients, geoFence, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        policy.hostPublicKey,
        policy.priceMicrolamports,
        policy.maxMbps,
        policy.maxClients,
        policy.geoFence ?? null,
        now,
        now
      );

    return {
      id,
      ...policy,
      createdAt: now,
      updatedAt: now
    };
  }

  listPolicies(hostPublicKey?: string): BandwidthPolicy[] {
    if (hostPublicKey) {
      return this.db
        .prepare('SELECT * FROM policies WHERE hostPublicKey = ? ORDER BY createdAt DESC')
        .all(hostPublicKey) as BandwidthPolicy[];
    }

    return this.db.prepare('SELECT * FROM policies ORDER BY createdAt DESC').all() as BandwidthPolicy[];
  }

  createSession(session: Omit<BandwidthSession, 'createdAt' | 'updatedAt'>): BandwidthSession {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO sessions (
          id, policyId, clientPublicKey, status, startEpoch, endEpoch, totalMegabytes,
          aiAssessment, proofHash, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        session.id,
        session.policyId,
        session.clientPublicKey,
        session.status,
        session.startEpoch,
        session.endEpoch ?? null,
        session.totalMegabytes ?? null,
        session.aiAssessment ?? null,
        session.proofHash ?? null,
        now,
        now
      );

    return {
      ...session,
      createdAt: now,
      updatedAt: now
    };
  }

  updateSession(
    sessionId: string,
    updates: Partial<Omit<BandwidthSession, 'id' | 'policyId' | 'clientPublicKey' | 'createdAt'>>
  ): BandwidthSession | undefined {
    const existing = this.getSessionById(sessionId);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const next: BandwidthSession = {
      ...existing,
      ...omitUndefined(updates as Record<string, unknown>),
      updatedAt: now
    };

    this.db
      .prepare(
        `UPDATE sessions SET
          status = ?,
          endEpoch = ?,
          totalMegabytes = ?,
          aiAssessment = ?,
          proofHash = ?,
          updatedAt = ?
        WHERE id = ?`
      )
      .run(
        next.status,
        next.endEpoch ?? null,
        next.totalMegabytes ?? null,
        next.aiAssessment ?? null,
        next.proofHash ?? null,
        now,
        sessionId
      );

    return next;
  }

  getSessionById(sessionId: string): BandwidthSession | undefined {
    return this.db
      .prepare('SELECT * FROM sessions WHERE id = ?')
      .get(sessionId) as BandwidthSession | undefined;
  }

  updateSessionStatus(sessionId: string, status: SessionStatus) {
    this.db
      .prepare('UPDATE sessions SET status = ?, updatedAt = ? WHERE id = ?')
      .run(status, new Date().toISOString(), sessionId);
  }

  listSessionsByPolicy(policyId: string): BandwidthSession[] {
    return this.db
      .prepare('SELECT * FROM sessions WHERE policyId = ? ORDER BY createdAt DESC')
      .all(policyId) as BandwidthSession[];
  }

  listSessionsByClient(clientPublicKey: string): BandwidthSession[] {
    return this.db
      .prepare('SELECT * FROM sessions WHERE clientPublicKey = ? ORDER BY createdAt DESC')
      .all(clientPublicKey) as BandwidthSession[];
  }

  upsertProof(proof: Omit<ProofCommitment, 'generatedAt' | 'id'> & { id?: string }): ProofCommitment {
    const now = new Date().toISOString();
    const id = proof.id ?? randomUUID();

    const existing = this.db.prepare('SELECT * FROM proofs WHERE id = ?').get(id) as
      | ProofCommitment
      | undefined;

    if (existing) {
      this.db
        .prepare('UPDATE proofs SET hash = ?, merkleRoot = ?, generatedAt = ? WHERE id = ?')
        .run(proof.hash, proof.merkleRoot, now, id);

      return {
        ...existing,
        ...proof,
        generatedAt: now
      };
    }

    this.db
      .prepare('INSERT INTO proofs (id, sessionId, hash, merkleRoot, generatedAt) VALUES (?, ?, ?, ?, ?)')
      .run(id, proof.sessionId, proof.hash, proof.merkleRoot, now);

    return {
      id,
      ...proof,
      generatedAt: now
    };
  }

  listProofsBySession(sessionId: string): ProofCommitment[] {
    return this.db
      .prepare('SELECT * FROM proofs WHERE sessionId = ? ORDER BY generatedAt DESC')
      .all(sessionId) as ProofCommitment[];
  }

  clearAll() {
    this.db.prepare('DELETE FROM proofs').run();
    this.db.prepare('DELETE FROM sessions').run();
    this.db.prepare('DELETE FROM policies').run();
  }
}

export const db = new CiphermeshDatabase();

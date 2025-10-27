import 'dotenv/config';
import path from 'node:path';

const resolvePath = (value: string) => (value === ':memory:' ? value : path.resolve(process.cwd(), value));

export const config = {
  port: Number(process.env.BACKEND_PORT ?? 4000),
  host: process.env.BACKEND_HOST ?? '0.0.0.0',
  databasePath: resolvePath(process.env.BACKEND_DB_PATH ?? './data/ciphermesh.db'),
  guardianAiUrl: process.env.GUARDIAN_AI_URL ?? 'http://localhost:5055',
  solana: {
    rpcUrl: process.env.SOLANA_RPC_URL ?? 'https://api.devnet.solana.com',
    commitment: process.env.SOLANA_COMMITMENT ?? 'confirmed',
    treasuryPublicKey: process.env.SOLANA_TREASURY_PK ?? '',
    defaultRewardMint: process.env.SOLANA_REWARD_MINT ?? ''
  }
} as const;
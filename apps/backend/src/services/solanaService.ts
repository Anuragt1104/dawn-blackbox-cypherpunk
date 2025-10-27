import { Connection, PublicKey, SystemProgram, Transaction, type Commitment } from '@solana/web3.js';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';
import { SolanaSettlementIntent } from '../types/models.js';

const resolveCommitment = (value: string): Commitment => {
  const allowed: Commitment[] = ['processed', 'confirmed', 'finalized'];
  return allowed.includes(value as Commitment) ? (value as Commitment) : 'confirmed';
};

export class SolanaService {
  private connection = new Connection(config.solana.rpcUrl, {
    commitment: resolveCommitment(config.solana.commitment)
  });

  async createSettlementTransaction(intent: SolanaSettlementIntent) {
    const hostPk = new PublicKey(intent.hostPublicKey);
    const clientPk = new PublicKey(intent.clientPublicKey);
    const treasuryPk = config.solana.treasuryPublicKey
      ? new PublicKey(config.solana.treasuryPublicKey)
      : hostPk;

    const lamports = BigInt(intent.amountMicrolamports) / 1_000n;

    const instruction = SystemProgram.transfer({
      fromPubkey: clientPk,
      toPubkey: treasuryPk,
      lamports: Number(lamports)
    });

    const tx = new Transaction().add(instruction);
    tx.feePayer = clientPk;
    tx.recentBlockhash = (await this.connection.getLatestBlockhash()).blockhash;

    logger.debug('solana.transaction.prepared', {
      sessionId: intent.sessionId,
      lamports: Number(lamports)
    });

    return {
      serialized: tx.serialize({ requireAllSignatures: false, verifySignatures: false }).toString('base64'),
      intent
    };
  }
}

export const solanaService = new SolanaService();
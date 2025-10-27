import axios from 'axios';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';
import { GuardianInference, GuardianRequestPayload } from '../types/models.js';

export class GuardianService {
  async infer(payload: GuardianRequestPayload): Promise<GuardianInference> {
    try {
      const response = await axios.post<GuardianInference>(`${config.guardianAiUrl}/infer`, payload, {
        timeout: 3_000
      });
      return response.data;
    } catch (error) {
      logger.warn('guardian.infer.fallback', {
        error: error instanceof Error ? error.message : String(error)
      });

      return {
        intent: 'allow',
        confidence: 0.2,
        summary: 'Guardian AI unavailable, defaulting to allow.'
      };
    }
  }
}

export const guardianService = new GuardianService();
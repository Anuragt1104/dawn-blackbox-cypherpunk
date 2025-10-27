import WebSocket, { Server as WebSocketServer } from 'ws';
import type { Server } from 'http';
import { logger } from '../utils/logger.js';

export interface BroadcastEvent {
  type: string;
  payload: Record<string, unknown>;
}

export class Broadcaster {
  private wss?: WebSocketServer;

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.wss.on('connection', (socket: WebSocket) => {
      logger.info('websocket.connected');

      socket.on('close', () => {
        logger.info('websocket.disconnected');
      });
    });
  }

  emit(event: BroadcastEvent) {
    if (!this.wss) return;

    const message = JSON.stringify({
      ...event,
      timestamp: new Date().toISOString()
    });

    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }
}

export const broadcaster = new Broadcaster();
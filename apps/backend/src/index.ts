import http from 'node:http';
import { createApp } from './app.js';
import { broadcaster } from './websocket/broadcaster.js';
import { config } from './config.js';
import { logger } from './utils/logger.js';

const app = createApp();
const server = http.createServer(app);

broadcaster.initialize(server);

server.listen(config.port, config.host, () => {
  logger.info('backend.started', {
    host: config.host,
    port: config.port
  });
});
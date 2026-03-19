import fastify from 'fastify';
import pino from 'pino';
import { setupWebhookRoutes } from './routes/webhook';
import { config } from './config';

export const buildServer = () => {
  const server = fastify({
    logger: pino({ level: 'info' }) as any
  });

  server.get('/health', async () => {
    return { status: 'ok', time: new Date().toISOString() };
  });

  setupWebhookRoutes(server);

  return server;
};

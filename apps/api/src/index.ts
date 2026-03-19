import { buildServer } from './server';
import { config } from './config';
import { startWorkers } from './workers/bullmq';

const start = async () => {
  const server = buildServer();
  try {
    await startWorkers();
    server.log.info('Workers started.');

    await server.listen({ port: config.PORT, host: config.HOST });
    server.log.info(`Server listening heavily on ${config.PORT}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();

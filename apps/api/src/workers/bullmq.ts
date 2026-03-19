import { Queue, Worker, WorkerOptions } from 'bullmq';
import { config } from '../config';
import IORedis from 'ioredis';
import { processInboundMessage } from './inboundWorker';

export const redisConnection = new IORedis(config.REDIS_URL, { maxRetriesPerRequest: null });

export const INBOUND_QUEUE_NAME = 'whatsapp-inbound';
export const SENDER_QUEUE_NAME = 'whatsapp-sender';

export const inboundQueue = new Queue(INBOUND_QUEUE_NAME, { connection: redisConnection as any });
export const senderQueue = new Queue(SENDER_QUEUE_NAME, { connection: redisConnection as any });

export const enqueueInbound = async (data: any) => {
  await inboundQueue.add('inbound', data, {
    jobId: data.waMessageId, // Prevents duplicates in queue within small delay
    removeOnComplete: true,
    removeOnFail: false
  });
};

import { processSenderMessage } from './senderWorker';

export const startWorkers = async () => {
  const workerOptions: WorkerOptions = { connection: redisConnection as any, concurrency: 5 };
  
  const inboundWorker = new Worker(
    INBOUND_QUEUE_NAME,
    async (job) => {
      await processInboundMessage(job.data);
    },
    workerOptions
  );

  const senderWorker = new Worker(
    SENDER_QUEUE_NAME,
    async (job) => {
      await processSenderMessage(job.data);
    },
    workerOptions
  );

  inboundWorker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed with ${err.message}`);
  });
  
  return { inboundWorker, senderWorker };
};

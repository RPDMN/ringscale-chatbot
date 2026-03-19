import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { config } from '../config';
import { prisma } from '@wap/shared';
import { enqueueInbound } from '../workers/bullmq';

const WebhookQuerySchema = z.object({
  'hub.mode': z.string(),
  'hub.verify_token': z.string(),
  'hub.challenge': z.string()
});

export const setupWebhookRoutes = (server: FastifyInstance) => {
  // Webhook Verification (WhatsApp API requires this)
  server.get('/webhook', async (req, reply) => {
    try {
      const query = WebhookQuerySchema.parse(req.query);
      if (query['hub.mode'] === 'subscribe' && query['hub.verify_token'] === config.WEBHOOK_VERIFY_TOKEN) {
        return reply.status(200).send(query['hub.challenge']);
      }
      return reply.status(403).send('Forbidden');
    } catch (e) {
      return reply.status(400).send('Invalid query');
    }
  });

  // Handle incoming webhooks
  server.post('/webhook', async (req, reply) => {
    const body = req.body as any;
    
    // Save raw webhook unconditionally for later debugging/processing
    try {
      await prisma.rawWebhookEvent.create({
        data: {
          payload: body
        }
      });
    } catch (e) {
      server.log.error({ err: e }, 'Failed to save raw webhook');
    }
    
    // Process WhatsApp messaging webhook layout
    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.value && change.value.messages) {
            for (const message of change.value.messages) {
              const waMessageId = message.id;
              const contactMetadata = change.value.contacts?.find((c: any) => c.wa_id === message.from);
              
              // Push to queue
              await enqueueInbound({
                waMessageId,
                from: message.from,
                name: contactMetadata?.profile?.name || '',
                type: message.type,
                message: message
              });
            }
          }
          if (change.value && change.value.statuses) {
            for (const status of change.value.statuses) {
               // Ignore status updates for now, or push to queue if needed
            }
          }
        }
      }
    }

    // Always 200 OK
    return reply.status(200).send('EVENT_RECEIVED');
  });
};

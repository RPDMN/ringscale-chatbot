import { PrismaClient } from '@wap/shared';
const prisma = new PrismaClient();
async function run() {
  const events = await prisma.rawWebhookEvent.findMany({ orderBy: { createdAt: 'desc' }, take: 5 });
  console.log('Last 5 Webhooks Length:', events.length);
  console.log(JSON.stringify(events[0], null, 2));
}
run();

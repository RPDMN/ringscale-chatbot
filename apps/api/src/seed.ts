import { prisma } from '@wap/shared';

async function main() {
  console.log('Seeding db...');
  
  // Clear if any exists (idempotent seed for testing)
  await prisma.outboundMessage.deleteMany({});
  await prisma.inboundMessage.deleteMany({});
  await prisma.conversation.deleteMany({});
  await prisma.contact.deleteMany({});

  const contact = await prisma.contact.create({
    data: {
      phoneNumber: '1234567890',
      name: 'Seed User',
    }
  });

  const conv = await prisma.conversation.create({
    data: {
      contactId: contact.id,
      status: 'BOT_ACTIVE'
    }
  });

  await prisma.inboundMessage.create({
    data: {
      waMessageId: 'seed-msg-1',
      conversationId: conv.id,
      type: 'text',
      content: { text: { body: 'Hello bot' } },
      processedAt: new Date()
    }
  });

  console.log('Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

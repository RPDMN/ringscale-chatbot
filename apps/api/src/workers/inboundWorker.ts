import { prisma } from '@wap/shared';
import { processRules } from '../services/rules';
import { getAiReply } from '../services/ai';
import { senderQueue } from './bullmq';

export const processInboundMessage = async (data: any) => {
  const { waMessageId, from, name, type, message } = data;

  // 1. Get or create Contact
  const contact = await prisma.contact.upsert({
    where: { phoneNumber: from },
    update: { name: name || undefined },
    create: { phoneNumber: from, name: name || undefined }
  });

  // 2. Get active conversation or create new
  let conversation = await prisma.conversation.findFirst({
    where: { contactId: contact.id },
    orderBy: { createdAt: 'desc' }
  });

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: { contactId: contact.id }
    });
  }

  // 3. Persist incoming message, handle dedup via catch
  try {
    await prisma.inboundMessage.create({
      data: {
        waMessageId,
        conversationId: conversation.id,
        type,
        content: message
      }
    });
  } catch (e: any) {
    if (e.code === 'P2002') { // Unique constraint
      console.log(`Duplicate message ${waMessageId} discarded`);
      return; 
    }
    throw e;
  }

  // 4. Check routing / human handoff
  if (conversation.status === 'HUMAN_ACTIVE') {
    return; // Don't reply if human is active
  }
  if (conversation.status === 'BOT_PAUSED' && conversation.botPausedUntil && conversation.botPausedUntil > new Date()) {
    return; 
  }

  // 5. Run rules or AI
  const messageText = message.text?.body || '';
  let replyText = processRules(messageText);

  if (!replyText && messageText) {
    // Collect past messages for context
    const recent = await prisma.inboundMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    replyText = await getAiReply(messageText, recent.map((m: any) => m.content?.text?.body || '').reverse());
  }

  if (replyText) {
    // Enqueue sending
    await senderQueue.add('send', {
      conversationId: conversation.id,
      to: from,
      text: replyText
    });
  }
};

import { prisma } from '@wap/shared';
import { sendWhatsAppMessage } from '../services/whatsapp';

export const processSenderMessage = async (data: any) => {
  const { conversationId, to, text } = data;

  // Attempt send
  try {
    const waMessageId = await sendWhatsAppMessage(to, text);

    // Save outbound record
    await prisma.outboundMessage.create({
      data: {
        waMessageId,
        conversationId,
        type: 'text',
        content: { text: { body: text } },
        status: 'SENT',
        sentAt: new Date()
      }
    });

    console.log(`Sent message to ${to}`);
  } catch (err: any) {
    console.error(`Failed to send message: ${err.message}`);
    // Will naturally retry due to BullMQ if thrown
    throw err;
  }
};

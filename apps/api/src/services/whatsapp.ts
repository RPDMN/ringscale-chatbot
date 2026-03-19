import { config } from '../config';

export const sendWhatsAppMessage = async (to: string, text: string): Promise<string> => {
  if (config.WA_ACCESS_TOKEN === 'mock-access-token') {
    console.log(`[Mock WA Send] To: ${to}, Text: ${text}`);
    return `mock-wamid-${Date.now()}-${Math.random()}`;
  }

  // Real HTTP call to Meta Graph API
  const url = `https://graph.facebook.com/v17.0/${config.WA_PHONE_NUMBER_ID}/messages`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.WA_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: to,
      type: 'text',
      text: { body: text },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error(`[Real WA Send Error] ${errText}`);
    throw new Error(`Failed to send WhatsApp message: ${response.statusText}`);
  }

  const data = await response.json();
  return data.messages?.[0]?.id || `real-wamid-${Date.now()}-${Math.random()}`;
};

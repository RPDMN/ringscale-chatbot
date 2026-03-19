import OpenAI from 'openai';
import { config } from '../config';

let openai: OpenAI | null = null;
if (config.OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });
}

export const getAiReply = async (message: string, history: string[]): Promise<string> => {
  if (config.AI_PROVIDER === 'mock') {
    return `[Mock AI]: I understood "${message}". History len: ${history.length}`;
  }

  if (config.AI_PROVIDER === 'openai') {
    if (!openai) {
      return "I'm sorry, my AI systems are currently offline. (Missing OpenAI Key)";
    }

    try {
      const messages: any[] = [
        { role: 'system', content: config.BUSINESS_PROMPT },
        ...history.map(msg => ({ role: 'user', content: msg })),
        { role: 'user', content: message }
      ];

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages,
      });

      return completion.choices[0]?.message?.content || "I'm sorry, I didn't generate a response.";
    } catch (e) {
      console.error("[OpenAI Error]", e);
      return "I'm having a little trouble thinking right now. Please try again later.";
    }
  }

  // Fallback
  return "I'm sorry, I cannot process this right now.";
};

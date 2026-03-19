import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' }); // Load from root if running from api dir

const envSchema = z.object({
  DATABASE_URL: z.string(),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  WEBHOOK_VERIFY_TOKEN: z.string(),
  WA_PHONE_NUMBER_ID: z.string(),
  WA_ACCESS_TOKEN: z.string(),
  AI_PROVIDER: z.enum(['mock', 'openai']).default('mock'),
  OPENAI_API_KEY: z.string().optional(),
  BUSINESS_PROMPT: z.string().default('You are a helpful assistant for this business.'),
  PORT: z.string().transform(Number).default('3000'),
  HOST: z.string().default('0.0.0.0'),
  DEBOUNCE_WINDOW_MS: z.string().transform(Number).default('5000') // 5 seconds
});

export const config = envSchema.parse(process.env);

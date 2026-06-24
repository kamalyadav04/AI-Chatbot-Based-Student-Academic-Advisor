import OpenAI from 'openai';
import { env, hasOpenAI } from '../../config/env.js';

let client = null;

export function getOpenAIClient() {
  if (!hasOpenAI) return null;
  if (!client) {
    client = new OpenAI({ apiKey: env.openaiApiKey });
  }
  return client;
}

export { hasOpenAI, env };

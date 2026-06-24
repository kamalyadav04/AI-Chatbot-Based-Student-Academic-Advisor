/**
 * Low-code adapter: simulates Dialogflow-style intent classification via modular API.
 * Swap implementation without changing business logic.
 */
import { detectIntent } from '../ai/intentService.js';
import { getOpenAIClient } from '../ai/openaiClient.js';

export const dialogflowAdapter = {
  name: 'dialogflow-simulator',

  async classifyIntent(text) {
    const client = getOpenAIClient();
    const { intent, method } = await detectIntent(text, client);
    return {
      intent,
      confidence: method === 'openai' ? 0.92 : 0.75,
      source: this.name,
    };
  },
};

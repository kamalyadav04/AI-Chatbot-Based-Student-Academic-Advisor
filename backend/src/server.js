import app from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { initializeEmbeddings } from './services/knowledge/knowledgeBaseService.js';
import { ensureSlotsSeeded } from './services/appointment/slotSeeder.js';

async function start() {
  await connectDatabase(env.mongoUri);
  await ensureSlotsSeeded();

  try {
    await initializeEmbeddings();
  } catch (err) {
    console.warn('Embedding init skipped:', err.message);
  }

  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
    console.log(`OpenAI: ${env.openaiApiKey ? 'enabled' : 'fallback mode (no API key)'}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

/**
 * One-shot setup validator.
 * Verifies: .env values present, MongoDB reachable, OpenAI key works.
 * Run with: npm run check
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import OpenAI from 'openai';

dotenv.config();

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BLUE = '\x1b[34m';
const RESET = '\x1b[0m';

function ok(msg) {
  console.log(`${GREEN}✓${RESET} ${msg}`);
}
function fail(msg) {
  console.log(`${RED}✗${RESET} ${msg}`);
}
function info(msg) {
  console.log(`${BLUE}ℹ${RESET} ${msg}`);
}
function warn(msg) {
  console.log(`${YELLOW}⚠${RESET} ${msg}`);
}

async function checkMongo() {
  console.log(`\n${BLUE}[1/2] Checking MongoDB connection...${RESET}`);
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('PASTE_YOUR')) {
    fail('MONGODB_URI is not set in backend/.env');
    info('Open backend/.env and paste your Atlas connection string into MONGODB_URI');
    return false;
  }

  if (!uri.startsWith('mongodb+srv://') && !uri.startsWith('mongodb://')) {
    fail(`MONGODB_URI looks malformed (must start with mongodb+srv:// or mongodb://)`);
    return false;
  }

  if (uri.includes('<password>')) {
    fail('MONGODB_URI still contains <password> placeholder — replace it with the real password');
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    ok(`Connected to MongoDB (${mongoose.connection.host})`);
    await mongoose.disconnect();
    return true;
  } catch (err) {
    fail(`Could not connect: ${err.message}`);
    if (err.message.includes('authentication')) {
      info('Username or password in the connection string is wrong.');
    } else if (err.message.includes('ENOTFOUND') || err.message.includes('querySrv')) {
      info('Cluster hostname is wrong, or your network is blocking SRV DNS lookups.');
    } else if (err.message.includes('IP') || err.message.includes('whitelist')) {
      info('Add your IP to Atlas → Network Access (or allow 0.0.0.0/0 for dev).');
    }
    return false;
  }
}

async function checkOpenAI() {
  console.log(`\n${BLUE}[2/2] Checking OpenAI API key...${RESET}`);
  const key = process.env.OPENAI_API_KEY;

  if (!key || key.includes('PASTE_YOUR')) {
    warn('OPENAI_API_KEY is not set — chatbot will run in fallback (no GPT) mode');
    info('Get a key at https://platform.openai.com/api-keys and paste into backend/.env');
    return null;
  }

  if (!key.startsWith('sk-')) {
    warn('OPENAI_API_KEY does not start with "sk-" — verify it is correct');
  }

  try {
    const client = new OpenAI({ apiKey: key });
    const res = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'ping' }],
      max_tokens: 5,
    });
    if (res.choices?.[0]) {
      ok(`OpenAI key works (model: ${process.env.OPENAI_MODEL || 'gpt-4o-mini'})`);
      return true;
    }
    return false;
  } catch (err) {
    if (err.status === 429) {
      warn(`OpenAI quota exhausted (${err.message.split('.')[0]}).`);
      info('Add billing at https://platform.openai.com/settings/organization/billing — OR run without OpenAI (chatbot uses rule-based fallback).');
      return 'quota';
    }
    fail(`OpenAI request failed: ${err.message}`);
    if (err.status === 401) info('Invalid API key.');
    return false;
  }
}

async function main() {
  console.log(`${BLUE}=== Academic Advising Chatbot — Setup Check ===${RESET}`);
  const mongoOk = await checkMongo();
  const openaiOk = await checkOpenAI();

  console.log(`\n${BLUE}=== Summary ===${RESET}`);
  if (mongoOk && openaiOk === true) {
    console.log(`${GREEN}All set! Run: npm run dev${RESET}\n`);
    process.exit(0);
  } else if (mongoOk && (openaiOk === null || openaiOk === 'quota')) {
    const reason = openaiOk === null ? 'key not set' : 'quota exhausted';
    console.log(`${YELLOW}MongoDB ok. OpenAI ${reason} — chatbot will use rule-based fallback (still functional).${RESET}`);
    console.log(`${GREEN}You can still run: npm run dev${RESET}\n`);
    process.exit(0);
  } else {
    console.log(`${RED}Fix the issues above and re-run: npm run check${RESET}\n`);
    process.exit(1);
  }
}

main();

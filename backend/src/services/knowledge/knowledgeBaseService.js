import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getOpenAIClient, hasOpenAI } from '../ai/openaiClient.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KB_PATH = path.join(__dirname, '../../../data/knowledgeBase.json');

let knowledgeBase = null;
let embeddedChunks = [];

function loadKnowledgeBase() {
  if (!knowledgeBase) {
    const raw = fs.readFileSync(KB_PATH, 'utf-8');
    knowledgeBase = JSON.parse(raw);
  }
  return knowledgeBase;
}

function buildSearchableChunks() {
  const kb = loadKnowledgeBase();
  const chunks = [];

  for (const course of kb.courses) {
    chunks.push({
      type: 'course',
      id: course.id,
      text: `${course.id} ${course.title} ${course.description} ${course.skills.join(' ')} ${course.department}`,
      data: course,
    });
  }
  for (const policy of kb.policies) {
    chunks.push({
      type: 'policy',
      id: policy.id,
      text: `${policy.title} ${policy.content} ${policy.category}`,
      data: policy,
    });
  }
  for (const req of kb.degreeRequirements) {
    chunks.push({
      type: 'degree',
      id: req.degree,
      text: `${req.degree} ${req.coreCourses.join(' ')} ${req.notes}`,
      data: req,
    });
  }
  for (const plan of kb.academicPlans) {
    chunks.push({
      type: 'plan',
      id: plan.id,
      text: `${plan.name} ${plan.degree} ${JSON.stringify(plan.semesters)}`,
      data: plan,
    });
  }
  return chunks;
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

function keywordSearch(query, chunks, limit = 5) {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  const scored = chunks.map((chunk) => {
    const lower = chunk.text.toLowerCase();
    const score = terms.reduce((s, t) => s + (lower.includes(t) ? 1 : 0), 0);
    return { ...chunk, score };
  });
  return scored
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

async function embedTexts(texts, client) {
  const res = await client.embeddings.create({
    model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
    input: texts,
  });
  return res.data.map((d) => d.embedding);
}

export async function initializeEmbeddings() {
  const chunks = buildSearchableChunks();
  if (!hasOpenAI) {
    embeddedChunks = chunks.map((c) => ({ ...c, embedding: null }));
    return;
  }
  const client = getOpenAIClient();
  const texts = chunks.map((c) => c.text);
  const batchSize = 20;
  const allEmbeddings = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const embeddings = await embedTexts(batch, client);
    allEmbeddings.push(...embeddings);
  }
  embeddedChunks = chunks.map((c, i) => ({ ...c, embedding: allEmbeddings[i] }));
  console.log(`Knowledge base: ${embeddedChunks.length} chunks indexed`);
}

export async function searchKnowledge(query, limit = 5) {
  const chunks = embeddedChunks.length ? embeddedChunks : buildSearchableChunks();

  if (!hasOpenAI || !chunks[0]?.embedding) {
    return keywordSearch(query, chunks, limit);
  }

  const client = getOpenAIClient();
  const [queryEmbedding] = await embedTexts([query], client);

  const scored = chunks
    .filter((c) => c.embedding)
    .map((chunk) => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.length ? scored : keywordSearch(query, chunks, limit);
}

export function getKnowledgeBase() {
  return loadKnowledgeBase();
}

export function formatContextForPrompt(results) {
  if (!results?.length) return 'No specific knowledge base matches found.';
  return results
    .map((r) => {
      if (r.type === 'course') {
        const c = r.data;
        return `[Course ${c.id}] ${c.title}: ${c.description}. Prerequisites: ${c.prerequisites.join(', ') || 'none'}. Credits: ${c.credits}.`;
      }
      if (r.type === 'policy') {
        return `[Policy ${r.data.id}] ${r.data.title}: ${r.data.content}`;
      }
      if (r.type === 'degree') {
        return `[Degree] ${r.data.degree}: ${r.data.totalCredits} credits required. Core: ${r.data.coreCourses.join(', ')}. ${r.data.notes}`;
      }
      if (r.type === 'plan') {
        return `[Academic Plan] ${r.data.name} for ${r.data.degree}`;
      }
      return r.text;
    })
    .join('\n');
}

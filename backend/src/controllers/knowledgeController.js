import { searchKnowledge, getKnowledgeBase } from '../services/knowledge/knowledgeBaseService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const search = asyncHandler(async (req, res) => {
  const { q, limit } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parameter q is required' });
  const results = await searchKnowledge(q, parseInt(limit, 10) || 5);
  res.json({ query: q, results });
});

export const getAll = asyncHandler(async (req, res) => {
  res.json(getKnowledgeBase());
});

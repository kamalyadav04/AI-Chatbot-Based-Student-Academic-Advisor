import { v4 as uuidv4 } from 'uuid';
import ChatSession from '../models/ChatSession.js';
import { processMessage, streamMessage, getOrCreateSession } from '../services/ai/chatService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const createSession = asyncHandler(async (req, res) => {
  const sessionId = uuidv4();
  const { userProfile } = req.body;
  const session = await getOrCreateSession(sessionId, userProfile || {});
  res.status(201).json({ sessionId: session.sessionId, userProfile: session.userProfile });
});

export const getSession = asyncHandler(async (req, res) => {
  const session = await ChatSession.findOne({ sessionId: req.params.sessionId }).lean();
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json(session);
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { sessionId, message, userProfile } = req.body;
  if (!sessionId || !message) {
    return res.status(400).json({ error: 'sessionId and message are required' });
  }
  const result = await processMessage({ sessionId, message, userProfile });
  res.json(result);
});

export const streamChat = asyncHandler(async (req, res) => {
  const { sessionId, message, userProfile } = req.body;
  if (!sessionId || !message) {
    return res.status(400).json({ error: 'sessionId and message are required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  try {
    for await (const event of streamMessage({ sessionId, message, userProfile })) {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
    res.end();
  }
});

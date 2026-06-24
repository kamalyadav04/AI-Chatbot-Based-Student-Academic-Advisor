import ChatSession from '../../models/ChatSession.js';
import { getOpenAIClient, hasOpenAI, env } from './openaiClient.js';
import { dialogflowAdapter } from '../lowcode/dialogflowAdapter.js';
import { searchKnowledge, formatContextForPrompt } from '../knowledge/knowledgeBaseService.js';
import { recommendCourses } from '../recommendation/courseRecommendationService.js';
import { analyzeSentiment } from '../sentiment/sentimentService.js';
import { getAvailableSlots } from '../appointment/appointmentService.js';
import { trackInteraction } from '../analytics/analyticsService.js';
import { getBranding } from '../../config/appConfig.js';

function buildIntentContext(intent, kbContext, extras) {
  const parts = [kbContext];
  if (extras.recommendations?.length) {
    parts.push(
      'Recommended courses:\n' +
        extras.recommendations.map((c) => `- ${c.id}: ${c.title} (match: ${c.matchScore})`).join('\n')
    );
  }
  if (extras.slots?.length) {
    parts.push(
      'Available appointment slots:\n' +
        extras.slots
          .slice(0, 5)
          .map(
            (s) =>
              `- ${s.advisorName} on ${new Date(s.date).toLocaleDateString()} ${s.startTime}-${s.endTime} (id: ${s._id})`
          )
          .join('\n')
    );
  }
  if (extras.academicPlan) {
    parts.push('Academic plan info:\n' + JSON.stringify(extras.academicPlan, null, 2));
  }
  return parts.filter(Boolean).join('\n\n');
}

export async function getOrCreateSession(sessionId, userProfile = {}) {
  let session = await ChatSession.findOne({ sessionId });
  if (!session) {
    session = await ChatSession.create({
      sessionId,
      userProfile,
      messages: [],
    });
  } else if (Object.keys(userProfile).length) {
    session.userProfile = { ...session.userProfile, ...userProfile };
    await session.save();
  }
  return session;
}

export async function processMessage({ sessionId, message, userProfile }) {
  const session = await getOrCreateSession(sessionId, userProfile);
  const client = getOpenAIClient();

  const { intent } = await dialogflowAdapter.classifyIntent(message);
  const sentiment = await analyzeSentiment(message, client);

  const kbResults = await searchKnowledge(message, 5);
  const kbContext = formatContextForPrompt(kbResults);

  const extras = {};

  if (intent === 'course_query') {
    extras.recommendations = recommendCourses(session.userProfile || userProfile, 5);
  }
  if (intent === 'booking') {
    extras.slots = await getAvailableSlots();
  }
  if (intent === 'academic_plan') {
    const planResults = kbResults.filter((r) => r.type === 'plan');
    extras.academicPlan = planResults[0]?.data || kbResults.find((r) => r.type === 'degree')?.data;
  }

  const contextBlock = buildIntentContext(intent, kbContext, extras);

  const history = session.messages.slice(-10).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const messages = [
    { role: 'system', content: getBranding().systemPrompt },
    { role: 'system', content: `Detected intent: ${intent}\n\nContext:\n${contextBlock}` },
    ...history,
    { role: 'user', content: message },
  ];

  let assistantContent;

  if (hasOpenAI && client) {
    try {
      const completion = await client.chat.completions.create({
        model: env.openaiModel,
        messages,
        temperature: 0.7,
        max_tokens: 800,
      });
      assistantContent = completion.choices[0]?.message?.content || getFallbackResponse(intent, extras, kbResults);
    } catch (err) {
      console.warn(`OpenAI call failed (${err.status || ''} ${err.message}); using fallback.`);
      assistantContent = getFallbackResponse(intent, extras, kbResults);
    }
  } else {
    assistantContent = getFallbackResponse(intent, extras, kbResults);
  }

  session.messages.push(
    { role: 'user', content: message, intent, sentiment: sentiment.label },
    { role: 'assistant', content: assistantContent, intent, metadata: { hasRecommendations: !!extras.recommendations } }
  );
  session.lastIntent = intent;
  await session.save();

  await trackInteraction({
    sessionId,
    query: message,
    intent,
    responsePreview: assistantContent.slice(0, 200),
    sentiment: sentiment.label,
    metadata: { method: sentiment.method },
  });

  return {
    reply: assistantContent,
    intent,
    sentiment: sentiment.label,
    recommendations: extras.recommendations,
    availableSlots: extras.slots?.slice(0, 5),
  };
}

export async function* streamMessage({ sessionId, message, userProfile }) {
  const session = await getOrCreateSession(sessionId, userProfile);
  const client = getOpenAIClient();

  const { intent } = await dialogflowAdapter.classifyIntent(message);
  const sentiment = await analyzeSentiment(message, client);

  yield { type: 'meta', intent, sentiment: sentiment.label };

  const kbResults = await searchKnowledge(message, 5);
  const kbContext = formatContextForPrompt(kbResults);
  const extras = {};

  if (intent === 'course_query') {
    extras.recommendations = recommendCourses(session.userProfile || userProfile, 5);
  }
  if (intent === 'booking') {
    extras.slots = await getAvailableSlots();
  }
  if (intent === 'academic_plan') {
    const planResults = kbResults.filter((r) => r.type === 'plan');
    extras.academicPlan = planResults[0]?.data;
  }

  const contextBlock = buildIntentContext(intent, kbContext, extras);
  const history = session.messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));

  const messages = [
    { role: 'system', content: getBranding().systemPrompt },
    { role: 'system', content: `Detected intent: ${intent}\n\nContext:\n${contextBlock}` },
    ...history,
    { role: 'user', content: message },
  ];

  let fullReply = '';

  if (hasOpenAI && client) {
    try {
      const stream = await client.chat.completions.create({
        model: env.openaiModel,
        messages,
        temperature: 0.7,
        max_tokens: 800,
        stream: true,
      });

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content || '';
        if (delta) {
          fullReply += delta;
          yield { type: 'token', content: delta };
        }
      }
    } catch (err) {
      console.warn(`OpenAI stream failed (${err.status || ''} ${err.message}); using fallback.`);
      fullReply = getFallbackResponse(intent, extras, kbResults);
      yield { type: 'token', content: fullReply };
    }
  } else {
    fullReply = getFallbackResponse(intent, extras, kbResults);
    yield { type: 'token', content: fullReply };
  }

  session.messages.push(
    { role: 'user', content: message, intent, sentiment: sentiment.label },
    { role: 'assistant', content: fullReply, intent }
  );
  session.lastIntent = intent;
  await session.save();

  await trackInteraction({
    sessionId,
    query: message,
    intent,
    responsePreview: fullReply.slice(0, 200),
    sentiment: sentiment.label,
  });

  yield {
    type: 'done',
    intent,
    sentiment: sentiment.label,
    recommendations: extras.recommendations,
    availableSlots: extras.slots?.slice(0, 5),
  };
}

function getFallbackResponse(intent, extras, kbResults = []) {
  switch (intent) {
    case 'course_query':
      if (extras.recommendations?.length) {
        return (
          'Based on your profile, I recommend:\n' +
          extras.recommendations.map((c) => `• ${c.id} - ${c.title} (match: ${c.matchScore})`).join('\n')
        );
      }
      return 'Tell me about your interests and completed courses so I can recommend classes.';
    case 'policy_query':
      return kbResults[0]?.data?.content || 'Please specify which academic policy you need help with.';
    case 'booking':
      if (extras.slots?.length) {
        return (
          'Available advising slots:\n' +
          extras.slots
            .slice(0, 3)
            .map(
              (s) =>
                `• ${s.advisorName}: ${new Date(s.date).toLocaleDateString()} at ${s.startTime} (ID: ${s._id})`
            )
            .join('\n') +
          '\n\nUse the booking form with your name, email, and slot ID.'
        );
      }
      return 'No slots available right now. Check back tomorrow.';
    case 'academic_plan':
      return extras.academicPlan
        ? `Here is a sample plan: ${extras.academicPlan.name || extras.academicPlan.degree}`
        : 'Which degree program are you pursuing? I can suggest a semester plan.';
    default:
      return getBranding().greeting;
  }
}

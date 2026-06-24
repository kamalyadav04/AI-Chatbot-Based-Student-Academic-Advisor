/**
 * Intent detection: keyword rules first, OpenAI fallback for ambiguous queries.
 */
/**
 * Each pattern adds 1 to its intent's score when matched.
 * Keep patterns granular (one keyword per regex) so phrases with multiple
 * matching keywords accumulate higher scores than single-keyword matches.
 */
const INTENT_PATTERNS = {
  course_query: [
    /\bcourses?\b/i,
    /\bclass(?:es)?\b/i,
    /\benroll\b/i,
    /\bregister\b/i,
    /\bprerequisites?\b/i,
    /\bcredits?\b/i,
    /\belective\b/i,
    /\brecommend(?:ation|s)?\b.*\b(?:courses?|class(?:es)?)\b/i,
    /\bwhat (?:should|can) i take\b/i,
    /\b(?:suggest|find|show)\b.*\b(?:courses?|class(?:es)?)\b/i,
  ],
  policy_query: [
    /\bpolic(?:y|ies)\b/i,
    /\brules?\b/i,
    /\bregulations?\b/i,
    /\bgpa\b/i,
    /\bprobation\b/i,
    /\bwithdraw(?:al)?\b/i,
    /\bdeadlines?\b/i,
    /\bgraduation requirements?\b/i,
    /\b(?:academic standing|transfer credits?|mandatory advising)\b/i,
  ],
  booking: [
    /\bbook\b/i,
    /\bschedule\b/i,
    /\bappointments?\b/i,
    /\bmeet\b/i,
    /\badvisors?\b/i,
    /\bslots?\b/i,
    /\bavailable\b/i,
    /\bwhen can i (?:see|meet)\b/i,
  ],
  academic_plan: [
    /\bplans?\b/i,
    /\broadmap\b/i,
    /\bsemesters?\b/i,
    /\bdegree plan\b/i,
    /\b4[- ]year\b/i,
    /\bgraduation timeline\b/i,
    /\bwhat (?:courses?|class(?:es)?) (?:do i need|should i take)\b/i,
  ],
  feedback: [
    /\bfeedback\b/i,
    /\breview\b/i,
    /\brate\b/i,
    /\bthank(?:s| you)\b/i,
    /\bgreat job\b/i,
    /\b(?:terrible|awful|love this)\b/i,
  ],
};

const INTENTS = Object.keys(INTENT_PATTERNS);

export function detectIntentByKeywords(message) {
  const scores = {};
  for (const intent of INTENTS) {
    scores[intent] = INTENT_PATTERNS[intent].filter((re) => re.test(message)).length;
  }
  const maxScore = Math.max(...Object.values(scores));
  if (maxScore === 0) return null;
  return Object.entries(scores).find(([, s]) => s === maxScore)?.[0] || null;
}

export async function detectIntent(message, openaiClient) {
  const keywordIntent = detectIntentByKeywords(message);
  if (keywordIntent && keywordIntent !== 'feedback') {
    return { intent: keywordIntent, method: 'keyword' };
  }

  if (!openaiClient) {
    return { intent: keywordIntent || 'general', method: 'keyword' };
  }

  try {
    const response = await openaiClient.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Classify the user message into exactly one intent: course_query, policy_query, booking, academic_plan, feedback, general. Reply with only the intent label.`,
        },
        { role: 'user', content: message },
      ],
      max_tokens: 20,
      temperature: 0,
    });
    const label = response.choices[0]?.message?.content?.trim().toLowerCase().replace(/\s/g, '_');
    const valid = [...INTENTS, 'general'];
    const intent = valid.includes(label) ? label : keywordIntent || 'general';
    return { intent, method: 'openai' };
  } catch {
    return { intent: keywordIntent || 'general', method: 'keyword' };
  }
}

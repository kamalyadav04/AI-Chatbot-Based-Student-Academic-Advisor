/**
 * Sentiment analysis: OpenAI when available, lexical fallback otherwise.
 */
const POSITIVE = /\b(thank|thanks|great|awesome|helpful|love|excellent|good|amazing|perfect)\b/i;
const NEGATIVE = /\b(bad|terrible|awful|hate|useless|wrong|frustrated|angry|poor|worst)\b/i;

export function analyzeSentimentLexical(message) {
  const pos = POSITIVE.test(message);
  const neg = NEGATIVE.test(message);
  if (pos && !neg) return { label: 'positive', score: 0.8 };
  if (neg && !pos) return { label: 'negative', score: 0.8 };
  if (pos && neg) return { label: 'neutral', score: 0.5 };
  return { label: 'neutral', score: 0.5 };
}

export async function analyzeSentiment(message, openaiClient) {
  if (!openaiClient) {
    return { ...analyzeSentimentLexical(message), method: 'lexical' };
  }

  try {
    const response = await openaiClient.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'Analyze sentiment. Reply with JSON only: {"label":"positive"|"neutral"|"negative","score":0.0-1.0}',
        },
        { role: 'user', content: message },
      ],
      max_tokens: 50,
      temperature: 0,
      response_format: { type: 'json_object' },
    });
    const parsed = JSON.parse(response.choices[0]?.message?.content || '{}');
    const label = ['positive', 'neutral', 'negative'].includes(parsed.label)
      ? parsed.label
      : 'neutral';
    return { label, score: parsed.score ?? 0.5, method: 'openai' };
  } catch {
    return { ...analyzeSentimentLexical(message), method: 'lexical' };
  }
}

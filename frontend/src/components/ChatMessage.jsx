import Icon from './Icon';

const SENTIMENT_STYLES = {
  positive: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  neutral: 'bg-ink-100 text-ink-600 ring-1 ring-ink-200',
  negative: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
};

const INTENT_STYLES = {
  course_query: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200',
  policy_query: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  booking: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  academic_plan: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  feedback: 'bg-pink-50 text-pink-700 ring-1 ring-pink-200',
  general: 'bg-ink-100 text-ink-600 ring-1 ring-ink-200',
};

const INTENT_LABELS = {
  course_query: 'Course',
  policy_query: 'Policy',
  booking: 'Booking',
  academic_plan: 'Plan',
  feedback: 'Feedback',
  general: 'General',
};

function Avatar({ isUser }) {
  if (isUser) {
    return (
      <div className="w-8 h-8 rounded-full bg-ink-200 flex items-center justify-center shrink-0">
        <Icon name="user" className="w-4 h-4 text-ink-600" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center shrink-0 shadow-soft">
      <Icon name="sparkles" className="w-4 h-4 text-white" strokeWidth={2} />
    </div>
  );
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 mb-5 animate-slide-up ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <Avatar isUser={isUser} />
      <div className={`flex flex-col max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? 'gradient-brand text-white rounded-tr-sm shadow-card'
              : 'bg-white text-ink-800 ring-1 ring-ink-200/70 rounded-tl-sm shadow-soft'
          }`}
        >
          <p className="text-[14px] whitespace-pre-wrap leading-relaxed">{message.content || ' '}</p>
        </div>
        {!isUser && (message.intent || message.sentiment) && (
          <div className="flex gap-1.5 mt-2 flex-wrap">
            {message.intent && (
              <span className={`chip ${INTENT_STYLES[message.intent] || INTENT_STYLES.general}`}>
                {INTENT_LABELS[message.intent] || message.intent}
              </span>
            )}
            {message.sentiment && (
              <span className={`chip ${SENTIMENT_STYLES[message.sentiment]}`}>
                {message.sentiment}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

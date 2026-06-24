import { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import ProfilePanel from '../components/ProfilePanel';
import BookingPanel from '../components/BookingPanel';
import Icon from '../components/Icon';
import { useBranding } from '../hooks/useBranding';

const QUICK_PROMPTS = [
  { text: 'Recommend courses for machine learning', icon: 'sparkles' },
  { text: 'What is the GPA probation policy?', icon: 'shield' },
  { text: 'Show my 4-year CS degree plan', icon: 'book' },
  { text: 'Show available advising slots', icon: 'calendar' },
];

export default function ChatPage() {
  const branding = useBranding();
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [profile, setProfile] = useState({
    degree: 'B.S. Computer Science',
    interests: ['machine learning'],
    skills: ['programming', 'python'],
    pastCourses: ['CS101'],
  });
  const bottomRef = useRef(null);

  const greeting = () => ({ role: 'assistant', content: branding.greeting });

  useEffect(() => {
    const initSession = async () => {
      const stored = localStorage.getItem('chat_session_id');
      if (stored) {
        try {
          const session = await api.getSession(stored);
          setSessionId(session.sessionId);
          if (session.userProfile) setProfile((p) => ({ ...p, ...session.userProfile }));
          setMessages(
            session.messages?.length
              ? session.messages.map(({ role, content, intent, sentiment }) => ({
                  role,
                  content,
                  intent,
                  sentiment,
                }))
              : [greeting()]
          );
          return;
        } catch {
          localStorage.removeItem('chat_session_id');
        }
      }

      const data = await api.createSession(profile);
      localStorage.setItem('chat_session_id', data.sessionId);
      setSessionId(data.sessionId);
      setMessages([greeting()]);
    };
    initSession().catch(console.error);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const resetSession = async () => {
    localStorage.removeItem('chat_session_id');
    const data = await api.createSession(profile);
    localStorage.setItem('chat_session_id', data.sessionId);
    setSessionId(data.sessionId);
    setMessages([greeting()]);
  };

  const handleSend = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || !sessionId || streaming) return;

    setInput('');
    setStreaming(true);
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setMessages((prev) => [...prev, { role: 'assistant', content: '', intent: null, sentiment: null }]);

    try {
      await api.streamMessage(sessionId, text, profile, (event) => {
        if (event.type === 'meta') {
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            updated[updated.length - 1] = { ...last, intent: event.intent, sentiment: event.sentiment };
            return updated;
          });
        } else if (event.type === 'token') {
          setMessages((prev) => {
            const updated = [...prev];
            const last = { ...updated[updated.length - 1] };
            last.content += event.content;
            updated[updated.length - 1] = last;
            return updated;
          });
        } else if (event.type === 'done') {
          setMessages((prev) => {
            const updated = [...prev];
            const last = { ...updated[updated.length - 1] };
            last.intent = event.intent;
            last.sentiment = event.sentiment;
            if (event.recommendations?.length) {
              last.content +=
                '\n\n📚 Suggested: ' +
                event.recommendations.map((c) => `${c.id} ${c.title}`).join(', ');
            }
            updated[updated.length - 1] = last;
            return updated;
          });
        }
      });
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.',
        };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  };

  const showEmpty = messages.length === 1 && messages[0]?.role === 'assistant';

  return (
    <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-4rem)]">
      <aside className="lg:col-span-3 space-y-4 overflow-y-auto scrollbar-thin pr-1 hidden lg:block">
        <ProfilePanel profile={profile} onChange={setProfile} />
        <BookingPanel sessionId={sessionId} />
      </aside>

      <section className="lg:col-span-9 flex flex-col card overflow-hidden">
        <header className="px-5 py-3.5 border-b border-ink-200/60 flex items-center justify-between bg-gradient-to-r from-brand-50/40 to-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-soft">
              <Icon name="sparkles" className="w-4.5 h-4.5 text-white" strokeWidth={2} />
            </div>
            <div>
              <h2 className="font-semibold text-ink-800 leading-tight">Chat with {branding.botName}</h2>
              <p className="text-[11px] text-ink-500 leading-tight flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse-subtle" />
                Streaming · Session-aware · Sentiment-tracked
              </p>
            </div>
          </div>
          <button onClick={resetSession} className="btn-ghost flex items-center gap-1.5">
            <Icon name="plus" className="w-3.5 h-3.5" strokeWidth={2.2} />
            New chat
          </button>
        </header>

        <div className="flex gap-2 px-5 py-3 overflow-x-auto border-b border-ink-200/40 scrollbar-thin">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p.text}
              onClick={() => handleSend(p.text)}
              disabled={streaming || !sessionId}
              className="text-xs whitespace-nowrap px-3.5 py-2 rounded-full bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200 transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Icon name={p.icon} className="w-3.5 h-3.5" />
              {p.text}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 scrollbar-thin">
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} />
          ))}
          {streaming && (
            <div className="flex items-center gap-2 text-ink-400 text-xs ml-11 mb-4 animate-fade-in">
              <span>{branding.botName} is thinking</span>
              <span className="flex gap-1">
                <span className="w-1 h-1 bg-brand-400 rounded-full animate-bounce" />
                <span className="w-1 h-1 bg-brand-400 rounded-full animate-bounce [animation-delay:0.1s]" />
                <span className="w-1 h-1 bg-brand-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              </span>
            </div>
          )}
          {showEmpty && !streaming && (
            <div className="text-center text-ink-400 text-xs mt-8">
              Try a quick prompt above ↑ or type your own question below ↓
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <ChatInput
          value={input}
          onChange={setInput}
          onSend={() => handleSend()}
          disabled={!sessionId}
          streaming={streaming}
        />
      </section>
    </div>
  );
}

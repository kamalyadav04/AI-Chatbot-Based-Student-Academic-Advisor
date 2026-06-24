import { useRef, useEffect } from 'react';
import Icon from './Icon';

export default function ChatInput({ value, onChange, onSend, disabled, streaming }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="border-t border-ink-200/60 bg-white/70 backdrop-blur p-4">
      <div className="flex items-end gap-2 max-w-4xl mx-auto">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about courses, policies, plans, or book an appointment..."
            rows={1}
            disabled={disabled}
            className="input-field resize-none pr-12 min-h-[48px]"
          />
          <div className="absolute right-3 bottom-2.5 text-[11px] text-ink-400 select-none">
            ⏎ to send
          </div>
        </div>
        <button
          onClick={onSend}
          disabled={disabled || !value.trim() || streaming}
          aria-label="Send"
          className="btn-primary !p-3 !rounded-xl shrink-0"
        >
          {streaming ? (
            <div className="flex gap-1 px-1">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce [animation-delay:0.1s]" />
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce [animation-delay:0.2s]" />
            </div>
          ) : (
            <Icon name="send" className="w-5 h-5" strokeWidth={2} />
          )}
        </button>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../useOnlineGame';

export function GameChat({
  messages,
  onSend,
  me,
}: {
  messages: ChatMessage[];
  onSend: (text: string) => void;
  me: string;
}) {
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages.length]);

  return (
    <div className="rounded-xl border border-line bg-surface-2">
      <div className="max-h-48 min-h-24 overflow-y-auto scrollbar-thin p-2 text-sm">
        {messages.length === 0 ? (
          <p className="text-xs text-content-muted">No messages yet. Say hi.</p>
        ) : (
          messages.map((m, i) => (
            <p key={i} className="py-0.5">
              <span className={m.from === me ? 'font-semibold text-accent' : 'font-semibold'}>
                {m.from}
              </span>
              <span className="text-content-muted">: </span>
              {m.text}
            </p>
          ))
        )}
        <div ref={endRef} />
      </div>
      <form
        className="flex gap-1 border-t border-line p-2"
        onSubmit={(e) => {
          e.preventDefault();
          const body = text.trim();
          if (!body) return;
          onSend(body);
          setText('');
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          placeholder="Message…"
          aria-label="Chat message"
          className="min-w-0 flex-1 rounded-md bg-surface-3 px-2 py-1 text-sm outline-none"
        />
        <button type="submit" className="rounded-md bg-surface-3 px-2 py-1 text-sm">
          Send
        </button>
      </form>
    </div>
  );
}

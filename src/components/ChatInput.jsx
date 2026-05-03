import { useState, useRef } from 'react';

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState('');
  const [saveExploration, setSaveExploration] = useState(false);
  const inputRef = useRef(null);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed, saveExploration);
    setText('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-input-area">
      <label className="save-exploration">
        <input
          type="checkbox"
          checked={saveExploration}
          onChange={(e) => setSaveExploration(e.target.checked)}
        />
        Save to Explorations
      </label>

      <div className="chat-input-row">
        <textarea
          id="chat-input"
          ref={inputRef}
          className="chat-input"
          placeholder="Ask the knowledge base…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={disabled}
        />
        <button
          id="send-btn"
          className="send-btn"
          onClick={handleSend}
          disabled={disabled || !text.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}

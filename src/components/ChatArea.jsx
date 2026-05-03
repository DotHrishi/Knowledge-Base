import { useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

export default function ChatArea({ messages, isLoading }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="chat-area">
      {messages.length === 0 && !isLoading && (
        <div className="empty-state">
          <p className="empty-state-text">
            No messages yet. Initialize the knowledge base, upload a document,
            and start asking questions.
          </p>
        </div>
      )}

      {messages.map((msg, idx) => (
        <div key={idx} className={`chat-message ${msg.role}`}>
          <div className="message-bubble">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="chat-message system">
          <div className="message-bubble">
            <div className="typing-indicator">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}

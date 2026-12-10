import { AlertCircle, Bot, Info, Loader2, User } from "lucide-react";

function formatFieldLabel(value) {
  if (!value) {
    return "N/A";
  }
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getPriorityModifier(priority) {
  const normalized = (priority || "").toLowerCase();
  if (normalized === "high") return "priority-badge--high";
  if (normalized === "medium") return "priority-badge--medium";
  return "priority-badge--low";
}

function MessageList({ messages, isLoading = false, endRef }) {
  return (
    <div
      className="message-list"
      role="log"
      aria-live="polite"
      aria-label="Conversation messages"
    >
      {messages.map((message) => {
        if (message.role === "notice") {
          return (
            <div key={message.id} className="notice-banner" role="status">
              <Info size={16} aria-hidden="true" />
              <span>{message.content}</span>
            </div>
          );
        }

        if (message.role === "error") {
          return (
            <div key={message.id} className="error-banner" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <div>
                <strong>Unable to answer</strong>
                <p className="error-banner__text">{message.content}</p>
              </div>
            </div>
          );
        }

        if (message.role === "assistant") {
          return <article key={message.id} className="message-row message-row--assistant">
            <div className="message-avatar message-avatar--assistant"><Bot size={16}/></div>
            <div className="message-bubble message-bubble--assistant">
              <div className="message-bubble__meta"><span>LibraAI • Library Assistant</span><time>{message.timestamp}</time></div>
              <p style={{whiteSpace:"pre-wrap"}}>{message.content}</p>
              {!!message.sources?.length && <details><summary>Retrieved sources</summary><ol>{message.sources.map((source,i)=><li key={i}>{source}</li>)}</ol></details>}
            </div></article>;
        }

        return (
          <article key={message.id} className="message-row message-row--user">
            <div className="message-bubble message-bubble--user">
              <div className="message-bubble__meta">
                <span className="message-bubble__sender">You</span>
                <time className="message-bubble__time">{message.timestamp}</time>
              </div>
              <p className="message-bubble__text">{message.content}</p>
            </div>
            <div className="message-avatar message-avatar--user" aria-hidden="true">
              <User size={16} />
            </div>
          </article>
        );
      })}

      {isLoading && (
        <div className="message-row message-row--assistant" role="status" aria-live="polite">
          <div className="message-avatar message-avatar--assistant" aria-hidden="true">
            <Bot size={16} />
          </div>
          <div className="message-bubble message-bubble--assistant message-bubble--loading">
            <Loader2 size={16} className="spin-icon" aria-hidden="true" />
            <span>Searching library knowledge...</span>
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}

export default MessageList;

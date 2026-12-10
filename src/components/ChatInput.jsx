import {
  Loader2,
  ArrowUp,
  Paperclip,
  Search,
  Globe,
  AudioLines,
} from "lucide-react";

import BorderGlow from "./BorderGlow";

function ChatInput({
  value,
  onChange,
  onSubmit,
  inputRef,
  isLoading = false,
  disabled = false,
  placeholder = "Ask about books or library resources...",
}) {
  const isFormDisabled = disabled || isLoading;
  const canSubmit = !isFormDisabled && value.trim().length > 0;

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (canSubmit) {
        onSubmit();
      }
    }
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();

    if (canSubmit) {
      onSubmit();
    }
  };

  return (
    <form
      className="chat-input-area"
      onSubmit={handleFormSubmit}
      aria-busy={isLoading}
    >
      <BorderGlow
        className="chat-border-glow"
        backgroundColor="#142450"
        borderRadius={28}
        glowColor="195 100 75"
        glowIntensity={2}
        glowRadius={35}
        fillOpacity={0.15}
        animated={true}
      >
        <div className="chat-input-box glass-composer">

          <label
            htmlFor="chat-message-input"
            className="sr-only"
          >
            Library question
          </label>

          <textarea
            ref={inputRef}
            id="chat-message-input"
            className="chat-input-box__textarea"
            rows={2}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              disabled
                ? "Chat input is currently disabled"
                : placeholder
            }
            disabled={isFormDisabled}
          />

          <div className="composer-toolbar">

            <div className="composer-tools">

              <span style={{color:"#bcd",fontSize:12}}>Library knowledge base · RAG</span>
            </div>

            <div className="composer-actions">

              <button
                type="submit"
                className="composer-send-btn"
                disabled={!canSubmit}
                aria-label={
                  isLoading ? "Sending message" : "Send message"
                }
              >
                {isLoading ? (
                  <Loader2 size={22} className="spin-icon" />
                ) : (
                  <ArrowUp size={24} strokeWidth={2.5} />
                )}
              </button>

            </div>
          </div>
        </div>
      </BorderGlow>
    </form>
  );
}

export default ChatInput;
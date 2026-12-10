import { useEffect, useRef, useState } from "react";

import {
  AlertCircle,
  Bot,
  Info,
  Loader2,
  User,
  Volume2,
  Square,
} from "lucide-react";

function MessageList({
  messages,
  isLoading = false,
  endRef,
}) {
  const [speakingId, setSpeakingId] = useState(null);
  const utteranceRef = useRef(null);

  const speechSupported = "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      utteranceRef.current = null;
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    if (
      speakingId &&
      !messages.some((message) => message.id === speakingId)
    ) {
      utteranceRef.current = null;
      window.speechSynthesis?.cancel();
      setSpeakingId(null);
    }
  }, [messages, speakingId]);

  const speakMessage = (message) => {
    if (!speechSupported) return;

    utteranceRef.current = null;
    window.speechSynthesis.cancel();

    if (speakingId === message.id) {
      setSpeakingId(null);
      return;
    }

    // Remove Markdown formatting for natural speech
    const cleanText = message.content
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*#_`]/g, "")
      .replace(/₹/g, " rupees ")
      .replace(/^\s*-\s+/gm, "")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();

    const preferredVoice =
  voices.find(
    (voice) =>
      voice.lang === "en-IN" &&
      voice.name.includes("Google")
  ) ||
  voices.find(
    (voice) => voice.lang === "en-IN"
  );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang;
    }

    utteranceRef.current = utterance;

    const finish = () => {
      if (utteranceRef.current === utterance) {
        utteranceRef.current = null;
        setSpeakingId(null);
      }
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    setSpeakingId(message.id);

    window.speechSynthesis.speak(utterance);
  };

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
            <div
              key={message.id}
              className="notice-banner"
              role="status"
            >
              <Info size={16} aria-hidden="true" />
              <span>{message.content}</span>
            </div>
          );
        }

        if (message.role === "error") {
          return (
            <div
              key={message.id}
              className="error-banner"
              role="alert"
            >
              <AlertCircle size={16} aria-hidden="true" />

              <div>
                <strong>Unable to answer</strong>

                <p className="error-banner__text">
                  {message.content}
                </p>
              </div>
            </div>
          );
        }

        if (message.role === "assistant") {
          const isSpeaking = speakingId === message.id;

          return (
            <article
              key={message.id}
              className="message-row message-row--assistant"
            >
              <div className="message-avatar message-avatar--assistant">
                <Bot size={16} />
              </div>

              <div className="message-bubble message-bubble--assistant">

                <div className="message-bubble__meta">
                  <span>LibraAI • Library Assistant</span>
                  <time>{message.timestamp}</time>
                </div>

                <p style={{ whiteSpace: "pre-wrap" }}>
                  {message.content}
                </p>

                {!!message.sources?.length && (
                  <details>
                    <summary>Retrieved sources</summary>

                    <ol>
                      {message.sources.map((source, i) => (
                        <li key={i}>{source}</li>
                      ))}
                    </ol>
                  </details>
                )}

                {/* Voice playback */}
                <div className="message-voice-actions">

                  <button
                    type="button"
                    className={`message-speak-btn ${
                      isSpeaking ? "message-speak-active" : ""
                    }`}
                    onClick={() => speakMessage(message)}
                    disabled={!speechSupported}
                    aria-pressed={isSpeaking}
                    aria-label={
                      isSpeaking
                        ? "Stop reading"
                        : "Read response aloud"
                    }
                    title={
                      isSpeaking
                        ? "Stop reading"
                        : "Read response aloud"
                    }
                  >
                    {isSpeaking ? (
                      <Square size={15} />
                    ) : (
                      <Volume2 size={18} />
                    )}

                    <span>
                      {isSpeaking ? "Stop" : "Read aloud"}
                    </span>
                  </button>

                </div>
              </div>
            </article>
          );
        }

        return (
          <article
            key={message.id}
            className="message-row message-row--user"
          >
            <div className="message-bubble message-bubble--user">

              <div className="message-bubble__meta">
                <span className="message-bubble__sender">
                  You
                </span>

                <time className="message-bubble__time">
                  {message.timestamp}
                </time>
              </div>

              <p className="message-bubble__text">
                {message.content}
              </p>

            </div>

            <div
              className="message-avatar message-avatar--user"
              aria-hidden="true"
            >
              <User size={16} />
            </div>
          </article>
        );
      })}

      {isLoading && (
        <div
          className="message-row message-row--assistant"
          role="status"
          aria-live="polite"
        >
          <div
            className="message-avatar message-avatar--assistant"
            aria-hidden="true"
          >
            <Bot size={16} />
          </div>

          <div className="message-bubble message-bubble--assistant message-bubble--loading">
            <Loader2
              size={16}
              className="spin-icon"
              aria-hidden="true"
            />

            <span>Searching library knowledge...</span>
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}

export default MessageList;
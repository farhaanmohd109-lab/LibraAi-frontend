import { useEffect, useRef, useState } from "react";

import {
  Loader2,
  ArrowUp,
  Mic,
  MicOff,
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
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef(null);

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  const isFormDisabled = disabled || isLoading;

  const canSubmit =
    !isFormDisabled &&
    !isListening &&
    value.trim().length > 0;

  // Clean up microphone when component unmounts
  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;

      if (recognition) {
        recognition.onresult = null;
        recognition.onend = null;
        recognition.onerror = null;
        recognition.abort();
      }
    };
  }, []);

  const stopListening = () => {
    recognitionRef.current?.stop();
  };

  const toggleMicrophone = () => {
    setVoiceError("");

    if (recognitionRef.current) {
      stopListening();
      return;
    }

    if (!SpeechRecognition) {
      setVoiceError(
        "Speech recognition is unavailable. Try Google Chrome."
      );
      return;
    }

    // Stop any existing AI voice playback
    window.speechSynthesis?.cancel();

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    const originalText = value.trim();

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ");

      onChange(
        originalText
          ? `${originalText} ${transcript}`
          : transcript
      );
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        setVoiceError(
          event.error === "not-allowed"
            ? "Please allow microphone access."
            : `Voice recognition error: ${event.error}`
        );
      }

      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      inputRef.current?.focus();
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setVoiceError("Unable to start microphone.");
    }
  };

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
            onChange={(event) =>
              onChange(event.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? "Listening to your question..."
                : disabled
                ? "Chat input is currently disabled"
                : placeholder
            }
            disabled={isFormDisabled || isListening}
          />

          {voiceError && (
            <div className="voice-error" role="alert">
              {voiceError}
            </div>
          )}

          <div className="composer-toolbar">

            <div className="composer-tools">

              {isListening ? (
                <span
                  className="voice-listening-label"
                  role="status"
                >
                  <span className="voice-listening-dot" />
                  Listening...
                </span>
              ) : (
                <span
                  style={{
                    color: "#bcd",
                    fontSize: 12,
                  }}
                >
                  Library knowledge base · RAG
                </span>
              )}

            </div>

            <div className="composer-actions">

              {/* Microphone button */}
              <button
                type="button"
                className={`voice-mic-btn ${
                  isListening ? "voice-mic-active" : ""
                }`}
                onClick={toggleMicrophone}
                disabled={isFormDisabled}
                aria-pressed={isListening}
                aria-label={
                  isListening
                    ? "Stop listening"
                    : "Speak your question"
                }
                title={
                  isListening
                    ? "Stop listening"
                    : "Speak your question"
                }
              >
                {isListening ? (
                  <MicOff size={21} />
                ) : (
                  <Mic size={21} />
                )}
              </button>

              {/* Send button */}
              <button
                type="submit"
                className="composer-send-btn"
                disabled={!canSubmit}
                aria-label={
                  isLoading
                    ? "Sending message"
                    : "Send message"
                }
              >
                {isLoading ? (
                  <Loader2
                    size={22}
                    className="spin-icon"
                  />
                ) : (
                  <ArrowUp
                    size={24}
                    strokeWidth={2.5}
                  />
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
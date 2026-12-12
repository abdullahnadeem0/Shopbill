import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

/**
 * VoiceInput — input + mic button
 * Click mic → speak → text fills the input automatically
 */
export default function VoiceInput({
  value,
  onChange,
  placeholder,
  type = 'text',
  label,
  multiline = false,
}) {
  const { settings } = useApp();
  const isUr = settings.language === 'ur';
  const [listening, setListening] = useState(false);
  const [supported] = useState(
    () => 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
  );
  const recognitionRef = useRef(null);

  const startListening = () => {
    if (!supported) {
      alert(
        isUr
          ? 'آپ کے براؤزر میں وائس انپٹ دستیاب نہیں۔ Chrome استعمال کریں۔'
          : 'Voice input not supported in this browser. Try Chrome.'
      );
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = isUr ? 'ur-PK' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onChange((value ? value + ' ' : '') + transcript);
    };
    recognition.onerror = (e) => {
      console.warn('Speech error:', e.error);
      setListening(false);
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const toggle = () => (listening ? stopListening() : startListening());

  return (
    <label className="field voice-field">
      {label && <span className="field-label">{label}</span>}
      <div className={`input-wrap ${listening ? 'listening' : ''}`}>
        {multiline ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={3}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
        )}

        <button
          type="button"
          className={`mic-btn ${listening ? 'active' : ''}`}
          onClick={toggle}
          aria-label={listening ? 'Stop listening' : 'Voice input'}
          title={isUr ? 'وائس انپٹ' : 'Voice input'}
          disabled={!supported}
        >
          {listening ? (
            /* Stop / pulsing square */
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
          ) : (
            /* Mic */
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          )}
        </button>
      </div>
    </label>
  );
}
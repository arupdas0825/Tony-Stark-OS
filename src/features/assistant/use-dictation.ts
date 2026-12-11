import { useEffect, useRef, useState } from "react";

interface RecognitionSession {
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
}

function recognitionApi() {
  const browser = window as Window & {
    SpeechRecognition?: new () => RecognitionSession;
    webkitSpeechRecognition?: new () => RecognitionSession;
  };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

export function useDictation(language: string, onTranscript: (text: string) => void) {
  const current = useRef<RecognitionSession | null>(null);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => () => {
    const session = current.current;
    if (session) {
      session.onend = session.onresult = session.onerror = null;
      session.abort();
    }
  }, []);
  function toggle() {
    if (current.current) {
      current.current.stop();
      return;
    }
    const Api = recognitionApi();
    if (!Api) {
      setNotice("This browser does not support dictation. Type your message below.");
      return;
    }
    const session = new Api();
    current.current = session;
    session.lang = ({ bn: "bn-IN", hi: "hi-IN", en: "en-IN" })[language] ?? language;
    session.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onTranscript(transcript);
    };
    session.onerror = (event) => setNotice(`Dictation stopped (${event.error}). You can still type.`);
    session.onend = () => { current.current = null; setListening(false); };
    try {
      session.start();
      setListening(true);
      setNotice("");
    } catch {
      current.current = null;
      setNotice("Dictation could not start. Check your microphone permissions.");
    }
  }
  return { listening, notice, toggle };
}

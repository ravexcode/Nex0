"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

// TypeScript's DOM lib has the result types but not SpeechRecognition itself.
interface RecognitionResultEvent extends Event {
  readonly results: SpeechRecognitionResultList;
}

interface RecognitionErrorEvent extends Event {
  readonly error: string;
}

interface Recognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: ((event: Event) => void) | null;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: ((event: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionConstructor = new () => Recognition;

type RecognitionWindow = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};

/** "starting" covers the permission prompt: the microphone is not open yet. */
type DictationStatus = "idle" | "starting" | "listening" | "stopped";

const getRecognition = () => {
  const w = window as RecognitionWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const subscribeNever = () => () => {};
const getSupported = () => !!getRecognition();
const getServerSupported = () => false;

const GENERIC_ERROR = "Dictation stopped unexpectedly. Try again.";

const errorMessages: Record<string, string> = {
  "not-allowed": "Allow microphone access to dictate.",
  "service-not-allowed": "Speech recognition is blocked in this browser.",
  "no-speech": "No speech detected.",
  "audio-capture": "No microphone found.",
  network: "The browser's speech service is unavailable.",
  "language-not-supported": "Dictation does not support your browser's language.",
};

/** Languages written without spaces between words. */
const UNSPACED = /^(ja|zh|yue|cmn|th|lo|km|my)\b/i;

/** Rebuilds the whole transcript, so an interim result is replaced and never repeated. */
function readTranscript(results: SpeechRecognitionResultList, separator: string, cumulative: boolean) {
  const parts: string[] = [];
  for (let i = 0; i < results.length; i++) {
    const text = results[i][0]?.transcript.trim();
    if (!text) continue;
    const previous = parts.at(-1);
    // Android Chrome lists each longer version of a phrase as a new result.
    if (cumulative && previous && text.toLowerCase().startsWith(previous.toLowerCase())) {
      parts[parts.length - 1] = text;
    } else {
      parts.push(text);
    }
  }
  return parts.join(separator);
}

function release(recognition: Recognition) {
  recognition.onstart = null;
  recognition.onresult = null;
  recognition.onerror = null;
  recognition.onend = null;
  recognition.abort();
}

interface SpeechToTextOptions {
  /** Current text of the controlled field. */
  value: string;
  /** Receives the field's full text: what was there at the start plus the transcript. */
  onChange: (value: string) => void;
  onError?: (message: string) => void;
  /** Turning this off ends dictation. */
  enabled: boolean;
}

/**
 * Dictation into a controlled text field through the browser's Web Speech API.
 * Any change to `value` that dictation did not make (typing, sending, clearing)
 * ends it, so a late result cannot overwrite the field.
 */
export function useSpeechToText({ value, onChange, onError, enabled }: SpeechToTextOptions) {
  const supported = useSyncExternalStore(subscribeNever, getSupported, getServerSupported);
  const [status, setStatus] = useState<DictationStatus>("idle");
  const recognitionRef = useRef<Recognition | null>(null);
  const writtenRef = useRef(value);
  const callbacksRef = useRef({ onChange, onError });

  useLayoutEffect(() => {
    callbacksRef.current = { onChange, onError };
  }, [onChange, onError]);

  /** Ends dictation now and drops any result still on its way. */
  const cancel = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognitionRef.current = null;
    release(recognition);
    setStatus("stopped");
  }, []);

  /** Ends dictation but still accepts the final result for words already spoken. */
  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setStatus("stopped");
  }, []);

  const start = () => {
    const RecognitionClass = getRecognition();
    if (!RecognitionClass || !enabled) return;
    if (recognitionRef.current) release(recognitionRef.current);

    const recognition = new RecognitionClass();
    const lang = navigator.language || "en-US";
    const separator = UNSPACED.test(lang) ? "" : " ";
    const cumulative = /android/i.test(navigator.userAgent);
    const prefix = value && !/\s$/.test(value) ? value + separator : value;
    let heard = false;

    const finish = (next: DictationStatus) => {
      recognitionRef.current = null;
      release(recognition);
      setStatus(next);
    };

    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    // Keep "stopped" if the user already pressed stop during the permission prompt.
    recognition.onstart = () => setStatus((s) => (s === "starting" ? "listening" : s));
    recognition.onresult = (event) => {
      const transcript = readTranscript(event.results, separator, cumulative);
      if (!transcript && !heard) return;
      heard = true;
      const next = transcript ? prefix + transcript : value;
      writtenRef.current = next;
      callbacksRef.current.onChange(next);
    };
    recognition.onerror = ({ error }) => {
      // Silence after some speech is a normal ending, not a failure.
      const quiet = error === "aborted" || (error === "no-speech" && heard);
      finish(quiet ? "stopped" : "idle");
      if (!quiet) callbacksRef.current.onError?.(errorMessages[error] ?? GENERIC_ERROR);
    };
    // Browsers also end on their own after a silence.
    recognition.onend = () => finish("stopped");

    writtenRef.current = value;
    recognitionRef.current = recognition;
    setStatus("starting");
    try {
      recognition.start();
    } catch {
      finish("idle");
      callbacksRef.current.onError?.(GENERIC_ERROR);
    }
  };

  // A layout effect runs in the same task as the commit, so no speech result
  // can arrive between the outside change and this check.
  useLayoutEffect(() => {
    if (!enabled || value !== writtenRef.current) cancel();
  }, [value, enabled, cancel]);

  useEffect(
    () => () => {
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (recognition) release(recognition);
    },
    []
  );

  return {
    supported,
    status,
    /** Dictation is on, or waiting for the microphone permission. */
    active: status === "starting" || status === "listening",
    start,
    stop,
    cancel,
  };
}

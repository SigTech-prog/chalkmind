import type { LanguageCode } from '../types';
import { getLanguage } from './languages';

let currentAudio: HTMLAudioElement | null = null;
let currentCancelToken = 0;

export function stopAllSpeech() {
  currentCancelToken += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

export function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2')
    .replace(/\\sqrt\{([^}]+)\}/g, 'square root of $1')
    .replace(/\\cdot/g, ' times ')
    .replace(/\\times/g, ' times ')
    .replace(/\\theta/g, 'theta')
    .replace(/\\pi/g, 'pi')
    .replace(/\\Delta/g, 'delta ')
    .replace(/\\to/g, ' approaches ')
    .replace(/\\lim/g, 'limit')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/[`#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pickVoiceForLocale(locale: string): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return undefined;
  const langPrefix = locale.split('-')[0].toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && /natural|google|samantha|enhanced/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
    voices[0]
  );
}

export async function speakText(options: {
  text: string;
  language: LanguageCode;
  rate?: number;
  enabled?: boolean;
  useOpenAITts?: boolean;
  openaiApiKey?: string;
  openaiVoice?: string;
  onStart?: () => void;
  onEnd?: () => void;
}): Promise<void> {
  const { text, language, rate = 1, enabled = true, useOpenAITts, openaiApiKey, openaiVoice, onStart, onEnd } = options;
  stopAllSpeech();
  const token = currentCancelToken;
  const cleaned = cleanTextForSpeech(text);

  if (!enabled || !cleaned) {
    // Wait proportional reading time so synced board beats feel natural even when muted
    const waitMs = Math.max(1200, Math.min(5200, cleaned.length * (45 / Math.max(0.5, rate))));
    onStart?.();
    await new Promise<void>((resolve) => setTimeout(resolve, waitMs));
    if (token === currentCancelToken) onEnd?.();
    return;
  }

  // Optional OpenAI neural TTS
  if (useOpenAITts && openaiApiKey) {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned, voice: openaiVoice || 'alloy', apiKey: openaiApiKey }),
      });
      if (token !== currentCancelToken) return;
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        await new Promise<void>((resolve) => {
          const audio = new Audio(url);
          audio.playbackRate = rate;
          currentAudio = audio;
          audio.onplay = () => onStart?.();
          audio.onended = () => {
            URL.revokeObjectURL(url);
            if (currentAudio === audio) currentAudio = null;
            onEnd?.();
            resolve();
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            if (currentAudio === audio) currentAudio = null;
            resolve();
          };
          audio.play().catch(() => resolve());
        });
        return;
      }
    } catch {
      // Fallback to browser Web Speech API
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    await new Promise<void>((resolve) => setTimeout(resolve, Math.min(4000, cleaned.length * 40)));
    if (token === currentCancelToken) onEnd?.();
    return;
  }

  const locale = getLanguage(language).locale;

  await new Promise<void>((resolve) => {
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = locale;
    utterance.rate = Math.max(0.6, Math.min(2, rate));
    utterance.pitch = 1.02;
    const voice = pickVoiceForLocale(locale);
    if (voice) utterance.voice = voice;

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      if (token === currentCancelToken) onEnd?.();
      resolve();
    };

    // Safety timeout in case Android WebView speechSynthesis never fires onend
    const safetyTimer = setTimeout(done, Math.max(4000, Math.min(18000, cleaned.length * 140)));

    utterance.onstart = () => {
      if (token === currentCancelToken) onStart?.();
    };
    utterance.onend = () => {
      clearTimeout(safetyTimer);
      done();
    };
    utterance.onerror = () => {
      clearTimeout(safetyTimer);
      done();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      clearTimeout(safetyTimer);
      done();
    }
  });
}

export interface SpeechRecognitionHandle {
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export function startSpeechRecognition(options: {
  language: LanguageCode;
  onResult: (transcript: string, isFinal: boolean) => void;
  onError?: (msg: string) => void;
  onEnd?: () => void;
}): SpeechRecognitionHandle | null {
  if (!isSpeechRecognitionSupported()) {
    options.onError?.('Voice input is not supported in this browser.');
    return null;
  }
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = new SR();
  recognition.lang = getLanguage(options.language).locale;
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onresult = (event: any) => {
    let transcript = '';
    let isFinal = false;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    options.onResult(transcript.trim(), isFinal);
  };
  recognition.onerror = (event: any) => {
    options.onError?.(event?.error || 'Microphone error');
  };
  recognition.onend = () => {
    options.onEnd?.();
  };

  try {
    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch (err: any) {
    options.onError?.(err?.message || 'Could not start microphone');
    return null;
  }
}

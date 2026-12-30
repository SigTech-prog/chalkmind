import type { LanguageCode } from '../types';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  native: string;
  flag: string;
  locale: string;
  greeting: string;
  raiseHandAck: string;
  resumeLabel: string;
  switchNote: string;
  thinkingLabel: string;
  modeLabels: {
    topic: string;
    homework: string;
  };
  placeholderAsk: string;
}

export const LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    name: 'English',
    native: 'English',
    flag: '🇺🇸',
    locale: 'en-US',
    greeting: "Let's walk through this together on the board.",
    raiseHandAck: 'Good question — let me pause right there and clarify!',
    resumeLabel: 'Resume Lesson',
    switchNote: 'Switched to English! I will explain and write on the board in English from here.',
    thinkingLabel: 'Sketching the next step…',
    modeLabels: { topic: 'Topic Mode', homework: 'Homework Mode' },
    placeholderAsk: 'Interrupt, ask "why?", or try the next step…',
  },
];

export function getLanguage(code: LanguageCode): LanguageInfo {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

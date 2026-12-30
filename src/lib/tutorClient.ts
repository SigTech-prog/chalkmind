import type {
  AttachmentItem,
  BoardPage,
  ChatMessage,
} from '../types';

export interface TutorApiResponse {
  lessonTitle: string;
  subject: string;
  beats: { id: string; spoken: string; elements: any[]; newPage?: boolean; pageTitle?: string }[];
  suggestedFollowUps: string[];
  checkQuestion?: { prompt: string; options?: string[]; answerIndex?: number; explanation?: string; hint?: string } | null;
  nextHintLevel?: number;
  isDemo: boolean;
}
import { buildDemoResponse, DEMO_LESSONS, type DemoLessonTemplate } from './demoLessons';

export function summarizeBoard(pages: BoardPage[]): string {
  return pages
    .map((p, i) => {
      const lines = p.elements.map((el) => {
        if (el.type === 'title') return `# ${el.text}`;
        if (el.type === 'text') return el.text;
        if (el.type === 'equation') return `Equation: ${el.latex} (${el.label || ''})`;
        if (el.type === 'step') return `Step ${el.number}: ${el.title} ${el.latex || ''} ${el.text || ''}`;
        if (el.type === 'callout') return `[${el.tone}] ${el.title}: ${el.text}`;
        return '';
      });
      return `--- Page ${i + 1}: ${p.title} ---\n${lines.join('\n')}`;
    })
    .join('\n\n')
    .slice(0, 6000);
}

export function checkServerHealth(): Promise<{ hasGemini: boolean }> {
  return fetch('/api/health')
    .then((res) => res.json())
    .then((data) => ({ hasGemini: Boolean(data.hasGemini) }))
    .catch(() => ({ hasGemini: false }));
}

export function resolveEffectiveProvider(
  settings: { provider: 'gemini' | 'demo'; geminiApiKey: string; geminiModel: string },
  serverHealth: { hasGemini: boolean },
): 'gemini' | 'demo' {
  if (settings.provider === 'demo') return 'demo';
  if (settings.provider === 'gemini' && (settings.geminiApiKey.trim() || serverHealth.hasGemini)) return 'gemini';
  return 'demo';
}

export async function requestTutorTurn(params: {
  settings: { provider: 'gemini' | 'demo'; geminiApiKey: string; geminiModel: string };
  serverHealth: { hasGemini: boolean };
  mode: 'topic' | 'homework';
  subject: string;
  prompt: string;
  history: ChatMessage[];
  attachments: AttachmentItem[];
  pages: BoardPage[];
  isInterrupt?: boolean;
  interruptedContext?: string;
  hintLevel?: number;
  activeTitle?: string;
}): Promise<TutorApiResponse> {
  const provider = resolveEffectiveProvider(params.settings, params.serverHealth);

  if (provider === 'demo') {
    await new Promise((r) => setTimeout(r, 450));
    return buildDemoResponse({
      prompt: params.prompt,
      mode: params.mode,
      isInterrupt: params.isInterrupt,
      hintLevel: params.hintLevel,
      activeTitle: params.activeTitle,
      hasAttachments: params.attachments.length > 0,
    });
  }

  const messages = [
    ...params.history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: params.prompt },
  ];

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: 'gemini',
      apiKey: params.settings.geminiApiKey.trim() || undefined,
      model: params.settings.geminiModel || 'gemini-2.5-flash',
      mode: params.mode,
      language: 'en',
      subject: params.subject || 'General',
      messages,
      attachments: params.attachments,
      boardSummary: summarizeBoard(params.pages),
      isInterrupt: Boolean(params.isInterrupt),
      interruptedContext: params.interruptedContext || '',
      hintLevel: params.hintLevel || 1,
    }),
  });

  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'AI tutor request failed');
  }

  const data = json.data || {};
  const beats = Array.isArray(data.beats)
    ? data.beats.map((b: any, i: number) => ({
        id: `ai_${Date.now()}_${i}`,
        spoken: String(b?.spoken || ''),
        elements: Array.isArray(b?.elements) ? b.elements : [],
        newPage: Boolean(b?.newPage),
        pageTitle: b?.pageTitle,
      }))
    : [
        {
          id: `ai_${Date.now()}_0`,
          spoken: String(data.spoken || 'Let us continue on the whiteboard.'),
          elements: Array.isArray(data.elements) ? data.elements : [],
        },
      ];

  return {
    lessonTitle: String(data.lessonTitle || params.activeTitle || params.prompt.slice(0, 48)),
    subject: String(data.subject || 'General'),
    beats,
    suggestedFollowUps: Array.isArray(data.suggestedFollowUps) ? data.suggestedFollowUps.slice(0, 4) : [],
    checkQuestion: data.checkQuestion?.prompt ? data.checkQuestion : null,
    nextHintLevel: typeof data.nextHintLevel === 'number' ? data.nextHintLevel : params.hintLevel,
    isDemo: false,
  };
}

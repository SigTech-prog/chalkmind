import type {
  AttachmentItem,
  BoardPage,
  ChatMessage,
  LanguageCode,
  LessonMode,
  RecapData,
  UserSettings,
} from '../types';
import { buildDemoResponse, DEMO_LESSONS, type TutorApiResponse } from './demoLessons';

export function summarizeBoard(pages: BoardPage[]): string {
  return pages
    .map((p, i) => {
      const lines = p.elements.map((el) => {
        if (el.type === 'title') return `# ${el.text}`;
        if (el.type === 'text') return el.text;
        if (el.type === 'equation') return `Equation: ${el.latex} (${el.label || ''})`;
        if (el.type === 'step') return `Step ${el.number}: ${el.title} ${el.latex || ''} ${el.text || ''}`;
        if (el.type === 'callout') return `[${el.tone}] ${el.title}: ${el.text}`;
        if (el.type === 'graph') return `Graph "${el.title}": ${el.functions.map((f) => f.expr).join(', ')}`;
        if (el.type === 'diagram') return `Diagram (${el.diagramType}): ${el.title || ''}`;
        if (el.type === 'image') return `Image: ${el.title || el.caption || el.alt || ''}`;
        if (el.type === 'table') return `Table "${el.title || ''}": ${el.headers.join(' | ')}`;
        return '';
      });
      return `--- Page ${i + 1}: ${p.title} ---\n${lines.join('\n')}`;
    })
    .join('\n\n')
    .slice(0, 6000);
}

export async function checkServerHealth(): Promise<{ hasGemini: boolean; hasOpenAI: boolean; hasClaude: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { hasGemini: false, hasOpenAI: false, hasClaude: false };
    const data = await res.json();
    return {
      hasGemini: Boolean(data.hasGemini),
      hasOpenAI: Boolean(data.hasOpenAI),
      hasClaude: Boolean(data.hasClaude),
    };
  } catch {
    return { hasGemini: false, hasOpenAI: false, hasClaude: false };
  }
}

export function resolveEffectiveProvider(
  settings: UserSettings,
  serverHealth: { hasGemini: boolean; hasOpenAI: boolean; hasClaude: boolean }
): 'gemini' | 'openai' | 'claude' | 'demo' {
  if (settings.provider === 'demo') return 'demo';
  if (settings.provider === 'gemini' && (settings.geminiApiKey.trim() || serverHealth.hasGemini)) return 'gemini';
  if (settings.provider === 'openai' && (settings.openaiApiKey.trim() || serverHealth.hasOpenAI)) return 'openai';
  if (settings.provider === 'claude' && (settings.claudeApiKey.trim() || serverHealth.hasClaude)) return 'claude';
  // Auto-detect if user pasted any key
  if (settings.geminiApiKey.trim() || serverHealth.hasGemini) return 'gemini';
  if (settings.openaiApiKey.trim() || serverHealth.hasOpenAI) return 'openai';
  if (settings.claudeApiKey.trim() || serverHealth.hasClaude) return 'claude';
  return 'demo';
}

export async function requestTutorTurn(params: {
  settings: UserSettings;
  serverHealth: { hasGemini: boolean; hasOpenAI: boolean; hasClaude: boolean };
  mode: LessonMode;
  language: LanguageCode;
  subject?: string;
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
      language: params.language,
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

  const apiKey =
    provider === 'openai'
      ? params.settings.openaiApiKey.trim()
      : provider === 'claude'
      ? params.settings.claudeApiKey.trim()
      : params.settings.geminiApiKey.trim();
  const model =
    provider === 'openai'
      ? params.settings.openaiModel
      : provider === 'claude'
      ? params.settings.claudeModel
      : params.settings.geminiModel;

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider,
      apiKey: apiKey || undefined,
      model,
      mode: params.mode,
      language: params.language,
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
    subject: String(data.subject || params.subject || 'General'),
    beats,
    suggestedFollowUps: Array.isArray(data.suggestedFollowUps) ? data.suggestedFollowUps.slice(0, 4) : [],
    checkQuestion: data.checkQuestion?.prompt ? data.checkQuestion : null,
    nextHintLevel: typeof data.nextHintLevel === 'number' ? data.nextHintLevel : params.hintLevel,
    isDemo: false,
  };
}

export async function requestLessonRecap(params: {
  settings: UserSettings;
  serverHealth: { hasGemini: boolean; hasOpenAI: boolean; hasClaude: boolean };
  lessonTitle: string;
  language: LanguageCode;
  pages: BoardPage[];
  messages: ChatMessage[];
  isDemo: boolean;
}): Promise<RecapData> {
  // Check matching rich demo recap first when running demo mode
  const provider = resolveEffectiveProvider(params.settings, params.serverHealth);
  if (params.isDemo || provider === 'demo') {
    const matchedDemo = DEMO_LESSONS.find(
      (d) => d.title.toLowerCase() === params.lessonTitle.toLowerCase()
    );
    if (matchedDemo) return matchedDemo.recap;

    const equations = params.pages
      .flatMap((p) => p.elements)
      .filter((e) => e.type === 'equation')
      .map((e: any) => ({ name: e.label || 'Formula', latex: e.latex }));

    const traps = params.pages
      .flatMap((p) => p.elements)
      .filter((e) => e.type === 'callout' && e.tone === 'trap')
      .map((e: any) => `${e.title}: ${e.text}`);

    return {
      title: `${params.lessonTitle} — Recap`,
      summary: `Quick review generated from your interactive whiteboard session on "${params.lessonTitle}" with ${params.messages.length} dialogue turns across ${params.pages.length} board page(s).`,
      keyTakeaways: [
        'Re-derive the key steps from memory without looking at the board.',
        'Watch carefully for the highlighted trap callouts before an exam.',
        'Connect an API key in Settings for custom AI-authored recall quizzes on any lesson.',
      ],
      formulas: equations.slice(0, 5),
      commonTraps: traps.length ? traps : ['Skipping units, signs, or sanity checks at edge cases.'],
      quiz: [
        {
          id: 'gen_q1',
          type: 'short',
          prompt: `Without looking back at the board, explain the single core idea of "${params.lessonTitle}" in two sentences.`,
          sampleAnswer: 'Focus on the visual intuition first, then connect it to the formula or diagram you practiced.',
          explanation: 'Active recall strengthens memory far more than passively re-reading notes.',
        },
        {
          id: 'gen_q2',
          type: 'mcq',
          prompt: 'Which study move builds the strongest retention right after a whiteboard lesson?',
          options: [
            'Closing the tab immediately',
            'Testing yourself with an active-recall quiz',
            'Highlighting everything in yellow',
            'Reading the solution without trying',
          ],
          answerIndex: 1,
          explanation: 'Active recall forces your brain to retrieve the steps, cementing them long-term.',
        },
      ],
    };
  }

  const apiKey =
    provider === 'openai'
      ? params.settings.openaiApiKey.trim()
      : provider === 'claude'
      ? params.settings.claudeApiKey.trim()
      : params.settings.geminiApiKey.trim();
  const model =
    provider === 'openai'
      ? params.settings.openaiModel
      : provider === 'claude'
      ? params.settings.claudeModel
      : params.settings.geminiModel;

  const res = await fetch('/api/recap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider,
      apiKey: apiKey || undefined,
      model,
      language: params.language,
      lessonTitle: params.lessonTitle,
      boardSummary: summarizeBoard(params.pages),
      transcript: params.messages.map((m) => `${m.role}: ${m.content}`).join('\n').slice(0, 8000),
    }),
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || 'Could not generate recap');
  }
  return json.data as RecapData;
}

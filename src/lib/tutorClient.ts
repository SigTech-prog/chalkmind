import type {
  AttachmentItem,
  BoardPage,
  ChatMessage,
} from '../types';
import { buildDemoResponse } from './demoLessons';
import { buildTutorSystemPrompt, normalizeGeminiModel, FALLBACK_GEMINI_MODEL } from './tutorPrompt.js';

export interface TutorApiResponse {
  lessonTitle: string;
  subject: string;
  beats: { id: string; spoken: string; elements: any[]; newPage?: boolean; pageTitle?: string }[];
  suggestedFollowUps: string[];
  checkQuestion?: { prompt: string; options?: string[]; answerIndex?: number; explanation?: string; hint?: string } | null;
  nextHintLevel?: number;
  isDemo: boolean;
}

const ALLOWED_ELEMENT_TYPES = new Set(['title', 'text', 'equation', 'step', 'callout']);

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

function isJsonResponse(res: Response): boolean {
  return (res.headers.get('content-type') || '').includes('application/json');
}

export async function checkServerHealth(): Promise<{ hasGemini: boolean }> {
  // GitHub Pages (and any static host) has no /api server — don't even try,
  // otherwise we fetch an HTML error page and try to parse it as JSON.
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    return { hasGemini: false };
  }
  try {
    const res = await fetch('/api/health');
    if (!res.ok || !isJsonResponse(res)) return { hasGemini: false };
    const data = await res.json();
    return { hasGemini: Boolean(data.hasGemini) };
  } catch {
    return { hasGemini: false };
  }
}

export function resolveEffectiveProvider(
  settings: { provider?: string; geminiApiKey?: string; geminiModel?: string },
  serverHealth: { hasGemini: boolean },
): 'gemini' | 'demo' {
  if (settings?.provider === 'demo') return 'demo';
  // Old persisted settings from the pre-simplification build may carry other
  // providers ('openai'/'claude') or missing fields — treat them defensively.
  if ((settings?.geminiApiKey || '').trim() || serverHealth?.hasGemini) return 'gemini';
  return 'demo';
}

function extractJsonObject(raw: string): any {
  const trimmed = (raw || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) return JSON.parse(candidate.slice(start, end + 1));
    throw new Error('Model did not return valid JSON');
  }
}

function normalizeTutorData(
  data: any,
  params: { prompt: string; subject?: string; activeTitle?: string; hintLevel?: number },
): TutorApiResponse {
  const safeElements = (els: any[]) =>
    (Array.isArray(els) ? els : []).filter((el) => el && ALLOWED_ELEMENT_TYPES.has(el.type));

  const beats = Array.isArray(data?.beats)
    ? data.beats.map((b: any, i: number) => ({
        id: `ai_${Date.now()}_${i}`,
        spoken: String(b?.spoken || ''),
        elements: safeElements(b?.elements),
        newPage: Boolean(b?.newPage),
        pageTitle: b?.pageTitle,
      }))
    : [
        {
          id: `ai_${Date.now()}_0`,
          spoken: String(data?.spoken || 'Let us continue on the whiteboard.'),
          elements: safeElements(data?.elements),
        },
      ];

  return {
    lessonTitle: String(data?.lessonTitle || params.activeTitle || params.prompt.slice(0, 48)),
    subject: String(data?.subject || params.subject || 'General'),
    beats,
    suggestedFollowUps: Array.isArray(data?.suggestedFollowUps) ? data.suggestedFollowUps.slice(0, 4) : [],
    checkQuestion: data?.checkQuestion?.prompt ? data.checkQuestion : null,
    nextHintLevel: typeof data?.nextHintLevel === 'number' ? data.nextHintLevel : params.hintLevel,
    isDemo: false,
  };
}

/** Call Gemini straight from the browser (used on GitHub Pages, where there is no server proxy). */
async function callGeminiDirect(params: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: ChatMessage[];
  attachments: AttachmentItem[];
}): Promise<any> {
  const contents: { role: string; parts: any[] }[] = params.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const lastUser = contents[contents.length - 1];
  if (lastUser && lastUser.role === 'user' && params.attachments?.length) {
    for (const att of params.attachments) {
      if (att.dataUrl && att.type?.startsWith('image/')) {
        const match = att.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          lastUser.parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
        }
      } else if (att.extractedText) {
        lastUser.parts.push({ text: `\n\n[Attached file: ${att.name}]\n${att.extractedText.slice(0, 14000)}` });
      }
    }
  }

  // If the chosen model has been retired (404 "no longer available"), retry
  // once with the current fallback model instead of failing the lesson.
  const candidates = [...new Set([params.model, FALLBACK_GEMINI_MODEL])];
  let response: Response | null = null;
  let lastErrText = '';
  for (const candidate of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidate)}:generateContent?key=${encodeURIComponent(params.apiKey)}`;
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: params.systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.55, maxOutputTokens: 4096, responseMimeType: 'application/json' },
      }),
    });
    if (response.ok) break;
    lastErrText = await response.text().catch(() => '');
    const modelGone =
      response.status === 404 || /no longer available|NOT_FOUND/i.test(lastErrText);
    if (!modelGone) break;
  }

  if (!response || !response.ok) {
    throw new Error(`Gemini API error (${response?.status ?? 'network'}): ${lastErrText.slice(0, 300)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
  return extractJsonObject(text);
}

export async function requestTutorTurn(params: {
  settings: { provider?: string; geminiApiKey?: string; geminiModel?: string };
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
  const apiKey = (params.settings?.geminiApiKey || '').trim();
  // Remaps retired models persisted by older builds (gemini-2.5-flash -> gemini-3.5-flash-lite)
  const model = normalizeGeminiModel(params.settings?.geminiModel);
  const provider = resolveEffectiveProvider(params.settings, params.serverHealth);

  const demoResponse = () =>
    buildDemoResponse({
      prompt: params.prompt,
      mode: params.mode,
      isInterrupt: params.isInterrupt,
      hintLevel: params.hintLevel,
      activeTitle: params.activeTitle,
      hasAttachments: params.attachments.length > 0,
    });

  if (provider === 'demo') {
    await new Promise((r) => setTimeout(r, 450));
    return demoResponse();
  }

  const messages: ChatMessage[] = [
    ...params.history.slice(-10),
    { id: 'pending', role: 'user', content: params.prompt, timestamp: Date.now() },
  ];

  const boardSummary = summarizeBoard(params.pages);
  const isGithubPages =
    typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');

  // 1) Server proxy (Render / local dev). Skipped on GitHub Pages, which has no server —
  //    there /api/chat returns an HTML 404 page, hence the old "Unexpected token '<'" error.
  if (!isGithubPages) {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'gemini',
          apiKey: apiKey || undefined,
          model,
          mode: params.mode,
          language: 'en',
          subject: params.subject || 'General',
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
          attachments: params.attachments,
          boardSummary,
          isInterrupt: Boolean(params.isInterrupt),
          interruptedContext: params.interruptedContext || '',
          hintLevel: params.hintLevel || 1,
        }),
      });
      if (!isJsonResponse(res)) {
        throw new Error(`Tutor server unavailable (HTTP ${res.status})`);
      }
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'AI tutor request failed');
      }
      return normalizeTutorData(json.data || {}, params);
    } catch (err) {
      console.warn('[chalkmind] /api/chat unavailable, trying direct Gemini / demo fallback:', err);
      // fall through to direct Gemini (if a key is set) or demo mode below
    }
  }

  // 2) Direct Gemini from the browser, using the user's own key (GitHub Pages path).
  if (apiKey) {
    const systemPrompt = buildTutorSystemPrompt({
      mode: params.mode,
      language: 'en',
      subject: params.subject || 'General',
      isInterrupt: Boolean(params.isInterrupt),
      interruptedContext: params.interruptedContext || '',
      hintLevel: params.hintLevel || 1,
      boardSummary,
    });
    const data = await callGeminiDirect({
      apiKey,
      model,
      systemPrompt,
      messages,
      attachments: params.attachments,
    });
    return normalizeTutorData(data, params);
  }

  // 3) No server and no key (e.g. GitHub Pages without a key): demo lessons, never an HTML-as-JSON error.
  await new Promise((r) => setTimeout(r, 450));
  return demoResponse();
}

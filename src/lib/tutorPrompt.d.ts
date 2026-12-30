export declare const DEFAULT_GEMINI_MODEL: string;
export declare const FALLBACK_GEMINI_MODEL: string;
export declare function normalizeGeminiModel(model?: string | null): string;
export declare function buildTutorSystemPrompt(params: {
  mode?: string;
  language?: string;
  subject?: string;
  isInterrupt?: boolean;
  interruptedContext?: string;
  hintLevel?: number;
  boardSummary?: string;
}): string;

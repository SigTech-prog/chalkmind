// Shared with the browser client (src/lib/tutorPrompt.js) so the direct-from-browser
// Gemini fallback on GitHub Pages uses exactly the same tutor instructions as the server.
export {
  buildTutorSystemPrompt,
  normalizeGeminiModel,
  DEFAULT_GEMINI_MODEL,
  FALLBACK_GEMINI_MODEL,
} from '../src/lib/tutorPrompt.js';

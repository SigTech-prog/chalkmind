import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildTutorSystemPrompt, normalizeGeminiModel, FALLBACK_GEMINI_MODEL } from './prompts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '25mb' }));

function extractJsonObject(raw) {
  if (!raw || typeof raw !== 'string') throw new Error('Empty model response');
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error('Model did not return valid JSON');
  }
}

async function callGemini(args) {
  // Retired models (e.g. gemini-2.5-flash, gone 2026-12-01) are remapped to the
  // current default; if the chosen model 404s as unavailable, retry once with
  // the fallback model instead of failing the lesson.
  const primary = normalizeGeminiModel(args.model);
  const candidates = [...new Set([primary, FALLBACK_GEMINI_MODEL])];
  let lastErr;
  for (const candidate of candidates) {
    try {
      return await callGeminiOnce({ ...args, model: candidate });
    } catch (err) {
      lastErr = err;
      const msg = err?.message || '';
      const modelGone = msg.includes('(404)') || /no longer available|NOT_FOUND/i.test(msg);
      if (!modelGone) throw err;
    }
  }
  throw lastErr;
}

async function callGeminiOnce({ apiKey, model, systemPrompt, messages, attachments, maxTokens = 4096 }) {
  const chosenModel = model;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [];
  for (const msg of messages) {
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    });
  }

  if (attachments && attachments.length > 0 && contents.length > 0) {
    const lastUser = contents[contents.length - 1];
    if (lastUser.role === 'user') {
      for (const att of attachments) {
        if (att.dataUrl && att.type?.startsWith('image/')) {
          const match = att.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            lastUser.parts.push({
              inlineData: {
                mimeType: match[1],
                data: match[2],
              },
            });
          }
        } else if (att.extractedText) {
          lastUser.parts.push({
            text: `\n\n[Attached file: ${att.name}]\n${att.extractedText.slice(0, 14000)}`,
          });
        }
      }
    }
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.55,
        maxOutputTokens: maxTokens,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  return extractJsonObject(text);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasGemini: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const {
      provider = 'gemini',
      apiKey: clientKey,
      model,
      mode = 'topic',
      language = 'en',
      subject = 'General',
      messages = [],
      attachments = [],
      boardSummary = '',
      isInterrupt = false,
      interruptedContext = '',
      hintLevel = 1,
    } = req.body || {};

    const apiKey =
      (clientKey && String(clientKey).trim()) ||
      (provider === 'openai' ? process.env.OPENAI_API_KEY : process.env.GEMINI_API_KEY);

    if (!apiKey) {
      return res.status(400).json({
        error: 'No Gemini API key configured. Add one in Settings or use built-in Demo Mode.',
        code: 'NO_API_KEY',
      });
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const systemPrompt = buildTutorSystemPrompt({
      mode,
      language,
      subject,
      isInterrupt,
      interruptedContext,
      hintLevel,
      boardSummary,
    });

    const result = await callGemini({ apiKey, model, systemPrompt, messages, attachments });

    res.json({ ok: true, provider, data: result });
  } catch (err) {
    console.error('[api/chat] Error:', err);
    res.status(500).json({ error: err?.message || 'Failed to generate tutor response' });
  }
});

const distDir = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Chalkmind API server listening on http://localhost:${PORT}`);
});

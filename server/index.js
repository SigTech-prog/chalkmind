import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildTutorSystemPrompt, buildRecapSystemPrompt } from './prompts.js';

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

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return (
      lower === '::1' ||
      lower === '::' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80') ||
      lower.startsWith('::ffff:127.') ||
      lower.startsWith('::ffff:10.') ||
      lower.startsWith('::ffff:192.168.')
    );
  }
  return true;
}

async function callGemini({ apiKey, model, systemPrompt, messages, attachments, maxTokens = 4096 }) {
  const chosenModel = model || 'gemini-2.5-flash';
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
        if (att.dataUrl && (att.type?.startsWith('image/') || att.type === 'application/pdf')) {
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

async function callOpenAI({ apiKey, model, systemPrompt, messages, attachments, maxTokens = 4096 }) {
  const chosenModel = model || 'gpt-4o-mini';
  const apiMessages = [{ role: 'system', content: systemPrompt }];

  messages.forEach((msg, idx) => {
    const isLastUser = idx === messages.length - 1 && msg.role === 'user';
    if (isLastUser && attachments && attachments.length > 0) {
      const parts = [{ type: 'text', text: msg.content }];
      for (const att of attachments) {
        if (att.dataUrl && att.type?.startsWith('image/')) {
          parts.push({
            type: 'image_url',
            image_url: { url: att.dataUrl },
          });
        } else if (att.extractedText) {
          parts.push({
            type: 'text',
            text: `\n\n[Attached file: ${att.name}]\n${att.extractedText.slice(0, 14000)}`,
          });
        }
      }
      apiMessages.push({ role: 'user', content: parts });
    } else {
      apiMessages.push({ role: msg.role, content: msg.content });
    }
  });

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: chosenModel,
      messages: apiMessages,
      temperature: 0.55,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content || '';
  return extractJsonObject(text);
}

async function callClaude({ apiKey, model, systemPrompt, messages, attachments, maxTokens = 4096 }) {
  const chosenModel = model || 'claude-3-5-sonnet-20241022';
  const apiMessages = messages.map((msg, idx) => {
    const isLastUser = idx === messages.length - 1 && msg.role === 'user';
    if (isLastUser && attachments && attachments.length > 0) {
      const content = [{ type: 'text', text: msg.content }];
      for (const att of attachments) {
        if (att.dataUrl && att.type?.startsWith('image/')) {
          const match = att.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            content.push({
              type: 'image',
              source: { type: 'base64', media_type: match[1], data: match[2] },
            });
          }
        } else if (att.extractedText) {
          content.push({
            type: 'text',
            text: `\n\n[Attached file: ${att.name}]\n${att.extractedText.slice(0, 14000)}`,
          });
        }
      }
      return { role: 'user', content };
    }
    return { role: msg.role === 'assistant' ? 'assistant' : 'user', content: msg.content };
  });

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: chosenModel,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: apiMessages,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Claude API error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const data = await response.json();
  const text = (data?.content || []).map((b) => b.text || '').join('');
  return extractJsonObject(text);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasGemini: Boolean(process.env.GEMINI_API_KEY),
    hasOpenAI: Boolean(process.env.OPENAI_API_KEY),
    hasClaude: Boolean(process.env.ANTHROPIC_API_KEY),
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
      (provider === 'openai'
        ? process.env.OPENAI_API_KEY
        : provider === 'claude'
        ? process.env.ANTHROPIC_API_KEY
        : process.env.GEMINI_API_KEY);

    if (!apiKey) {
      const label = provider === 'openai' ? 'OpenAI' : provider === 'claude' ? 'Anthropic Claude' : 'Gemini';
      return res.status(400).json({
        error: `No ${label} API key configured. Add one in Settings or use built-in Demo Mode.`,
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

    const result =
      provider === 'openai'
        ? await callOpenAI({ apiKey, model, systemPrompt, messages, attachments })
        : provider === 'claude'
        ? await callClaude({ apiKey, model, systemPrompt, messages, attachments })
        : await callGemini({ apiKey, model, systemPrompt, messages, attachments });

    res.json({ ok: true, provider, data: result });
  } catch (err) {
    console.error('[api/chat] Error:', err);
    res.status(500).json({ error: err?.message || 'Failed to generate tutor response' });
  }
});

app.post('/api/recap', async (req, res) => {
  try {
    const {
      provider = 'gemini',
      apiKey: clientKey,
      model,
      language = 'en',
      lessonTitle = 'Lesson',
      transcript = '',
      boardSummary = '',
    } = req.body || {};

    const apiKey =
      (clientKey && String(clientKey).trim()) ||
      (provider === 'openai'
        ? process.env.OPENAI_API_KEY
        : provider === 'claude'
        ? process.env.ANTHROPIC_API_KEY
        : process.env.GEMINI_API_KEY);

    if (!apiKey) {
      return res.status(400).json({ error: 'No API key configured', code: 'NO_API_KEY' });
    }

    const systemPrompt = buildRecapSystemPrompt(language);
    const messages = [
      {
        role: 'user',
        content: `Create recap notes and an active-recall quiz for this tutoring session.\n\nLesson Title: ${lessonTitle}\n\nWhiteboard Content:\n${boardSummary}\n\nDialogue Transcript:\n${transcript}`,
      },
    ];

    const result =
      provider === 'openai'
        ? await callOpenAI({ apiKey, model, systemPrompt, messages, maxTokens: 2500 })
        : provider === 'claude'
        ? await callClaude({ apiKey, model, systemPrompt, messages, maxTokens: 2500 })
        : await callGemini({ apiKey, model, systemPrompt, messages, maxTokens: 2500 });

    res.json({ ok: true, data: result });
  } catch (err) {
    console.error('[api/recap] Error:', err);
    res.status(500).json({ error: err?.message || 'Failed to generate recap' });
  }
});

app.post('/api/fetch-url', async (req, res) => {
  try {
    const { url: rawUrl } = req.body || {};
    if (!rawUrl || typeof rawUrl !== 'string') {
      return res.status(400).json({ error: 'A valid URL is required' });
    }

    let parsed;
    try {
      parsed = new URL(rawUrl.trim());
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ error: 'Only http/https URLs are supported' });
    }

    const hostname = parsed.hostname;
    if (net.isIP(hostname) && isPrivateIp(hostname)) {
      return res.status(400).json({ error: 'Private or local network URLs are blocked' });
    }

    const resolved = await dns.lookup(hostname, { all: true });
    if (resolved.some((r) => isPrivateIp(r.address))) {
      return res.status(400).json({ error: 'Resolved IP address is blocked' });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'ChalkmindStudyBot/1.0 (+educational-reader)',
        Accept: 'text/html,text/plain;q=0.9',
      },
    });
    clearTimeout(timer);

    if (!response.ok) {
      return res.status(400).json({ error: `Could not fetch URL (HTTP ${response.status})` });
    }

    const html = (await response.text()).slice(0, 1_500_000);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : parsed.hostname;

    const clean = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<(br|p|div|li|h[1-6]|tr)[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s*\n+/g, '\n\n')
      .trim()
      .slice(0, 12000);

    res.json({ ok: true, title, text: clean, url: parsed.toString() });
  } catch (err) {
    res.status(400).json({ error: err?.name === 'AbortError' ? 'Request timed out' : err?.message || 'Failed to fetch URL' });
  }
});

// Free educational image/diagram lookup via Wikimedia Commons (no API key needed!)
app.get('/api/search-image', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.status(400).json({ error: 'q query is required' });
    const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + ' diagram')}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=1024&format=json&origin=*`;
    const resp = await fetch(searchUrl, {
      headers: { 'User-Agent': 'ChalkmindTutor/1.0 (+educational-whiteboard)' },
    });
    if (!resp.ok) return res.status(502).json({ error: 'Image lookup failed' });
    const data = await resp.json();
    const pages = Object.values(data?.query?.pages || {});
    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      if (!info) continue;
      if (/^image\/(png|jpeg|svg\+xml|webp)$/.test(info.mime || '')) {
        return res.json({
          ok: true,
          src: info.thumburl || info.url,
          title: p.title?.replace(/^File:/, '') || q,
          source: 'Wikimedia Commons',
        });
      }
    }
    return res.status(404).json({ error: 'No matching educational image found' });
  } catch (err) {
    res.status(500).json({ error: err?.message || 'Image search error' });
  }
});

app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, provider = 'gemini', apiKey: clientKey } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'prompt is required' });
    }

    const styledPrompt = `Clean educational whiteboard illustration on a soft warm ivory (#FAF9F5) background. Minimalist modern textbook diagram style, crisp ink lines, subtle cobalt blue, amber, emerald, and coral accents, generous whitespace, NO watermark, NO clutter. Subject: ${prompt.slice(0, 600)}`;

    // Try OpenAI image generation if selected or key available
    const openaiKey = (provider === 'openai' && clientKey?.trim()) || process.env.OPENAI_API_KEY || (provider === 'openai' ? clientKey : '');
    if (openaiKey && provider === 'openai') {
      const resp = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'dall-e-3',
          prompt: styledPrompt,
          n: 1,
          size: '1024x1024',
          response_format: 'b64_json',
        }),
      });
      if (!resp.ok) {
        const errText = await resp.text();
        return res.status(resp.status).json({ error: errText.slice(0, 220) });
      }
      const data = await resp.json();
      const b64 = data?.data?.[0]?.b64_json;
      if (!b64) return res.status(500).json({ error: 'No image returned by OpenAI' });
      return res.json({ ok: true, src: `data:image/png;base64,${b64}` });
    }

    // Try Gemini Imagen if key available
    const geminiKey = (provider === 'gemini' && clientKey?.trim()) || process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const imgUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(geminiKey)}`;
      const resp = await fetch(imgUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: styledPrompt }],
          parameters: { sampleCount: 1, aspectRatio: '16:9' },
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
        const mime = data?.predictions?.[0]?.mimeType || 'image/png';
        if (b64) return res.json({ ok: true, src: `data:${mime};base64,${b64}` });
      }
    }

    return res.status(400).json({ error: 'Image generation requires an active OpenAI or Gemini Imagen API key.', code: 'NO_IMAGE_KEY' });
  } catch (err) {
    console.error('[api/generate-image] Error:', err);
    res.status(500).json({ error: err?.message || 'Image generation failed' });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'alloy', apiKey: clientKey } = req.body || {};
    const apiKey = (clientKey && String(clientKey).trim()) || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({ error: 'OpenAI API key required for neural TTS' });
    }
    if (!text) {
      return res.status(400).json({ error: 'text is required' });
    }

    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'tts-1',
        voice,
        input: String(text).slice(0, 1500),
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText.slice(0, 200) });
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    const arrayBuffer = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    res.status(500).json({ error: err?.message || 'TTS error' });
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

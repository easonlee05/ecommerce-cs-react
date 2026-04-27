// Vercel Serverless Function: POST /api/ai/chat
// Forwards chat/completions requests to DeepSeek (or compatible endpoint)
// while keeping API key on the server side.

const DEFAULT_BASE_URL = 'https://api.deepseek.com';
const DEFAULT_MODEL = 'deepseek-chat';
const DEFAULT_TIMEOUT_MS = 30000;

function trimSlash(url) {
  return String(url || '').replace(/\/+$/, '');
}

function buildCorsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };
}

async function readJson(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  const cors = buildCorsHeaders(req.headers.origin || '*');

  if (req.method === 'OPTIONS') {
    Object.entries(cors).forEach(([k, v]) => res.setHeader(k, v));
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    Object.entries(cors).forEach(([k, v]) => res.setHeader(k, v));
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const serverApiKey = process.env.DEEPSEEK_API_KEY || process.env.AI_API_KEY || '';
  if (!serverApiKey) {
    Object.entries(cors).forEach(([k, v]) => res.setHeader(k, v));
    res.status(500).json({ error: 'Missing server API key: DEEPSEEK_API_KEY' });
    return;
  }

  const body = await readJson(req);
  const model = body.model || process.env.AI_MODEL || DEFAULT_MODEL;
  const messages = Array.isArray(body.messages) ? body.messages : [];

  if (!messages.length) {
    Object.entries(cors).forEach(([k, v]) => res.setHeader(k, v));
    res.status(400).json({ error: 'messages is required' });
    return;
  }

  const timeoutMs = Number(process.env.AI_TIMEOUT_MS || DEFAULT_TIMEOUT_MS);
  const baseUrl = trimSlash(process.env.AI_BASE_URL || DEFAULT_BASE_URL);
  const endpoint = `${baseUrl}/chat/completions`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serverApiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: body.temperature ?? 0.4,
        max_tokens: body.max_tokens ?? 240,
        stream: false
      }),
      signal: controller.signal
    });

    const text = await upstream.text();
    Object.entries(cors).forEach(([k, v]) => res.setHeader(k, v));
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json; charset=utf-8');
    res.send(text);
  } catch (err) {
    Object.entries(cors).forEach(([k, v]) => res.setHeader(k, v));
    if (err?.name === 'AbortError') {
      res.status(504).json({ error: `Upstream timeout after ${timeoutMs}ms` });
      return;
    }
    res.status(502).json({ error: err?.message || 'Upstream request failed' });
  } finally {
    clearTimeout(timer);
  }
}

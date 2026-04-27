export function corsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };
}

export function applyCors(req, res) {
  const headers = corsHeaders(req.headers.origin || '*');
  Object.entries(headers).forEach(([k, v]) => res.setHeader(k, v));
}

export function handleOptions(req, res) {
  if (req.method !== 'OPTIONS') return false;
  applyCors(req, res);
  res.status(204).end();
  return true;
}

export function methodNotAllowed(req, res, methods = ['GET']) {
  if (methods.includes(req.method)) return false;
  applyCors(req, res);
  res.status(405).json({ error: 'Method Not Allowed' });
  return true;
}

export async function readJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return {};
  }
}

export function sendJson(req, res, status, payload) {
  applyCors(req, res);
  res.status(status).json(payload);
}

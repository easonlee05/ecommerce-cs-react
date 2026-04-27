import { handleOptions, methodNotAllowed, readJsonBody, sendJson } from '../../_lib/http.js';

function hhmm() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (methodNotAllowed(req, res, ['POST'])) return;

  const body = await readJsonBody(req);
  const sessionId = req.query?.id || '';
  const text = String(body.text || '').trim();
  if (!text) {
    sendJson(req, res, 400, { error: 'text is required' });
    return;
  }

  sendJson(req, res, 200, {
    ok: true,
    sessionId,
    message: {
      role: 'agent',
      time: body.time || hhmm(),
      text
    }
  });
}

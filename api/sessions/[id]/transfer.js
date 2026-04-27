import { handleOptions, methodNotAllowed, sendJson } from '../../_lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (methodNotAllowed(req, res, ['POST'])) return;

  const sessionId = req.query?.id || '';
  sendJson(req, res, 200, {
    ok: true,
    sessionId,
    note: '会话已转交售后专员队列（预计 2 分钟接入）。'
  });
}

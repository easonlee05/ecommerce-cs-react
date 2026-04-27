import { mockAgentTable } from '../_lib/mock-data.js';
import { handleOptions, methodNotAllowed, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (methodNotAllowed(req, res, ['GET'])) return;

  sendJson(req, res, 200, mockAgentTable);
}

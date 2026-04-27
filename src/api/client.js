import { mockAgentTable, mockSessions } from '../data/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const AI_BASE_URL = import.meta.env.VITE_AI_BASE_URL || 'https://api.deepseek.com';
const AI_MODEL = import.meta.env.VITE_AI_MODEL || 'deepseek-chat';
const AI_API_KEY = import.meta.env.VITE_AI_API_KEY || '';
const AI_TIMEOUT_MS = Number(import.meta.env.VITE_AI_TIMEOUT_MS || 25000);
const AI_PROXY_PATH = import.meta.env.VITE_AI_PROXY_PATH || '';
const AI_SYSTEM_PROMPT =
  import.meta.env.VITE_AI_SYSTEM_PROMPT ||
  '你是一名资深电商客服，目标是降低退款和差评风险。请输出可直接发送给用户的中文回复，语气专业、克制、友好，给出明确动作和时效，不要编造平台规则。';

async function fetchJson(path, options) {
  const resp = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...options
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`API ${resp.status}: ${text || resp.statusText}`);
  }
  return resp.json();
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function nowHHMM() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function trimSlash(url) {
  return url.replace(/\/+$/, '');
}

function messageToAiRole(role) {
  if (role === 'user') return 'user';
  return 'assistant';
}

function buildConversationForAi(session, options = {}) {
  const history = session.messages
    .slice(-10)
    .map((m) => ({
      role: messageToAiRole(m.role),
      content: `${m.role === 'system' ? '[系统记录] ' : ''}${m.text}`
    }))
    .filter((m) => m.content.trim());

  const context = [
    `会话ID：${session.id}`,
    `客户：${session.customer}`,
    `渠道：${session.channel}`,
    `优先级：${session.priority}`,
    `订单号：${session.order?.no || '未知'}`,
    `订单状态：${session.order?.status || '未知'}`,
    `风险信号：${(session.risks || []).join('；') || '无'}`,
    `建议动作：${(session.aiSuggestions || []).join('；') || '无'}`
  ].join('\n');

  return [
    { role: 'system', content: AI_SYSTEM_PROMPT },
    {
      role: 'system',
      content: `以下是当前客服会话上下文：\n${context}\n请给出一条可直接发送的回复，限制在 60~120 字。`
    },
    ...(options.actionHint
      ? [
          {
            role: 'system',
            content: `请优先围绕以下建议动作来组织回复并给出明确执行方案：${options.actionHint}`
          }
        ]
      : []),
    ...history
  ];
}

function readAiText(result) {
  const text = result?.choices?.[0]?.message?.content;
  if (typeof text === 'string') return text.trim();
  if (Array.isArray(text)) {
    return text
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .join('')
      .trim();
  }
  return '';
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function getSessions() {
  if (USE_MOCK) return clone(mockSessions);
  return fetchJson('/sessions');
}

export async function getAgentTable() {
  if (USE_MOCK) return clone(mockAgentTable);
  return fetchJson('/agents/performance');
}

export async function sendSessionMessage(sessionId, payload) {
  if (USE_MOCK) {
    return {
      ok: true,
      sessionId,
      message: {
        role: 'agent',
        time: payload.time,
        text: payload.text
      }
    };
  }

  return fetchJson(`/sessions/${sessionId}/messages`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function transferSession(sessionId) {
  if (USE_MOCK) {
    return {
      ok: true,
      sessionId,
      note: '会话已转交售后专员队列（预计 2 分钟接入）。'
    };
  }

  return fetchJson(`/sessions/${sessionId}/transfer`, {
    method: 'POST'
  });
}

export async function generateSessionReply(session, options = {}) {
  if (!session) {
    throw new Error('当前没有可生成回复的会话');
  }

  const body = {
    model: AI_MODEL,
    messages: buildConversationForAi(session, options),
    temperature: 0.4,
    max_tokens: 240,
    stream: false
  };

  if (AI_PROXY_PATH) {
    const resp = await fetchWithTimeout(AI_PROXY_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }, AI_TIMEOUT_MS);

    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`AI 代理请求失败：${resp.status} ${text || resp.statusText}`);
    }

    const data = await resp.json();
    const output = readAiText(data);
    if (!output) throw new Error('AI 返回为空，请检查代理接口返回格式');
    return output;
  }

  if (!AI_API_KEY) {
    throw new Error('未配置 VITE_AI_API_KEY，请在 .env 中配置后重试');
  }

  const endpoint = `${trimSlash(AI_BASE_URL)}/chat/completions`;
  const resp = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_API_KEY}`
      },
      body: JSON.stringify(body)
    },
    AI_TIMEOUT_MS
  );

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`AI 请求失败：${resp.status} ${text || resp.statusText}`);
  }

  const data = await resp.json();
  const output = readAiText(data);
  if (!output) throw new Error('AI 返回为空，请检查模型或提示词配置');

  return output.replace(/\n{3,}/g, '\n\n').trim();
}

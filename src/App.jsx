import React, { useEffect, useMemo, useState } from 'react';
import { generateSessionReply, getAgentTable, getSessions, sendSessionMessage, transferSession } from './api/client';
import { AIPolicyPanel } from './components/AIPolicyPanel';
import { AfterSalePanel } from './components/AfterSalePanel';
import { AssignmentPanel } from './components/AssignmentPanel';
import { ChatPanel } from './components/ChatPanel';
import { DashboardPanel } from './components/DashboardPanel';
import { KpiRow } from './components/KpiRow';
import { KnowledgeBasePanel } from './components/KnowledgeBasePanel';
import { Layout } from './components/Layout';
import { RiskMonitorPanel } from './components/RiskMonitorPanel';
import { SessionList } from './components/SessionList';
import { SidePanel } from './components/SidePanel';

const AUTH_STORAGE_KEY = 'cxhub_auth_v1';

const ACCOUNT_MAP = {
  admin: { password: '123456', displayName: '李北川', role: '客服主管' },
  manager: { password: '123456', displayName: '王晨曦', role: '值班经理' },
  agent: { password: '123456', displayName: '孙易航', role: '客服坐席' }
};

function nowText() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `在线接待中 ${hh}:${mm}`;
}

function currentTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function byFilter(session, filter) {
  if (filter === 'all') return true;
  if (filter === 'waiting') return session.status === 'waiting';
  if (filter === 'risk') return session.priority === 'p1' || session.priority === 'p2';
  if (filter === 'vip') return session.vip;
  if (filter === 'resolved') return session.status === 'resolved';
  return true;
}

function csvEscape(v) {
  const s = String(v ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function LoginScreen({ form, onChange, onSubmit, error }) {
  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-brand">
          <div className="logo-icon">
            <i className="ri-customer-service-2-line" />
          </div>
          <div>
            <div className="logo-title">云栈 CX Hub</div>
            <div className="logo-sub">电商客服系统登录</div>
          </div>
        </div>

        <form className="login-form" onSubmit={onSubmit}>
          <label>
            <span>账号</span>
            <input
              type="text"
              value={form.username}
              onChange={(e) => onChange('username', e.target.value)}
              placeholder="admin / manager / agent"
              autoComplete="username"
            />
          </label>

          <label>
            <span>密码</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => onChange('password', e.target.value)}
              placeholder="输入密码"
              autoComplete="current-password"
            />
          </label>

          <label className="remember-line">
            <input type="checkbox" checked={form.remember} onChange={(e) => onChange('remember', e.target.checked)} />
            <span>记住登录</span>
          </label>

          {error ? <div className="login-error">{error}</div> : null}

          <button className="btn btn-primary login-submit" type="submit">
            登录系统
          </button>
        </form>

        <div className="login-hint">测试账号：admin / manager / agent，默认密码：123456</div>
      </div>
    </div>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type || 'info'}`} onClick={onClose}>
      <i className="ri-notification-3-line" />
      <span>{toast.message}</span>
    </div>
  );
}

function OpLogDrawer({ logs, open, onToggle, onClear }) {
  return (
    <>
      <button className={`op-log-fab ${open ? 'active' : ''}`} type="button" onClick={onToggle}>
        <i className="ri-file-list-3-line" />
        <span>操作日志</span>
        {logs.length > 0 ? <em>{logs.length > 99 ? '99+' : logs.length}</em> : null}
      </button>

      <aside className={`op-log-drawer ${open ? 'open' : ''}`}>
        <div className="card-head">
          <div className="card-title">操作日志</div>
          <div className="head-actions">
            <button type="button" className="btn btn-ghost" onClick={onClear}>
              清空
            </button>
            <button type="button" className="btn btn-outline" onClick={onToggle}>
              收起
            </button>
          </div>
        </div>
        <div className="card-body op-log-body">
          {logs.length === 0 ? (
            <div className="empty">暂无操作记录</div>
          ) : (
            logs.map((l, idx) => (
              <div key={`${l.at}-${idx}`} className="log-line">
                <span>{l.message}</span>
                <span>{new Date(l.at).toLocaleTimeString()}</span>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  );
}

function ChatWorkbench({
  filteredSessions,
  activeId,
  setActiveId,
  filter,
  setFilter,
  query,
  setQuery,
  activeSession,
  messageDraft,
  setMessageDraft,
  onSend,
  onTransfer,
  onDial,
  onCreateTicket,
  onGenerateReply,
  onFillAiSuggestion,
  onSendAiSuggestion,
  aiReplying,
  waitingCount,
  onExportReport,
  onCreatePolicy
}) {
  return (
    <section className="chat-workbench">
      <div className="section-head compact">
        <div>
          <div className="page-title">实时会话台</div>
          <div className="page-sub">统一管理会话、订单咨询、售后工单与客服绩效</div>
        </div>
        <div className="head-actions">
          <button className="btn btn-outline" type="button" onClick={onExportReport}>
            <i className="ri-upload-2-line" />导出会话报表
          </button>
          <button className="btn btn-primary" type="button" onClick={onCreatePolicy}>
            <i className="ri-add-line" />新建服务策略
          </button>
        </div>
      </div>

      <KpiRow waitingCount={waitingCount} />

      <div className="session-layout">
        <SessionList
          sessions={filteredSessions}
          activeId={activeId}
          filter={filter}
          onFilterChange={setFilter}
          onSelectSession={setActiveId}
          query={query}
          onQueryChange={setQuery}
        />

        <ChatPanel
          session={activeSession}
          messageDraft={messageDraft}
          onMessageDraftChange={setMessageDraft}
          onSend={onSend}
          onTransfer={onTransfer}
          onDial={onDial}
          onCreateTicket={onCreateTicket}
          onGenerateReply={onGenerateReply}
          aiReplying={aiReplying}
        />

        <SidePanel
          session={activeSession}
          onFillAiSuggestion={onFillAiSuggestion}
          onSendAiSuggestion={onSendAiSuggestion}
          aiReplying={aiReplying}
        />
      </div>
    </section>
  );
}

function titleBlock(title, sub, actions) {
  return (
    <div className="page-head">
      <div>
        <div className="page-title">{title}</div>
        <div className="page-sub">{sub}</div>
      </div>
      {actions ? <div className="head-actions">{actions}</div> : null}
    </div>
  );
}

function modulePage(title, sub, panel, actions) {
  return (
    <section className="module-page">
      {titleBlock(title, sub, actions)}
      <div className="module-scroll single-column-page">{panel}</div>
    </section>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState('chat');
  const [clock, setClock] = useState(nowText());
  const [authUser, setAuthUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: '123456', remember: true });
  const [loginError, setLoginError] = useState('');
  const [sessions, setSessions] = useState([]);
  const [agents, setAgents] = useState([]);
  const [activeId, setActiveId] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [messageDraft, setMessageDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [opLogs, setOpLogs] = useState([]);
  const [opLogOpen, setOpLogOpen] = useState(false);
  const [aiReplying, setAiReplying] = useState(false);

  function emit(message, type = 'info') {
    setToast({ message, type, at: Date.now() });
    setOpLogs((prev) => [{ message, at: new Date().toISOString() }, ...prev].slice(0, 30));
  }

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.username && parsed?.displayName) {
        setAuthUser(parsed);
      }
    } catch (err) {
      console.error('Failed to restore auth state', err);
    }
  }, []);

  useEffect(() => {
    const t = setInterval(() => setClock(nowText()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        setLoading(true);
        const [sessionList, agentList] = await Promise.all([getSessions(), getAgentTable()]);
        if (!mounted) return;
        setSessions(sessionList);
        setAgents(agentList);
        setActiveId(sessionList[0]?.id || '');
      } catch (err) {
        if (!mounted) return;
        setError(err.message || '加载数据失败');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    if (authUser) {
      bootstrap();
    }
    return () => {
      mounted = false;
    };
  }, [authUser]);

  const filteredSessions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sessions.filter((s) => {
      const passFilter = byFilter(s, filter);
      const passQuery =
        !q ||
        s.customer.toLowerCase().includes(q) ||
        s.order.no.toLowerCase().includes(q) ||
        s.preview.toLowerCase().includes(q);
      return passFilter && passQuery;
    });
  }, [sessions, filter, query]);

  useEffect(() => {
    if (!filteredSessions.length) {
      setActiveId('');
      return;
    }
    const found = filteredSessions.some((s) => s.id === activeId);
    if (!found) setActiveId(filteredSessions[0].id);
  }, [filteredSessions, activeId]);

  const activeSession = useMemo(() => sessions.find((s) => s.id === activeId) || null, [sessions, activeId]);
  const waitingCount = useMemo(() => sessions.filter((s) => s.status === 'waiting').length, [sessions]);

  async function handleSendMessage() {
    const text = messageDraft.trim();
    if (!text || !activeSession) return;

    const time = currentTime();
    await sendSessionMessage(activeSession.id, { text, time });

    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== activeSession.id) return session;
        return {
          ...session,
          messages: [...session.messages, { role: 'agent', time, text }],
          preview: text,
          time,
          status: 'processing'
        };
      })
    );
    setMessageDraft('');
    emit('消息已发送');

    setTimeout(() => {
      setSessions((prev) =>
        prev.map((session) => {
          if (session.id !== activeSession.id) return session;
          const userText = '收到，先按你说的处理吧，麻烦尽快。';
          return {
            ...session,
            messages: [...session.messages, { role: 'user', time, text: userText }],
            preview: userText
          };
        })
      );
    }, 900);
  }

  async function handleTransfer() {
    if (!activeSession) return;
    const result = await transferSession(activeSession.id);
    const time = currentTime();

    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== activeSession.id) return session;
        return {
          ...session,
          messages: [...session.messages, { role: 'system', time, text: result.note }],
          preview: '会话已转交售后专员队列'
        };
      })
    );
    emit('会话转交成功', 'success');
  }

  function handleDial() {
    if (!activeSession) return;
    emit(`已发起外呼：${activeSession.customer}`, 'success');
    const time = currentTime();
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              messages: [...s.messages, { role: 'system', time, text: `外呼任务已创建，目标客户：${activeSession.customer}` }]
            }
          : s
      )
    );
  }

  function handleCreateTicket() {
    if (!activeSession) return;
    const time = currentTime();
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSession.id) return s;
        const nextTicket = {
          title: `人工建单 ${time}`,
          status: '待跟进',
          meta: `${time} 创建`
        };
        return {
          ...s,
          tickets: [nextTicket, ...s.tickets],
          messages: [...s.messages, { role: 'system', time, text: `已创建售后工单：${nextTicket.title}` }]
        };
      })
    );
    emit('工单已创建', 'success');
  }

  async function handleGenerateReply() {
    if (!activeSession) return;
    if (aiReplying) return;

    try {
      setAiReplying(true);
      const generated = await generateSessionReply(activeSession);
      setMessageDraft(generated);
      emit('AI 已生成回复草稿', 'success');
    } catch (err) {
      emit(err.message || 'AI 生成失败，请稍后重试', 'warn');
    } finally {
      setAiReplying(false);
    }
  }

  async function handleSendAiSuggestion(suggestion) {
    if (!activeSession) return;
    if (aiReplying) return;

    try {
      setAiReplying(true);
      const generated = await generateSessionReply(activeSession, { actionHint: suggestion });
      const time = currentTime();
      await sendSessionMessage(activeSession.id, { text: generated, time });

      setSessions((prev) =>
        prev.map((session) => {
          if (session.id !== activeSession.id) return session;
          return {
            ...session,
            messages: [...session.messages, { role: 'agent', time, text: generated }],
            preview: generated,
            time,
            status: 'processing'
          };
        })
      );
      setMessageDraft('');
      emit('AI 建议文案已生成并发送', 'success');
    } catch (err) {
      emit(err.message || 'AI 建议发送失败，请稍后重试', 'warn');
    } finally {
      setAiReplying(false);
    }
  }

  async function handleFillAiSuggestion(suggestion) {
    if (!activeSession) return;
    if (aiReplying) return;

    try {
      setAiReplying(true);
      const generated = await generateSessionReply(activeSession, { actionHint: suggestion });
      setMessageDraft(generated);
      emit('AI 建议文案已生成并填充输入框', 'success');
    } catch (err) {
      emit(err.message || 'AI 建议生成失败，请稍后重试', 'warn');
    } finally {
      setAiReplying(false);
    }
  }

  function handleExportSessionReport() {
    const rows = [['会话ID', '客户', '渠道', '状态', '优先级', '最近预览', '最近时间']];
    sessions.forEach((s) => {
      rows.push([s.id, s.customer, s.channel, s.status, s.priority, s.preview, s.time]);
    });
    downloadCsv(`session-report-${Date.now()}.csv`, rows);
    emit('会话报表已导出', 'success');
  }

  function handleCreateServicePolicy() {
    emit('已创建新服务策略（草稿）');
    setActivePage('aiPolicy');
  }

  function handleExportAgentReport() {
    const rows = [['坐席', '在线状态', '当前并发', '平均响应', '满意度', '转化GMV']];
    agents.forEach((a) => rows.push([a.name, a.status, a.conc, a.reply, a.csat, a.gmv]));
    downloadCsv(`agent-performance-${Date.now()}.csv`, rows);
    emit('绩效明细已导出', 'success');
  }

  function handleLoginFormChange(key, value) {
    setLoginForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const username = loginForm.username.trim().toLowerCase();
    const account = ACCOUNT_MAP[username];
    if (!account || account.password !== loginForm.password) {
      setLoginError('账号或密码错误');
      return;
    }

    const user = {
      username,
      displayName: account.displayName,
      role: account.role
    };
    setAuthUser(user);
    setLoginError('');
    if (loginForm.remember) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    emit(`欢迎回来，${account.displayName}`, 'success');
  }

  function handleLogout() {
    setAuthUser(null);
    setSessions([]);
    setAgents([]);
    setActiveId('');
    setMessageDraft('');
    setFilter('all');
    setQuery('');
    setActivePage('chat');
    setOpLogs([]);
    setToast(null);
    setLoading(false);
    setError('');
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  if (!authUser) {
    return <LoginScreen form={loginForm} onChange={handleLoginFormChange} onSubmit={handleLoginSubmit} error={loginError} />;
  }

  function renderPage() {
    if (loading) return <div className="empty">正在加载客服系统数据...</div>;
    if (error) return <div className="empty">加载失败：{error}</div>;

    if (activePage === 'chat') {
      return (
        <ChatWorkbench
          filteredSessions={filteredSessions}
          activeId={activeId}
          setActiveId={setActiveId}
          filter={filter}
          setFilter={setFilter}
          query={query}
          setQuery={setQuery}
          activeSession={activeSession}
          messageDraft={messageDraft}
          setMessageDraft={setMessageDraft}
          onSend={handleSendMessage}
          onTransfer={handleTransfer}
          onDial={handleDial}
          onCreateTicket={handleCreateTicket}
          onGenerateReply={handleGenerateReply}
          onFillAiSuggestion={handleFillAiSuggestion}
          onSendAiSuggestion={handleSendAiSuggestion}
          aiReplying={aiReplying}
          waitingCount={waitingCount}
          onExportReport={handleExportSessionReport}
          onCreatePolicy={handleCreateServicePolicy}
        />
      );
    }

    if (activePage === 'assignment') {
      return modulePage('智能分配', '配置会话分流规则，实时观察分配效果', <AssignmentPanel onEmit={emit} />);
    }

    if (activePage === 'kb') {
      return modulePage('知识库联动', '管理客服知识条目，提升 AI 推荐回复命中率', <KnowledgeBasePanel onEmit={emit} />);
    }

    if (activePage === 'afterSale') {
      return modulePage('售后工单', '追踪 SLA、推动补发退款等售后流程', <AfterSalePanel onEmit={emit} />);
    }

    if (activePage === 'dashboard') {
      return modulePage(
        '服务表现',
        '监控坐席效率、满意度与业务转化表现',
        <DashboardPanel agents={agents} onEmit={emit} />,
        <button className="btn btn-outline" type="button" onClick={handleExportAgentReport}>
          <i className="ri-download-line" />导出明细
        </button>
      );
    }

    if (activePage === 'risk') {
      return modulePage('风险监控', '识别客诉与退款风险，并跟踪处置漏斗', <RiskMonitorPanel onEmit={emit} />);
    }

    if (activePage === 'aiPolicy') {
      return modulePage('AI 策略配置', '管理策略开关和回复生成参数，支持快速上线', <AIPolicyPanel onEmit={emit} />);
    }

    return <div className="empty">页面开发中</div>;
  }

  return (
    <>
      <Layout nowText={clock} activePage={activePage} onChangePage={setActivePage} onEmit={emit} currentUser={authUser} onLogout={handleLogout}>
        {renderPage()}
      </Layout>

      <OpLogDrawer logs={opLogs} open={opLogOpen} onToggle={() => setOpLogOpen((v) => !v)} onClear={() => setOpLogs([])} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}

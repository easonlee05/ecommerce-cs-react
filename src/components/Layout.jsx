import React, { useMemo, useState } from 'react';

const NAV_GROUPS = [
  {
    title: '客服运营',
    items: [
      { key: 'chat', label: '实时会话台', icon: 'ri-chat-4-line', badge: '18' },
      { key: 'assignment', label: '智能分配', icon: 'ri-customer-service-line' },
      { key: 'kb', label: '知识库联动', icon: 'ri-question-answer-line' },
      { key: 'afterSale', label: '售后工单', icon: 'ri-refund-2-line', badge: '6' }
    ]
  },
  {
    title: '经营分析',
    items: [
      { key: 'dashboard', label: '服务表现', icon: 'ri-line-chart-line' },
      { key: 'risk', label: '风险监控', icon: 'ri-alert-line' },
      { key: 'aiPolicy', label: 'AI 策略配置', icon: 'ri-robot-2-line' }
    ]
  }
];

const PAGE_BREADCRUMB_LABEL = {
  chat: '实时会话台',
  assignment: '智能分配',
  kb: '知识库联动',
  afterSale: '售后工单',
  dashboard: '服务表现',
  risk: '风险监控',
  aiPolicy: 'AI 策略配置'
};

export function Layout({ nowText, activePage, onChangePage, onEmit, currentUser, onLogout, children }) {
  const pageLabel = PAGE_BREADCRUMB_LABEL[activePage] || '云栈客服系统';
  const [search, setSearch] = useState('');

  const searchHint = useMemo(() => {
    if (!search.trim()) return '输入关键词后回车';
    return `已搜索：${search.trim()}`;
  }, [search]);

  function handleSearchKey(e) {
    if (e.key !== 'Enter') return;
    onEmit?.(search.trim() ? `全局检索：${search.trim()}` : '请输入检索关键词');
  }

  const userName = currentUser?.displayName || '李北川';
  const userRole = currentUser?.role || '客服主管';
  const avatarText = userName.slice(0, 2);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <i className="ri-customer-service-2-line" />
          </div>
          <div>
            <div className="logo-title">云栈 CX Hub</div>
            <div className="logo-sub">全渠道电商服务中枢</div>
          </div>
        </div>

        <div className="nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="nav-section">{group.title}</div>
              {group.items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`nav-item ${activePage === item.key ? 'active' : ''}`}
                  onClick={() => onChangePage(item.key)}
                >
                  <i className={item.icon} />
                  <span>{item.label}</span>
                  {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <button className="user-mini user-mini-btn" type="button" onClick={onLogout} title="退出登录">
            <div className="avatar">{avatarText}</div>
            <div>
              <div className="u-name">{userName}</div>
              <div className="u-role">{userRole} · 点击退出</div>
            </div>
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            <i className="ri-home-5-line" />
            <i className="ri-arrow-right-s-line" />
            <span>客服运营</span>
            <i className="ri-arrow-right-s-line" />
            <span className="current">{pageLabel}</span>
          </div>
          <div className="topbar-right">
            <div className="search-box" title={searchHint}>
              <i className="ri-search-line" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearchKey}
                type="text"
                placeholder="搜索会话、订单号、手机号"
              />
            </div>
            <div className="now-badge">
              <span className="pulse" />
              <span>{nowText}</span>
            </div>
            <button className="top-icon" type="button" aria-label="notification" onClick={() => onEmit?.('你有 3 条新通知')}>
              <i className="ri-notification-3-line" />
              <span className="dot" />
            </button>
            <button className="top-icon" type="button" aria-label="settings" onClick={() => onEmit?.('设置面板开发中')}>
              <i className="ri-settings-3-line" />
            </button>
          </div>
        </header>

        <div className="content">{children}</div>
      </main>
    </div>
  );
}

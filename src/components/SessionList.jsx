import React from 'react';

function renderTags(session) {
  const tags = [];
  if (session.priority === 'p1') tags.push(<span key="p1" className="tag tag-p1">P1 高风险</span>);
  if (session.priority === 'p2') tags.push(<span key="p2" className="tag tag-p2">P2 关注</span>);
  if (session.vip) tags.push(<span key="vip" className="tag tag-vip">VIP</span>);
  if (session.status === 'resolved') {
    tags.push(
      <span key="done" className="tag tag-done">
        <i className="ri-check-line" />已解决
      </span>
    );
  }
  tags.push(<span key="channel" className="tag tag-channel">{session.channel}</span>);
  return tags;
}

export function SessionList({ sessions, activeId, filter, onFilterChange, onSelectSession, query, onQueryChange }) {
  const chips = [
    { key: 'all', label: '全部' },
    { key: 'waiting', label: '待响应' },
    { key: 'risk', label: '高风险' },
    { key: 'vip', label: 'VIP' },
    { key: 'resolved', label: '已解决' }
  ];

  return (
    <div className="session-list">
      <div className="session-filters">
        <div className="search-mini">
          <i className="ri-search-line" />
          <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="筛选会话" />
        </div>
        <div className="filter-row">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={`filter-chip ${filter === chip.key ? 'active' : ''}`}
              onClick={() => onFilterChange(chip.key)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div className="session-items">
        {sessions.length === 0 ? (
          <div className="empty">暂无匹配会话</div>
        ) : (
          sessions.map((s) => {
            const cls = [
              'session-card',
              activeId === s.id ? 'active' : '',
              s.priority === 'p1' ? 'p1' : '',
              s.status === 'resolved' ? 'resolved' : ''
            ]
              .join(' ')
              .trim();
            return (
              <div key={s.id} className={cls} onClick={() => onSelectSession(s.id)}>
                <div className="session-head">
                  <div className="session-customer">{s.customer}</div>
                  <div className="session-time">{s.time}</div>
                </div>
                <div className="session-preview">{s.preview}</div>
                <div className="session-tags">{renderTags(s)}</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

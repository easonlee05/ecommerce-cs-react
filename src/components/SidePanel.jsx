import React from 'react';

function line(k, v) {
  return (
    <div className="info-line" key={k}>
      <span className="k">{k}</span>
      <span className="v">{v}</span>
    </div>
  );
}

export function SidePanel({ session, onFillAiSuggestion, onSendAiSuggestion, aiReplying }) {
  if (!session) {
    return (
      <aside className="side-panel">
        <div className="empty">暂无会话详情</div>
      </aside>
    );
  }

  const lowRisk = session.priority !== 'p1';

  return (
    <aside className="side-panel">
      <section className="side-section">
        <div className="side-title">
          <i className="ri-user-3-line" />客户画像
        </div>
        {line('会员等级', session.profile.level)}
        {line('所在城市', session.profile.city)}
        {line('历史贡献', session.profile.ltv)}
        {line('累计订单', session.profile.orders)}
        {line('满意度', session.profile.csat)}
      </section>

      <section className="side-section">
        <div className="side-title">
          <i className="ri-shopping-cart-line" />最近订单
        </div>
        {line('订单号', session.order.no)}
        {line('订单金额', session.order.amount)}
        {line('商品', session.order.sku)}
        {line('状态', session.order.status)}
        {line('物流', session.order.logistics)}
      </section>

      <section className="side-section">
        <div className="side-title">
          <i className="ri-error-warning-line" />风险信号
        </div>
        <div className={`risk-box ${lowRisk ? 'low' : ''}`}>
          {session.risks.map((risk, idx) => (
            <div className="risk-item" key={`${risk}-${idx}`}>
              <i className="ri-alert-line" />
              <span>{risk}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="side-section">
        <div className="side-title">
          <i className="ri-robot-2-line" />AI 建议动作
        </div>
        {session.aiSuggestions.map((t, idx) => (
          <div className="ai-sug" key={`${t}-${idx}`}>
            <p>{t}</p>
            <div className="ai-sug-actions">
              <button className="btn ai-sug-action ai-sug-fill" type="button" onClick={() => onFillAiSuggestion?.(t)} disabled={aiReplying}>
                <i className="ri-magic-line" />
                {aiReplying ? '生成中...' : '生成并填充'}
              </button>
              <button className="btn ai-sug-action ai-sug-send" type="button" onClick={() => onSendAiSuggestion?.(t)} disabled={aiReplying}>
                <i className="ri-send-plane-2-line" />
                {aiReplying ? '生成中...' : '生成并发送'}
              </button>
            </div>
          </div>
        ))}
      </section>

      <section className="side-section">
        <div className="side-title">
          <i className="ri-git-merge-line" />工单轨迹
        </div>
        {session.tickets.map((t) => (
          <div className="ticket-item" key={t.title}>
            <div className="ticket-title">
              <span>{t.title}</span>
              <span className="ticket-status">{t.status}</span>
            </div>
            <div className="ticket-meta">{t.meta}</div>
          </div>
        ))}
      </section>
    </aside>
  );
}

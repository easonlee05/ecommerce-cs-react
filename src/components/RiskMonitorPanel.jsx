import React, { useMemo, useState } from 'react';

const riskSeed = [
  { id: 'R01', session: 'S1001', customer: '周**', signal: '高退款倾向', score: 92, confirmed: false },
  { id: 'R02', session: 'S1005', customer: '高**', signal: '投诉升级风险', score: 81, confirmed: false },
  { id: 'R03', session: 'S1002', customer: '刘**', signal: '物流差评风险', score: 76, confirmed: true },
  { id: 'R04', session: 'S1010', customer: '梁**', signal: '情绪激动', score: 68, confirmed: false }
];

function donutStyle(percent) {
  return {
    background: `conic-gradient(var(--primary) ${percent * 3.6}deg, #e7edff ${percent * 3.6}deg)`
  };
}

export function RiskMonitorPanel({ onEmit }) {
  const [items, setItems] = useState(riskSeed);
  const [threshold, setThreshold] = useState(70);
  const [window, setWindow] = useState('近 24h');
  const [tab, setTab] = useState('radar');

  const list = useMemo(() => items.filter((i) => i.score >= threshold), [items, threshold]);
  const confirmRate = useMemo(() => {
    const visible = items.filter((i) => i.score >= threshold);
    if (!visible.length) return 0;
    return Math.round((visible.filter((i) => i.confirmed).length / visible.length) * 100);
  }, [items, threshold]);

  function toggleConfirm(id) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, confirmed: !i.confirmed } : i)));
    onEmit?.('风险标记已更新');
  }

  function dismiss(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
    onEmit?.('风险项已忽略');
  }

  function toggleWindow() {
    setWindow((w) => (w === '近 24h' ? '近 7 天' : '近 24h'));
    onEmit?.(`统计窗口已切换到${window === '近 24h' ? '近 7 天' : '近 24h'}`);
  }

  return (
    <section>
      <div className="sub-tabs">
        <button type="button" className={`sub-tab ${tab === 'radar' ? 'active' : ''}`} onClick={() => setTab('radar')}>
          风险雷达
        </button>
        <button type="button" className={`sub-tab ${tab === 'funnel' ? 'active' : ''}`} onClick={() => setTab('funnel')}>
          处置漏斗
        </button>
      </div>

      {tab === 'radar' ? (
        <div className="stack-list">
          <div className="mini-kpi-grid">
            <div className="mini-kpi">
              <div className="mini-kpi-label">当前风险会话</div>
              <div className="mini-kpi-val">{list.length}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">已确认风险</div>
              <div className="mini-kpi-val">{items.filter((i) => i.confirmed).length}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">阈值</div>
              <div className="mini-kpi-val">{threshold}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">确认率</div>
              <div className="mini-kpi-val">{confirmRate}%</div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">风险强度热力条</div>
            </div>
            <div className="card-body">
              {list.map((item) => (
                <div className="risk-bar" key={`${item.id}-bar`}>
                  <span className="rb-name">{item.customer}</span>
                  <div className="rb-track">
                    <div className="rb-fill" style={{ width: `${item.score}%` }} />
                  </div>
                  <span className="rb-val">{item.score}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">风险雷达</div>
              <div className="slider-wrap">
                <span>阈值 {threshold}</span>
                <input type="range" min="50" max="95" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
              </div>
            </div>
            <div className="card-body">
              <div className="stack-list">
                {list.map((item) => (
                  <div className="risk-row" key={item.id}>
                    <div>
                      <div className="risk-row-title">{item.signal} · {item.customer}</div>
                      <div className="risk-row-sub">会话 {item.session} · 风险分 {item.score}</div>
                    </div>
                    <div className="risk-row-actions">
                      <button className="btn btn-outline" type="button" onClick={() => toggleConfirm(item.id)}>
                        {item.confirmed ? '取消确认' : '确认风险'}
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={() => dismiss(item.id)}>忽略</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="stack-list">
          <div className="card">
            <div className="card-head">
              <div className="card-title">风险处置漏斗</div>
              <button className="btn btn-ghost" type="button" onClick={toggleWindow}>{window}</button>
            </div>
            <div className="card-body">
              <div className="funnel-wrap">
                <div className="funnel-step s1"><span>识别风险 {window === '近 24h' ? 42 : 176}</span></div>
                <div className="funnel-step s2"><span>人工确认 {items.filter((i) => i.confirmed).length}</span></div>
                <div className="funnel-step s3"><span>成功挽回 {window === '近 24h' ? 11 : 54}</span></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">确认转化率</div>
            </div>
            <div className="card-body chart-row">
              <div className="ring-chart" style={donutStyle(confirmRate)}>
                <div className="ring-inner">{confirmRate}%</div>
              </div>
              <div className="stack-list w-full">
                <div className="list-row"><span>识别风险会话</span><span>{window === '近 24h' ? 42 : 176}</span></div>
                <div className="list-row"><span>人工确认风险</span><span>{items.filter((i) => i.confirmed).length}</span></div>
                <div className="list-row"><span>执行挽留动作</span><span>{window === '近 24h' ? 19 : 88}</span></div>
                <div className="list-row"><span>成功挽回退款</span><span>{window === '近 24h' ? 11 : 54}</span></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">模型解释 Top 特征</div>
            </div>
            <div className="card-body">
              <div className="hint-box">
                <div className="hint-item">连续催促频次（权重 0.31）</div>
                <div className="hint-item">历史退款行为（权重 0.24）</div>
                <div className="hint-item">情绪负向值（权重 0.19）</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

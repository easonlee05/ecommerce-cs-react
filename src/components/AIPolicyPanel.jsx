import React, { useMemo, useState } from 'react';

const policySeed = [
  { id: 'p1', name: '高风险会话自动升级', desc: '触发 P1 风险时自动通知主管并置顶会话', enabled: true, impact: 86 },
  { id: 'p2', name: '物流延迟补偿建议', desc: '节点停滞超 24h 时推荐补偿券话术', enabled: true, impact: 74 },
  { id: 'p3', name: '退款挽留二选一策略', desc: '按客诉强度推荐补发或券补偿', enabled: true, impact: 82 },
  { id: 'p4', name: '敏感词自动脱敏', desc: '回复前自动校验并替换风险用语', enabled: false, impact: 67 }
];

function donutStyle(percent) {
  return {
    background: `conic-gradient(var(--primary) ${percent * 3.6}deg, #e7edff ${percent * 3.6}deg)`
  };
}

export function AIPolicyPanel({ onEmit }) {
  const [policies, setPolicies] = useState(policySeed);
  const [temperature, setTemperature] = useState(0.4);
  const [maxLen, setMaxLen] = useState(180);
  const [version, setVersion] = useState('v1.0.0');
  const [tab, setTab] = useState('switch');

  const enabledCount = useMemo(() => policies.filter((p) => p.enabled).length, [policies]);
  const avgImpact = useMemo(
    () => (policies.length ? Math.round(policies.reduce((sum, p) => sum + p.impact, 0) / policies.length) : 0),
    [policies]
  );
  const creativityScore = Math.round(temperature * 100);

  function togglePolicy(id) {
    setPolicies((prev) => prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)));
    onEmit?.('策略状态已切换');
  }

  function publishPolicy() {
    const next = `v1.0.${Math.floor(Math.random() * 90 + 10)}`;
    setVersion(next);
    onEmit?.(`策略已发布 ${next}`, 'success');
  }

  function resetDefault() {
    setPolicies(policySeed);
    setTemperature(0.4);
    setMaxLen(180);
    onEmit?.('参数已恢复默认', 'success');
  }

  return (
    <section>
      <div className="sub-tabs">
        <button type="button" className={`sub-tab ${tab === 'switch' ? 'active' : ''}`} onClick={() => setTab('switch')}>
          策略开关
        </button>
        <button type="button" className={`sub-tab ${tab === 'params' ? 'active' : ''}`} onClick={() => setTab('params')}>
          生成参数
        </button>
      </div>

      {tab === 'switch' ? (
        <div className="stack-list">
          <div className="mini-kpi-grid">
            <div className="mini-kpi">
              <div className="mini-kpi-label">当前版本</div>
              <div className="mini-kpi-val">{version}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">启用策略</div>
              <div className="mini-kpi-val">{enabledCount}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">平均效果</div>
              <div className="mini-kpi-val">{avgImpact}%</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">创造性</div>
              <div className="mini-kpi-val">{creativityScore}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">策略影响热度</div>
            </div>
            <div className="card-body">
              {policies.map((p) => (
                <div className="risk-bar" key={`${p.id}-impact`}>
                  <span className="rb-name">{p.name.slice(0, 8)}</span>
                  <div className="rb-track">
                    <div className="rb-fill" style={{ width: `${p.impact}%` }} />
                  </div>
                  <span className="rb-val">{p.impact}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">策略开关</div>
              <button className="btn btn-primary" type="button" onClick={publishPolicy}>发布配置</button>
            </div>
            <div className="card-body">
              <div className="stack-list">
                {policies.map((p) => (
                  <div className={`policy-row ${p.enabled ? '' : 'off'}`} key={p.id}>
                    <div>
                      <div className="risk-row-title">{p.name}</div>
                      <div className="risk-row-sub">{p.desc}</div>
                    </div>
                    <button className="btn btn-outline" type="button" onClick={() => togglePolicy(p.id)}>
                      {p.enabled ? '关闭' : '开启'}
                    </button>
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
              <div className="card-title">参数可视化</div>
              <button className="btn btn-ghost" type="button" onClick={resetDefault}>恢复默认</button>
            </div>
            <div className="card-body chart-row">
              <div className="ring-chart" style={donutStyle(creativityScore)}>
                <div className="ring-inner">{creativityScore}</div>
              </div>
              <div className="stack-list w-full">
                <div className="list-row"><span>temperature</span><span>{temperature.toFixed(2)}</span></div>
                <div className="list-row"><span>最大字数</span><span>{maxLen}</span></div>
                <div className="list-row"><span>预计稳定性</span><span>{Math.max(60, 100 - creativityScore / 2)}%</span></div>
                <div className="list-row"><span>预计丰富度</span><span>{Math.min(96, 40 + creativityScore)}%</span></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">生成参数</div>
            </div>
            <div className="card-body">
              <div className="slider-group">
                <label>回复创造性（temperature）</label>
                <div className="slider-wrap">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                  />
                  <span>{temperature.toFixed(2)}</span>
                </div>
              </div>

              <div className="slider-group">
                <label>单条回复最大字数</label>
                <div className="slider-wrap">
                  <input
                    type="range"
                    min="80"
                    max="320"
                    step="10"
                    value={maxLen}
                    onChange={(e) => setMaxLen(Number(e.target.value))}
                  />
                  <span>{maxLen}</span>
                </div>
              </div>

              <div className="hint-box">
                <div className="hint-title">线上生效说明</div>
                <div className="hint-item">发布后 30 秒内全量生效。</div>
                <div className="hint-item">策略变更会记录审计日志并支持回滚。</div>
                <div className="hint-item">建议在低峰期调整创造性参数。</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

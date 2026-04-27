import React, { useMemo, useState } from 'react';

const seedRules = [
  { id: 'r1', name: 'P1 风险会话优先', cond: '情绪激动 + 高退款概率', target: '高级坐席组', priority: 1, enabled: true, hit: 88 },
  { id: 'r2', name: 'VIP 客户直连专席', cond: '会员等级 >= 黑金', target: 'VIP 保障组', priority: 2, enabled: true, hit: 76 },
  { id: 'r3', name: '物流问题自动分流', cond: '意图识别=物流', target: '物流协同组', priority: 3, enabled: true, hit: 64 },
  { id: 'r4', name: '售后退货转售后组', cond: '意图识别=退货/退款', target: '售后专员组', priority: 4, enabled: true, hit: 59 }
];

const queueSeed = [
  { id: 'q1', customer: '周**', topic: '错发补发', level: 'P1', wait: '02:12', assigned: '王晨曦', source: '抖店', intent: '补发' },
  { id: 'q2', customer: '高**', topic: '退货咨询', level: 'P2', wait: '01:08', assigned: '陈佳敏', source: '淘宝', intent: '退款' },
  { id: 'q3', customer: '刘**', topic: '物流催件', level: 'P2', wait: '00:54', assigned: '孙易航', source: '京东', intent: '物流' },
  { id: 'q4', customer: '孙**', topic: '开票咨询', level: '普通', wait: '00:40', assigned: '林之遥', source: '视频号', intent: '开票' }
];

function sortRules(rules) {
  return [...rules].sort((a, b) => a.priority - b.priority);
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function AssignmentPanel({ onEmit }) {
  const [rules, setRules] = useState(seedRules);
  const [newRuleName, setNewRuleName] = useState('');
  const [queue, setQueue] = useState(queueSeed);
  const [tab, setTab] = useState('rules');
  const [detailId, setDetailId] = useState('');
  const [draftRule, setDraftRule] = useState(null);

  const orderedRules = useMemo(() => sortRules(rules), [rules]);
  const ruleHealth = useMemo(() => {
    const enabledCount = rules.filter((r) => r.enabled).length;
    const avgHit = rules.length ? Math.round(rules.reduce((sum, r) => sum + r.hit, 0) / rules.length) : 0;
    return { enabledCount, avgHit };
  }, [rules]);

  const activeRule = useMemo(() => rules.find((r) => r.id === detailId) || null, [rules, detailId]);
  const activeQueue = useMemo(() => queue.find((q) => q.id === detailId) || null, [queue, detailId]);

  function toggleRule(id) {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
    onEmit?.('规则状态已切换');
  }

  function moveRule(id, direction) {
    setRules((prev) => {
      const ordered = sortRules(prev);
      const idx = ordered.findIndex((r) => r.id === id);
      const swap = idx + direction;
      if (idx < 0 || swap < 0 || swap >= ordered.length) return prev;

      const current = ordered[idx];
      const target = ordered[swap];
      const next = ordered.map((r) => {
        if (r.id === current.id) return { ...r, priority: target.priority };
        if (r.id === target.id) return { ...r, priority: current.priority };
        return r;
      });
      return next;
    });
    onEmit?.('规则优先级已调整');
  }

  function addRule() {
    const text = newRuleName.trim();
    if (!text) {
      onEmit?.('请先输入规则名称', 'warn');
      return;
    }
    setRules((prev) => [
      ...prev,
      {
        id: `r${Date.now()}`,
        name: text,
        cond: '自定义条件',
        target: '待配置分组',
        priority: prev.length + 1,
        enabled: true,
        hit: rand(42, 78)
      }
    ]);
    setNewRuleName('');
    onEmit?.('新规则已创建', 'success');
  }

  function refreshQueue() {
    setQueue((prev) =>
      prev.map((row) => {
        const mm = String(rand(0, 2)).padStart(2, '0');
        const ss = String(rand(0, 59)).padStart(2, '0');
        return { ...row, wait: `${mm}:${ss}` };
      })
    );
    setRules((prev) => prev.map((r) => ({ ...r, hit: Math.max(40, Math.min(96, r.hit + rand(-4, 7))) })));
    onEmit?.('分配队列已刷新');
  }

  function openRuleDetail(rule) {
    setDetailId(rule.id);
    setDraftRule({ ...rule });
  }

  function saveRuleDetail() {
    if (!draftRule) return;
    setRules((prev) => prev.map((r) => (r.id === draftRule.id ? { ...r, ...draftRule } : r)));
    onEmit?.(`规则 ${draftRule.name} 已保存`, 'success');
    setDetailId('');
    setDraftRule(null);
  }

  function openQueueDetail(item) {
    setDetailId(item.id);
    setDraftRule(null);
  }

  function manualAssign(id) {
    setQueue((prev) => prev.map((q) => (q.id === id ? { ...q, assigned: '人工接管组', level: 'P1' } : q)));
    onEmit?.('已切换到人工接管组', 'success');
  }

  return (
    <section>
      <div className="sub-tabs">
        <button type="button" className={`sub-tab ${tab === 'rules' ? 'active' : ''}`} onClick={() => setTab('rules')}>
          规则编排
        </button>
        <button type="button" className={`sub-tab ${tab === 'queue' ? 'active' : ''}`} onClick={() => setTab('queue')}>
          分配队列
        </button>
      </div>

      {tab === 'rules' ? (
        <div className="stack-list">
          <div className="mini-kpi-grid">
            <div className="mini-kpi">
              <div className="mini-kpi-label">规则总数</div>
              <div className="mini-kpi-val">{rules.length}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">启用规则</div>
              <div className="mini-kpi-val">{ruleHealth.enabledCount}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">平均命中率</div>
              <div className="mini-kpi-val">{ruleHealth.avgHit}%</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">高优先级会话</div>
              <div className="mini-kpi-val">{queue.filter((q) => q.level !== '普通').length}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">规则命中热度</div>
              <button className="btn btn-ghost" type="button" onClick={refreshQueue}>刷新热度</button>
            </div>
            <div className="card-body">
              {orderedRules.map((rule) => (
                <div key={`${rule.id}-heat`} className="risk-bar">
                  <span className="rb-name">{rule.name}</span>
                  <div className="rb-track">
                    <div className="rb-fill" style={{ width: `${rule.hit}%` }} />
                  </div>
                  <span className="rb-val">{rule.hit}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">分配规则编排</div>
              <button className="btn btn-outline" type="button" onClick={addRule}>
                <i className="ri-add-line" />新增规则
              </button>
            </div>
            <div className="card-body">
              <div className="inline-editor">
                <input value={newRuleName} onChange={(e) => setNewRuleName(e.target.value)} placeholder="输入规则名称，例如：夜间会话溢出分流" />
                <button className="btn btn-primary" type="button" onClick={addRule}>
                  添加
                </button>
              </div>

              <div className="stack-list">
                {orderedRules.map((rule, index) => (
                  <div className={`rule-card ${rule.enabled ? '' : 'off'}`} key={rule.id}>
                    <div className="rule-main">
                      <div className="rule-title">
                        <span className="rule-order">#{index + 1}</span>
                        <b>{rule.name}</b>
                        <span className={`badge ${rule.enabled ? 'ok' : 'muted'}`}>{rule.enabled ? '启用中' : '已停用'}</span>
                      </div>
                      <div className="rule-sub">命中条件：{rule.cond}</div>
                      <div className="rule-sub">目标队列：{rule.target}</div>
                    </div>

                    <div className="rule-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => moveRule(rule.id, -1)}>上移</button>
                      <button type="button" className="btn btn-ghost" onClick={() => moveRule(rule.id, 1)}>下移</button>
                      <button type="button" className="btn btn-outline" onClick={() => toggleRule(rule.id)}>
                        {rule.enabled ? '停用' : '启用'}
                      </button>
                      <button type="button" className="btn btn-outline" onClick={() => openRuleDetail(rule)}>详情</button>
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
              <div className="card-title">分配漏斗</div>
              <button className="btn btn-ghost" type="button" onClick={refreshQueue}>刷新</button>
            </div>
            <div className="card-body">
              <div className="funnel-wrap">
                <div className="funnel-step s1"><span>进入队列 {queue.length + 8}</span></div>
                <div className="funnel-step s2"><span>智能匹配 {queue.length + 2}</span></div>
                <div className="funnel-step s3"><span>完成分配 {queue.length}</span></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">实时分配队列</div>
            </div>
            <div className="card-body">
              <div className="table-scroll">
                <table className="table">
                  <thead>
                    <tr>
                      <th>客户</th>
                      <th>主题</th>
                      <th>等级</th>
                      <th>等待时长</th>
                      <th>当前坐席</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queue.map((q) => (
                      <tr key={q.id}>
                        <td>{q.customer}</td>
                        <td>{q.topic}</td>
                        <td>{q.level}</td>
                        <td>{q.wait}</td>
                        <td>{q.assigned}</td>
                        <td className="table-actions">
                          <button className="btn btn-ghost" type="button" onClick={() => openQueueDetail(q)}>详情</button>
                          <button className="btn btn-outline" type="button" onClick={() => manualAssign(q.id)}>人工接管</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {draftRule ? (
        <div className="modal-mask" onClick={() => { setDetailId(''); setDraftRule(null); }}>
          <div className="modal-card side-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <div className="card-title">规则详情 · {draftRule.name}</div>
              <button type="button" className="btn btn-outline" onClick={() => { setDetailId(''); setDraftRule(null); }}>关闭</button>
            </div>
            <div className="card-body modal-body">
              <div className="stack-list">
                <div className="slider-group">
                  <label>规则名称</label>
                  <input className="select-mini" style={{ width: '100%' }} value={draftRule.name} onChange={(e) => setDraftRule((prev) => ({ ...prev, name: e.target.value }))} />
                </div>
                <div className="slider-group">
                  <label>命中条件</label>
                  <input className="select-mini" style={{ width: '100%' }} value={draftRule.cond} onChange={(e) => setDraftRule((prev) => ({ ...prev, cond: e.target.value }))} />
                </div>
                <div className="slider-group">
                  <label>目标队列</label>
                  <input className="select-mini" style={{ width: '100%' }} value={draftRule.target} onChange={(e) => setDraftRule((prev) => ({ ...prev, target: e.target.value }))} />
                </div>
                <div className="slider-group">
                  <label>命中热度</label>
                  <div className="slider-wrap">
                    <input type="range" min="30" max="98" value={draftRule.hit} onChange={(e) => setDraftRule((prev) => ({ ...prev, hit: Number(e.target.value) }))} />
                    <span>{draftRule.hit}%</span>
                  </div>
                </div>
                <div className="head-actions">
                  <button className="btn btn-primary" type="button" onClick={saveRuleDetail}>保存规则</button>
                  <button className="btn btn-outline" type="button" onClick={() => toggleRule(draftRule.id)}>{draftRule.enabled ? '停用' : '启用'}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {activeQueue ? (
        <div className="modal-mask" onClick={() => setDetailId('')}>
          <div className="modal-card side-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <div className="card-title">队列详情 · {activeQueue.customer}</div>
              <button type="button" className="btn btn-outline" onClick={() => setDetailId('')}>关闭</button>
            </div>
            <div className="card-body modal-body">
              <div className="stack-list">
                <div className="detail-item"><span>会话主题</span><b>{activeQueue.topic}</b></div>
                <div className="detail-item"><span>优先级</span><b>{activeQueue.level}</b></div>
                <div className="detail-item"><span>来源渠道</span><b>{activeQueue.source}</b></div>
                <div className="detail-item"><span>意图识别</span><b>{activeQueue.intent}</b></div>
                <div className="detail-item"><span>当前坐席</span><b>{activeQueue.assigned}</b></div>
                <div className="detail-item"><span>等待时长</span><b>{activeQueue.wait}</b></div>
                <div className="head-actions">
                  <button className="btn btn-primary" type="button" onClick={() => manualAssign(activeQueue.id)}>转人工接管组</button>
                  <button className="btn btn-outline" type="button" onClick={() => setDetailId('')}>完成</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

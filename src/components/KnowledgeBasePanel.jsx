import React, { useMemo, useState } from 'react';

const faqSeed = [
  { id: 'k1', q: '物流一直不更新怎么办？', a: '先核实物流节点，再触发催件流程并补偿券。', tag: '物流', enabled: true, hit: 1284, quality: 89 },
  { id: 'k2', q: '拆封商品是否可退？', a: '确认是否影响二次销售，符合条件可走 7 天无理由。', tag: '售后', enabled: true, hit: 935, quality: 84 },
  { id: 'k3', q: '企业专票如何申请？', a: '引导客户在订单详情填写开票资料并提交。', tag: '发票', enabled: true, hit: 623, quality: 80 },
  { id: 'k4', q: '优惠券补偿标准', a: '按延迟等级自动发放 5-20 元补偿券。', tag: '补偿', enabled: false, hit: 412, quality: 73 }
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function donutStyle(percent) {
  return {
    background: `conic-gradient(var(--primary) ${percent * 3.6}deg, #e7edff ${percent * 3.6}deg)`
  };
}

function hitWidth(hit) {
  return Math.min(100, Math.max(8, Math.round((hit / 1400) * 100)));
}

export function KnowledgeBasePanel({ onEmit }) {
  const [entries, setEntries] = useState(faqSeed);
  const [keyword, setKeyword] = useState('');
  const [draftQ, setDraftQ] = useState('');
  const [draftA, setDraftA] = useState('');
  const [period, setPeriod] = useState('本周');
  const [tab, setTab] = useState('manage');

  const [activeId, setActiveId] = useState('');
  const [detailDraft, setDetailDraft] = useState(null);
  const [simulateInput, setSimulateInput] = useState('客户问：物流 2 天没更新，能不能补偿？');
  const [simulated, setSimulated] = useState('');

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.q.toLowerCase().includes(q) || e.a.toLowerCase().includes(q) || e.tag.toLowerCase().includes(q));
  }, [entries, keyword]);

  const activeEntry = useMemo(() => entries.find((e) => e.id === activeId) || null, [entries, activeId]);

  const useRate = period === '本周' ? 72 : 69;
  const editRate = period === '本周' ? 28 : 31;

  function toggleEntry(id) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e)));
    onEmit?.('知识条目状态已更新');
  }

  function addEntry() {
    const q = draftQ.trim();
    const a = draftA.trim();
    if (!q || !a) {
      onEmit?.('问题和答案都需要填写', 'warn');
      return;
    }
    setEntries((prev) => [
      {
        id: `k${Date.now()}`,
        q,
        a,
        tag: '自定义',
        enabled: true,
        hit: 0,
        quality: rand(70, 86)
      },
      ...prev
    ]);
    setDraftQ('');
    setDraftA('');
    onEmit?.('知识条目已发布', 'success');
  }

  function switchPeriod() {
    setPeriod((p) => (p === '本周' ? '本月' : '本周'));
    setEntries((prev) => prev.map((e) => ({ ...e, hit: Math.max(0, e.hit + rand(-60, 80)), quality: Math.max(60, Math.min(96, e.quality + rand(-2, 2))) })));
    onEmit?.('联动效果已刷新');
  }

  function openDetail(entry) {
    setActiveId(entry.id);
    setDetailDraft({ ...entry });
    setSimulated('');
  }

  function saveDetail() {
    if (!detailDraft) return;
    setEntries((prev) => prev.map((e) => (e.id === detailDraft.id ? { ...e, ...detailDraft } : e)));
    onEmit?.('条目已保存', 'success');
    setActiveId('');
    setDetailDraft(null);
  }

  function applyInSession(id) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, hit: e.hit + rand(2, 9) } : e)));
    onEmit?.('已投放到会话建议链路', 'success');
  }

  function simulateAnswer() {
    if (!detailDraft) return;
    const query = simulateInput.trim() || '客户问：请协助处理';
    const answer = `识别问题：${query}\n推荐答复：${detailDraft.a}\n后续动作：引导客户提供订单号并触发 ${detailDraft.tag} 处理流程。`;
    setSimulated(answer);
    onEmit?.('已生成联动模拟结果');
  }

  return (
    <section>
      <div className="sub-tabs">
        <button type="button" className={`sub-tab ${tab === 'manage' ? 'active' : ''}`} onClick={() => setTab('manage')}>
          条目管理
        </button>
        <button type="button" className={`sub-tab ${tab === 'effect' ? 'active' : ''}`} onClick={() => setTab('effect')}>
          联动效果
        </button>
      </div>

      {tab === 'manage' ? (
        <div className="stack-list">
          <div className="mini-kpi-grid">
            <div className="mini-kpi">
              <div className="mini-kpi-label">知识条目</div>
              <div className="mini-kpi-val">{entries.length}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">启用中</div>
              <div className="mini-kpi-val">{entries.filter((e) => e.enabled).length}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">近 7 天命中</div>
              <div className="mini-kpi-val">{entries.reduce((sum, e) => sum + e.hit, 0)}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">缺口告警</div>
              <div className="mini-kpi-val">{period === '本周' ? 12 : 34}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">Top 命中条目</div>
            </div>
            <div className="card-body">
              {entries
                .slice()
                .sort((a, b) => b.hit - a.hit)
                .slice(0, 4)
                .map((item) => (
                  <div key={`${item.id}-bar`} className="risk-bar">
                    <span className="rb-name">{item.tag}</span>
                    <div className="rb-track">
                      <div className="rb-fill" style={{ width: `${hitWidth(item.hit)}%` }} />
                    </div>
                    <span className="rb-val">{item.hit}</span>
                  </div>
                ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">知识条目管理</div>
              <button className="btn btn-outline" type="button" onClick={addEntry}>发布条目</button>
            </div>
            <div className="card-body">
              <div className="inline-editor multiline">
                <input value={draftQ} onChange={(e) => setDraftQ(e.target.value)} placeholder="问题：例如 客户要求仅退款怎么处理？" />
                <textarea value={draftA} onChange={(e) => setDraftA(e.target.value)} placeholder="答案：输入推荐话术和处理动作" />
                <button className="btn btn-primary" type="button" onClick={addEntry}>新增</button>
              </div>

              <div className="inline-editor">
                <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索知识条目" />
              </div>

              <div className="stack-list">
                {filtered.map((e) => (
                  <div key={e.id} className={`kb-card ${e.enabled ? '' : 'off'}`}>
                    <div className="kb-head">
                      <b>{e.q}</b>
                      <span className="tag tag-channel">{e.tag}</span>
                    </div>
                    <div className="kb-answer">{e.a}</div>
                    <div className="kb-foot">
                      <span>近 7 天命中 {e.hit} 次 · 质量 {e.quality}</span>
                      <div className="table-actions">
                        <button type="button" className="btn btn-outline" onClick={() => toggleEntry(e.id)}>
                          {e.enabled ? '停用' : '启用'}
                        </button>
                        <button type="button" className="btn btn-ghost" onClick={() => openDetail(e)}>详情</button>
                        <button type="button" className="btn btn-ghost" onClick={() => applyInSession(e.id)}>投放</button>
                      </div>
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
              <div className="card-title">联动效果监控</div>
              <button className="btn btn-ghost" type="button" onClick={switchPeriod}>{period}</button>
            </div>
            <div className="card-body chart-row">
              <div className="ring-chart" style={donutStyle(useRate)}>
                <div className="ring-inner">{useRate}%</div>
              </div>
              <div className="stack-list w-full">
                <div className="list-row"><span>AI 推荐采用率</span><span>{useRate}%</span></div>
                <div className="list-row"><span>首响时长改善</span><span>{period === '本周' ? '19%' : '23%'}</span></div>
                <div className="list-row"><span>人工编辑率</span><span>{editRate}%</span></div>
                <div className="list-row"><span>知识缺口告警</span><span>{period === '本周' ? '12 条' : '34 条'}</span></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">待补齐高频问法</div>
            </div>
            <div className="card-body">
              <div className="hint-box">
                <div className="hint-item">“补发要多久到？”（近 3 天 214 次）</div>
                <div className="hint-item">“赠品漏发怎么补？”（近 3 天 137 次）</div>
                <div className="hint-item">“运费险理赔时效？”（近 3 天 95 次）</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {detailDraft ? (
        <div className="modal-mask" onClick={() => { setActiveId(''); setDetailDraft(null); }}>
          <div className="modal-card side-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <div className="card-title">条目详情 · {detailDraft.tag}</div>
              <button type="button" className="btn btn-outline" onClick={() => { setActiveId(''); setDetailDraft(null); }}>关闭</button>
            </div>
            <div className="card-body modal-body">
              <div className="stack-list">
                <div className="slider-group">
                  <label>问题</label>
                  <input className="select-mini" style={{ width: '100%' }} value={detailDraft.q} onChange={(e) => setDetailDraft((prev) => ({ ...prev, q: e.target.value }))} />
                </div>
                <div className="slider-group">
                  <label>答案</label>
                  <textarea className="select-mini" style={{ width: '100%', height: 88, paddingTop: 8 }} value={detailDraft.a} onChange={(e) => setDetailDraft((prev) => ({ ...prev, a: e.target.value }))} />
                </div>
                <div className="slider-group">
                  <label>标签</label>
                  <input className="select-mini" style={{ width: '100%' }} value={detailDraft.tag} onChange={(e) => setDetailDraft((prev) => ({ ...prev, tag: e.target.value }))} />
                </div>
                <div className="slider-group">
                  <label>质量评分</label>
                  <div className="slider-wrap">
                    <input type="range" min="50" max="99" value={detailDraft.quality} onChange={(e) => setDetailDraft((prev) => ({ ...prev, quality: Number(e.target.value) }))} />
                    <span>{detailDraft.quality}</span>
                  </div>
                </div>

                <div className="detail-block">
                  <div className="detail-label">会话联动模拟</div>
                  <div className="inline-editor multiline">
                    <textarea value={simulateInput} onChange={(e) => setSimulateInput(e.target.value)} placeholder="输入客户问题用于模拟" />
                    <button className="btn btn-outline" type="button" onClick={simulateAnswer}>生成模拟</button>
                  </div>
                  {simulated ? <pre className="sim-result">{simulated}</pre> : null}
                </div>

                <div className="head-actions">
                  <button className="btn btn-primary" type="button" onClick={saveDetail}>保存条目</button>
                  <button className="btn btn-outline" type="button" onClick={() => toggleEntry(detailDraft.id)}>{detailDraft.enabled ? '停用' : '启用'}</button>
                  <button className="btn btn-outline" type="button" onClick={() => applyInSession(detailDraft.id)}>投放会话</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {activeEntry && !detailDraft ? (
        <div className="modal-mask" onClick={() => setActiveId('')}>
          <div className="modal-card side-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <div className="card-title">条目预览</div>
              <button type="button" className="btn btn-outline" onClick={() => setActiveId('')}>关闭</button>
            </div>
            <div className="card-body modal-body">
              <div className="detail-item"><span>问题</span><b>{activeEntry.q}</b></div>
              <div className="detail-item"><span>答案</span><b>{activeEntry.a}</b></div>
              <div className="detail-item"><span>命中</span><b>{activeEntry.hit}</b></div>
              <div className="detail-item"><span>质量</span><b>{activeEntry.quality}</b></div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

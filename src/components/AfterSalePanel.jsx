import React, { useMemo, useState } from 'react';

const ticketSeed = [
  {
    id: 'TK102',
    type: '错发补发',
    customer: '周**',
    sla: '00:22',
    status: '待仓库确认',
    risk: '高',
    owner: '陈佳敏',
    channel: '抖店',
    orderNo: 'DD202604240917',
    amount: '¥699',
    createdAt: '2026-04-24 17:20',
    timeline: ['17:20 创建工单', '17:26 客服补充证据', '17:29 待仓库确认'],
    notes: '客户明日急用，优先走先补发后回收。',
    progress: 48,
    reason: '客户收到错误尺码，要求次日送达补发件'
  },
  {
    id: 'TK086',
    type: '物流延迟',
    customer: '刘**',
    sla: '00:12',
    status: '即将超时',
    risk: '中',
    owner: '王晨曦',
    channel: '淘宝',
    orderNo: 'TB202604235812',
    amount: '¥249',
    createdAt: '2026-04-24 16:58',
    timeline: ['16:58 创建工单', '17:03 已催物流', '17:18 SLA 预警'],
    notes: '可发 5 元延迟补偿券，降低差评风险。',
    progress: 72,
    reason: '客户要求确认具体到达时间并补偿'
  },
  {
    id: 'TK079',
    type: '质量投诉',
    customer: '梁**',
    sla: '01:08',
    status: '待商家审核',
    risk: '中',
    owner: '孙易航',
    channel: '视频号小店',
    orderNo: 'WX202604239815',
    amount: '¥169',
    createdAt: '2026-04-24 16:20',
    timeline: ['16:20 创建工单', '16:34 上传质检照片', '16:47 待商家审核'],
    notes: '建议先行换货并回收问题商品。',
    progress: 36,
    reason: '客户反馈商品划痕，要求退一赔三'
  },
  {
    id: 'TK071',
    type: '退货退款',
    customer: '赵**',
    sla: '已完成',
    status: '已关闭',
    risk: '低',
    owner: '林之遥',
    channel: '京东',
    orderNo: 'JD202604241031',
    amount: '¥2480',
    createdAt: '2026-04-24 15:12',
    timeline: ['15:12 创建工单', '15:21 审核通过', '15:35 退款成功并关闭'],
    notes: '已完成服务闭环，建议 3 天后回访。',
    progress: 100,
    reason: '高客单订单，优先退款后追踪回访'
  }
];

function nextSlaFromStatus(status) {
  if (status === '待仓库确认') return '00:30';
  if (status === '待物流回执') return '00:45';
  if (status === '待客户确认') return '00:20';
  if (status === '待财务退款') return '00:40';
  return '00:25';
}

function ringStyle(percent) {
  return {
    background: `conic-gradient(var(--primary) ${percent * 3.6}deg, #e7edff ${percent * 3.6}deg)`
  };
}

function riskClass(risk) {
  if (risk === '高') return 'high';
  if (risk === '中') return 'mid';
  return 'low';
}

function statusClass(status) {
  if (status === '已关闭') return 'offline';
  if (status.includes('超时')) return 'busy';
  return 'online';
}

function stageIndex(status) {
  if (status.includes('仓库')) return 0;
  if (status.includes('物流')) return 1;
  if (status.includes('客户')) return 2;
  if (status === '已关闭') return 3;
  return 1;
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function AfterSalePanel({ onEmit }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [tickets, setTickets] = useState(ticketSeed);
  const [tab, setTab] = useState('pool');
  const [activeTicketId, setActiveTicketId] = useState('');

  const view = useMemo(() => {
    if (statusFilter === 'all') return tickets;
    if (statusFilter === 'open') return tickets.filter((t) => t.status !== '已关闭');
    if (statusFilter === 'closed') return tickets.filter((t) => t.status === '已关闭');
    return tickets;
  }, [tickets, statusFilter]);

  const activeTicket = useMemo(() => tickets.find((t) => t.id === activeTicketId) || null, [tickets, activeTicketId]);

  const metrics = useMemo(() => {
    const open = tickets.filter((t) => t.status !== '已关闭');
    const high = tickets.filter((t) => t.risk === '高').length;
    const timeout = tickets.filter((t) => t.status.includes('超时')).length;
    const warehouse = tickets.filter((t) => t.status.includes('仓库')).length;
    const logistics = tickets.filter((t) => t.status.includes('物流')).length;
    return {
      total: tickets.length,
      open: open.length,
      high,
      timeout,
      warehouse,
      logistics,
      closeRate: tickets.length ? Math.round(((tickets.length - open.length) / tickets.length) * 100) : 0,
      avgSlaScore: Math.max(62, 96 - timeout * 8 - high * 3)
    };
  }, [tickets]);

  function closeTicket(id) {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: '已关闭',
              sla: '已完成',
              progress: 100,
              timeline: [...t.timeline, `${new Date().toLocaleTimeString()} 工单关闭归档`]
            }
          : t
      )
    );
    onEmit?.(`工单 ${id} 已关闭`, 'success');
  }

  function createReissueTicket() {
    const id = `TK${Math.floor(Math.random() * 900 + 100)}`;
    const hh = String(new Date().getHours()).padStart(2, '0');
    const mm = String(new Date().getMinutes()).padStart(2, '0');
    const stamp = `${hh}:${mm}`;
    const createdAt = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(
      new Date().getDate()
    ).padStart(2, '0')} ${stamp}`;
    const next = {
      id,
      type: '补发处理',
      customer: '新客户',
      sla: '00:30',
      status: '待仓库确认',
      risk: '中',
      owner: '待分配',
      channel: '抖店',
      orderNo: `DD${Math.floor(Math.random() * 9000000 + 1000000)}`,
      amount: `¥${rand(39, 899)}`,
      createdAt,
      timeline: [`${stamp} 创建工单`],
      notes: '系统自动创建，请补充诉求详情。',
      progress: 20,
      reason: '系统识别客户二次催促，触发补发工单'
    };
    setTickets((prev) => [next, ...prev]);
    setStatusFilter('all');
    onEmit?.(`已创建补发单 ${id}`, 'success');
  }

  function openDetail(id) {
    setActiveTicketId(id);
    onEmit?.(`已打开工单 ${id} 详情`);
  }

  function promoteTicket(id) {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id || t.status === '已关闭') return t;
        const nextStatus = '待主管复核';
        return {
          ...t,
          risk: '高',
          status: nextStatus,
          sla: '00:15',
          progress: Math.max(35, t.progress),
          timeline: [...t.timeline, `${new Date().toLocaleTimeString()} 升级至主管复核`]
        };
      })
    );
    onEmit?.(`工单 ${id} 已升级处理`, 'warn');
  }

  function transferTicket(id) {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id || t.status === '已关闭') return t;
        const nextStatus = '待物流回执';
        return {
          ...t,
          owner: '物流协同组',
          status: nextStatus,
          sla: nextSlaFromStatus(nextStatus),
          progress: Math.max(t.progress, 58),
          timeline: [...t.timeline, `${new Date().toLocaleTimeString()} 已转派物流协同组`]
        };
      })
    );
    onEmit?.(`工单 ${id} 已转派`, 'success');
  }

  function updateActiveStatus(nextStatus) {
    if (!activeTicket) return;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== activeTicket.id) return t;
        const progress = nextStatus === '已关闭' ? 100 : Math.min(95, t.progress + 18);
        return {
          ...t,
          status: nextStatus,
          progress,
          sla: nextStatus === '已关闭' ? '已完成' : nextSlaFromStatus(nextStatus),
          timeline: [...t.timeline, `${new Date().toLocaleTimeString()} 状态更新为${nextStatus}`]
        };
      })
    );
    onEmit?.(`工单 ${activeTicket.id} 状态已更新为${nextStatus}`, 'success');
  }

  return (
    <section>
      <div className="sub-tabs">
        <button type="button" className={`sub-tab ${tab === 'pool' ? 'active' : ''}`} onClick={() => setTab('pool')}>
          工单总览
        </button>
        <button type="button" className={`sub-tab ${tab === 'actions' ? 'active' : ''}`} onClick={() => setTab('actions')}>
          动作面板
        </button>
      </div>

      {tab === 'pool' ? (
        <div className="stack-list">
          <div className="mini-kpi-grid">
            <div className="mini-kpi">
              <div className="mini-kpi-label">总工单</div>
              <div className="mini-kpi-val">{metrics.total}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">处理中</div>
              <div className="mini-kpi-val">{metrics.open}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">高风险</div>
              <div className="mini-kpi-val">{metrics.high}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">超时预警</div>
              <div className="mini-kpi-val">{metrics.timeout}</div>
            </div>
          </div>

          <div className="after-main-grid">
            <div className="card">
              <div className="card-head">
                <div className="card-title">工单看板（可直接操作）</div>
                <button className="btn btn-primary" type="button" onClick={createReissueTicket}>
                  <i className="ri-add-line" />新建补发单
                </button>
              </div>
              <div className="card-body after-ticket-body">
              <div className="ticket-wall">
                {view.map((t) => (
                  <article key={t.id} className={`ticket-wall-item ${riskClass(t.risk)}`}>
                    <div className="ticket-wall-head">
                      <div>
                        <div className="ticket-id-line">
                          <b>{t.id}</b>
                          <span className={`risk-pill ${riskClass(t.risk)}`}>{t.risk}风险</span>
                        </div>
                        <div className="ticket-meta-line">{t.type} · {t.customer} · {t.channel}</div>
                      </div>
                      <span className={`ticket-state ${statusClass(t.status)}`}>
                        <span className={`status-dot ${statusClass(t.status)}`} />
                        {t.status}
                      </span>
                    </div>

                    <div className="ticket-wall-desc">{t.reason}</div>

                    <div className="ticket-wall-metrics">
                      <div>
                        <span>负责人</span>
                        <b>{t.owner}</b>
                      </div>
                      <div>
                        <span>SLA</span>
                        <b>{t.sla}</b>
                      </div>
                      <div>
                        <span>订单金额</span>
                        <b>{t.amount}</b>
                      </div>
                    </div>

                    <div className="inline-progress large">
                      <div className="ip-track">
                        <div className="ip-fill" style={{ width: `${t.progress}%` }} />
                      </div>
                      <span>{t.progress}%</span>
                    </div>

                    <div className="ticket-wall-actions">
                      <button className="btn btn-ghost" type="button" onClick={() => openDetail(t.id)}>
                        详情
                      </button>
                      <button className="btn btn-outline" type="button" onClick={() => promoteTicket(t.id)} disabled={t.status === '已关闭'}>
                        升级
                      </button>
                      <button className="btn btn-outline" type="button" onClick={() => transferTicket(t.id)} disabled={t.status === '已关闭'}>
                        转派
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={() => closeTicket(t.id)} disabled={t.status === '已关闭'}>
                        关闭
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

            <div className="after-side-stack">
              <div className="card">
                <div className="card-head">
                  <div className="card-title">售后态势</div>
                  <div className="head-actions">
                    <button className={`btn btn-outline ${statusFilter === 'all' ? 'selected' : ''}`} onClick={() => setStatusFilter('all')} type="button">
                      全部
                    </button>
                    <button className={`btn btn-outline ${statusFilter === 'open' ? 'selected' : ''}`} onClick={() => setStatusFilter('open')} type="button">
                      处理中
                    </button>
                    <button className={`btn btn-outline ${statusFilter === 'closed' ? 'selected' : ''}`} onClick={() => setStatusFilter('closed')} type="button">
                      已关闭
                    </button>
                  </div>
                </div>
                <div className="card-body">
                  <div className="after-stage-row">
                    <div className="after-stage-pill"><span>待仓库</span><b>{metrics.warehouse}</b></div>
                    <div className="after-stage-pill"><span>待物流</span><b>{metrics.logistics}</b></div>
                    <div className="after-stage-pill"><span>超时预警</span><b>{metrics.timeout}</b></div>
                    <div className="after-stage-pill"><span>闭环率</span><b>{metrics.closeRate}%</b></div>
                  </div>
                  <div className="funnel-wrap">
                    <div className="funnel-step s1">
                      <span>创建工单 {metrics.total}</span>
                    </div>
                    <div className="funnel-step s2">
                      <span>处理中 {metrics.open}</span>
                    </div>
                    <div className="funnel-step s3">
                      <span>已闭环 {metrics.total - metrics.open}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-head">
                  <div className="card-title">SLA 健康度</div>
                </div>
                <div className="card-body chart-row">
                  <div className="ring-chart" style={ringStyle(metrics.avgSlaScore)}>
                    <div className="ring-inner">{metrics.avgSlaScore}</div>
                  </div>
                  <div className="stack-list w-full">
                    <div className="risk-bar">
                      <span className="rb-name">仓库确认时效</span>
                      <div className="rb-track">
                        <div className="rb-fill" style={{ width: `${Math.max(30, metrics.avgSlaScore - 8)}%` }} />
                      </div>
                      <span className="rb-val">A</span>
                    </div>
                    <div className="risk-bar">
                      <span className="rb-name">物流回执时效</span>
                      <div className="rb-track">
                        <div className="rb-fill" style={{ width: `${Math.max(24, metrics.avgSlaScore - 14)}%` }} />
                      </div>
                      <span className="rb-val">B+</span>
                    </div>
                    <div className="risk-bar">
                      <span className="rb-name">高风险处置</span>
                      <div className="rb-track">
                        <div className="rb-fill" style={{ width: `${Math.max(26, metrics.avgSlaScore - 10)}%` }} />
                      </div>
                      <span className="rb-val">A-</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="stack-list">
          <div className="card">
            <div className="card-head">
              <div className="card-title">工单动作面板</div>
              <button className="btn btn-primary" type="button" onClick={createReissueTicket}>创建补发单</button>
            </div>
            <div className="card-body">
              <div className="list-row"><span>待仓库处理</span><span>{tickets.filter((t) => t.status.includes('仓库')).length}</span></div>
              <div className="list-row"><span>待物流回执</span><span>{tickets.filter((t) => t.status.includes('物流')).length}</span></div>
              <div className="list-row"><span>待主管复核</span><span>{tickets.filter((t) => t.status.includes('主管')).length}</span></div>
              <div className="list-row"><span>待客户确认</span><span>{tickets.filter((t) => t.status.includes('客户')).length}</span></div>

              <div className="funnel-wrap">
                <div className="funnel-step s1"><span>创建 {metrics.total}</span></div>
                <div className="funnel-step s2"><span>处理中 {metrics.open}</span></div>
                <div className="funnel-step s3"><span>已闭环 {metrics.total - metrics.open}</span></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">闭环建议</div>
            </div>
            <div className="card-body">
              <div className="hint-box">
                <div className="hint-title">自动化策略</div>
                <div className="hint-item">即将超时工单可批量升级，减少 SLA 违约。</div>
                <div className="hint-item">物流类工单建议自动催件 + 客户回执提醒。</div>
                <div className="hint-item">高风险单优先分配资深坐席并缩短复核链路。</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTicket ? (
        <div className="modal-mask" onClick={() => setActiveTicketId('')}>
          <div className="modal-card ticket-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <div className="ticket-modal-title">
                <div className="card-title">工单详情 · {activeTicket.id}</div>
                <div className="ticket-meta-line">
                  <span className={`status-dot ${statusClass(activeTicket.status)}`} />
                  {activeTicket.status}
                  <span className={`risk-pill ${riskClass(activeTicket.risk)}`}>{activeTicket.risk}风险</span>
                </div>
              </div>
              <button type="button" className="btn btn-outline" onClick={() => setActiveTicketId('')}>关闭</button>
            </div>

            <div className="card-body modal-body">
              <div className="ticket-command-grid">
                <div className="ticket-modal-panel">
                  <div className="detail-grid compact">
                    <div className="detail-item"><span>类型</span><b>{activeTicket.type}</b></div>
                    <div className="detail-item"><span>客户</span><b>{activeTicket.customer}</b></div>
                    <div className="detail-item"><span>渠道</span><b>{activeTicket.channel}</b></div>
                    <div className="detail-item"><span>订单号</span><b>{activeTicket.orderNo}</b></div>
                    <div className="detail-item"><span>金额</span><b>{activeTicket.amount}</b></div>
                    <div className="detail-item"><span>负责人</span><b>{activeTicket.owner}</b></div>
                    <div className="detail-item"><span>创建时间</span><b>{activeTicket.createdAt}</b></div>
                    <div className="detail-item"><span>SLA</span><b>{activeTicket.sla}</b></div>
                    <div className="detail-item"><span>风险等级</span><b><span className={`risk-pill ${riskClass(activeTicket.risk)}`}>{activeTicket.risk}风险</span></b></div>
                  </div>

                  <div className="detail-block tight">
                    <div className="detail-label">问题摘要</div>
                    <p>{activeTicket.reason}</p>
                  </div>

                  <div className="detail-block tight">
                    <div className="detail-label">处理备注</div>
                    <p>{activeTicket.notes}</p>
                  </div>

                  <div className="detail-block tight">
                    <div className="detail-label">当前进度</div>
                    <div className="inline-progress large">
                      <div className="ip-track">
                        <div className="ip-fill" style={{ width: `${activeTicket.progress}%` }} />
                      </div>
                      <span>{activeTicket.progress}%</span>
                    </div>
                  </div>
                </div>

                <div className="ticket-modal-panel">
                  <div className="detail-label">处置流程</div>
                  <div className="ticket-stage-map">
                    {['待仓库确认', '待物流回执', '待客户确认', '已关闭'].map((s, idx) => (
                      <div key={s} className={`stage-node ${idx <= stageIndex(activeTicket.status) ? 'active' : ''}`}>
                        <em>{idx + 1}</em>
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>

                  <div className="detail-block tight">
                    <div className="detail-label">操作时间轴</div>
                    <div className="ticket-timeline-inline">
                      {activeTicket.timeline.slice(-5).map((line, idx) => (
                        <div key={`${line}-${idx}`} className="ticket-tl-item">
                          <span className="dot" />
                          <span>{line}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="detail-block tight">
                    <div className="detail-label">快速操作</div>
                    <div className="head-actions">
                      <button className="btn btn-outline" type="button" onClick={() => updateActiveStatus('待仓库确认')}>仓库确认</button>
                      <button className="btn btn-outline" type="button" onClick={() => updateActiveStatus('待物流回执')}>物流回执</button>
                      <button className="btn btn-outline" type="button" onClick={() => updateActiveStatus('待客户确认')}>客户确认</button>
                      <button className="btn btn-primary" type="button" onClick={() => updateActiveStatus('已关闭')}>完成闭环</button>
                    </div>
                    <div className="head-actions" style={{ marginTop: 8 }}>
                      <button className="btn btn-ghost" type="button" onClick={() => promoteTicket(activeTicket.id)} disabled={activeTicket.status === '已关闭'}>升级主管</button>
                      <button className="btn btn-ghost" type="button" onClick={() => transferTicket(activeTicket.id)} disabled={activeTicket.status === '已关闭'}>转派物流</button>
                      <button className="btn btn-ghost" type="button" onClick={() => closeTicket(activeTicket.id)} disabled={activeTicket.status === '已关闭'}>直接关闭</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

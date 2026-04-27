import React, { useEffect, useMemo, useState } from 'react';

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

function nextStatus(status) {
  if (status === '在线') return '忙碌';
  if (status === '忙碌') return '在线';
  return '在线';
}

function statusTagClass(status) {
  if (status === '在线') return 'txt-success';
  if (status === '忙碌') return 'txt-warn';
  return 'txt-danger';
}

function parseReplyToSec(reply) {
  if (!reply || reply === '-') return 0;
  return Number(String(reply).replace('s', '')) || 0;
}

function parseCsat(csat) {
  return Number(String(csat || '').replace('%', '')) || 0;
}

function parseGmv(gmv) {
  return Number(String(gmv || '').replace(/[^0-9]/g, '')) || 0;
}

function fmtGmv(v) {
  return `¥${Math.max(0, Math.round(v)).toLocaleString()}`;
}

function sparkBars(replySec) {
  const base = Math.max(6, Math.min(22, replySec / 2));
  return [base + 4, base + 1, base + 6, base - 1, base + 3];
}

function donutStyle(percent) {
  return {
    background: `conic-gradient(var(--primary) ${percent * 3.6}deg, #e7edff ${percent * 3.6}deg)`
  };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function DashboardPanel({ agents, onEmit }) {
  const [tab, setTab] = useState('monitor');
  const [rows, setRows] = useState(() =>
    agents.map((a) => ({
      ...a,
      online: a.status !== '离线',
      monitor: false,
      muted: false,
      perms: {
        canTakeover: true,
        canTransfer: true,
        canCloseHighRisk: a.status !== '离线'
      },
      lastAction: '无'
    }))
  );

  const [selectedName, setSelectedName] = useState('');
  const [latencyThreshold, setLatencyThreshold] = useState(24);
  const [autoPulse, setAutoPulse] = useState(false);

  const selectedAgent = useMemo(() => rows.find((r) => r.name === selectedName) || null, [rows, selectedName]);

  const anomalies = useMemo(() => {
    return rows
      .filter((r) => {
        if (!r.online) return false;
        const reply = parseReplyToSec(r.reply);
        const csat = parseCsat(r.csat);
        return reply > latencyThreshold || csat < 90 || (r.status === '忙碌' && Number(r.conc || 0) >= 12);
      })
      .map((r) => {
        const reply = parseReplyToSec(r.reply);
        const csat = parseCsat(r.csat);
        let reason = '并发过高';
        if (reply > latencyThreshold) reason = `响应超阈值 ${reply}s`;
        if (csat < 90) reason = `满意度偏低 ${csat}%`;
        return {
          name: r.name,
          reply,
          reason,
          conc: Number(r.conc || 0),
          muted: r.muted
        };
      });
  }, [rows, latencyThreshold]);

  const summary = useMemo(() => {
    const onlineCount = rows.filter((r) => r.online).length;
    const monitorCount = rows.filter((r) => r.monitor).length;
    const avgReply = rows.filter((r) => r.online).reduce((sum, r) => sum + parseReplyToSec(r.reply), 0);
    const avg = onlineCount ? Math.round(avgReply / onlineCount) : 0;
    const busy = rows.filter((r) => r.status === '忙碌').length;
    return {
      onlineCount,
      monitorCount,
      busy,
      avg,
      alertCount: anomalies.filter((a) => !a.muted).length,
      healthScore: Math.max(58, 100 - avg - busy * 3 - anomalies.filter((a) => !a.muted).length * 5)
    };
  }, [rows, anomalies]);

  function exportRows() {
    const report = [['坐席', '在线状态', '当前并发', '平均响应', '满意度', '转化GMV', '监控中', '上次动作']];
    rows.forEach((a) => report.push([a.name, a.status, a.conc, a.reply, a.csat, a.gmv, a.monitor ? '是' : '否', a.lastAction]));
    downloadCsv(`dashboard-${Date.now()}.csv`, report);
    onEmit?.('看板数据已导出', 'success');
  }

  function updateAgent(name, updater) {
    setRows((prev) => prev.map((row) => (row.name === name ? updater(row) : row)));
  }

  function openMonitor(name) {
    updateAgent(name, (row) => ({ ...row, monitor: !row.monitor, lastAction: row.monitor ? '取消重点监控' : '开启重点监控' }));
    onEmit?.(`${name} 监控状态已更新`);
  }

  function toggleOnline(name) {
    updateAgent(name, (row) => {
      const online = !row.online;
      const status = online ? nextStatus(row.status) : '离线';
      return {
        ...row,
        online,
        status,
        conc: online ? row.conc : 0,
        reply: online ? row.reply : '-',
        muted: false,
        lastAction: online ? '手动上线' : '手动下线'
      };
    });
    onEmit?.(`${name} 已执行上下线操作`, 'success');
  }

  function takeoverSession(name) {
    updateAgent(name, (row) => ({ ...row, conc: Math.min(20, Number(row.conc || 0) + 1), status: '忙碌', lastAction: '接管会话 +1' }));
    onEmit?.(`${name} 已接管新会话`, 'success');
  }

  function transferOut(name) {
    updateAgent(name, (row) => ({ ...row, conc: Math.max(0, Number(row.conc || 0) - 1), status: row.online ? '在线' : '离线', lastAction: '转出会话 -1' }));
    onEmit?.(`${name} 已转出会话`);
  }

  function togglePerm(name, key) {
    updateAgent(name, (row) => ({
      ...row,
      perms: {
        ...row.perms,
        [key]: !row.perms[key]
      },
      lastAction: `权限切换：${key}`
    }));
    onEmit?.(`${name} 权限已更新`);
  }

  function relieveLoad(name) {
    updateAgent(name, (row) => {
      const conc = Math.max(0, Number(row.conc || 0) - 2);
      const reply = Math.max(8, parseReplyToSec(row.reply) - rand(3, 7));
      return {
        ...row,
        conc,
        reply: `${reply}s`,
        status: conc > 10 ? '忙碌' : '在线',
        lastAction: '执行降载'
      };
    });
    onEmit?.(`${name} 已执行降载`);
  }

  function ackAlert(name) {
    updateAgent(name, (row) => ({ ...row, muted: true, lastAction: '告警已确认' }));
    onEmit?.(`${name} 告警已确认`);
  }

  function refreshRealtime(silent = false) {
    setRows((prev) =>
      prev.map((row) => {
        if (!row.online) return row;
        const nextConc = clamp(Number(row.conc || 0) + rand(-1, 2), 0, 18);
        const nextReply = clamp(parseReplyToSec(row.reply) + rand(-2, 3), 8, 46);
        const nextC = clamp(parseCsat(row.csat) + rand(-1, 1), 84, 99);
        const nextGmv = clamp(parseGmv(row.gmv) + rand(-260, 460), 600, 50000);
        const status = nextConc >= 12 || nextReply > latencyThreshold + 3 ? '忙碌' : '在线';
        return {
          ...row,
          conc: nextConc,
          reply: `${nextReply}s`,
          csat: `${nextC}%`,
          gmv: fmtGmv(nextGmv),
          status,
          muted: status === '忙碌' && nextReply > latencyThreshold + 8 ? false : row.muted,
          lastAction: silent ? row.lastAction : '实时刷新'
        };
      })
    );
    if (!silent) onEmit?.('已刷新实时监控波动');
  }

  useEffect(() => {
    if (!autoPulse) return undefined;
    const timer = setInterval(() => refreshRealtime(true), 3200);
    return () => clearInterval(timer);
  }, [autoPulse, latencyThreshold]);

  return (
    <section>
      <div className="sub-tabs">
        <button type="button" className={`sub-tab ${tab === 'monitor' ? 'active' : ''}`} onClick={() => setTab('monitor')}>
          实时监控
        </button>
        <button type="button" className={`sub-tab ${tab === 'permission' ? 'active' : ''}`} onClick={() => setTab('permission')}>
          权限与接管
        </button>
      </div>

      {tab === 'monitor' ? (
        <div className="stack-list">
          <div className="mini-kpi-grid">
            <div className="mini-kpi">
              <div className="mini-kpi-label">在线坐席</div>
              <div className="mini-kpi-val">{summary.onlineCount}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">忙碌坐席</div>
              <div className="mini-kpi-val">{summary.busy}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">重点监控</div>
              <div className="mini-kpi-val">{summary.monitorCount}</div>
            </div>
            <div className="mini-kpi">
              <div className="mini-kpi-label">活跃告警</div>
              <div className="mini-kpi-val monitor-alert-text">{summary.alertCount}</div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">实时波动控制</div>
              <div className="head-actions">
                <div className="slider-wrap">
                  <span>响应阈值 {latencyThreshold}s</span>
                  <input type="range" min="15" max="40" value={latencyThreshold} onChange={(e) => setLatencyThreshold(Number(e.target.value))} />
                </div>
                <button className={`btn btn-outline ${autoPulse ? 'selected' : ''}`} type="button" onClick={() => setAutoPulse((v) => !v)}>
                  {autoPulse ? '停止波动' : '开启波动'}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => refreshRealtime(false)}>手动刷新</button>
              </div>
            </div>

            <div className="card-body chart-row">
              <div className="ring-chart" style={donutStyle(summary.healthScore)}>
                <div className="ring-inner">{summary.healthScore}</div>
              </div>
              <div className="stack-list w-full">
                {rows.map((agent) => {
                  const sec = parseReplyToSec(agent.reply);
                  const width = `${Math.min(100, Math.max(10, 100 - sec * 2.4))}%`;
                  const over = sec > latencyThreshold && agent.online;
                  return (
                    <div key={agent.name} className={`risk-bar ${over && !agent.muted ? 'alert-blink' : ''}`}>
                      <span className="rb-name">{agent.name}</span>
                      <div className="rb-track">
                        <div className="rb-fill" style={{ width }} />
                      </div>
                      <span className={`rb-val ${over ? 'monitor-alert-text' : ''}`}>{agent.reply}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">异常队列</div>
              <button className="btn btn-outline" type="button" onClick={exportRows}>
                <i className="ri-download-line" />导出明细
              </button>
            </div>

            <div className="card-body">
              {!anomalies.length ? (
                <div className="empty">当前无异常坐席</div>
              ) : (
                <div className="anomaly-list">
                  {anomalies.map((item) => (
                    <div key={item.name} className={`anomaly-item ${item.muted ? 'muted' : ''}`}>
                      <div>
                        <div className="risk-row-title">{item.name}</div>
                        <div className="risk-row-sub">{item.reason} · 并发 {item.conc}</div>
                      </div>
                      <div className="risk-row-actions">
                        <button className="btn btn-ghost" type="button" onClick={() => takeoverSession(item.name)}>接管 1 条</button>
                        <button className="btn btn-outline" type="button" onClick={() => relieveLoad(item.name)}>执行降载</button>
                        <button className="btn btn-outline" type="button" onClick={() => ackAlert(item.name)}>{item.muted ? '已确认' : '确认告警'}</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">客服席位绩效（实时）</div>
            </div>

            <div className="card-body">
              <div className="table-scroll">
                <table className="table">
                  <thead>
                    <tr>
                      <th>坐席</th>
                      <th>在线状态</th>
                      <th>当前并发</th>
                      <th>平均响应</th>
                      <th>响应趋势</th>
                      <th>满意度</th>
                      <th>转化 GMV</th>
                      <th>重点监控</th>
                      <th>上下线</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((a) => {
                      const over = a.online && parseReplyToSec(a.reply) > latencyThreshold;
                      return (
                        <tr key={a.name} className={over && !a.muted ? 'pulse-alert' : ''}>
                          <td>{a.name}</td>
                          <td><span className={statusTagClass(a.status)}>{a.status}</span></td>
                          <td>{a.conc}</td>
                          <td>
                            <span className={over ? 'monitor-alert-text' : ''}>{a.reply}</span>
                            {over && !a.muted ? <span className="inline-alert-tag">超阈值</span> : null}
                          </td>
                          <td>
                            <div className="sparkbars">
                              {sparkBars(parseReplyToSec(a.reply)).map((h, idx) => (
                                <span key={`${a.name}-${idx}`} style={{ height: `${h}px` }} />
                              ))}
                            </div>
                          </td>
                          <td>{a.csat}</td>
                          <td>{a.gmv}</td>
                          <td>
                            <button className={`btn btn-outline ${a.monitor ? 'selected' : ''}`} type="button" onClick={() => openMonitor(a.name)}>
                              {a.monitor ? '监控中' : '设为监控'}
                            </button>
                          </td>
                          <td>
                            <button className="btn btn-outline" type="button" onClick={() => toggleOnline(a.name)}>
                              {a.online ? '下线' : '上线'}
                            </button>
                          </td>
                          <td className="table-actions">
                            <button className="btn btn-ghost" type="button" onClick={() => takeoverSession(a.name)} disabled={!a.online}>
                              接管
                            </button>
                            <button className="btn btn-ghost" type="button" onClick={() => transferOut(a.name)} disabled={!a.online}>
                              转出
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-head">
            <div className="card-title">坐席权限配置</div>
            <div className="head-actions">
              <select value={selectedName} onChange={(e) => setSelectedName(e.target.value)} className="select-mini">
                <option value="">选择坐席</option>
                {rows.map((row) => (
                  <option key={row.name} value={row.name}>
                    {row.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="card-body">
            {!selectedAgent ? (
              <div className="empty">请选择一个坐席后进行权限与接管配置</div>
            ) : (
              <div className="stack-list">
                <div className="list-row"><span>当前状态</span><span>{selectedAgent.status}</span></div>
                <div className="list-row"><span>当前并发</span><span>{selectedAgent.conc}</span></div>
                <div className="list-row"><span>上次操作</span><span>{selectedAgent.lastAction}</span></div>

                <div className="policy-row">
                  <div>
                    <div className="risk-row-title">允许会话接管</div>
                    <div className="risk-row-sub">坐席可从队列主动接管等待会话</div>
                  </div>
                  <button className="btn btn-outline" type="button" onClick={() => togglePerm(selectedAgent.name, 'canTakeover')}>
                    {selectedAgent.perms.canTakeover ? '已开启' : '已关闭'}
                  </button>
                </div>

                <div className="policy-row">
                  <div>
                    <div className="risk-row-title">允许会话转交</div>
                    <div className="risk-row-sub">坐席可将会话转交给其他组别</div>
                  </div>
                  <button className="btn btn-outline" type="button" onClick={() => togglePerm(selectedAgent.name, 'canTransfer')}>
                    {selectedAgent.perms.canTransfer ? '已开启' : '已关闭'}
                  </button>
                </div>

                <div className="policy-row">
                  <div>
                    <div className="risk-row-title">允许关闭高风险会话</div>
                    <div className="risk-row-sub">高风险会话是否允许坐席直接关闭</div>
                  </div>
                  <button className="btn btn-outline" type="button" onClick={() => togglePerm(selectedAgent.name, 'canCloseHighRisk')}>
                    {selectedAgent.perms.canCloseHighRisk ? '已开启' : '已关闭'}
                  </button>
                </div>

                <div className="head-actions">
                  <button className="btn btn-primary" type="button" onClick={() => takeoverSession(selectedAgent.name)} disabled={!selectedAgent.online || !selectedAgent.perms.canTakeover}>
                    执行接管
                  </button>
                  <button className="btn btn-outline" type="button" onClick={() => toggleOnline(selectedAgent.name)}>
                    {selectedAgent.online ? '强制下线' : '恢复上线'}
                  </button>
                  <button className="btn btn-outline" type="button" onClick={() => relieveLoad(selectedAgent.name)} disabled={!selectedAgent.online}>
                    执行降载
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

import React from 'react';

export function KpiRow({ waitingCount }) {
  return (
    <div className="kpi-row">
      <div className="kpi">
        <div className="kpi-label">
          <i className="ri-time-line" />待响应会话
        </div>
        <div className="kpi-val">{waitingCount}</div>
        <div className="kpi-sub">
          较昨日 <span className="down">+12.4%</span>
        </div>
        <div className="kpi-ico danger">
          <i className="ri-alarm-warning-line" />
        </div>
      </div>

      <div className="kpi">
        <div className="kpi-label">
          <i className="ri-flashlight-line" />平均首响时长
        </div>
        <div className="kpi-val">36s</div>
        <div className="kpi-sub">
          较昨日 <span className="up">-8.1%</span>
        </div>
        <div className="kpi-ico success">
          <i className="ri-timer-flash-line" />
        </div>
      </div>

      <div className="kpi">
        <div className="kpi-label">
          <i className="ri-shopping-bag-3-line" />今日咨询转化 GMV
        </div>
        <div className="kpi-val">¥286k</div>
        <div className="kpi-sub">
          较昨日 <span className="up">+21.6%</span>
        </div>
        <div className="kpi-ico primary">
          <i className="ri-line-chart-line" />
        </div>
      </div>

      <div className="kpi">
        <div className="kpi-label">
          <i className="ri-refund-2-line" />退款风险会话
        </div>
        <div className="kpi-val">5</div>
        <div className="kpi-sub">
          较昨日 <span className="down">+2</span>
        </div>
        <div className="kpi-ico warn">
          <i className="ri-error-warning-line" />
        </div>
      </div>
    </div>
  );
}

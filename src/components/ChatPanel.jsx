import React, { useEffect, useMemo, useRef } from 'react';

const quickReplies = [
  '您好，正在为您核对订单物流，请稍等 30 秒。',
  '很抱歉给您带来不便，这边可优先为您安排补发。',
  '可以为您申请 10 元无门槛券，您看是否接受？'
];

function messageRoleLabel(role) {
  if (role === 'user') return '客户';
  if (role === 'agent') return '客服';
  return '系统';
}

function avatarLabel(role) {
  if (role === 'user') return '客';
  if (role === 'agent') return '服';
  return 'AI';
}

export function ChatPanel({
  session,
  messageDraft,
  onMessageDraftChange,
  onSend,
  onTransfer,
  onDial,
  onCreateTicket,
  onGenerateReply,
  aiReplying
}) {
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [session]);

  const headerSubtitle = useMemo(() => {
    if (!session) return '暂无会话详情';
    const status = session.status === 'resolved' ? '已完结' : '处理中';
    return `${session.channel} · 订单 ${session.order.no} · ${status}`;
  }, [session]);

  if (!session) {
    return <div className="chat-view"><div className="empty">请先选择会话</div></div>;
  }

  return (
    <div className="chat-view">
      <div className="chat-head">
        <div className="chat-customer-info">
          <div className="chat-avatar">{session.avatar}</div>
          <div>
            <div className="title">{session.customer}</div>
            <div className="sub">{headerSubtitle}</div>
          </div>
        </div>

        <div className="chat-actions">
          <button className="btn btn-ghost" type="button" onClick={onDial}>
            <i className="ri-phone-line" />
            <span>外呼</span>
          </button>
          <button className="btn btn-ghost" type="button" onClick={onCreateTicket}>
            <i className="ri-file-list-3-line" />
            <span>建单</span>
          </button>
          <button className="btn btn-primary" type="button" onClick={onGenerateReply} disabled={aiReplying}>
            <i className="ri-magic-line" />
            <span>{aiReplying ? '生成中...' : 'AI 回复'}</span>
          </button>
        </div>
      </div>

      <div className="chat-body" ref={bodyRef}>
        {session.messages.map((m, idx) => (
          <div key={`${m.time}-${idx}`} className={`msg ${m.role}`}>
            <div className="msg-ava">{avatarLabel(m.role)}</div>
            <div className="msg-body">
              <div className="msg-meta">
                <span>{messageRoleLabel(m.role)}</span>
                <span>{m.time}</span>
              </div>
              <div className="msg-bubble">{m.text}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="chat-footer">
        <div className="quick-reply">
          {quickReplies.map((reply) => (
            <button key={reply} type="button" className="quick-chip" onClick={() => onMessageDraftChange(reply)}>
              {reply}
            </button>
          ))}
        </div>

        <div className="send-row">
          <input
            value={messageDraft}
            onChange={(e) => onMessageDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSend();
            }}
            placeholder="输入回复内容，Enter 发送"
          />
          <button className="btn btn-outline" type="button" onClick={onTransfer}>
            <i className="ri-share-forward-line" />转交
          </button>
          <button className="btn btn-primary" type="button" onClick={onSend}>
            <i className="ri-send-plane-2-line" />发送
          </button>
        </div>
      </div>
    </div>
  );
}

export const mockSessions = [
  {
    id: 'S1001',
    customer: '周** 138****2731',
    avatar: '周',
    channel: '抖店',
    priority: 'p1',
    status: 'waiting',
    vip: true,
    time: '17:28',
    preview: '你们发错尺码了，明天要穿，现在怎么处理？',
    profile: {
      level: '黑金会员',
      city: '上海',
      ltv: '¥18,420',
      orders: '46',
      csat: '94%'
    },
    order: {
      no: 'DD202604240917',
      amount: '¥699',
      sku: '春季风衣 · 杏色 L',
      status: '已签收（尺码争议）',
      logistics: '顺丰 SF145678901CN'
    },
    risks: ['用户 12 分钟内重复催促 4 次', '近 30 天有 2 次差评记录', '会话情绪识别：激动（0.87）'],
    aiSuggestions: [
      '先确认尺码错发责任并致歉，优先给出补发时效承诺（24h 发出）。',
      '同步提供“先补发后回收”方案，降低退款概率。',
      '若客户急用，可发放 20 元运费补贴券提升留存。'
    ],
    tickets: [
      { title: '错发补发工单', status: '待仓库确认', meta: '17:20 创建 · SLA 30 分钟' },
      { title: '客户关怀回访', status: '待执行', meta: '18:00 自动提醒' }
    ],
    messages: [
      { role: 'system', time: '17:17', text: '系统识别高风险退款会话，已自动置顶并通知主管。' },
      { role: 'user', time: '17:18', text: '这件衣服我明天要穿，你们发错码了，真的很耽误事。' },
      { role: 'agent', time: '17:19', text: '非常抱歉给您带来麻烦，我先马上核实仓库错发记录并给您优先处理。' },
      { role: 'user', time: '17:23', text: '你们到底多久给我处理结果？我已经问第三次了。' }
    ]
  },
  {
    id: 'S1002',
    customer: '刘** 186****9120',
    avatar: '刘',
    channel: '淘宝',
    priority: 'p2',
    status: 'waiting',
    vip: false,
    time: '17:24',
    preview: '物流停在转运中心两天了，能帮我催一下吗',
    profile: {
      level: '普通会员',
      city: '南京',
      ltv: '¥3,240',
      orders: '9',
      csat: '96%'
    },
    order: {
      no: 'TB202604235812',
      amount: '¥249',
      sku: '男士运动鞋 42 码',
      status: '运输中',
      logistics: '中通 768901245670'
    },
    risks: ['物流节点停滞 48 小时', '客户连续 2 次咨询同问题'],
    aiSuggestions: ['优先触发物流催件接口，回传预计到达时间。', '发送延迟补偿券 5 元，避免差评。'],
    tickets: [{ title: '物流催件', status: '处理中', meta: '17:25 已提交物流商' }],
    messages: [
      { role: 'user', time: '17:06', text: '我的快递是不是丢了？' },
      { role: 'agent', time: '17:07', text: '我帮您查一下最新节点，请稍等。' },
      { role: 'user', time: '17:24', text: '物流一直不动，能不能催件？' }
    ]
  },
  {
    id: 'S1003',
    customer: '孙** 131****6642',
    avatar: '孙',
    channel: '京东',
    priority: 'normal',
    status: 'processing',
    vip: true,
    time: '17:16',
    preview: '可以帮我开增值税专票吗？',
    profile: {
      level: '企业采购客户',
      city: '杭州',
      ltv: '¥62,310',
      orders: '88',
      csat: '99%'
    },
    order: {
      no: 'JD202604241031',
      amount: '¥2,480',
      sku: '会议摄像头套装',
      status: '已发货',
      logistics: '京东快递 JDXA2119002'
    },
    risks: ['无明显风险'],
    aiSuggestions: ['引导客户在订单详情补充开票信息。', '主动确认开票抬头和税号准确性。'],
    tickets: [{ title: '发票申请', status: '处理中', meta: '17:18 财务队列中' }],
    messages: [
      { role: 'user', time: '17:11', text: '这单可以开专票吗？' },
      { role: 'agent', time: '17:13', text: '可以的，我协助您提交企业专票申请。' }
    ]
  },
  {
    id: 'S1004',
    customer: '赵** 189****3387',
    avatar: '赵',
    channel: '视频号小店',
    priority: 'normal',
    status: 'resolved',
    vip: false,
    time: '16:58',
    preview: '谢谢，退款已经到账',
    profile: {
      level: '普通会员',
      city: '广州',
      ltv: '¥1,960',
      orders: '7',
      csat: '91%'
    },
    order: {
      no: 'WX202604239815',
      amount: '¥169',
      sku: '收纳箱三件套',
      status: '退款完成',
      logistics: '已完结'
    },
    risks: ['无'],
    aiSuggestions: ['可推送 3 天回访关怀，尝试二次转化。'],
    tickets: [{ title: '退款工单', status: '已关闭', meta: '16:55 完成退款' }],
    messages: [
      { role: 'agent', time: '16:45', text: '退款已经为您原路退回，预计 10 分钟内到账。' },
      { role: 'user', time: '16:58', text: '谢谢，已经收到了。' }
    ]
  },
  {
    id: 'S1005',
    customer: '高** 137****1940',
    avatar: '高',
    channel: '拼多多',
    priority: 'p2',
    status: 'waiting',
    vip: false,
    time: '17:11',
    preview: '想退货但是包装拆开了还能退吗',
    profile: {
      level: '普通会员',
      city: '武汉',
      ltv: '¥4,760',
      orders: '15',
      csat: '93%'
    },
    order: {
      no: 'PDD202604238721',
      amount: '¥329',
      sku: '电吹风旗舰款',
      status: '已签收',
      logistics: '圆通 YT991278812'
    },
    risks: ['退货意向明确', '客户提及平台投诉'],
    aiSuggestions: ['解释 7 天无理由规则，先确认产品不影响二次销售。', '可引导换货方案保留订单。'],
    tickets: [{ title: '退货咨询', status: '待跟进', meta: '17:12 待回复' }],
    messages: [{ role: 'user', time: '17:10', text: '包装拆了还能退吗？' }]
  }
];

export const mockAgentTable = [
  { name: '王晨曦', status: '在线', conc: 9, reply: '28s', csat: '98.2%', gmv: '¥62,400' },
  { name: '陈佳敏', status: '在线', conc: 7, reply: '35s', csat: '96.4%', gmv: '¥55,180' },
  { name: '孙易航', status: '忙碌', conc: 11, reply: '48s', csat: '92.7%', gmv: '¥43,600' },
  { name: '林之遥', status: '在线', conc: 6, reply: '31s', csat: '97.1%', gmv: '¥39,920' },
  { name: '赵安', status: '离线', conc: 0, reply: '-', csat: '95.8%', gmv: '¥27,340' }
];

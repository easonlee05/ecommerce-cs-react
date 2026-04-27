# 云栈客服系统（React 版）

基于电商服务运营场景构建，使用 React + Vite 实现，左侧模块已全部做成可交互页面。

## 已实现页面

- 实时会话台：会话筛选、搜索、消息发送、转交、右侧画像/订单/风险/工单联动
- 智能分配：规则启停、优先级上移下移、新增规则、分配队列表
- 知识库联动：条目新增、搜索、启停、命中效果看板
- 售后工单：状态筛选、工单关闭、动作建议面板
- 服务表现：客服绩效表
- 风险监控：阈值滑杆、风险确认/忽略、处置漏斗
- AI 策略配置：策略开关、生成参数调节

## 启动

```bash
cd ecommerce-cs-react
npm install --cache ./.npm-cache
npm run dev
```

默认地址：`http://localhost:5173`

## 配置

复制环境变量模板：

```bash
cp .env.example .env
```

- `VITE_USE_MOCK=true`：使用本地 mock 数据（默认）
- `VITE_USE_MOCK=false`：改为请求真实接口
- `VITE_API_BASE_URL=/api`：真实接口基础地址（生产推荐相对路径）
- `VITE_AI_PROXY_PATH=/api/ai/chat`：AI 走服务端代理（推荐）

### AI 回复（真实大模型）

`实时会话台 -> AI 回复` 已支持真实模型调用（DeepSeek / OpenAI 兼容 `chat/completions`）。

在 `.env` 中配置：

```bash
VITE_AI_BASE_URL=https://api.deepseek.com
VITE_AI_MODEL=deepseek-chat
VITE_AI_API_KEY=sk-xxxx
VITE_AI_TIMEOUT_MS=25000
```

可选：通过后端代理转发（更安全，推荐）：

```bash
VITE_AI_PROXY_PATH=/api/ai/chat
```

当 `VITE_AI_PROXY_PATH` 存在时，前端会优先走代理，不再直连第三方模型接口。

## 发布（推荐 Vercel）

1. 将代码推到 GitHub 仓库  
2. 在 Vercel 导入仓库，构建配置：
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. 在 Vercel 项目环境变量中配置（**生产环境**）：
   - `VITE_USE_MOCK=false`
   - `VITE_API_BASE_URL=/api`
   - `VITE_AI_PROXY_PATH=/api/ai/chat`
   - `DEEPSEEK_API_KEY=sk-xxxx`（仅服务端可见）
   - 可选：`AI_BASE_URL=https://api.deepseek.com`
   - 可选：`AI_MODEL=deepseek-chat`
   - 可选：`AI_TIMEOUT_MS=30000`
4. 重新部署即可

### 已内置代理函数

项目已包含 Vercel Serverless 代理：`api/ai/chat.js`  
前端调用 `/api/ai/chat`，由服务端持有 Key，避免前端泄露密钥。

### 已内置业务接口（用于线上演示）

项目已提供以下 Serverless mock 接口，部署到 Vercel 后可直接使用：

- `GET /api/sessions`
- `GET /api/agents/performance`
- `POST /api/sessions/:id/messages`
- `POST /api/sessions/:id/transfer`

因此线上建议配置：

- `VITE_USE_MOCK=false`
- `VITE_API_BASE_URL=/api`

## 真实接口约定

- `GET /sessions`
- `GET /agents/performance`
- `POST /sessions/:id/messages`
- `POST /sessions/:id/transfer`

返回字段可对齐 `src/data/mockData.js` 的数据结构。

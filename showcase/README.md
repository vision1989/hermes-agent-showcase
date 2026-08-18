# Hermes Agent 公开交互展示站与沙盒 (Showcase & Sandbox)

本目录包含【应用宝数据同步助手小虾虾】的公开交互展示单页 Web 应用。

---

## 🌟 核心特性

1. **拟真交互沙盒 (Interactive Simulator)**：
   - 沉浸式飞书风格对话界面；
   - 带有动态折叠的 Agent 决策与思考链（Thinking Traces）；
   - 内置 4 套典型业务剧本（昨日同步成功、Cookie失效告警、红线拦截测试、岗位自检核验）；
   - 支持自由输入提问，纯前端状态机驱动，**100% 零 API 成本、零隐私泄漏**。
2. **架构与规范看板 (Specs Dashboard)**：
   - 岗位档案（Profile）、6阶段工作流程（Pipeline）、5项自检与4大红线（Guardrails）、飞书长连接集成（Integration）。
3. **即开即用与极速加载**：
   - 纯原生 HTML/CSS/JS 构建，无任何第三方 Node.js 运行时依赖，秒开无白屏。

---

## 🚀 如何快速分享或发布为公开网址？

### 方式 1：使用 GitHub Pages（永久免费、永久公开）
1. 将本项目推送到 GitHub 仓库；
2. 进入仓库 **Settings** -> **Pages**；
3. **Source** 选择 `Deploy from a branch`，Branch 选择 `main`，Folder 选择 `/showcase`；
4. 点击 Save，约 1 分钟后即可获得公开访问链接：
   `https://<你的用户名>.github.io/<仓库名>/`

### 方式 2：使用 Vercel / Cloudflare Pages（一键拖拽部署）
1. 访问 [Vercel](https://vercel.com) 或 [Cloudflare Pages](https://pages.cloudflare.com)；
2. 将 `showcase/` 文件夹直接拖拽上传或绑定 GitHub 仓库；
3. 立即自动生成全球加速的 HTTPS 域名链接（如 `https://hermes-showcase.vercel.app`）。

### 方式 3：本地临时公网分享（内网穿透）
使用 Cloudflare Tunnel 或 ngrok：
```bash
# 本地启动静态服务器
python3 -m http.server 8088 --directory ./showcase

# 生成临时公开访问链接（免费免注册）
npx localtunnel --port 8088
# 或
cloudflared tunnel --url http://localhost:8088
```

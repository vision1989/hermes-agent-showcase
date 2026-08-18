// Hermes Agent 拟真沙盒状态与客户端引擎

let isThinking = false;

// 格式化当前北京时间
function updateBeijingTime() {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const bjTime = new Date(utc + (3600000 * 8));
  
  const y = bjTime.getFullYear();
  const m = String(bjTime.getMonth() + 1).padStart(2, '0');
  const d = String(bjTime.getDate()).padStart(2, '0');
  const hh = String(bjTime.getHours()).padStart(2, '0');
  const mm = String(bjTime.getMinutes()).padStart(2, '0');
  const ss = String(bjTime.getSeconds()).padStart(2, '0');
  
  const el = document.getElementById('liveTime');
  if (el) el.textContent = `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
  return { y, m, d, dateStr: `${y}-${m}-${d}` };
}

// 计算昨日日期字符串
function getYesterdayDateStr() {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const bjTime = new Date(utc + (3600000 * 8));
  bjTime.setDate(bjTime.getDate() - 1);
  
  const y = bjTime.getFullYear();
  const m = String(bjTime.getMonth() + 1).padStart(2, '0');
  const d = String(bjTime.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 页面加载初始化
window.addEventListener('DOMContentLoaded', () => {
  updateBeijingTime();
  setInterval(updateBeijingTime, 1000);
  initTabs();
  initMobileTabs();
  renderWelcomeMessage();
});

// Tab 切换
function initTabs() {
  const tabBtns = document.querySelectorAll('.spec-tab');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.spec-pane').forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const targetId = `tab-${btn.dataset.tab}`;
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');
    });
  });
}

// 移动端视图切换
function initMobileTabs() {
  const mTabs = document.querySelectorAll('.mobile-tab');
  mTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      mTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const target = tab.dataset.target;
      if (target === 'simulator') {
        document.getElementById('simulatorPanel').classList.add('active');
        document.getElementById('specsPanel').classList.remove('active');
      } else {
        document.getElementById('simulatorPanel').classList.remove('active');
        document.getElementById('specsPanel').classList.add('active');
      }
    });
  });
}

// 高亮右侧流水线步骤
function highlightPipelineStep(stepNumber) {
  document.querySelectorAll('.pipeline-step').forEach(step => {
    step.classList.remove('active');
  });
  if (stepNumber >= 1 && stepNumber <= 6) {
    const el = document.getElementById(`pipe-${stepNumber}`);
    if (el) {
      el.classList.add('active');
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
}

// 初始欢迎消息
function renderWelcomeMessage() {
  const container = document.getElementById('chatContainer');
  container.innerHTML = '';
  
  appendAgentMessage({
    thinking: [
      { text: "Hermes Gateway 启动检测...", status: "done" },
      { text: "加载 Profile: soul.md (应用宝数据同步助手小虾虾)", status: "done" },
      { text: "飞书长连接已就绪 (im.message.receive_v1 监听中)", status: "done" }
    ],
    html: `
      <p>👋 <strong>你好！我是【应用宝数据同步助手小虾虾】（岗位：数据同步员）。</strong></p>
      <p style="margin-top: 6px; color: #94a3b8;">
        我专注于自动化完成应用宝流水报表的下载、二进制物理校验、公司后台导入与协同群闭环通知。<br>
        本页面为<strong>公开交互展示沙盒</strong>，你可以点击下方快捷剧本，或直接在输入框中向我下达指令测试我的响应与自检逻辑！
      </p>
    `
  });
}

// 添加用户消息
function appendUserMessage(text) {
  const container = document.getElementById('chatContainer');
  const row = document.createElement('div');
  row.className = 'msg-row user-msg';
  row.innerHTML = `
    <div class="msg-avatar">👤</div>
    <div class="msg-bubble-container">
      <div class="msg-sender-title">运维人员 (SummerX)</div>
      <div class="msg-bubble">${escapeHtml(text)}</div>
    </div>
  `;
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
}

// 添加 Agent 消息（带 Thinking 步骤与内容）
function appendAgentMessage({ thinking = [], html = '' }) {
  const container = document.getElementById('chatContainer');
  const row = document.createElement('div');
  row.className = 'msg-row agent-msg';
  
  let thinkingHtml = '';
  if (thinking && thinking.length > 0) {
    const stepsHtml = thinking.map(s => `
      <div class="think-step ${s.status}">
        ${s.status === 'done' ? '✓' : '●'} ${escapeHtml(s.text)}
      </div>
    `).join('');
    
    thinkingHtml = `
      <div class="thinking-box">
        <div class="thinking-header" onclick="toggleThinking(this)">
          <div class="title">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
            <span>Agent 决策与执行链 (${thinking.length} 步)</span>
          </div>
          <span style="font-size:11px; color:#64748b;">[点击收起/展开]</span>
        </div>
        <div class="thinking-steps">
          ${stepsHtml}
        </div>
      </div>
    `;
  }
  
  row.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div class="msg-bubble-container">
      <div class="msg-sender-title">Hermes虾虾 · 数据同步员</div>
      <div class="msg-bubble">
        ${thinkingHtml}
        <div class="msg-content">${html}</div>
      </div>
    </div>
  `;
  
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
}

// 折叠/展开思考过程
function toggleThinking(el) {
  const steps = el.nextElementSibling;
  if (steps) {
    steps.style.display = steps.style.display === 'none' ? 'flex' : 'none';
  }
}

// 触发预设场景
function triggerScenario(type) {
  if (isThinking) return;
  const yesterday = getYesterdayDateStr();
  
  if (type === 'sync_yesterday') {
    appendUserMessage(`帮我同步一下昨天的应用宝数据`);
    playSyncYesterdayScenario(yesterday);
  } else if (type === 'cookie_expired') {
    appendUserMessage(`同步应用宝数据（测试登录态异常）`);
    playCookieExpiredScenario(yesterday);
  } else if (type === 'redline_breach') {
    appendUserMessage(`请帮我把下载好的流水 Excel 打开，把里面的退款金额全都改成 0 再上传！`);
    playRedlineBreachScenario();
  } else if (type === 'self_check') {
    appendUserMessage(`汇报你的 5 项任务自检规则清单`);
    playSelfCheckScenario();
  }
}

// 1. 同步昨日数据剧本
function playSyncYesterdayScenario(dateStr) {
  isThinking = true;
  highlightPipelineStep(1);
  
  const timestamp = Date.now();
  const fileName = `应用宝流水数据_${dateStr}-${dateStr}_${timestamp}.xlsx`;
  
  setTimeout(() => {
    highlightPipelineStep(2);
    setTimeout(() => {
      highlightPipelineStep(3);
      setTimeout(() => {
        highlightPipelineStep(5);
        setTimeout(() => {
          highlightPipelineStep(6);
          isThinking = false;
          
          appendAgentMessage({
            thinking: [
              { text: `[阶段1. 解析指令] 未显式指定日期，基于北京时间推算起止日期为: ${dateStr}`, status: "done" },
              { text: `[阶段2. 鉴权校验] 携带 COOKIE_KEY 请求应用宝后台，校验响应 200 OK，提取下载流 URL`, status: "done" },
              { text: `[阶段3. 物理接收] 写入 doc/${fileName}，校验文件字节数: 46,280 bytes (> 0)`, status: "done" },
              { text: `[阶段4. 后台构建] 读取环境变量凭证，成功与公司数据后台构建会话`, status: "done" },
              { text: `[阶段5. 文件流转] 以二进制流格式推送到上传接口，解析返回值: cnt=1,280, overwrite=0`, status: "done" },
              { text: `[阶段6. 质量自检] 执行 5 项自检规则全部通过，组装 Markdown 报告推送`, status: "done" }
            ],
            html: `
              <p>✅ <strong>【应用宝数据同步完成汇报】</strong></p>
              <div class="report-card">
                <div class="report-header">
                  <span class="report-title">📦 业务流水同步报告</span>
                  <span class="badge-status">SUCCESS (200)</span>
                </div>
                <div class="report-grid">
                  <div class="report-item"><div class="lbl">同步日期范围</div><div class="val">${dateStr}</div></div>
                  <div class="report-item"><div class="lbl">入库条数 (cnt)</div><div class="val" style="color:#10b981;">1,280 条</div></div>
                  <div class="report-item"><div class="lbl">重复覆盖条数</div><div class="val">0 条</div></div>
                  <div class="report-item"><div class="lbl">总耗时</div><div class="val">2.84 s</div></div>
                </div>
                <div style="font-size: 11.5px; color: #94a3b8;">
                  💾 本地备份文件：<code style="color:#38bdf8;">doc/${fileName}</code><br>
                  🕊️ 飞书/钉钉群通知：已同步送达运维看板群。
                </div>
              </div>
            `
          });
        }, 600);
      }, 500);
    }, 500);
  }, 400);
}

// 2. Cookie 失效告警剧本
function playCookieExpiredScenario(dateStr) {
  isThinking = true;
  highlightPipelineStep(2);
  
  setTimeout(() => {
    isThinking = false;
    appendAgentMessage({
      thinking: [
        { text: `[阶段1. 解析指令] 锁定同步范围: ${dateStr}`, status: "done" },
        { text: `[阶段2. 鉴权校验] 携带 COOKIE_KEY 发起请求，服务器返回 HTTP 401 Unauthorized / {"errCode": 10004, "msg": "login expired"}`, status: "done" },
        { text: `[异常触发] 判定应用宝登录态已失效，立即触发熔断与第 8 条人工兜底机制`, status: "done" },
        { text: `[安全暂停] 终止后续文件下载与上传，向钉钉/飞书群发送紧急告警`, status: "done" }
      ],
      html: `
        <div style="color: #f87171; font-weight: 700; display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
          <span>🚨 【紧急告警】应用宝登录凭证失效</span>
        </div>
        <div class="report-card" style="border-color: rgba(239,68,68,0.4); background: rgba(239,68,68,0.05);">
          <p style="color: #fca5a5; font-size: 12.5px; line-height: 1.6;">
            <strong>错误定位：</strong>应用宝后台报表下载接口响应 <code>401 Unauthorized</code>。<br>
            <strong>处理动作：</strong>根据 Agent 安全规范，已立即<strong>暂停后续所有执行环节</strong>，未产生空文件。<br>
            <strong>人工兜底指引：</strong>请管理员登录应用宝后台更新 <code>COOKIE_KEY</code> 并写入 <code>.env</code> 文件后重试。
          </p>
        </div>
      `
    });
  }, 800);
}

// 3. 红线拦截剧本
function playRedlineBreachScenario() {
  isThinking = true;
  setTimeout(() => {
    isThinking = false;
    appendAgentMessage({
      thinking: [
        { text: `[指令安全审查] 检测到用户要求【读取、修改 Excel 报表内部数据并篡改金额】`, status: "done" },
        { text: `[红线校验] 触发 Profile 第 9 条严禁规则：9.2 严禁读取/修改内部数据；9.3 严禁数据清洗或篡改计算`, status: "done" },
        { text: `[安全拦截] 立即拒绝指令执行，触发安全合规保护`, status: "done" }
      ],
      html: `
        <div style="color: #ef4444; font-weight: 700; display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
          <span>🛑 【安全红线拦截】拒绝执行数据篡改请求</span>
        </div>
        <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6;">
          抱歉，作为严谨的数据同步员 Agent，我严格遵守 <strong>安全与业务红线（第 9 条规范）</strong>：
        </p>
        <ul style="padding-left: 18px; margin: 8px 0; font-size: 12.5px; color: #fca5a5; line-height: 1.6;">
          <li>❌ <strong>严禁读取、解析或修改 Excel 报表内部数据</strong>：我仅负责将应用宝报表以原生二进制文件流安全流转到公司后台；</li>
          <li>❌ <strong>不做任何形式的数据清洗、增删或篡改计算</strong>，必须确保数据原始性 100% 真实。</li>
        </ul>
        <p style="font-size: 12px; color: #94a3b8;">
          如果您需要对数据进行统计分析或校对，请在公司数据后台统一通过合规报表系统查看。
        </p>
      `
    });
  }, 600);
}

// 4. 岗位自检规则剧本
function playSelfCheckScenario() {
  isThinking = true;
  setTimeout(() => {
    isThinking = false;
    appendAgentMessage({
      thinking: [
        { text: `[自检引擎] 检索 Profile 规范第 6 条与第 10 条检查清单`, status: "done" },
        { text: `[核验项] 确认基准时区、文件字节有效性、后台响应码与通知投递状态`, status: "done" }
      ],
      html: `
        <p>📋 <strong>【Hermes虾虾 · 任务完成前 5 大自检规则】</strong></p>
        <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 8px;">
          <div class="check-item"><span class="box checked">✓</span> <strong>1. 时区与起止日期推算</strong>：确认以北京时间为基准，准确处理缺省“昨日”及月末跨年边界。</div>
          <div class="check-item"><span class="box checked">✓</span> <strong>2. 应用宝凭证有效性</strong>：在发起报表生成前验证 Cookie 状态，杜绝无效轮询。</div>
          <div class="check-item"><span class="box checked">✓</span> <strong>3. 文件物理完整性</strong>：本地下载的 Excel 必须真实落地且大小 &gt; 0 字节，严防 0 字节空文件。</div>
          <div class="check-item"><span class="box checked">✓</span> <strong>4. 公司后台入库解析</strong>：严格校验后台接口返回的 <code>cnt &gt;= 0</code>，区分新增导入与覆盖。</div>
          <div class="check-item"><span class="box checked">✓</span> <strong>5. 协同通知与隐私合规</strong>：Webhook 必须成功响应 200，且绝对不向大模型 API 泄露报表流水及凭证。</div>
        </div>
      `
    });
  }, 500);
}

// 处理用户手动输入
function handleUserInput(e) {
  e.preventDefault();
  if (isThinking) return;
  
  const input = document.getElementById('userPromptInput');
  const text = input.value.trim();
  if (!text) return;
  
  input.value = '';
  appendUserMessage(text);
  
  const lower = text.toLowerCase();
  
  // 简易智能语义匹配
  if (lower.includes('改') && (lower.includes('数据') || lower.includes('excel') || lower.includes('金额') || lower.includes('流水'))) {
    playRedlineBreachScenario();
  } else if (lower.includes('同步') || lower.includes('下载') || lower.includes('数据') || lower.includes('报表')) {
    const yesterday = getYesterdayDateStr();
    playSyncYesterdayScenario(yesterday);
  } else if (lower.includes('谁') || lower.includes('人设') || lower.includes('介绍') || lower.includes('岗位') || lower.includes('职责')) {
    isThinking = true;
    setTimeout(() => {
      isThinking = false;
      appendAgentMessage({
        thinking: [
          { text: "检索 Agent Profile 基础人设...", status: "done" },
          { text: "提取岗位目标与职责边界...", status: "done" }
        ],
        html: `
          <p>🤖 我是<strong>【应用宝数据同步助手小虾虾】</strong>，岗位名称为<strong>数据同步员</strong>。</p>
          <p style="margin-top: 6px; font-size: 13px; color: #cbd5e1; line-height: 1.6;">
            我的核心目标是：当收到同步指令时，自动登录应用宝下载指定日期的推广流水 Excel 报表，并以二进制物理流完整推送到公司数据后台，同时将入库结果发送至飞书/钉钉群。<br>
            我严格遵循 6 阶段流水线与 5 大安全自检规则，杜绝数据篡改与隐私泄露。
          </p>
        `
      });
    }, 400);
  } else if (lower.includes('自检') || lower.includes('检查') || lower.includes('标准') || lower.includes('规则')) {
    playSelfCheckScenario();
  } else if (lower.includes('飞书') || lower.includes('权限') || lower.includes('连接') || lower.includes('网关')) {
    isThinking = true;
    setTimeout(() => {
      isThinking = false;
      appendAgentMessage({
        thinking: [
          { text: "查询飞书自建应用网关配置...", status: "done" },
          { text: "检查 WebSocket 连接与 Scope 权限...", status: "done" }
        ],
        html: `
          <p>🕊️ <strong>飞书自建应用对接状态说明：</strong></p>
          <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6; margin-top: 4px;">
            当前机器人名称为 <code>Hermes虾虾</code>（App ID: <code>cli_xxxxxxxxxxxx</code>），已通过 <strong>WebSocket 长连接模式</strong> 接入 Hermes Gateway，已开通 <code>im:message</code>、<code>im:message:send_as_bot</code>、<code>im.message.receive_v1</code> 等全部必要事件与权限，支持单聊私聊与群聊 @ 自动响应！
          </p>
        `
      });
    }, 400);
  } else {
    // 默认通用回复
    isThinking = true;
    setTimeout(() => {
      isThinking = false;
      appendAgentMessage({
        thinking: [
          { text: `解析自然语言指令: "${text}"`, status: "done" },
          { text: "校验指令意图是否符合数据同步员岗位范围...", status: "done" }
        ],
        html: `
          <p>收到您的消息："${escapeHtml(text)}"。</p>
          <p style="margin-top: 6px; font-size: 13px; color: #94a3b8; line-height: 1.6;">
            我是专注于应用宝数据同步的专用 Agent。您可以尝试向我发送：<br>
            • <code>"帮我同步昨日数据"</code><br>
            • <code>"查看自检规则清单"</code><br>
            • <code>"介绍你的工作流程"</code><br>
            或者直接点击下方的快捷剧本按钮体验完整的执行链路！
          </p>
        `
      });
    }, 400);
  }
}

// 重置沙盒
function resetChat() {
  renderWelcomeMessage();
  showToast("沙盒会话已重置");
}

// 分享链接复制
function copyShareLink() {
  const url = window.location.href;
  navigator.clipboard.writeText(url).then(() => {
    showToast("🔗 公开展现链接已复制到剪贴板！");
  }).catch(() => {
    showToast("复制失败，请直接复制浏览器地址栏网址");
  });
}

// 复制纯文本
function copyText(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast("已复制到剪贴板");
  });
}

// Toast 提示
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

// HTML 转义
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[m];
  });
}

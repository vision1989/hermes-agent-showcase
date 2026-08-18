---
name: feishu-bot-setup
description: >-
  飞书自建应用机器人配置与对接标准指南。包含权限批量导入、长连接事件订阅配置、避坑指南、自动化脚本及 Hermes 网关对接全流程。
---

# 飞书机器人配置与对接 Skill 指南 (Feishu Bot Setup Guide)

本指南总结了将 AI Agent（如 Hermes、Dify 等框架）作为飞书自建应用机器人接入飞书开放平台的标准化流程、关键避坑经验以及可复用的自动化脚本。

---

## 1. 核心流程总览

```mermaid
flowchart TD
    A[1. 开放平台创建自建应用] --> B[2. 获取凭证: App ID & App Secret]
    B --> C[3. 开启机器人能力]
    C --> D[4. 批量导入必须权限 Scopes]
    D --> E[5. 配置事件订阅: 启用长连接]
    E --> F[6. 添加事件: im.message.receive_v1]
    F --> G[7. 版本发布: 创建版本并提交上线]
    G --> H[8. 本地 Agent/Gateway 配置并启动]
```

---

## 2. 必须开通的权限清单 (Scopes)

使用开放平台的【权限管理】->【批量处理】->【批量导入/导出权限】以 JSON 格式一次性导入：

```json
{
  "api_scopes": [
    "im:message",
    "im:message:send_as_bot",
    "im:message.p2p_msg:readonly",
    "im:message.group_at_msg:readonly",
    "im:message.group_msg",
    "im:chat:readonly",
    "im:chat",
    "im:resource",
    "contact:user.employee_id:readonly",
    "contact:user.base:readonly"
  ]
}
```

| 权限标识 (Scope) | 权限名称 | 核心作用 |
| :--- | :--- | :--- |
| `im:message` | 获取与发送单聊、群消息 | 基础消息收发 |
| `im:message:send_as_bot` | 以应用身份发消息 | 允许机器人主动推送与回复 |
| `im:message.p2p_msg:readonly` | 读取单聊消息 | 接收私聊输入 |
| `im:message.group_at_msg:readonly` | 读取群聊中@机器人的消息 | 接收群聊 @ 触发 |
| `im:message.group_msg` | 获取群聊所有消息 | 群聊上下文感知 |
| `im:chat` / `im:chat:readonly` | 获取与更新群组信息 | 群聊管理与卡片交互 |
| `im:resource` | 获取与上传图片或文件资源 | 接收与发送媒体资源附件 |
| `contact:user.base:readonly` | 获取用户基础信息 | 识别发送者昵称与头像 |

---

## 3. 五大核心避坑经验 (Lessons Learned)

### 坑 1：修改任何配置后，必须在【版本管理】中发布新版本生效
> [!IMPORTANT]
> 飞书开放平台的权限开通、事件订阅修改、机器人名称或头像变更，**均不会直接在线上实时生效**。
> 必须前往【版本管理与发布】，点击【创建版本】（或【查看版本详情】），填写新版本号并点击【申请线上发布】/【确认发布】，状态变为 **`● 已发布`** 后才能生效。

### 坑 2：事件与回调必须先配置“长连接”订阅方式
> [!WARNING]
> 在【事件与回调】页面中，如果“订阅方式”为“未配置”，底部的【添加事件】按钮会被禁用（`disabled`）。
> **正确顺序**：先点击“订阅方式”右侧的编辑（铅笔）图标 -> 选中【使用 长连接】 -> 点击保存 -> 此时【添加事件】按钮才会由灰变蓝。

### 坑 3：局部滚动容器遮挡【保存】按钮
> [!CAUTION]
> 飞书开放平台很多表单页面（如“版本详情”、“长连接配置”）使用了独立的内部 `div` 滚动容器。
> 常规的 `window.scrollTo` 无法滚动到真正的底部，必须深度遍历所有 `scrollHeight > clientHeight` 的 DOM 容器进行 `scrollTop` 滚动，否则无法看见并点击底部的【保存并申请发布】按钮。

### 坑 4：添加事件弹窗必须显式点击右下角【添加】并核查表格
> 在弹出的事件选择抽屉中，搜索并勾选 `im.message.receive_v1`（接收消息 v2.0）后，必须点击右下角的深蓝色【添加】按钮。
> 关闭弹窗后，必须在主页面表格中确认出现 `接收消息` 记录，而非“暂无数据”。

### 坑 5：对外共享开关与可用范围
> 在版本发布页面底部的【对外共享】区域：
> - 勾选【允许机器人被添加到外部群中使用】
> - 勾选【允许外部用户与机器人单聊】
> 确保在测试阶段或跨组织协作时不被飞书安全策略拦截。

---

## 4. Hermes 接入配置规范

在对应 Profile 的 `.env` 文件中配置：

```bash
FEISHU_APP_ID=cli_xxxxxxxxxxxx
FEISHU_APP_SECRET=yyyyyyyyyyyyyyyyyyyy
FEISHU_USE_WEBSOCKET=true
```

启动与重启命令：
```bash
# 重启网关
hermes -p <profile_name> gateway restart

# 检查网关运行状态
hermes -p <profile_name> gateway status

# 查看实时日志
tail -f ~/.hermes/profiles/<profile_name>/logs/gateway.log
```

---

## 5. 自动化脚本工具

本 Skill 配套提供了自动化配置脚本：
- 脚本路径：`skills/feishu-bot-setup/scripts/feishu_bot_automation.py`
- 权限模板：`skills/feishu-bot-setup/templates/permissions.json`

### 使用方法：
```bash
python skills/feishu-bot-setup/scripts/feishu_bot_automation.py \
  --app-id cli_xxxxxxxxxxxx \
  --user-data-dir /path/to/browser_user_data \
  --version 1.0.4
```

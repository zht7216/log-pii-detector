# 日志敏感个人信息检测系统

一个基于 Node.js + React 的日志文件敏感个人信息自动检测与标注平台。上传日志文件后，系统自动识别其中包含的 12 类敏感个人信息，并以高亮标注和结构化报告两种形式展示检测结果。

---

## 目录

- [功能概述](#功能概述)
- [技术架构](#技术架构)
- [检测能力](#检测能力)
- [快速开始](#快速开始)
- [使用指南](#使用指南)
- [API 接口文档](#api-接口文档)
- [项目结构](#项目结构)
- [检测规则详解](#检测规则详解)
- [配置说明](#配置说明)
- [性能设计](#性能设计)

---

## 功能概述

### 核心功能

| 功能模块 | 描述 |
|---------|------|
| 文件上传 | 支持拖拽上传，批量处理，支持 .log/.txt/.csv/.json/.xml 格式 |
| 自动检测 | 12 类敏感信息规则引擎，流式逐行处理，实时进度反馈 |
| 高亮标注 | Web 页面逐行展示日志，敏感信息按等级分色高亮（红/橙/蓝） |
| 详情弹窗 | 悬停高亮区域显示信息类型、敏感等级、原始值、脱敏值 |
| 类型筛选 | 按敏感信息类型过滤显示结果 |
| 统计仪表盘 | 总览检测数据：按类型分布、按敏感度分布、时间趋势 |
| 历史记录 | 查看所有检测任务的状态和结果 |
| 报告导出 | 下载 JSON 格式结构化检测报告 |
| 实时进度 | WebSocket 推送检测进度 |

### 页面预览

- **统计概览** (`/`) — 检测数据总览仪表盘
- **上传检测** (`/upload`) — 文件上传与检测触发
- **检测记录** (`/tasks`) — 历史任务列表与管理
- **检测详情** (`/tasks/:id`) — 日志高亮标注与结果分析

---

## 技术架构

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                   │
│  Ant Design · React Router · react-window · Axios    │
│                    Port: 3000                        │
└───────────────────────┬─────────────────────────────┘
                        │ HTTP / WebSocket
┌───────────────────────┴─────────────────────────────┐
│                   Backend (Node.js)                   │
│  Express · Multer · WebSocket (ws) · better-sqlite3  │
│                    Port: 3001                        │
├──────────────┬──────────────────┬───────────────────┤
│   Routes     │   Task Service   │  Detection Engine  │
│  (REST API)  │  (生命周期管理)   │  (规则引擎)        │
└──────────────┴────────┬─────────┴───────────────────┘
                        │
              ┌─────────┴─────────┐
              │   SQLite Database  │
              │   (持久化存储)      │
              └───────────────────┘
```

### 技术选型

| 层次 | 技术 | 选型理由 |
|-----|------|---------|
| 前端框架 | React 18 + TypeScript | 类型安全，组件化 |
| UI 组件库 | Ant Design 5 | 中文友好，企业级 |
| 构建工具 | Vite 6 | 极速 HMR，开箱即用 |
| 虚拟滚动 | react-window | 支持 10 万行级日志流畅渲染 |
| 后端框架 | Express 4 | 轻量成熟 |
| 数据库 | SQLite (better-sqlite3) | 零部署依赖，同步 API |
| 实时通信 | ws (WebSocket) | 轻量，无额外协议开销 |
| 文件上传 | Multer | Express 标准方案 |
| 运行时 | tsx | TypeScript 即时执行 |
| 包管理 | npm workspaces | 单仓多包，共享类型 |

---

## 检测能力

### 敏感信息分类

系统将敏感信息分为三个等级：

#### 高敏感度（红色标注）

| 类型 | 检测方法 | 示例 |
|-----|---------|------|
| 身份证号 | 正则匹配 + GB11643 校验码验证 | `110101199003071233` |
| 密码 | 上下文关键词匹配（password=, pwd:, 密码=） | `password=MyP@ss123` |
| Token | JWT 结构识别 + Bearer 模式 + 键值对模式 | `Bearer eyJhbGci...` |
| App Secret | API Key/Secret Key 模式 + AWS/Stripe 格式 | `app_secret=a1b2c3...` |

#### 中敏感度（橙色标注）

| 类型 | 检测方法 | 示例 |
|-----|---------|------|
| 姓名 | 百家姓词典 + 上下文关键词（用户、客户、姓名...） | `客户=张三` |
| 电话号码 | 手机号（1[3-9]开头11位）+ 固话（区号-号码） | `13812345678` |
| 电子邮箱 | 标准邮箱格式正则 + 域名验证 | `user@example.com` |
| 经纬度 | 十进制坐标格式 + 范围验证（±90/±180） | `39.9042,116.4074` |

#### 低敏感度（蓝色标注）

| 类型 | 检测方法 | 示例 |
|-----|---------|------|
| 公网 IP | IPv4 正则 + 排除内网保留地址段 | `203.0.113.45` |
| MAC 地址 | 标准 MAC 格式（冒号/横杠分隔） | `AA:BB:CC:DD:EE:FF` |
| VIN 号 | 17 位字母数字 + 第 9 位校验码验证 | `LSVAU2A33EN123456` |
| 车牌号 | 省份简称 + 字母 + 5位编码（含新能源8位） | `京A12345` / `京AD12345` |

### 排除规则

- **内网 IP 排除**: 自动排除 `10.x.x.x`、`172.16-31.x.x`、`192.168.x.x`、`127.x.x.x` 等保留地址
- **密码占位符排除**: 排除 `null`、`none`、`****`、`xxxx` 等占位值
- **VIN 纯数字/纯字母排除**: 避免误匹配普通字符串
- **重叠匹配去重**: 当多个规则匹配同一位置时，优先保留更长匹配和更高敏感度的结果

---

## 快速开始

### 环境要求

- Node.js >= 18.0
- npm >= 9.0

### 安装与启动

```bash
# 克隆项目
cd log-pii-detector

# 安装依赖
npm install

# 启动开发服务（前后端同时启动）
npm run dev
```

启动成功后：
- 前端访问: http://localhost:3000
- 后端 API: http://localhost:3001

### 单独启动

```bash
# 仅启动后端
npm run dev:server

# 仅启动前端
npm run dev:client
```

### 生产构建

```bash
npm run build
```

---

## 使用指南

### 1. 上传日志文件

1. 进入「上传检测」页面
2. 将日志文件拖拽到上传区域，或点击选择文件
3. 支持同时上传多个文件（最多 20 个）
4. 点击「开始检测」按钮

### 2. 查看检测结果

上传后自动跳转到检测详情页：

- **左侧主区域**: 日志文件逐行显示，敏感信息以彩色高亮标注
  - 红色底线 = 高敏感度
  - 橙色底线 = 中敏感度
  - 蓝色底线 = 低敏感度
- **右侧边栏**:
  - 检测摘要（状态、行数、匹配数）
  - 类型统计（每种类型的匹配数量）
  - 匹配列表（可点击跳转到对应行）

### 3. 交互操作

- **悬停高亮**: 鼠标悬停在高亮区域显示详情弹窗（类型、敏感度、原始值、脱敏值）
- **类型筛选**: 使用顶部下拉框过滤显示特定类型的检测结果
- **点击匹配项**: 右侧匹配列表中点击任意项，日志视图自动滚动到对应行

### 4. 导出报告

点击「导出报告」按钮下载 JSON 格式报告，包含：
- 报告元信息（ID、生成时间）
- 任务信息（文件名、行数、上传时间）
- 统计摘要（按类型、按敏感度）
- 完整匹配列表（类型、位置、原始值、脱敏值、上下文）

### 5. 查看统计

首页仪表盘展示：
- 总检测任务数、处理文件数、发现敏感信息数、高危信息数
- 按类型分布统计
- 按敏感度分布统计
- 近 30 天检测趋势图

---

## API 接口文档

### POST /api/upload

上传日志文件并创建检测任务。

**请求:**
- Content-Type: `multipart/form-data`
- Body: `files[]` — 一个或多个日志文件

**响应:**
```json
{
  "taskId": "uuid-string",
  "filesCount": 3
}
```

---

### GET /api/tasks

获取检测任务列表。

**参数:**
| 参数 | 类型 | 默认值 | 描述 |
|------|------|-------|------|
| page | number | 1 | 页码 |
| pageSize | number | 20 | 每页数量 |
| status | string | - | 筛选状态: pending/processing/completed/failed |

**响应:**
```json
{
  "tasks": [
    {
      "id": "uuid",
      "status": "completed",
      "createdAt": "2024-03-15T10:23:45.000Z",
      "totalFiles": 1,
      "totalLines": 1000,
      "totalMatches": 23
    }
  ],
  "total": 50,
  "page": 1,
  "pageSize": 20
}
```

---

### GET /api/tasks/:id

获取任务详情，包含完整检测结果。

**响应:**
```json
{
  "id": "uuid",
  "status": "completed",
  "totalLines": 1000,
  "totalMatches": 23,
  "files": [
    {
      "id": "file-uuid",
      "originalName": "app.log",
      "fileSize": 102400,
      "totalLines": 1000
    }
  ],
  "matches": [
    {
      "type": "phone",
      "sensitivity": "medium",
      "value": "13812345678",
      "masked": "138****5678",
      "line": 5,
      "column": 20,
      "length": 11,
      "context": "...发送验证码到手机 13812345678...",
      "ruleName": "电话号码"
    }
  ],
  "summary": {
    "phone": 3,
    "email": 2,
    "id_card": 1
  }
}
```

---

### GET /api/tasks/:id/report

下载 JSON 格式检测报告。

**响应:** JSON 文件下载（Content-Disposition: attachment）

```json
{
  "reportId": "uuid",
  "generatedAt": "2024-03-15T12:00:00.000Z",
  "task": {
    "id": "uuid",
    "files": ["app.log"],
    "uploadTime": "2024-03-15T10:23:45.000Z",
    "totalLines": 1000
  },
  "summary": {
    "totalMatches": 23,
    "bySensitivity": { "high": 5, "medium": 12, "low": 6 },
    "byType": { "phone": 3, "email": 2 }
  },
  "matches": [...]
}
```

---

### GET /api/stats

获取统计数据。

**参数:**
| 参数 | 类型 | 描述 |
|------|------|------|
| startDate | string | 开始日期 (YYYY-MM-DD) |
| endDate | string | 结束日期 (YYYY-MM-DD) |

**响应:**
```json
{
  "totalTasks": 156,
  "totalFiles": 203,
  "totalMatches": 4521,
  "byType": [
    { "type": "email", "count": 1200 }
  ],
  "bySensitivity": { "high": 500, "medium": 2100, "low": 1921 },
  "trend": [
    { "date": "2024-03-10", "count": 120 }
  ]
}
```

---

### WebSocket /ws/progress

实时检测进度推送。

**客户端发送（订阅）:**
```json
{ "type": "subscribe", "taskId": "uuid" }
```

**服务端推送:**
```json
{
  "taskId": "uuid",
  "fileId": "file-uuid",
  "status": "processing",
  "processedLines": 500,
  "totalLines": 1000,
  "matchesFound": 12
}
```

---

## 项目结构

```
log-pii-detector/
├── package.json                    # Workspace 根配置
├── .gitignore
├── test-sample.log                 # 测试样本文件（包含12种敏感信息）
│
├── shared/                         # 前后端共享类型定义
│   ├── package.json
│   └── types.ts                    # PIIType, SensitivityLevel, 接口定义
│
├── server/                         # 后端服务
│   ├── package.json
│   ├── tsconfig.json
│   ├── uploads/                    # 上传文件存储目录
│   ├── data/                       # SQLite 数据库目录
│   └── src/
│       ├── index.ts                # 服务入口（Express + WebSocket）
│       ├── config.ts               # 配置项
│       ├── database/
│       │   ├── index.ts            # 数据库连接与迁移
│       │   └── migrations/
│       │       └── 001_init.sql    # 表结构定义
│       ├── engine/                 # 检测引擎（核心）
│       │   ├── index.ts            # 引擎工厂
│       │   ├── types.ts            # 内部类型
│       │   ├── detector.ts         # 流式检测器
│       │   ├── rule-registry.ts    # 规则注册表
│       │   ├── rules/              # 12 条检测规则
│       │   │   ├── index.ts
│       │   │   ├── chinese-name.ts # 姓名检测
│       │   │   ├── public-ip.ts    # 公网 IP 检测
│       │   │   ├── email.ts        # 邮箱检测
│       │   │   ├── phone.ts        # 电话检测
│       │   │   ├── id-card.ts      # 身份证检测
│       │   │   ├── mac-address.ts  # MAC 地址检测
│       │   │   ├── token.ts        # Token 检测
│       │   │   ├── app-secret.ts   # Secret 检测
│       │   │   ├── password.ts     # 密码检测
│       │   │   ├── coordinates.ts  # 经纬度检测
│       │   │   ├── vin.ts          # VIN 检测
│       │   │   └── license-plate.ts# 车牌号检测
│       │   └── dictionaries/
│       │       └── surnames.ts     # 常用姓氏词典（含复姓）
│       ├── routes/
│       │   ├── upload.ts           # 文件上传接口
│       │   ├── tasks.ts            # 任务查询接口
│       │   ├── report.ts          # 报告下载接口
│       │   └── stats.ts           # 统计接口
│       ├── services/
│       │   ├── task-service.ts     # 任务生命周期管理
│       │   └── stats-service.ts    # 统计查询服务
│       └── websocket/
│           └── progress.ts         # WebSocket 进度推送
│
└── client/                         # 前端应用
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts              # Vite 配置（含代理）
    ├── index.html
    └── src/
        ├── main.tsx                # 入口
        ├── App.tsx                 # 路由配置
        ├── api/                    # API 请求封装
        │   ├── index.ts            # Axios 实例
        │   ├── upload.ts
        │   ├── tasks.ts
        │   └── stats.ts
        ├── pages/
        │   ├── Dashboard/          # 统计概览页
        │   ├── Upload/             # 上传检测页
        │   ├── TaskList/           # 检测记录页
        │   └── TaskDetail/         # 检测详情页（含 LogViewer）
        ├── components/
        │   └── Layout/             # 全局布局（侧边栏导航）
        ├── utils/
        │   └── constants.ts        # 类型标签、颜色映射
        └── styles/
            └── global.css          # 全局样式（高亮样式定义）
```

---

## 检测规则详解

### 规则引擎架构

```
┌─────────────────────────────────────────┐
│            Rule Registry                 │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐  │
│  │ Rule 1  │ │ Rule 2  │ │ Rule N  │  │
│  │ pattern │ │ pattern │ │ pattern │  │
│  │validator│ │validator│ │validator│  │
│  └─────────┘ └─────────┘ └─────────┘  │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────┴──────────────────────┐
│              Detector                    │
│  Stream readline → 逐行应用所有规则       │
│  → 去重重叠匹配 → 生成 InternalMatch[]    │
└─────────────────────────────────────────┘
```

### 每条规则的结构

```typescript
interface DetectionRule {
  type: PIIType;            // 敏感信息类型枚举
  name: string;             // 中文显示名称
  sensitivity: SensitivityLevel;  // 敏感度等级
  patterns: RegExp[];       // 一个或多个正则表达式
  validator?: (match: string, context: string) => boolean;  // 后验证函数
  description: string;      // 规则描述
}
```

### 规则处理流程

1. 对每一行日志文本，遍历所有启用的规则
2. 对每条规则的每个正则表达式执行全局匹配
3. 如果有捕获组，取捕获组值；否则取完整匹配值
4. 如果规则定义了 `validator` 函数，对匹配值进行二次验证
5. 通过验证的匹配生成 `InternalMatch` 对象（含脱敏值）
6. 对同一行的所有匹配进行去重：当位置重叠时，保留更长或更高敏感度的匹配

### 各规则正则表达式

| 规则 | 核心正则 |
|------|---------|
| 身份证 | `[1-9]\d{5}(19\|20)\d{2}(0[1-9]\|1[0-2])(0[1-9]\|[12]\d\|3[01])\d{3}[\dXx]` |
| 手机号 | `1[3-9]\d{9}` |
| 固话 | `0\d{2,3}[-]?\d{7,8}` |
| 邮箱 | `[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}` |
| 公网 IP | `(?:25[0-5]\|2[0-4]\d\|1\d{2}\|[1-9]?\d\.){3}...` |
| MAC 地址 | `(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}` |
| JWT | `eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+` |
| 密码 | `(?:password\|passwd\|pwd)\\s*[=:]\\s*[^\s]{4,}` |
| 经纬度 | `[-+]?\d{1,3}\.\d{4,}\s*,\s*[-+]?\d{1,3}\.\d{4,}` |
| VIN | `[A-HJ-NPR-Z0-9]{17}` |
| 车牌号 | `[京津沪渝冀豫云辽黑湘皖鲁...][A-Z][A-HJ-NP-Z0-9]{4}[...]` |
| 姓名 | 上下文关键词 + `[一-龥]{2,4}` |

---

## 配置说明

### 服务端配置

配置文件: `server/src/config.ts`

| 配置项 | 默认值 | 描述 |
|--------|-------|------|
| port | 3001 | 后端服务端口 |
| uploadDir | server/uploads | 文件上传存储目录 |
| dataDir | server/data | SQLite 数据库目录 |
| maxFileSize | 100MB | 单文件上传大小限制 |
| allowedExtensions | .log,.txt,.csv,.json,.xml | 允许的文件类型 |

### 前端代理配置

配置文件: `client/vite.config.ts`

开发模式下，前端通过 Vite 代理转发 API 请求到后端：
- `/api/*` → `http://localhost:3001`
- `/ws/*` → `ws://localhost:3001`

---

## 性能设计

### 大文件处理

- **流式读取**: 使用 Node.js `readline` 接口逐行读取，内存占用恒定
- **批量写入**: 检测结果每 1000 条批量写入数据库，减少 IO 开销
- **异步处理**: 文件上传后立即返回任务 ID，后台异步执行检测

### 前端渲染优化

- **虚拟滚动**: 使用 `react-window` 实现列表虚拟化，仅渲染可见行
- **按需加载**: 文件内容在任务完成后才加载，不阻塞 UI

### 数据库优化

- **WAL 模式**: SQLite 开启 Write-Ahead Logging，提升并发读写性能
- **索引覆盖**: 对 task_id、pii_type、line_number 等高频查询字段建立索引

---

## 扩展指南

### 添加新的检测规则

1. 在 `server/src/engine/rules/` 下新建规则文件：

```typescript
import { PIIType, SensitivityLevel } from '../../../../shared/types';
import { InternalDetectionRule } from '../types';

export const myNewRule: InternalDetectionRule = {
  type: PIIType.MY_TYPE,       // 需要在 shared/types.ts 中添加枚举值
  name: '新类型名称',
  sensitivity: SensitivityLevel.MEDIUM,
  patterns: [/my-regex-pattern/g],
  validator: (match, context) => {
    // 可选的后验证逻辑
    return true;
  },
  description: '规则描述',
};
```

2. 在 `shared/types.ts` 的 `PIIType` 枚举中添加新类型
3. 在 `server/src/engine/rules/index.ts` 中注册新规则
4. 在 `client/src/utils/constants.ts` 中添加对应的标签和颜色

### 自定义敏感度等级

修改 `shared/types.ts` 中的 `SensitivityLevel` 枚举，并更新前端 CSS 中对应的高亮样式类名 `pii-highlight-{level}`。

---

## 测试

项目包含一个测试样本文件 `test-sample.log`，覆盖全部 12 种敏感信息类型。

```bash
# 启动服务后，访问 http://localhost:3000/upload 上传 test-sample.log 即可验证
```

### 检测结果预期

| 行号 | 类型 | 检测内容 |
|------|------|---------|
| 1 | 姓名, 公网IP | 张三, 203.0.113.45 |
| 2 | 电话号码 | 13812345678 |
| 3 | 电子邮箱 | zhangsan@example.com |
| 4 | 身份证号 | 110101199003071233 |
| 5 | MAC地址 | AA:BB:CC:DD:EE:FF |
| 6 | Token | Bearer eyJ... (JWT) |
| 7 | App Secret | a1b2c3d4... |
| 8 | 密码 | MyS3cur3P@ss! |
| 9 | 经纬度 | 39.9042,116.4074 |
| 10 | VIN号, 车牌号 | LSVAU2A33EN123456, 京A12345 |

---

## 许可证

本项目仅用于安全合规检测用途。请确保在合法授权范围内使用本工具处理日志数据。

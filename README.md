# BIG&MORE

> think big, think more, think different, think long

**BIG&MORE** 是 Dwayne Kong 的个人博客，记录价值投资的思考与实践。围绕四个维度组织内容：大处着眼、深思熟虑、逆向思考、长期主义。

---

## 当前状态

项目已具备可运行的前后端分离架构，首页展示四个模块栏目，每个栏目包含：

1. **模块简介**（写死在前端）：副标题 + 描述段落，来源于原 `content/` 目录下的 Markdown 文案
2. **文件列表**（动态读取）：展示 `backend/{模块}/` 目录下的文件，支持点击浏览

| 功能 | 状态 |
|------|------|
| 首页 Hero 区（Logo、作者、社交链接） | ✅ 已完成 |
| 四模块简介静态展示 | ✅ 已完成 |
| 模块文件列表（`/api/files/{module}`） | ✅ 已完成 |
| Markdown 页内阅读器 | ✅ 已完成 |
| PDF 浏览器内联预览（Chrome 内置阅读器） | ✅ 已完成 |
| 暗色模式（跟随系统） | ✅ 已完成 |

---

## 本次更新摘要

### 后端

- 新增 `file_reader.py`：读取 `backend/{module}/` 目录下的文件
- 新增 3 个文件 API（见下方「API 接口」）
- 新增 `markdown` 依赖，用于 Markdown → HTML 渲染
- PDF 文件以 `Content-Disposition: inline` 返回，Chrome 可直接预览
- 移除原 `content/` 相关 API（`/api/big`、`/api/{module}/{slug}` 等）

### 前端

- 四模块的副标题与描述写死在 `App.tsx` 的 `MODULES` 常量中
- 进入页面时调用 4 个 `/api/files/{module}` 接口，获取各模块文件列表
- `.md` 文件：页内阅读器渲染
- `.pdf` 文件：新标签页打开，使用 Chrome 内置 PDF 阅读器
- 其他文件：触发下载

### 遗留文件

- `backend/content/`：保留原始 Markdown 文案，**当前未被 API 使用**
- `backend/app/content_reader.py`：保留代码，**当前未被 main.py 引用**

---

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 19 + TypeScript + Vite |
| 后端 | Python 3.9+ + FastAPI |
| 样式 | 纯 CSS（CSS 变量管理主题色，零依赖） |
| 内容 | 模块简介写死在前端；文件列表由 `backend/{module}/` 驱动 |

---

## 设计风格

采用温暖大地色系（Claude/Anthropic 风格），呈现纸张般的自然阅读质感。

### 色彩系统（CSS 变量）

| 变量 | 亮色 | 暗色 | 用途 |
|------|------|------|------|
| `--text` | `#8c7c6b` | `#b0a596` | 正文、次要文字 |
| `--text-h` | `#1a1814` | `#f0ece6` | 标题、强调文字 |
| `--bg` | `#f5efe2` | `#141210` | 页面背景 |
| `--border` | `#e8e0d5` | `#2d2a25` | 分割线、边框 |

### 排版规范

- **字体**：`system-ui, 'Segoe UI', Roboto, sans-serif`
- **基础字号**：`18px`
- **最大内容宽度**：`42rem`（居中）
- **Logo**：`3rem` / 字重 `700` / 字母间距 `0.08em`

---

## 项目结构

```
big/
├── front/                        # 前端（React + Vite）
│   ├── src/
│   │   ├── App.tsx               # 主组件：Hero + 4 模块 + 文件列表 + 阅读器
│   │   ├── App.css               # 页面样式（模块、文件、阅读器）
│   │   ├── index.css             # 全局样式（CSS 变量、排版）
│   │   └── main.tsx              # 入口
│   ├── vite.config.ts            # 开发代理：/api → localhost:8000
│   └── index.html
│
├── backend/                      # 后端（FastAPI）
│   ├── app/
│   │   ├── main.py               # API 入口：健康检查 + 文件接口
│   │   ├── file_reader.py        # 读取 backend/{module}/ 文件
│   │   └── content_reader.py     # （遗留）读取 content/ 文章，当前未使用
│   ├── big/                      # BIG 模块文件目录
│   ├── more/                     # MORE 模块文件目录
│   ├── different/                # DIFFERENT 模块文件目录
│   ├── long/                     # LONG 模块文件目录
│   ├── content/                  # （遗留）原始 Markdown 文案，当前未使用
│   └── requirements.txt
│
├── .cursor/rules/                # Cursor 项目规范
├── .trae/rules/                  # Trae 项目规范
└── README.md
```

---

## 四大模块

| 模块 | 含义 | 文件目录 |
|------|------|----------|
| **BIG** | 大处着眼 — 宏观视角、大趋势 | `backend/big/` |
| **MORE** | 深思熟虑 — 深度研究、估值分析 | `backend/more/` |
| **DIFFERENT** | 逆向思考 — 与市场共识保持距离 | `backend/different/` |
| **LONG** | 长期主义 — 复利思维、长期持有 | `backend/long/` |

每个模块在首页展示：

```
BIG                          ← 模块名
think big — 大处着眼          ← 副标题（写死）
从宏观视角审视投资机会…         ← 描述（写死）
📄 README.md                 ← 文件列表（动态）
📄 微服务架构设计模式.pdf      ← 文件列表（动态）
```

---

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/health` | 健康检查 |
| `GET` | `/api/files/{module}` | 列出模块目录下的文件 |
| `GET` | `/api/files/{module}/view/{filename}` | 读取 `.md` 文件，返回 HTML |
| `GET` | `/api/files/{module}/raw/{filename}` | 返回原始文件（PDF 内联预览，其他下载） |

`{module}` 取值：`big` | `more` | `different` | `long`

### 示例

```bash
# 列出 BIG 模块文件
curl http://localhost:8000/api/files/big

# 阅读 Markdown
curl http://localhost:8000/api/files/big/view/README.md

# 预览 PDF（浏览器直接打开）
open http://localhost:8000/api/files/big/raw/example.pdf
```

---

## 本地运行

> macOS 上请使用 `python3` 创建虚拟环境（系统默认无 `python` 命令）。

### 1. 启动后端

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. 启动前端

```bash
cd front
npm install
npm run dev
```

前端开发服务器运行在 `http://localhost:5173`，自动代理 `/api` 请求到后端 `http://localhost:8000`。

### 3. 验证

- **健康检查**：`GET http://localhost:8000/api/health`
- **前端页面**：`http://localhost:5173`

---

## 添加文件

将文件放入对应模块目录即可，无需重启服务，刷新页面即可看到：

```bash
# 添加 Markdown 文章
cp my-article.md backend/big/

# 添加 PDF 文档
cp report.pdf backend/more/
```

| 文件类型 | 点击行为 |
|----------|----------|
| `.md` | 页内阅读器渲染 |
| `.pdf` | 新标签页，Chrome 内置 PDF 阅读器预览 |
| 其他 | 浏览器下载 |

---

## 修改模块简介

模块的副标题和描述写在前端 `front/src/App.tsx` 的 `MODULES` 常量中，直接编辑对应字段即可。

---

## 构建部署

```bash
cd front
npm run build     # TypeScript 编译 + Vite 打包
npm run preview   # 预览生产构建
```

生产部署时需确保前端能访问后端 API（配置反向代理或同域部署）。

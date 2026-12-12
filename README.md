<div align="center">

<img src="docs/banner.jpg" alt="织卷 ZHĪJUǍN" width="100%" />

<img src="docs/icon.svg" width="104" alt="织卷 app icon" />

# 织卷 · ZHĪJUǍN

### 让设定跟着正文一起生长的 AI 创作工作台

*正文是唯一的源头，设定是随之涌动的流。*

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-macOS-black.svg)]()
[![Electron](https://img.shields.io/badge/Electron-38-47848F.svg)]()
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)]()
[![Tests](https://img.shields.io/badge/unit%20tests-129%20files-brightgreen.svg)]()
[![Smokes](https://img.shields.io/badge/UI%20smokes-320-orange.svg)]()
[![Local-first](https://img.shields.io/badge/local--first-Markdown%20plaintext-9cf.svg)]()

</div>

---

## 目录

- [它解决什么问题](#它解决什么问题)
- [截图](#截图)
- [核心能力](#核心能力)
- [架构](#架构)
- [安装](#安装macos)
- [从源码运行](#从源码运行)
- [目录结构](#目录结构)
- [文档](#文档)

## 它解决什么问题

长篇写到三十章以后，作者开始和自己的设定打架：这个人什么时候瘸的、那把剑上一章在谁手里、这条支线上次推进到哪。问题不在于记性，而在于**设定散落在几十个文件里，没人保证它跟正文同步**。

织卷把这件事变成一条自动化的闭环：正文是源，设定是流。

- 保存正文 → 触发切片同步 → 本章发生的变化以**提案**形式落到人物与世界观档案
- agent 改设定 = 提案，你确认才写入；agent 改正文 = 修改卡，你采纳才落笔
- 数据全部是明文 Markdown，可以进 git，作品不锁死在工具里

无账号、无云同步、无遥测。模型可接本地 vLLM，也可接 DeepSeek / 智谱 / OpenAI / Claude / Gemini 等 OpenAI 兼容端点。

## 截图

| 项目库 | 正文创作（含 Agent 协作区） |
|---|---|
| ![home](docs/screenshots/home.png) | ![novel](docs/screenshots/novel.png) |

| 大纲区（章卡 / 导演板） | 素材库 |
|---|---|
| ![outline](docs/screenshots/outline.png) | ![library](docs/screenshots/library.png) |

| 人物设定 | ⌘K 全局命令面板 |
|---|---|
| ![characters](docs/screenshots/characters.png) | ![command-palette](docs/screenshots/command-palette.png) |

## 核心能力

| 能力 | 做什么 |
|---|---|
| **时间切片设定推进** | 一章一个切片：章头声明 `切片` 与 `涉及人物`，保存即同步，把本章事件演进到对应档案。写 50 章不失忆 |
| **多时间线** | 章头声明所属线，人物与世界状态按线分叉，「到本章为止」取同线前驱——插叙与双线并行不会串线 |
| **提案制护栏** | 设定改动带 before 锚点与过期标记，接受才写入；提案库明文可审计；同步空写有磁盘校验 |
| **装配式上下文** | 按「当前章 + 同线前章尾 + 涉及人物 + 切片 + 章卡 + 导演板 + 素材索引」装配，预算硬控，超限注明可续读 |
| **检查阵容** | 机械层（零 token、状态栏常驻）：在场、称谓、时序、档案腐坏、缺段；模型层：一致性巡查、冷读、多视角审视 |
| **章节导演** | 动笔前导出导演板：情绪弧分段、每段戏剧任务、波峰、人物行为轴、写作红线与钩子 |
| **批注闭环** | 划词批注 → 自动生成修改提案 → 接受后清行；侧标 / 气泡 / 导航抽屉全键盘可达 |
| **写作体验** | Milkdown 编辑器、⌘K 命令面板、暖纸与深色主题、窄窗自动折叠、本地版本历史、实时字数 |

### 检查项一览

| 层 | 项目 | 成本 |
|---|---|---|
| 机械 | 人物在场、称谓一致性、切片时序、档案腐坏、正文缺段、章号对齐 | 零 token，秒级 |
| 模型 | 一致性巡查、冷读报告、多视角审视 | 全卷生成，结论落 `大纲/审读_*.md` |
| 创作 | 章节导演板 | 单章，动笔前 |

## 架构

| 层 | 职责 | 约束 |
|---|---|---|
| `src/shared` | 类型、front matter、路径、provider 适配表 | 无 fs、无 IO，可单测 |
| `src/main` | 域逻辑与文件操作（引擎驱动、审计、大纲、档案、写盘审计） | 数据操作只在此层 |
| `src/preload` | 薄桥 | 只转发 IPC |
| `src/renderer` | 页面与交互 | 不碰文件系统 |

`src/plugins/` 是写作引擎域插件（`zj-core`），`dsh-runtime/` 是 vendored 引擎运行时（`engineCore: 'pi' | 'dsh'`，默认 pi）。

### 写作引擎

引擎作为独立子进程由主进程拉起，织卷只做宿主。域能力以插件注入：读章节、列设定、全文搜索、生成提案、改正文。`EnginePort` 适配层把框架替换收敛到一个实现，调用方无感。

### 质量体系

- `vitest` 单元测试 129 个文件，覆盖 shared 纯函数、主进程域逻辑、渲染层 store
- 320 个无头 UI 冒烟脚本（`scripts/*-ui-smoke.mjs`，Chrome CDP + devShim），覆盖编辑器、Agent、审计、批注、命令面板、窄窗、主题、多时间线
- 三道门常绿：`npm run typecheck && npm run build && npm test`

## 安装（macOS）

从 [Releases](https://github.com/chinakids/zhijuan/releases) 下载 `zhijuan-<version>-mac-arm64.dmg`（Apple Silicon）或 `-mac-x64.dmg`（Intel）。

1. 双击 dmg，把「织卷」拖进「应用程序」
2. 首次打开用**右键 → 打开 → 再点「打开」**（ad-hoc 签名、未公证，属预期）
3. 若提示「已损坏，应移到废纸篓」，清一次隔离属性：

```bash
xattr -dr com.apple.quarantine "/Applications/织卷.app"
open "/Applications/织卷.app"
```

**更新**为手动：退出 → 拖新包覆盖 → 仍按右键打开。覆盖安装不动你的数据：

- 作品：库目录（默认 `~/Documents/织卷工作区/`，项目在其中的 `项目库/`）
- 设置与版本历史：`~/Library/Application Support/zhijuan/`

## 从源码运行

```bash
npm install                 # .npmrc 已配镜像，可按需覆盖
bash dsh-runtime/install.sh  # vendored 引擎（约 300MB），含补丁与启动自检

npm run dev                 # Electron + Vite HMR
npm run build && npm run start   # 生产构建（构建前自动重建插件、打补丁、自检引擎）
npm run typecheck && npm test    # 类型 + 单元测试
```

- **引擎门禁**：`npm run build` 先跑 `scripts/patch-dsh-hmr.mjs` 与 `scripts/dsh-boot-check.mjs`——真的拉起引擎并注册适配器，装坏直接红
- **打包**：`electron-builder` 已配置，`release/` 产出 app 与 dmg（含引擎运行时）
- **无头冒烟**：`node scripts/<name>-ui-smoke.mjs`，需本机 Chrome CDP

## 目录结构

```
src/            四层源码（shared / main / preload / renderer）
src/plugins/    写作引擎域插件（zj-core）
dsh-runtime/    vendored 引擎运行时（install.sh 安装，不入库）
docs/           设计文档与截图
scripts/        冒烟脚本与工具
tests/          单元测试（vitest）
legacy-v1/      V1 原型归档
```

## 文档

- [架构设计 V2](docs/架构设计-V2.md)
- [模块设计 V2](docs/模块设计-V2.md)
- [正文写入与切片同步-口径](docs/正文写入与切片同步-口径.md)
- [按钮与状态显示-规范](docs/按钮与状态显示-规范.md)
- [快捷键](docs/快捷键.md)
- [动效分层](docs/动效分层.md)

## License

[MIT](LICENSE) © kk

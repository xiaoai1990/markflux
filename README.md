# MarkFlux

免费图片水印工具，强调**本地处理**与**隐私优先**。  
用户上传的图片仅在浏览器内进行渲染和导出，不会上传到服务器。

## 快速开始（3 条命令）

```bash
git clone https://github.com/xiaoai1990/markflux.git
cd markflux
npm install && npm run dev
```

打开：`http://localhost:5173/`

## 一键安装 Skill（2 条命令）

```bash
python3 -m pip install Pillow
python3 "~/.cursor/skills/add-watermark/scripts/apply_watermark.py" --help
```

触发词：`水印` / `打水印` / `加水印` / `watermark`

## 项目预览

- 品牌：`MarkFlux`
- 定位：免费、本地、隐私友好的图片水印工具
- 当前支持格式：`JPG` / `PNG` / `WebP`

## 核心功能

- 上传图片：支持拖拽、点击选择、粘贴
- 水印设置：
  - 可编辑文字
  - 透明度
  - 颜色
  - 覆盖密度（覆盖面积）
  - 角度、字号
- 导出下载：
  - 支持导出 `JPG` / `PNG` / `WebP`
  - `JPG / WebP` 支持质量调节
- 多语言：支持中英文界面切换
- 长图预览：会自动按可视区域缩放，尽量在一个窗口内完整可见

## 隐私说明

MarkFlux 采用纯前端处理方案：

- 不调用上传接口（无图片上传到后端）
- 使用浏览器本地 `Canvas` 完成渲染
- 使用 `ObjectURL` 做本地文件预览与下载
- 页面刷新/关闭后对象 URL 会被释放

> 说明：项目仍会请求站点静态资源（HTML/CSS/JS）。  
> 但用户上传的图片内容不会被发送到服务器。

## 技术栈

- `Vite 5`
- 原生 `JavaScript (ESM)`
- `Canvas 2D API`
- 纯前端静态站点部署方式

## 安装规则（两种方式）

你可以按需求二选一：

### A. 仅安装 Skill（不安装网页项目）

适用场景：你只想在 Cursor 里通过指令批量给本地图片加水印。

Skill 路径：

- `~/.cursor/skills/add-watermark/SKILL.md`
- `~/.cursor/skills/add-watermark/scripts/apply_watermark.py`

依赖安装（一次即可）：

```bash
python3 -m pip install Pillow
```

验证脚本是否可用：

```bash
python3 "~/.cursor/skills/add-watermark/scripts/apply_watermark.py" --help
```

规则说明：

- 用户提到「水印 / 打水印 / 加水印 / watermark」时触发该 skill
- 若未指定输出路径：默认输出到源文件同目录，文件名为 `<原文件名>_markflux.<原后缀>`

skill 询问内容（按顺序）：

1. 对应文件的位置（输入图片路径）
2. 水印名称（文字内容）
3. 水印色值（默认 `#D1D1D1`）
4. 水印角度（单位：`°`）
5. 覆盖密度（单位：`%`，范围 `0~100`）
6. 水印字号（单位：`dp`）
7. 是否增加描边（`auto/on/off`，默认 `auto`）
8. 输出位置（可选，不填则自动按默认规则）

### B. 安装完整项目到本地（网页 + Skill）

适用场景：你要运行 MarkFlux 网页并在浏览器中交互加水印。

```bash
git clone https://github.com/xiaoai1990/markflux.git
cd "<项目目录>"
npm install
npm run dev
```

访问地址：

- `http://localhost:5173/`

可选：如果你也要使用命令式 Skill，再额外安装 Pillow：

```bash
python3 -m pip install Pillow
```

## 快速开始

### 1) 安装依赖

```bash
npm install
```

### 2) 本地开发

```bash
npm run dev
```

默认访问地址：

`http://localhost:5173/`

### 3) 打包构建

```bash
npm run build
```

构建产物目录：

`dist/`

### 4) 本地预览构建结果

```bash
npm run preview
```

## 项目结构

```text
.
├── index.html
├── src
│   ├── main.js
│   ├── i18n.js
│   ├── config.js
│   ├── modules
│   │   ├── uploader.js
│   │   ├── privacyGuard.js
│   │   ├── watermark.js
│   │   ├── canvasEngine.js
│   │   └── exporter.js
│   ├── ui
│   │   ├── intro.js
│   │   ├── preview.js
│   │   └── controlPanel.js
│   └── styles
│       ├── tokens.css
│       ├── base.css
│       └── app.css
└── public
    └── favicon.svg
```

## SEO / TDK

项目已配置基础 TDK（标题、描述、关键词），并支持中英文切换时动态更新：

- `title`
- `meta description`
- `meta keywords`
- `html lang`

## 联系方式

- 邮箱：`chavezhayott@gmail.com`

## 许可证

建议根据你的开源计划选择并补充许可证（如 MIT）。  
如果你需要，我可以直接帮你补一个 `LICENSE` 文件。


<h1 align="center">🎬 huama — 数字媒体作品集网站</h1>

<p align="center">
  <strong>用代码编排光影，用交互讲述故事</strong><br>
  <em>Video · Game · Digital Imaging · Interactive Web</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active-brightgreen?style=for-the-badge&logo=rocket&logoColor=white" alt="Status">
  <img src="https://img.shields.io/badge/Type-Portfolio-FF6B6B?style=for-the-badge&logo=artstation&logoColor=white" alt="Type">
  <img src="https://img.shields.io/badge/Tech-HTML%20%7C%20CSS%20%7C%20JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="Tech">
  <img src="https://img.shields.io/badge/Author-huama-4D96FF?style=for-the-badge&logo=github&logoColor=white" alt="Author">
  <img src="https://img.shields.io/badge/License-Personal-9B59B6?style=for-the-badge" alt="License">
</p>

---

## 📑 目录

- [1. 项目用途](#1-项目用途)
- [2. 目录结构](#2-目录结构)
- [3. 素材来源](#3-素材来源)
- [4. 本地运行与访问方法](#4-本地运行与访问方法)
- [5. 相对路径自查](#5-相对路径自查)

---

## 1. 项目用途

> 一个专注展示**数字媒体创作**的个人作品集网站。

页面包含 **「关于 / 作品 / 联系」** 三大板块，作品涵盖**剪辑、游戏、数字影像**等多元类型，并内置**在线小游戏**与**背景环境音**等沉浸式交互体验。

<table>
  <tr>
    <td align="center">👤<br><b>关于</b><br>创作者简介与技能</td>
    <td align="center">🎞️<br><b>作品</b><br>剪辑 / 游戏 / 影像</td>
    <td align="center">✉️<br><b>联系</b><br>沟通与合作入口</td>
  </tr>
</table>

---

## 2. 目录结构

项目按 **「页面 / 样式 / 脚本 / 媒体资源」** 四层模块化组织：

```text
last/
├── index.html          # 🌐 页面：主页（唯一入口）
├── styles.css          # 🎨 样式：主样式表
├── enhance.css         # ✨ 样式：增强样式（动画、交互态）
├── script.js           # ⚙️ 脚本：主交互（时钟、滚动动画）
├── enhance.js          # 🚀 脚本：增强交互（弹窗播放器、复制）
├── assets/             # 📁 媒体资源
│   ├── audio/          #   🎵 背景环境音
│   ├── filmstrip/      #   🎞️ 胶片条装饰图
│   ├── fonts/          #   🔤 自定义字体
│   └── posters/        #   🖼️ 作品封面海报
├── games/              # 🎮 媒体资源：小游戏页面
├── 16b5f3142b47c6de63bca6cb53125b80.mp4  # 🎬 作品视频（00:36）
├── a96ad355dae5e2a5f6372b601cc46d0.mp4   # 🎬 作品视频（00:40）
└── README.md           # 📄 本说明文档
```

### 🧬 架构关系图

```mermaid
graph TD
    A[🌐 index.html<br>主页 / 唯一入口] --> B[🎨 styles.css<br>主样式表]
    A --> C[✨ enhance.css<br>增强样式]
    A --> D[⚙️ script.js<br>主交互]
    A --> E[🚀 enhance.js<br>增强交互]
    A --> F[📁 assets/<br>媒体资源]
    F --> F1[🎵 audio/]
    F --> F2[🎞️ filmstrip/]
    F --> F3[🔤 fonts/]
    F --> F4[🖼️ posters/]
    A --> G[🎮 games/]
    A --> H[🎬 作品视频 ×2]
```

| 层级 | 说明 |
| :--- | :--- |
| 🌐 **页面** | `index.html`，位于根目录，是整个站点的唯一入口 |
| 🎨 **样式** | CSS 文件独立于页面，与 HTML 分离维护 |
| ⚙️ **脚本** | JS 文件负责全部交互逻辑 |
| 📁 **媒体资源** | 图片、字体、音频、视频按类型存放于 `assets/` 各子目录 |

---

## 3. 素材来源

| 素材 | 位置 | 来源 | 授权 |
| :--- | :--- | :---: | :---: |
| 🖼️ 作品封面海报 | `assets/posters/` | 本人创作 | ✅ |
| 🎞️ 胶片条装饰图 | `assets/filmstrip/` | 本人创作 | ✅ |
| 🎵 背景环境音 | `assets/audio/` | 本人创作 | ✅ |
| 🔤 自定义字体 | `assets/fonts/` | 本人创作 | ✅ |
| 🎬 作品视频 | 根目录两个 `.mp4` | 本人创作 | ✅ |
| 🎮 小游戏 | `games/` | 本人创作 | ✅ |

> 💡 全部素材均为本人原创，无第三方版权风险。

---

## 4. 本地运行与访问方法

### ⚡ 方式一（最简单）
1. 双击 `index.html`，用 Chrome / Edge 打开即可。

### 🛠️ 方式二（推荐 · 开发模式）
1. 用 **VS Code** 打开 `last/` 文件夹；
2. 安装 **Live Server** 插件；
3. 右键 `index.html` → **Open with Live Server**；
4. 浏览器自动访问 `http://127.0.0.1:5500/index.html`，改代码即**热更新**。

> [!WARNING]
> **注意**：必须保持文件夹结构不变，`index.html` 不可单独移出目录，否则 CSS 与媒体资源的相对路径将失效。

---

## 5. 相对路径自查

| 引用类型 | 代码写法 | 状态 |
| :--- | :--- | :---: |
| 主样式表 | `styles.css` | ✅ |
| 增强样式 | `enhance.css` | ✅ |
| 主脚本 | `script.js` | ✅ |
| 作品海报 | `assets/posters/last-hand.jpg` | ✅ |
| 作品视频 1 | `16b5f3142b47c6de63bca6cb53125b80.mp4` | ✅ |
| 作品视频 2 | `a96ad355dae5e2a5f6372b601cc46d0.mp4` | ✅ |
| 小游戏 | `games/climb100/index.html`（内嵌窗口带 `?desktop=1`） | ✅ |

---

<details>
<summary>📌 点击展开：常见问题 FAQ</summary>

<br>

- **Q：为什么双击打开后样式没加载？**
  A：请确认 `index.html` 与 `styles.css` 在同一目录，且没有被单独移出文件夹。

- **Q：视频为什么不能直接拖到桌面播放？**
  A：网页内播放依赖相对路径引用，需保持整个 `last/` 目录结构完整。

- **Q：怎么进入小游戏？**
  A：小游戏入口位于 `games/climb100/index.html`，从主页对应板块跳转即可。

</details>

---

<p align="center">
  <img src="https://img.shields.io/badge/Made_with-❤️%20by%20huama-FF6B6B?style=flat-square&logo=heart" alt="Made with love">
  <img src="https://img.shields.io/badge/README-Built%20with%20Markdown-000?style=flat-square&logo=markdown" alt="Built with Markdown">
</p>
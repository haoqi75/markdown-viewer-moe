---
layout: home
pagefind-indexed: false

hero:
  name: "Moe Markdown Viewer"
  text: "Moe美化、强大功能的 Markdown 预览器"
  tagline: "由 AI 生成的 Moe Markdown 预览器 · 萌系主题 · 开箱即用"
  image:
    src: /icon.png
    alt: "Moe Markdown Viewer 图标"
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/quick-start
    - theme: alt
      text: 预览
      link: https://moe520.cc.cd/
    - theme: alt
      text: GitHub
      link: https://github.com/haoqi75/markdown-viewer-moe
    - theme: alt
      text: Codeberg
      link: https://codeberg.org/haoqi75/markdown-viewer-moe
    - theme: alt
      text: 关于
      link: /about

features:
  - icon: 🎀
    title: 萌系主题
    details: 粉紫渐变、毛玻璃效果、浮动装饰、标题小图标
  - icon: 🧊
    title: iOS 玻璃 UI
    details: V2 采用新版 iOS Liquid Glass 风格，透明、模糊与高光层次
  - icon: 📖
    title: README 首页
    details: 构建时读取仓库 README，并用 marked + Prism 渲染为玻璃阅读页
  - icon: 📑
    title: 智能目录
    details: 自动提取 h1~h6，点击平滑滚动并自动关闭，滚动时 URL 自动更新
  - icon: 🔗
    title: 标题锚点
    details: h1~h6 左侧显示 🌸🌿🍀💮🌺🌻 可点击跳转图标，桌面 hover 显示
  - icon: 🦘
    title: 锚点导航
    details: 支持 Markdown [text](#heading) 锚点，点击平滑滚动不重载
  - icon: 🛣️
    title: 别名路由
    details: 支持 ?p=test 形式的参数别名，无需修改服务器配置
  - icon: ℹ️
    title: 关于页面
    details: 页头按钮或 /?p=about 打开，内嵌进单文件，Release 版同样可用
  - icon: 🔄
    title: 检查更新
    details: 关于页通过 GitHub Releases API 检查新版本，处理频率限制并缓存结果
  - icon: 📋
    title: 复制 RAW 链接
    details: 页头按钮一键复制当前 Markdown 原始地址，可通过 showRawCopyButton 关闭
  - icon: 💕
    title: 萌系错误页
    details: 加载失败时显示吉祥物 + 大号状态码 + 中文提示
  - icon: 🐾
    title: 加载动画
    details: 加载中显示 loading.png 弹跳吉祥物 + spinner
  - icon: 🖼️
    title: 图片容错
    details: 加载失败的图片自动替换为吉祥物占位提示
  - icon: 🔍
    title: 图片预览
    details: 点击图片毛玻璃遮罩放大预览，Esc 关闭
  - icon: 🎨
    title: TOC 装饰
    details: 侧栏顶部 sit-down 吉祥物 + 可配置对话气泡
  - icon: 🐱
    title: GitHub 图标
    details: 右上角猫咪图标直达仓库，吉祥物 hover 对话泡泡
  - icon: ⚙️
    title: 灵活配置
    details: config.json 轻松设置默认文档和别名映射
  - icon: 🔧
    title: 开发友好
    details: Vite + Vue 3 + TypeScript + SCSS，`bun run dev` 实时预览 + 热重载
  - icon: 📦
    title: 双形态交付
    details: 生产版多文件输出到 dist/server，Release 版由 Gulp 打包并经 minify-html.js 压缩为单文件
  - icon: 🏷️
    title: 版本号页脚
    details: 页脚自动显示版本号和 Git 提交 hash，方便追踪部署版本
  - icon: 📱
    title: 移动端主题色
    details: 自动适配浏览器顶部主题色为萌粉色
  - icon: ⋯
    title: 移动端更多菜单
    details: 小屏下 GitHub、RAW、关于等页头图标收进「⋯」菜单，避免图标拥挤
  - icon: 🌗
    title: 浅色/深色模式
    details: 桌面页头或手机菜单切换，支持全部主题并记住偏好
  - icon: 🎨
    title: 颜色主题切换
    details: 6 种颜色主题（粉/蓝/绿/紫/白/黄），支持配置和 Release 编辑
  - icon: 🔗
    title: 专属链接生成
    details: Tools 内置 Base64 链接生成器，支持多线路网关一键合成
  - icon: 🧩
    title: 自定义注入
    details: 通过 config.json 的 headInject/bodyInject 自由注入 HTML
  - icon: 💻
    title: 代码高亮
    details: 集成 Prism.js，代码块美观易读
  - icon: 🦊
    title: 萌系吉祥物
    details: 可配置透明背景的右下角角色，为页面增添活力
  - icon: 📝
    title: 自定义页脚
    details: 支持 Markdown 的页脚内容，轻松添加版权或链接
  - icon: 📚
    title: 文档站
    details: VitePress + pagefind 中文搜索，和主项目放在同一仓库
  - icon: 🧰
    title: JSON 配置编辑器
    details: tools.html 可视化编辑 config.json 和 index.html
---

此作品基于[AI Markdown](https://github.com/haoqi75/ai-markdown-old)（我的老版首页，项目已停止更新）生成和修复内容，专门给Moe爱好提供的Markdown预览器。功能增强，修复了老版本错误。

我做了这个作品是为了可以让你们拥有 Markdown 网页预览器。把你的普通 Markdown 页面变成 Moe 好看的页面，纯静态前端、单文件、以及JSON配置文件编辑工具。

::: note
此作品为 **AI** 生成，部分代码可能会缺失，我毕竟也不知道如何修复有些问题，所以可能全靠 **AI** 修复，谢谢理解。
:::

<div align="center">

观看次数：

![:markdown-viewer-moe](https://count.getloli.com/@:markdown-viewer-moe?theme=moebooru&padding=1)

</div>
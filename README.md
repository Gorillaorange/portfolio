# EXPLOSION LAB · 个人门户

开发者 × AI 爱好者 × 异世界旅行者的个人基地。一个用 **Vite + 原生 JavaScript/CSS** 手写的单页站点，
没有 UI 框架、没有后端、没有联网请求 —— 全部内容、动效与图形都在本地生成。

**在线访问：** https://gorillaorange.github.io/portfolio/

## 这个项目练的是什么

| 能力 | 在本站的具体体现 |
| --- | --- |
| 原生 DOM 与状态管理 | `state → render()` 单向数据流，没有框架的响应式魔法 |
| 可访问性 | `<dialog>` 原生弹窗、焦点回填、`aria-*`、`Ctrl/⌘ + K` 搜索、跳转链接 |
| 响应式 | 360px 至宽屏的断点体系，`prefers-reduced-motion` 尊重系统设置 |
| 视觉与性能 | 纯 SVG/CSS 绘制魔法阵与粒子，图片本地化，构建产物 gzip 后约 19 kB JS |
| 工程化 | Vite 多入口构建、`node --test` 单元测试（26 项）、GitHub Actions 自动部署 |

## 本地运行

需要 Node.js 22.12+。

```bash
npm ci            # 按 lockfile 精确安装依赖
npm run dev       # 开发服务器（热更新）
npm test          # 内容、筛选、存储容错单元测试
npm run build     # 产物输出到 dist/
npm run preview   # 本地预览生产构建
```

## 目录

```
index.html            页面骨架与挂载点
src/main.js           页面结构、渲染与全部交互（状态 → innerHTML → 事件委托）
src/data.js           个人资料、番剧收藏、AI 提示词配方 —— 改内容只需要改这里
src/effects.js        粒子、鼠标光环、点击火花（含 reduced-motion 降级）
src/graphics.js       SVG 图标与魔法阵
src/utils.js          纯函数：转义、筛选、localStorage 读写容错
src/*.css             base / sections / dialogs / effects / responsive 分层
public/art/           本地化的角色与海报资源
```

## 改造成自己的站点

编辑 `src/data.js` 顶部的 `profile`：

```js
export const profile = {
  name: '你的昵称',
  github: 'https://github.com/你的账号',
  email: '你的邮箱',
  bilibili: '',
};
```

字段留空时，页面对应按钮会显示"待补充"状态，**不会**跳转到虚构账号。
番剧条目加在 `anime` 数组，海报放到 `public/art/`。

## 部署

`.github/workflows/deploy.yml` 在每次推送到 `main` 时执行 `npm ci → npm run build`，
并把 `dist/` 通过 GitHub Pages 发布。`vite.config.ts` 里的 `base: './'` 让产物同时兼容
子路径（`/portfolio/`）和本地预览，无需为不同域名重新构建。

## 素材与版权

本站为**非官方个人爱好者站点**，与动画制作方无任何关联，不含广告与商业用途。
角色与番剧宣传图的权利属于各自权利人，逐项来源见 [public/ASSET-CREDITS.md](public/ASSET-CREDITS.md)。
如需商用或再分发，请先替换为已授权素材。

## 路线图

- [ ] 补充真实项目卡片（目前展示的三个是本站自身功能）
- [ ] React + TypeScript 重写（分支 `feat/react-migration`），对比原生 DOM 的维护成本
- [ ] 接入 FastAPI 后端，把"灵感收集器"从 localStorage 迁移到真实数据库

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 配置：一份配置同时服务 `npm run dev` 和 `npm run build`
export default defineConfig({
  // base: './' → 打包后的 index.html 用相对路径引用 assets/*.js
  // 这样同一个 dist 既能跑在 https://gorillaorange.github.io/portfolio/，
  // 也能跑在 http://127.0.0.1:4173/，不需要为不同域名重新构建。
  base: './',

  // 让 Vite 认识 JSX/TSX 语法，并启用 React Fast Refresh（改组件不刷新整页，只热替换）
  plugins: [react()],

  // Phase 2 接入 FastAPI 后，这里会追加：
  // server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true } } }
});

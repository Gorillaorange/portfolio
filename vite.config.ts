import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 配置：一份配置同时服务 `npm run dev` 和 `npm run build`
export default defineConfig({
  // 让 Vite 认识 JSX/TSX 语法，并启用 React Fast Refresh（改组件不刷新整页，只热替换）
  plugins: [react()],

  // Phase 2 接入 FastAPI 后，这里会追加：
  // server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true } } }
});

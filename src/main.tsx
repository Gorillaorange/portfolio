import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

// 1. 找到 index.html 里的挂载点
const container = document.getElementById('app');

// 2. 类型收窄：TS 知道 getElementById 可能返回 null，这里必须显式处理
if (!container) {
  throw new Error('未找到 #app 容器，请检查 index.html');
}

// 3. createRoot 是 React 18+ 的入口；StrictMode 在开发环境会故意双跑 effect，帮我们提前发现副作用问题
createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

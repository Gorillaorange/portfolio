import { useState } from 'react';

// 【临时教学脚手架】
// 这一版只做一件事：证明「状态变化 → React 自动重渲染」，
// 对比上一课原生 JS 里「忘了调 renderNoteList() 页面就不刷新」的痛点。
// 真实组件迁移完成后，这个文件会被 <Header /> <Hero /> 等组件替换。
export default function App() {
  const [clicks, setClicks] = useState(0);

  return (
    <main className="container" style={{ paddingBlock: '5rem' }}>
      <span className="eyebrow">PHASE 1 / REACT + TYPESCRIPT</span>
      <h1>
        React 已接管渲染<span className="accent">.</span>
      </h1>
      <p className="hero-description">
        Vite 负责开发与打包，TypeScript 负责类型体检，React 负责把状态映射成界面。
        <br />
        下面这个数字只存在于 React 内存状态里，没有任何手写的 innerHTML。
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
        <button className="button primary" onClick={() => setClicks(previous => previous + 1)}>
          点我 +1
        </button>
        <span className="mono">STATE = {clicks}</span>
      </div>
    </main>
  );
}

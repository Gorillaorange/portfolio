// 验证技术笔记板块：执行真实的 renderNotes，确认字段映射与空态都正确。
import fs from 'fs';

const src = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const start = src.indexOf('function renderNotes()');
const end = src.indexOf('function renderAnime()');
if (start < 0 || end < 0) throw new Error('找不到 renderNotes 源码片段');
const fnSrc = src.slice(start, end).trim();

const { notebook } = await import('../src/data.js');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const NOTE_KIND = {
  essay: { label: '长文', mark: 'ESSAY' },
  log: { label: '短记', mark: 'LOG' },
  wip: { label: '进行中', mark: 'WIP' },
};

let captured = '';
const $ = () => ({ set innerHTML(v) { captured = v; } });

const factory = new Function('notebook', 'NOTE_KIND', 'esc', '$', `${fnSrc}\nreturn renderNotes;`);
factory(notebook, NOTE_KIND, esc, $)();

const items = captured.split('<article class="notebook-item"').length - 1;
console.log('notebook_items=' + items);
console.log('has_title=' + captured.includes('这个笔记本要记什么'));
console.log('has_mark_LOG=' + captured.includes('>LOG<'));
console.log('has_date=' + captured.includes('2026-12'));
console.log('has_tags=' + captured.includes('Agent 工程'));
console.log('empty_cards=' + (/<h3>\s*<\/h3>/.test(captured) ? 'FOUND' : 'none'));

// 空态检查：数据为空时应显示提示而不是空白
let emptyOut = '';
const emptyFactory = new Function('notebook', 'NOTE_KIND', 'esc', '$', `${fnSrc}\nreturn renderNotes;`);
const $empty = () => ({ set innerHTML(v) { emptyOut = v; } });
emptyFactory([], NOTE_KIND, esc, $empty)();
console.log('empty_state_rendered=' + emptyOut.includes('notebook-empty'));

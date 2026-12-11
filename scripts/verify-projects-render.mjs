// 临时验证脚本：从真实 main.js 抽出 renderProjects 执行，确认渲染结构正确。
// 不是复制品 —— 直接切源码那一段，改了源码这里就会跟着变。
import fs from 'fs';

const src = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

const start = src.indexOf('function renderProjects()');
const end = src.indexOf('function showProject(');
if (start < 0 || end < 0) throw new Error('找不到 renderProjects 源码片段');
const fnSrc = src.slice(start, end).trim();

const { projects } = await import('../src/data.js');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (n) => `<svg class="icon" data-icon="${n}"></svg>`;

const PROJECT_STATUS = {
  live: { label: '已上线', note: 'LIVE', className: 'is-live' },
  wip: { label: '开发中', note: 'IN PROGRESS', className: 'is-wip' },
  idea: { label: '想法', note: 'IDEA', className: 'is-idea' },
};

let captured = '';
const $ = () => ({ set innerHTML(v) { captured = v; } });

const factory = new Function(
  'projects', 'PROJECT_STATUS', 'esc', 'icon', '$',
  `${fnSrc}\nreturn renderProjects;`
);
factory(projects, PROJECT_STATUS, esc, icon, $)();

const cards = captured.split('<article class="project-card').length - 1;
const out = [];
out.push(`rendered_cards=${cards}`);
out.push(`data_project_bindings=${captured.split('data-project=').length - 1}`);
out.push(`plate_markup=${captured.includes('project-plate') ? 'present' : 'MISSING'}`);
out.push(`plate_before_body=${captured.indexOf('project-plate') < captured.indexOf('project-body')}`);
for (const label of ['已上线', '开发中', '想法']) {
  out.push(`label_${label}=${captured.includes(label) ? 'present' : 'MISSING'}`);
}
for (const cls of ['is-live', 'is-wip', 'is-idea']) {
  out.push(`class_${cls}=${captured.includes(cls) ? 'present' : 'MISSING'}`);
}
out.push(`leftover_mockups=${/portal-visual|mini-browser|note-paper|universe-orbit/.test(captured) ? 'FOUND' : 'none'}`);
out.push(`empty_cards=${/project-title[^>]*>\s*<svg/.test(captured) ? 'FOUND' : 'none'}`);

// 每个卡片的标题是否都非空
const titles = [...captured.matchAll(/data-project="([^"]+)">([^<]*)</g)].map((m) => [m[1], m[2].trim()]);
out.push(`titles=${JSON.stringify(titles)}`);

console.log(out.join('\n'));

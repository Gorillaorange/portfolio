// 检查所有站内锚点（href="#xxx"）都能找到对应的 id，防止删除板块后留下死链。
import fs from 'fs';

const src = fs.readFileSync('src/main.js', 'utf8');

const ids = new Set([...src.matchAll(/\bid="([a-zA-Z0-9_-]+)"/g)].map((m) => m[1]));
const anchors = [...new Set([...src.matchAll(/href="(#[a-zA-Z0-9_-]+)"/g)].map((m) => m[1]))];

const broken = anchors.filter((a) => !ids.has(a.slice(1)));

console.log('ids found: ' + [...ids].join(', '));
console.log('anchors: ' + anchors.join(', '));
console.log('broken anchors: ' + (broken.length ? broken.join(', ') : 'none'));

// 同时确认搜索索引里的 target 都是真实存在的 id
const targets = [...src.matchAll(/target:'(#[a-zA-Z0-9_-]+)'/g)].map((m) => m[1]);
const brokenTargets = [...new Set(targets)].filter((t) => !ids.has(t.slice(1)));
console.log('search targets: ' + [...new Set(targets)].join(', '));
console.log('broken search targets: ' + (brokenTargets.length ? brokenTargets.join(', ') : 'none'));

process.exit(broken.length + brokenTargets.length ? 1 : 0);

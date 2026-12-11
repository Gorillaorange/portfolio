import test from 'node:test';
import assert from 'node:assert/strict';
import { anime, categories, projects, notebook } from '../src/data.js';
import { filterAnime, escapeHTML, normalizeNotes, loadNotes } from '../src/utils.js';
test('initial collection contains six confirmed titles',()=>assert.equal(anime.length,6));
test('isekai selection',()=>assert.deepEqual(filterAnime(anime,'异世界').map(a=>a.id),['konosuba','rezero','mushoku']));
test('science fiction selection',()=>assert.deepEqual(filterAnime(anime,'科幻').map(a=>a.id),['railgun','index','steinsgate']));
test('search trims and ignores case',()=>assert.equal(filterAnime(anime,'全部','  re:zero ')[0].id,'rezero'));
test('Chinese title and tags are searchable',()=>{assert.equal(filterAnime(anime,'全部','无职')[0].id,'mushoku');assert.equal(filterAnime(anime,'全部','科幻').length,3)});
test('category and search intersection',()=>assert.equal(filterAnime(anime,'异世界','石之门').length,0));
test('unconfirmed romance list is empty',()=>assert.equal(filterAnime(anime,'恋爱 / 后宫').length,0));
test('HTML escaping',()=>assert.equal(escapeHTML('<b> & "hi"'),'&lt;b&gt; &amp; &quot;hi&quot;'));
test('malformed records rejected and content bounded',()=>{assert.deepEqual(normalizeNotes([null,{},'x']),[]);assert.equal(normalizeNotes([{id:'1',text:'x'.repeat(700),date:'today'}])[0].text.length,500)});
test('notes limit is 50',()=>assert.equal(normalizeNotes(Array.from({length:75},(_,i)=>({id:String(i),text:'hi',date:'today'}))).length,50));
test('corrupt or blocked storage does not crash',()=>{assert.deepEqual(loadNotes({getItem:()=>'{bad'}),[]);assert.deepEqual(loadNotes({getItem:()=>{throw new Error('denied')}}),[])});
test('categories valid and romance slot reserved',()=>{assert.ok(categories.includes('恋爱 / 后宫'))});

test('fan aliases are searchable',()=>{for(const [query,id] of [['re0','rezero'],['素晴','konosuba'],['魔禁','index'],['石头门','steinsgate']])assert.equal(filterAnime(anime,'全部',query)[0].id,id)});

// ── 项目卡片数据契约 ──────────────────────────────────────────────
// 这些断言的作用不是「测试代码」，而是防止以后往 data.js 加项目时写错字段，
// 导致渲染函数读到 undefined 而在页面上画出空白卡片。
const PROJECT_STATUSES = ['live', 'wip', 'idea'];

test('每个项目都有渲染所需的完整字段',()=>{
  for(const project of projects){
    assert.ok(project.id, '缺少 id');
    assert.ok(project.title, `${project.id} 缺少 title`);
    assert.ok(project.subtitle, `${project.id} 缺少 subtitle`);
    assert.ok(project.detail, `${project.id} 缺少 detail`);
    assert.ok(Array.isArray(project.tags) && project.tags.length > 0, `${project.id} 需要至少一个 tag`);
    assert.ok(project.icon, `${project.id} 缺少 icon`);
  }
});

test('项目 id 唯一，可直接作为详情弹窗的查找键',()=>{
  assert.equal(new Set(projects.map(p=>p.id)).size, projects.length);
});

test('项目状态值都在已知集合内',()=>{
  for(const project of projects){
    assert.ok(PROJECT_STATUSES.includes(project.status), `${project.id} 的状态 "${project.status}" 未定义`);
  }
});

test('站点自身只占一张卡片',()=>{
  assert.equal(projects.filter(p=>p.id==='portal').length, 1);
});

// ── 技术笔记数据契约 ──────────────────────────────────────────────
// 这块以后会持续写 Agent 相关文章，字段缺失会让列表渲染出空行，
// 所以在这里提前把形状固定下来。
const NOTE_KINDS = ['essay', 'log', 'wip'];

test('每条笔记都有渲染所需字段',()=>{
  for(const note of notebook){
    assert.ok(note.id, '缺少 id');
    assert.ok(note.title, `${note.id} 缺少 title`);
    assert.ok(note.summary, `${note.id} 缺少 summary`);
    assert.ok(note.date, `${note.id} 缺少 date`);
    assert.ok(Array.isArray(note.tags) && note.tags.length > 0, `${note.id} 需要至少一个 tag`);
    assert.ok(NOTE_KINDS.includes(note.kind), `${note.id} 的 kind "${note.kind}" 未定义`);
  }
});

test('笔记 id 唯一',()=>{
  assert.equal(new Set(notebook.map(n=>n.id)).size, notebook.length);
});



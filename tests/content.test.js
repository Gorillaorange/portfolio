import test from 'node:test';
import assert from 'node:assert/strict';
import { anime, categories, recipes } from '../src/data.js';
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
test('recipes and categories valid',()=>{assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);assert.ok(recipes.every(r=>r.prompt.length>50));assert.ok(categories.includes('恋爱 / 后宫'))});

test('fan aliases are searchable',()=>{for(const [query,id] of [['re0','rezero'],['素晴','konosuba'],['魔禁','index'],['石头门','steinsgate']])assert.equal(filterAnime(anime,'全部',query)[0].id,id)});

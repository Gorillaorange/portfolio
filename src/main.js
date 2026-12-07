import './style.css';
import { initEffects } from './effects.js';
import { profile, anime, categories, recipes } from './data.js';
import { escapeHTML as esc, filterAnime, loadNotes } from './utils.js';
import { icon, magicCircle } from './graphics.js';

// import.meta.env.BASE_URL 来自 vite.config.ts 的 base（当前为 './'）。
// 用它拼前缀，站点部署到 /portfolio/ 这类子路径时图片才不会 404。
const assetsBase = `${import.meta.env.BASE_URL}art/`;
const poster = item => `${assetsBase}${item.art}.${item.art === 'railgun' ? 'svg' : 'webp'}`;
const $ = (selector, root = document) => root.querySelector(selector);
let activeCategory = '全部';
let animeQuery = '';
let activeRecipe = recipes[0];
let notes = [];
let lastFocusedElement;
let toastTimer;
let cooldownTimer;
try { notes = loadNotes(localStorage); } catch { /* Private browsing can disable storage. */ }

$('#app').innerHTML = `
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="#home" aria-label="Explosion Lab 首页"><span class="brand-icon">${icon('bolt')}</span><span>EXPLOSION<span class="brand-dot">.</span><small>PERSONAL LAB / EST. 2026</small></span></a>
    <nav class="desktop-nav" aria-label="主导航"><a class="active" href="#home">首页<span>01</span></a><a href="#workshop">开发工坊<span>02</span></a><a href="#ai-lab">AI 实验室<span>03</span></a><a href="#anime">番剧宇宙<span>04</span></a></nav>
    <div class="header-actions"><button class="search-trigger icon-button" aria-label="搜索网站，快捷键 Control K">${icon('search')}<kbd>⌘ K</kbd></button><button class="icon-button motion-toggle" aria-label="减少动态效果" aria-pressed="false">${icon('moon')}</button><button class="icon-button menu-toggle" aria-label="打开导航菜单" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button></div>
  </div>
  <nav id="mobile-nav" class="mobile-nav" aria-label="移动导航" hidden><a href="#home">首页</a><a href="#workshop">开发工坊</a><a href="#ai-lab">AI 实验室</a><a href="#anime">番剧宇宙</a><a href="#about">关于我</a></nav>
</header>
<main id="main">
  <section class="hero container" id="home" aria-labelledby="hero-title">
    <div class="hero-copy">
      <div class="eyebrow hero-eyebrow"><span class="status-dot"></span> DEVELOPER BY DAY. ARCH WIZARD BY HEART.</div>
      <h1 id="hero-title">写代码，<br>也相信<span class="magic-word">魔法<svg viewBox="0 0 200 18" aria-hidden="true"><path d="M3 12Q100-3 197 8M22 17Q120 4 181 13"/></svg></span><span class="title-stop">。</span></h1>
      <p class="hero-description">一个在代码、AI 和异世界之间反复横跳的人。<br>用好奇心构建，用热爱发电。偶尔，释放一次爆裂魔法。</p>
      <div class="identity-tags"><span>${icon('code')} Developer</span><i>✦</i><span>AI Explorer</span><i>✦</i><span>Anime Enthusiast</span></div>
      <div class="hero-buttons"><a class="button primary" href="#workshop">探索我的世界 ${icon('arrow')}</a><button class="button explosion-button" id="cast-spell">${icon('bolt')} EXPLOSION!</button></div>
      <div class="hero-footnote"><span class="tiny-cross">+</span><span id="magic-status" role="status">魔力充足。今天也要来一发吗？</span><span class="mono">MP <b id="mp-value">100</b>/100</span></div>
    </div>
    <div class="hero-art" aria-label="惠惠与爆裂魔法阵主题视觉">
      <div class="art-grid"></div><div class="art-red-disc"></div>
      <div class="art-topline mono"><span>CHARACTER FILE / 001</span><span>紅魔族</span></div>
      <div class="art-word" aria-hidden="true">EXPLO<br>SION<span>!</span></div>
      ${magicCircle()}
      <div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div>
      <img class="megumin" src="${assetsBase}megumin.png" width="367" height="669" alt="惠惠，身穿红色魔法师服、戴着标志性的魔法帽" fetchpriority="high" />
      <span class="art-spark spark-one" aria-hidden="true">✦</span><span class="art-spark spark-two" aria-hidden="true">+</span><span class="art-spark spark-three" aria-hidden="true">✧</span>
      <div class="character-stamp"><span class="stamp-star">✦</span><span>ONE SPELL.<br>ALL MY HEART.</span></div>
      <div class="character-label"><span class="mono">MY ALL-TIME FAVORITE</span><strong>めぐみん <span>惠惠</span></strong><small>「爆裂魔法こそが、我がロマン！」</small></div>
      <span class="art-coordinate mono">35° / CRIMSON MAGIC</span>
    </div>
  </section>
  <div class="interest-strip"><div class="container strip-content"><span><b>01</b> BUILD WITH CURIOSITY</span><i>✦</i><span><b>02</b> THINK BEYOND THE PROMPT</span><i>✦</i><span><b>03</b> LIVE IN MORE THAN ONE WORLD</span><i>✦</i></div></div>

  <section class="section container" id="workshop" aria-labelledby="workshop-title">
    <div class="section-heading"><div><span class="eyebrow"><span class="section-number">01 /</span> THE DEVELOPER SIDE</span><h2 id="workshop-title">把想法，写成现实<span class="accent">.</span></h2></div><p>代码是另一种咏唱。<br>这里放那些真正动手做出来的东西。</p></div>
    <div class="project-grid">
      <article class="project-card project-featured"><div class="project-visual portal-visual"><span class="visual-top mono">PERSONAL SPACE / V.01</span><div class="mini-browser"><div class="browser-dots"><i></i><i></i><i></i><span>localhost:magic</span></div><div class="mini-browser-content"><span class="mini-code">&lt;hello world /&gt;</span><strong>CODE.<br>CAST.<br><em>REPEAT.</em></strong><div class="mini-star">✦</div></div></div><span class="visual-bottom mono">CREATED WITH CODE & A LITTLE MAGIC</span></div><div class="project-body"><div class="card-meta"><span class="live-label"><i></i> 已实现</span><span class="mono">001</span></div><button class="project-title" data-project="portal">Explosion Lab ${icon('upRight')}</button><p>就是你现在看到的这个小宇宙。<br>让二次元的浪漫，与开发者的理性共存。</p><div class="small-tags"><span>JavaScript</span><span>CSS</span><span>Vite</span></div></div></article>
      <article class="project-card"><div class="project-visual notes-visual"><span class="visual-top mono">CAPTURE THE SPARK</span><div class="note-paper"><span class="mono">IDEA_001.md</span><p>如果，<br>把灵感变成<br><em>下一次创造。</em></p><div class="note-lines"></div><span class="paper-plus">+</span></div><span class="visual-bottom mono">LOCAL FIRST. ALWAYS YOURS.</span></div><div class="project-body"><div class="card-meta"><span class="live-label"><i></i> 本地小工具</span><span class="mono">002</span></div><button class="project-title" data-open-notes>灵感收集器 ${icon('upRight')}</button><p>先记下来，再让它发生。<br>一个只保存在当前浏览器里的灵感角落。</p><div class="small-tags"><span>Local-first</span><span>Idea Notes</span></div></div></article>
      <article class="project-card"><div class="project-visual universe-visual"><span class="visual-top mono">ANOTHER WORLD IS CALLING</span><div class="universe-orbit"><span class="orbit-core">✦</span><i class="planet p1"></i><i class="planet p2"></i><i class="planet p3"></i></div><span class="universe-type">PARALLEL<br><em>WORLDS.</em></span><span class="visual-bottom mono">AN ARCHIVE OF THINGS I LOVE</span></div><div class="project-body"><div class="card-meta"><span class="live-label"><i></i> 持续收录</span><span class="mono">003</span></div><a class="project-title" href="#anime">次元收藏档案 ${icon('upRight')}</a><p>用一个小小的档案，<br>存放那些不想告别的世界。</p><div class="small-tags"><span>Anime</span><span>Personal Archive</span></div></div></article>
    </div>
  </section>

  <section class="section container" id="ai-lab" aria-labelledby="ai-title">
    <div class="section-heading"><div><span class="eyebrow"><span class="section-number">02 /</span> THE INFINITE SANDBOX</span><h2 id="ai-title">保持好奇，不止于 Prompt<span class="accent">.</span></h2></div><span class="section-note mono"><span class="status-dot"></span> HUMAN CURIOSITY × ARTIFICIAL INTELLIGENCE</span></div>
    <div class="lab-panel"><div class="lab-intro"><div class="lab-symbol">${icon('spark')}</div><h3>AI 不是终点，<br>是新的起点。</h3><p>把重复交给工具，把判断留给自己。<br>在这里，试验比完美更重要。</p><button class="text-button" data-open-notes>记下一个新想法 ${icon('arrow')}</button></div><div class="recipe-area"><div class="recipe-tabs" role="tablist" aria-label="AI 提示词配方">${recipes.map((r,i)=>`<button role="tab" id="tab-${r.id}" aria-controls="recipe-content" aria-selected="${i===0}" tabindex="${i===0?'0':'-1'}" data-recipe="${r.id}">${r.label}</button>`).join('')}</div><div id="recipe-content" role="tabpanel" aria-labelledby="tab-build" tabindex="0"></div></div></div>
  </section>

  <section class="section anime-section container" id="anime" aria-labelledby="anime-title">
    <div class="section-heading"><div><span class="eyebrow"><span class="section-number">03 /</span> THE ANIME UNIVERSE</span><h2 id="anime-title">身体在三次元，灵魂不一定<span class="accent">.</span></h2></div><span class="anime-era mono">2015 <span>——</span> NOW<br><small>故事还在继续</small></span></div>
    <div class="anime-intro"><p>异世界是主场，科学与魔法是浪漫。<br class="mobile-only">恋爱、后宫、日常也不缺席。<span>看过的世界很多，先把最有代表性的几个放在这里。</span></p><span class="curated-label">${icon('heart')} 我的私人放映厅</span></div>
    <div class="anime-toolbar"><div class="filter-tabs" role="group" aria-label="番剧分类">${categories.map((c,i)=>`<button data-category="${c}" aria-pressed="${i===0}" class="${i===0?'selected':''}">${c}${i===0?'<span>'+String(anime.length).padStart(2,'0')+'</span>':''}</button>`).join('')}</div><label class="anime-search">${icon('search')}<input id="anime-search" type="search" aria-label="搜索番剧" placeholder="寻找一个世界…" maxlength="100" /></label></div>
    <div id="anime-results-status" class="sr-only" role="status" aria-live="polite"></div><div class="anime-grid" id="anime-grid"></div>
    <div class="anime-footer"><span class="mono">A FEW WORLDS FROM MY UNIVERSE.</span><span>不按评分排列，只为热爱收藏。 ${icon('spark')}</span></div>
  </section>

  <section class="about-section container" id="about" aria-labelledby="about-title"><div class="about-decoration" aria-hidden="true">*</div><div class="about-copy"><span class="eyebrow">BEHIND THE SCREEN</span><h2 id="about-title">不只有一种身份，<br>也不只热爱一个世界。</h2><p>开发者、AI 重度爱好者、异世界常驻旅客。<br>认真写代码，也认真喜欢那些看似「没什么用」的东西。</p><div class="about-tags"><span>✦ 异世界浓度偏高</span><span>⌘ 好奇心常驻</span><span>ϟ 惠惠本命</span></div></div><div class="contact-area"><span class="mono">LET'S CONNECT</span><h3>遇见同频的人<span class="accent">↗</span></h3><p>聊代码，聊 AI，或者推荐下一部番。</p><div class="social-links"><button data-contact="github">${icon('github')} GitHub ${icon('upRight')}</button><button data-contact="email">${icon('mail')} Email ${icon('upRight')}</button></div><small>上海 · AI 应用开发 / FDE · 欢迎交流。</small></div></section>
</main>
<footer class="site-footer container"><a class="footer-brand" href="#home">${icon('bolt')} EXPLOSION LAB</a><span>BUILT WITH CURIOSITY, CODE & A LITTLE MAGIC.</span><a href="#home" class="back-top" aria-label="返回顶部">BACK TO TOP ↑</a><div class="footer-bottom"><span>© ${new Date().getFullYear()} · ${esc(profile.name)}</span><button class="credits-button" data-credits>非官方爱好者站点 · 图像来源</button><span class="footer-signoff">「今日も、いい爆裂日和。」</span></div></footer>
<dialog id="detail-dialog" class="detail-dialog"><button class="dialog-close icon-button" aria-label="关闭弹窗">${icon('close')}</button><div id="dialog-content"></div></dialog>
<dialog id="search-dialog" class="search-dialog" aria-labelledby="search-dialog-title"><div class="search-dialog-header">${icon('search')}<label class="sr-only" id="search-dialog-title" for="global-search">搜索页面与番剧</label><input id="global-search" placeholder="去往一个世界，或搜索番剧…" autocomplete="off" maxlength="100"/><button class="dialog-close" aria-label="关闭搜索"><kbd>ESC</kbd></button></div><div id="global-results"></div><div class="search-dialog-footer"><span>搜索栏目、作品与番剧</span><span>Tab 切换 · Enter 前往</span></div></dialog>
<div class="spell-overlay" aria-hidden="true"><div class="spell-burst"></div><span>EXPLOSION!</span></div>
`;

function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3200);
}
function openDialog(html, className = '') {
  lastFocusedElement = document.activeElement;
  const dialog = $('#detail-dialog');
  dialog.className = `detail-dialog ${className}`;
  $('#dialog-content').innerHTML = html;
  const title = $('#dialog-content h2');
  if (title) { title.id = 'dialog-heading'; dialog.setAttribute('aria-labelledby', title.id); }
  dialog.showModal();
}
for (const dialog of document.querySelectorAll('dialog')) {
  $('.dialog-close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => lastFocusedElement?.focus({ preventScroll: true }));
}

function renderAnime() {
  const matches = filterAnime(anime, activeCategory, animeQuery);
  $('#anime-grid').innerHTML = matches.length ? matches.map((item,index) => `
    <button class="anime-card" data-anime="${item.id}" style="--card-color:${item.color};--card-order:${index}" aria-label="查看${esc(item.title)}详情">
      <div class="anime-poster"><img src="${poster(item)}" alt="${esc(item.title)}${item.id==='railgun'?'概念封面':'海报'}" width="300" height="424" loading="lazy"/>
      ${item.favorite?`<span class="favorite-badge">${icon('heart')} 本命所在</span>`:''}<span class="poster-number mono">${String(anime.indexOf(item)+1).padStart(2,'0')} / ${String(anime.length).padStart(2,'0')}</span><span class="poster-open">进入这个世界 ${icon('upRight')}</span><span class="poster-mark mono">${item.mark}</span></div>
      <div class="anime-card-meta"><span>${item.tags.join(' / ')}</span>${item.favorite?'<span class="favorite-star">★</span>':icon('upRight')}</div><h3>${esc(item.title)}</h3><span class="anime-subtitle">${esc(item.subtitle)}</span>
    </button>`).join('') : `<div class="empty-state">${icon('spark')}<h3>${animeQuery?'还没有找到这个世界':'这片宇宙，等待继续补完。'}</h3><p>${animeQuery?'试试中文标题、英文名，或清除搜索条件。':'恋爱和后宫番也在观影范围内；具体清单待补充，不替你编造收藏。'}</p><button class="text-button" id="reset-anime">查看全部收藏 ${icon('arrow')}</button></div>`;
  $('#anime-results-status').textContent = `显示 ${matches.length} 部番剧`;
  $('#reset-anime')?.addEventListener('click', () => { animeQuery=''; $('#anime-search').value=''; setCategory('全部'); });
}
function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll('[data-category]').forEach(button => { const selected=button.dataset.category===category; button.classList.toggle('selected',selected); button.setAttribute('aria-pressed',String(selected)); });
  renderAnime();
}
function showAnime(id) {
  const item = anime.find(entry => entry.id===id);
  if (!item) return;
  openDialog(`<div class="anime-detail"><img src="${poster(item)}" alt="${esc(item.title)}${item.id==='railgun'?'概念封面':'海报'}" width="300" height="424"/><div class="anime-detail-copy"><span class="eyebrow">${item.connection}</span><span class="detail-english mono">${item.short}</span><h2>${item.title}</h2><div class="small-tags">${item.tags.map(tag=>`<span>${tag}</span>`).join('')}</div><p>${item.description}</p><blockquote>${item.subtitle}</blockquote><small>${item.id==='railgun'?'本项目制作的概念封面，非官方海报。':'图像仅用于作品介绍，版权归原权利人。'}<br>个人收藏 · 无剧透简介 · 未添加虚构评分</small></div></div>`, 'anime-dialog');
}
$('#anime-grid').addEventListener('click', e => { const card=e.target.closest('[data-anime]'); if(card) showAnime(card.dataset.anime); });
$('.filter-tabs').addEventListener('click', e => { const button=e.target.closest('[data-category]'); if(button) setCategory(button.dataset.category); });
$('#anime-search').addEventListener('input', e => { animeQuery=e.target.value; renderAnime(); });

function renderRecipe() {
  $('#recipe-content').setAttribute('aria-labelledby',`tab-${activeRecipe.id}`);
  $('#recipe-content').innerHTML = `<div class="recipe-meta mono"><span>${activeRecipe.code}</span><span>REUSABLE PROMPT RECIPE</span></div><h3>${activeRecipe.title}</h3><p>${activeRecipe.description}</p><div class="prompt-code"><span class="prompt-chevron">&gt;</span><p>${activeRecipe.prompt}</p></div><div class="recipe-bottom"><div class="small-tags">${activeRecipe.tags.map(tag=>`<span>${tag}</span>`).join('')}</div><button class="copy-prompt text-button">${icon('copy')} 复制配方</button></div><small class="recipe-disclaimer">我的提示词工作台 · 复制到你喜欢的 AI 工具使用，此处不发送联网请求。</small>`;
  $('.copy-prompt').addEventListener('click', async () => { await copyText(activeRecipe.prompt); });
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); notify('配方已复制，去创造点什么吧。'); }
  catch {
    const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(field);field.select();
    let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();
    if(copied){notify('配方已复制，去创造点什么吧。');return;}
    const paragraph=$('.prompt-code p');const range=document.createRange();range.selectNodeContents(paragraph);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    notify('配方已选中，请按 Ctrl+C（Mac 为 ⌘C）复制。');
  }
}
function selectRecipe(id, focus = false) {
  activeRecipe = recipes.find(r=>r.id===id);
  document.querySelectorAll('[data-recipe]').forEach(button=> { const active=button.dataset.recipe===id; button.setAttribute('aria-selected',String(active)); button.tabIndex=active?0:-1; if(active&&focus)button.focus(); });
  renderRecipe();
}
$('.recipe-tabs').addEventListener('click',e=>{ const tab=e.target.closest('[data-recipe]'); if(tab) selectRecipe(tab.dataset.recipe); });
$('.recipe-tabs').addEventListener('keydown',e=>{
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault(); const current=recipes.findIndex(r=>r.id===activeRecipe.id);
  const next=e.key==='Home'?0:e.key==='End'?recipes.length-1:(current+(e.key==='ArrowRight'?1:-1)+recipes.length)%recipes.length;
  selectRecipe(recipes[next].id,true);
});

function saveNotes() {
  try { localStorage.setItem('explosion-notes',JSON.stringify(notes)); return true; }
  catch { notify('浏览器存储不可用，灵感仅保留在本次页面中。请及时导出。'); return false; }
}
function renderNoteList() {
  $('#notes-count').textContent = `${notes.length} / 50`;
  $('#notes-list').innerHTML = notes.length ? notes.map(n=>`<article class="saved-note"><div><time>${esc(n.date)}</time><p>${esc(n.text)}</p></div><button class="icon-button delete-note" data-note-id="${esc(n.id)}" aria-label="删除这条灵感">${icon('trash')}</button></article>`).join('') : '<div class="notes-empty">还没有灵感记录。<br>任何一个「如果」，都可以从这里开始。</div>';
  $('#export-notes').disabled = !notes.length;
}
function openNotes() {
  openDialog(`<div class="notes-dialog-body"><span class="eyebrow">CAPTURE THE SPARK / LOCAL FIRST</span><h2>灵感收集器<span class="accent">.</span></h2><p class="dialog-description">只保存在这个浏览器，不上传、不联网。换设备前记得导出。</p><form id="note-form"><label for="note-input">此刻，你想到了什么？</label><textarea id="note-input" placeholder="如果，把爆裂魔法变成一行代码…" maxlength="500" required rows="4"></textarea><div class="note-form-footer"><span><span id="note-length">0</span> / 500</span><button class="button primary" type="submit">保存灵感 ${icon('arrow')}</button></div></form><div class="notes-list-header"><span class="mono">COLLECTED SPARKS <span id="notes-count"></span></span><button class="text-button" id="export-notes">${icon('download')} 导出 Markdown</button></div><div id="notes-list"></div></div>`,'notes-dialog');
  renderNoteList();
  $('#note-input').addEventListener('input',e=>$('#note-length').textContent=e.target.value.length);
  $('#note-form').addEventListener('submit',e=>{
    e.preventDefault();const input=$('#note-input'); const text=input.value.trim();
    if(!text){input.setCustomValidity('写下一点想法再保存吧。');input.reportValidity();input.setCustomValidity('');return;}
    if(notes.length>=50){notify('最多保留 50 条灵感，请先导出并删除旧记录。');return;}
    notes.unshift({id:crypto.randomUUID(),text,date:new Date().toLocaleString('zh-CN',{hour12:false})});
    const saved=saveNotes(); input.value='';$('#note-length').textContent='0';renderNoteList();if(saved)notify('灵感已保存到当前浏览器。'); input.focus();
  });
  $('#notes-list').addEventListener('click',e=>{
    const button=e.target.closest('[data-note-id]');if(!button)return;
    const index=notes.findIndex(n=>n.id===button.dataset.noteId); if(index<0)return;
    const [deleted]=notes.splice(index,1);saveNotes();renderNoteList();
    const toast=$('#toast');clearTimeout(toastTimer);toast.replaceChildren(document.createTextNode('灵感已删除。 '));
    const undo=document.createElement('button');undo.textContent='撤销';undo.addEventListener('click',()=>{if(notes.length>=50){notify('空间已满，无法恢复，请先导出记录。');return;}notes.splice(index,0,deleted);saveNotes();if($('#notes-list'))renderNoteList();notify('已恢复这条灵感。');},{once:true});toast.append(undo);toast.classList.add('visible');toastTimer=setTimeout(()=>toast.classList.remove('visible'),6000);
    $('#note-input').focus();
  });
  $('#export-notes').addEventListener('click',()=>{
    const content='# Explosion Lab · 灵感收集\n\n'+notes.map(n=>`## ${n.date}\n\n${n.text}\n`).join('\n');
    const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='explosion-lab-notes.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('已导出灵感记录。');
  });
}
document.querySelectorAll('[data-open-notes]').forEach(button=>button.addEventListener('click',openNotes));
$('[data-project="portal"]').addEventListener('click',()=>openDialog(`<div class="generic-dialog"><span class="eyebrow">PROJECT 001 / YOU ARE HERE</span><h2>Explosion Lab<span class="accent">.</span></h2><p>一个把开发者、AI 爱好者与二次元身份放在一起的个人门户。你正在访问的，就是这个项目本身。</p><ul><li>Vite + 原生 JavaScript / CSS，静态部署即可运行</li><li>可筛选、可搜索的私人番剧档案</li><li>本地灵感保存、导出与提示词配方复制</li><li>响应式布局、键盘导航与减少动态效果模式</li></ul><p class="dialog-description">没有虚构的项目数据，没有假装联网的 AI。更多真实作品，等待主人加入。</p></div>`));

const destinations=[{title:'首页',subtitle:'代码与魔法之间',target:'#home'},{title:'开发工坊',subtitle:'项目与小工具',target:'#workshop'},{title:'AI 实验室',subtitle:'提示词配方工作台',target:'#ai-lab'},{title:'番剧宇宙',subtitle:'异世界 · 科幻 · 魔法',target:'#anime'},{title:'关于我',subtitle:'热爱与联系方式',target:'#about'},{title:'灵感收集器',subtitle:'记录与导出你的想法',action:'notes'}];
function renderSearch(query='') {
  const term=query.trim().toLowerCase(); const pages=destinations.filter(d=>`${d.title} ${d.subtitle}`.toLowerCase().includes(term));const shows=filterAnime(anime,'全部',query);
  $('#global-results').innerHTML = `${pages.length?'<span class="search-group-label mono">EXPLORE / 栏目</span>':''}${pages.map(p=>`<button class="search-result" ${p.target?`data-target="${p.target}"`:`data-action="${p.action}"`}>${icon(p.action?'note':'arrow')}<span><strong>${p.title}</strong><small>${p.subtitle}</small></span>${icon('upRight')}</button>`).join('')}${shows.length?'<span class="search-group-label mono">ANIME / 番剧</span>':''}${shows.map(item=>`<button class="search-result" data-search-anime="${item.id}">${icon('spark')}<span><strong>${item.title}</strong><small>${item.tags.join(' / ')}</small></span>${icon('upRight')}</button>`).join('')}${!pages.length&&!shows.length?'<p class="search-empty" role="status">没有找到结果。试试「异世界」「AI」或「Re:Zero」。</p>':''}`;
}
function openSearch() { lastFocusedElement=document.activeElement;$('#global-search').value='';renderSearch();$('#search-dialog').showModal();$('#global-search').focus(); }
$('.search-trigger').addEventListener('click',openSearch);
$('#global-search').addEventListener('input',e=>renderSearch(e.target.value));
$('#global-results').addEventListener('click',e=>{const button=e.target.closest('.search-result');if(!button)return;$('#search-dialog').close();if(button.dataset.target){location.hash=button.dataset.target;$(button.dataset.target).setAttribute('tabindex','-1');$(button.dataset.target).focus({preventScroll:true});}else if(button.dataset.action==='notes'){openNotes();}else{showAnime(button.dataset.searchAnime);}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if($('#detail-dialog').open)$('#detail-dialog').close();if($('#search-dialog').open)$('#search-dialog').close();else openSearch();}});

const mediaReduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let reduceMotion=false;
try { const stored=localStorage.getItem('explosion-reduce-motion'); if(stored!==null)reduceMotion=stored==='true'; }catch{}
function updateMotion() {
  const effective = reduceMotion || mediaReduce.matches;
  document.documentElement.classList.toggle('reduce-motion',effective);
  $('.motion-toggle').setAttribute('aria-pressed',String(effective));
  $('.motion-toggle').setAttribute('aria-label',mediaReduce.matches?'系统已减少动态效果':effective?'恢复动态效果':'减少动态效果');
  $('.motion-toggle').title = mediaReduce.matches?'系统正在减少动态效果；可在系统设置中修改。':'切换背景粒子、鼠标反馈与动画';
}
$('.motion-toggle').addEventListener('click',()=>{if(mediaReduce.matches){notify('系统已开启减少动态效果；请先在系统设置中关闭。');return;}reduceMotion=!reduceMotion;updateMotion();try{localStorage.setItem('explosion-reduce-motion',String(reduceMotion));}catch{}notify(reduceMotion?'安静阅读模式：已减少动态效果。':'动态效果已恢复。');});
mediaReduce.addEventListener('change',updateMotion);
updateMotion();
$('#cast-spell').addEventListener('click',()=>{
  const button=$('#cast-spell');if(button.disabled)return;button.disabled=true;let seconds=10;
  $('#magic-status').textContent='爆裂魔法释放成功！魔力恢复中…';$('#mp-value').textContent='0';
  if(!reduceMotion&&!mediaReduce.matches){$('.spell-overlay').classList.add('casting');$('.hero-art').classList.add('casting');setTimeout(()=>{$('.spell-overlay').classList.remove('casting');$('.hero-art').classList.remove('casting');},1500);}
  else notify('EXPLOSION! 爆裂魔法释放成功。');
  const update=()=>{button.innerHTML=`${icon('bolt')} 魔力恢复 ${seconds}s`;$('#mp-value').textContent=String((10-seconds)*10);};update();
  clearInterval(cooldownTimer);cooldownTimer=setInterval(()=>{seconds--;if(seconds<=0){clearInterval(cooldownTimer);button.disabled=false;button.innerHTML=`${icon('bolt')} EXPLOSION!`;$('#mp-value').textContent='100';$('#magic-status').textContent='魔力充足。准备好下一次爆裂魔法。';}else update();},1000);
});

$('.menu-toggle').addEventListener('click',()=>{const open=$('#mobile-nav').hidden;$('#mobile-nav').hidden=!open;$('.menu-toggle').setAttribute('aria-expanded',String(open));$('.menu-toggle').setAttribute('aria-label',open?'关闭导航菜单':'打开导航菜单');});
$('#mobile-nav').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
function closeMenu(){$('#mobile-nav').hidden=true;$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').setAttribute('aria-label','打开导航菜单');}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#mobile-nav').hidden){closeMenu();$('.menu-toggle').focus();}});
window.matchMedia('(min-width: 901px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){document.querySelectorAll('.desktop-nav a').forEach(a=>{const active=a.getAttribute('href')===`#${entry.target.id}`;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}}},{rootMargin:'-15% 0px -55% 0px'});
document.querySelectorAll('main > section[id]').forEach(section=>observer.observe(section));

for(const button of document.querySelectorAll('[data-contact]'))button.addEventListener('click',()=>{
  const key=button.dataset.contact;const value=profile[key];
  if(value){if(key==='email'){location.href=`mailto:${value}`;}else{try{const url=new URL(value);if(url.protocol==='https:')window.open(url.href,'_blank','noopener,noreferrer');else notify('请配置有效的 HTTPS 链接。');}catch{notify('联系方式配置格式不正确。');}}}
  else openDialog(`<div class="generic-dialog"><span class="eyebrow">CONNECTION / TO BE CONTINUED</span><h2>这个连接，等待补完。</h2><p>主人还没有填写 ${key==='github'?'GitHub 地址':'电子邮箱'}。这里不会把你带到一个虚构的账号。</p><p class="dialog-description">网站维护者可以在 <code>src/data.js</code> 的 <code>profile</code> 中填写真实信息。</p></div>`);
});
$('[data-credits]').addEventListener('click',()=>openDialog(`<div class="generic-dialog"><span class="eyebrow">ARTWORK & CREDITS</span><h2>因热爱而相遇。</h2><p>这是非官方个人爱好者网站，与动画制作方无关联。</p><ul><li>惠惠角色图来自《为美好的世界献上祝福！3》官方角色页面。</li><li>番剧宣传海报来自 MyAnimeList，经 Jikan 查询作品信息。</li><li>超电磁炮使用本项目绘制的电光与学园都市概念封面。</li><li>角色和宣传图像版权归各自权利人，公开部署前请确认许可。</li></ul><a class="text-button" href="./ASSET-CREDITS.md" target="_blank" rel="noopener noreferrer">查看完整素材来源 ${icon('upRight')}</a></div>`));
renderAnime();renderRecipe();

const effects = initEffects();
if (import.meta.hot) import.meta.hot.dispose(() => effects.destroy());

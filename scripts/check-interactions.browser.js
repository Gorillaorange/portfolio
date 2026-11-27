JSON.stringify((() => {
 const results=[];const q=s=>document.querySelector(s);const all=s=>[...document.querySelectorAll(s)];
 const assert=(value,message)=>{if(!value)throw new Error(message)};
 const t=(name,fn)=>{try{fn();results.push({name,pass:true})}catch(error){results.push({name,pass:false,error:error.message})}};
 const input=(s,value)=>{q(s).value=value;q(s).dispatchEvent(new Event('input',{bubbles:true}))};
 t('6 initial anime',()=>assert(all('.anime-card').length===6,'count'));
 t('isekai filter: 3',()=>{q('[data-category="异世界"]').click();assert(all('.anime-card').length===3,'count')});
 t('intersection search empty',()=>{input('#anime-search','石之门');assert(!!q('.empty-state'),'missing empty')});
 t('reset restores all',()=>{q('#reset-anime').click();assert(all('.anime-card').length===6,'count');assert(q('#anime-search').value==='','query')});
 t('sci-fi filter: 3',()=>{q('[data-category="科幻"]').click();assert(all('.anime-card').length===3,'count')});
 t('romance honest empty state',()=>{q('[data-category="恋爱 / 后宫"]').click();assert(q('.empty-state').textContent.includes('待补充'),'content');q('#reset-anime').click()});
 t('Chinese search',()=>{input('#anime-search','无职');assert(all('.anime-card').length===1,'count')});
 t('anime dialog open + accessible heading',()=>{q('[data-anime="mushoku"]').click();assert(q('#detail-dialog').open,'closed');assert(q('#dialog-heading').textContent==='无职转生','title');q('#detail-dialog').close();input('#anime-search','')});
 t('global search via shortcut',()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}));assert(q('#search-dialog').open,'closed');input('#global-search','石之门');assert(all('.search-result').length===1,'count');q('[data-search-anime="steinsgate"]').click();assert(q('#detail-dialog').open&&!q('#search-dialog').open,'dialog switching');assert(q('#dialog-heading').textContent==='命运石之门','heading');q('#detail-dialog').close()});
 t('global search no results',()=>{q('.search-trigger').click();input('#global-search','zzzyyy-no-match');assert(!!q('.search-empty'),'missing empty');q('#search-dialog').close()});
 t('recipe tab switches',()=>{q('[data-recipe="learn"]').click();assert(q('#recipe-content').textContent.includes('理解为什么'),'content');assert(q('[data-recipe="learn"]').getAttribute('aria-selected')==='true','aria')});
 t('recipe keyboard navigation',()=>{q('[data-recipe="learn"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert(q('[data-recipe="review"]').getAttribute('aria-selected')==='true','selection');q('[data-recipe="build"]').click()});
 t('notes save + markup safety',()=>{
  sessionStorage.setItem('qa-notes-backup',localStorage.getItem('explosion-notes')||'');q('[data-open-notes]').click();input('#note-input','QA 灵感 <img src=x onerror=alert(1)>');q('#note-form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));assert(q('.saved-note p').textContent.includes('<img'),'escaped content');assert(!q('.saved-note img'),'unsafe markup');assert(JSON.parse(localStorage.getItem('explosion-notes'))[0].text.startsWith('QA'),'storage');
 });
 t('notes delete + undo',()=>{q('.delete-note').click();assert(!q('.saved-note'),'not deleted');q('#toast button').click();assert(!!q('.saved-note'),'undo failed');q('#detail-dialog').close()});
 t('unconfigured contact honest dialog',()=>{q('[data-contact="github"]').click();assert(q('#dialog-content').textContent.includes('没有填写'),'message');q('#detail-dialog').close()});
 t('project modal is real',()=>{q('[data-project="portal"]').click();assert(q('#dialog-content').textContent.includes('你正在访问'),'content');q('#detail-dialog').close()});
 t('motion preference toggle persists',()=>{const before=q('.motion-toggle').getAttribute('aria-pressed');q('.motion-toggle').click();assert(q('.motion-toggle').getAttribute('aria-pressed')!==before,'toggle');assert(localStorage.getItem('explosion-reduce-motion')!==before,'storage');q('.motion-toggle').click()});
 t('explosion cooldown',()=>{q('#cast-spell').click();assert(q('#cast-spell').disabled,'not disabled');assert(q('#mp-value').textContent==='0','mp not consumed');assert(q('#magic-status').textContent.includes('恢复'),'status')});
 return {passed:results.filter(r=>r.pass).length,total:results.length,results};
})())

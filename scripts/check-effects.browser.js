window.__motionQA = { results: [], status: 'running' };
window.__motionTask = (async () => {
  const report = window.__motionQA;
  const q = selector => document.querySelector(selector);
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const test = async (name, run) => { try { await run(); report.results.push({name,pass:true}); } catch (error) { report.results.push({name,pass:false,error:error.message}); } };
  const counts = { background: 0, burst: 0, ring: 0, frames: 0 };
  const timings = [];
  const original = { drawImage: CanvasRenderingContext2D.prototype.drawImage, stroke: CanvasRenderingContext2D.prototype.stroke, clearRect: CanvasRenderingContext2D.prototype.clearRect, raf: window.requestAnimationFrame };
  const priorMotion = localStorage.getItem('explosion-reduce-motion');
  const initialScroll = scrollY;
  const scene = q('.ambient-scene');
  CanvasRenderingContext2D.prototype.drawImage = function(...args) { if(this.canvas.matches('.ambient-particles')) counts.background++; if(this.canvas.matches('.interaction-particles')) counts.burst++; return original.drawImage.apply(this,args); };
  CanvasRenderingContext2D.prototype.stroke = function(...args) { if(this.canvas.matches('.interaction-particles'))counts.ring++;return original.stroke.apply(this,args); };
  CanvasRenderingContext2D.prototype.clearRect = function(...args) { if(this.canvas.matches('.ambient-particles'))counts.frames++;return original.clearRect.apply(this,args); };
  window.requestAnimationFrame = callback => original.raf.call(window, timestamp => {const before=counts.frames,start=performance.now();callback(timestamp);if(counts.frames>before)timings.push(performance.now()-start);});
  const move = (el, u=.75, v=.35) => {const r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:r.left+r.width*u,clientY:r.top+r.height*v}));};
  try {
    if(q('.motion-toggle').getAttribute('aria-pressed')==='true') q('.motion-toggle').click();
    await wait(100);
    await test('two decorative canvases, no hit interception',async()=>{assert(document.querySelectorAll('.ambient-particles,.interaction-particles').length===2,'canvas count');for(const el of [scene,q('.interaction-particles'),q('.magic-cursor')]){assert(getComputedStyle(el).pointerEvents==='none','pointer events');assert(el.getAttribute('aria-hidden')==='true','aria')}});
    await test('background actually draws within desktop budget',async()=>{const before=counts.background;await wait(180);assert(counts.background>before,'no drawing');assert(Number(scene.dataset.budget)<=56,'budget')});
    await test('mouse-follow ring and hero parallax',async()=>{move(q('.hero-art'));await wait(100);assert(q('.magic-cursor').hasAttribute('data-visible'),'cursor hidden');assert(q('.hero-art').hasAttribute('data-magic-hover'),'hero hover absent');assert(q('.hero-art').style.getPropertyValue('--parallax-x')!=='0px','parallax absent')});
    await test('button magnet is bounded',async()=>{move(q('.hero-buttons .primary'),.9,.8);await wait(80);const x=parseFloat(q('.hero-buttons .primary').style.getPropertyValue('--magnet-x'));assert(x>0&&x<=2.5,'magnet out of bounds')});
    await test('background click draws sparks and magic ring',async()=>{const before={...counts};q('.hero-description').dispatchEvent(new MouseEvent('click',{bubbles:true,button:0,detail:1,clientX:280,clientY:430}));await wait(100);assert(counts.burst>before.burst,'no sparks');assert(counts.ring>before.ring,'no ring')});
    await test('cursor movement produces a short trail',async()=>{await wait(1000);const before=counts.burst;move(q('.hero-art'),.3,.3);await wait(50);move(q('.hero-art'),.8,.5);await wait(90);assert(counts.burst>before,'no trail')});
    await test('card tilt follows pointer and resets on scroll',async()=>{const card=q('.project-card');card.scrollIntoView({behavior:'instant',block:'center'});await wait(130);move(card);await wait(80);assert(card.hasAttribute('data-magic-hover'),'no hover');assert(Math.abs(parseFloat(card.style.getPropertyValue('--tilt-y')))<=2.5,'excess tilt');window.dispatchEvent(new Event('scroll'));await wait(40);assert(!card.hasAttribute('data-magic-hover'),'stale hover')});
    await test('newly filtered anime cards receive delegated hover',async()=>{q('[data-category="科幻"]').click();const card=q('.anime-card');card.scrollIntoView({behavior:'instant',block:'center'});await wait(100);move(card,.8,.4);await wait(80);assert(card.hasAttribute('data-magic-hover'),'dynamic card not bound');q('[data-category="全部"]').click()});
    await test('dialog pauses rendering and closes without intercepting input',async()=>{q('.project-body [data-open-notes]').click();await wait(80);assert(scene.dataset.state==='paused','not paused');const before={...counts};q('#note-input').focus();q('#note-input').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1,clientX:400,clientY:400}));await wait(160);assert(counts.background===before.background&&counts.burst===before.burst,'drawing in dialog');assert(document.activeElement===q('#note-input'),'focus blocked');q('#detail-dialog').close();await wait(90);assert(scene.dataset.state==='running','not resumed')});
    await test('sparks expire, leaving no transient drawing',async()=>{document.dispatchEvent(new PointerEvent('pointerout',{bubbles:true,relatedTarget:null}));await wait(1200);const before=counts.burst;await wait(140);assert(counts.burst===before,'particles do not expire')});
    await test('reduced motion cancels rendering and reveals all content',async()=>{q('.motion-toggle').click();await wait(80);assert(scene.dataset.state==='reduced'&&scene.hidden,'not reduced');const before={...counts};q('.hero-description').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1,clientX:200,clientY:300}));move(q('.hero-art'));await wait(160);assert(counts.background===before.background&&counts.burst===before.burst,'still rendering');assert(!q('[data-reveal]:not([data-revealed])'),'content hidden');assert(!q('.magic-cursor').hasAttribute('data-visible'),'cursor visible');q('.motion-toggle').click();await wait(80);assert(scene.dataset.state==='running','not resumed')});
    await test('page visibility suspends and resumes render loop',async()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));await wait(80);const before=counts.background;assert(scene.dataset.state==='paused','not paused');await wait(120);assert(counts.background===before,'background drawing');delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));await wait(80);assert(scene.dataset.state==='running','not resumed')});
    await test('decorations never add document width',async()=>assert(document.documentElement.scrollWidth===innerWidth,'horizontal overflow'));
    const measuredFrames=counts.frames, start=performance.now();await wait(1000);
    const sorted=timings.slice().sort((a,b)=>a-b);
    report.performance={sampleFrames:timings.length,meanRenderMs:Number((timings.reduce((a,b)=>a+b,0)/timings.length).toFixed(3)),p95RenderMs:Number((sorted[Math.floor(sorted.length*.95)]||0).toFixed(3)),idleFramesPerSecond:Math.round((counts.frames-measuredFrames)*1000/(performance.now()-start)),backgroundParticles:Number(scene.dataset.budget)};
  } finally {
    if(Object.hasOwn(document,'hidden')){delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));}
    if(q('#detail-dialog').open)q('#detail-dialog').close();
    q('[data-category="全部"]').click();
    if((priorMotion==='true') !== (q('.motion-toggle').getAttribute('aria-pressed')==='true'))q('.motion-toggle').click();
    if(priorMotion===null)localStorage.removeItem('explosion-reduce-motion');else localStorage.setItem('explosion-reduce-motion',priorMotion);
    CanvasRenderingContext2D.prototype.drawImage=original.drawImage;CanvasRenderingContext2D.prototype.stroke=original.stroke;CanvasRenderingContext2D.prototype.clearRect=original.clearRect;window.requestAnimationFrame=original.raf;
    window.scrollTo({top:initialScroll,behavior:'instant'});
    report.status='complete';report.passed=report.results.filter(r=>r.pass).length;report.total=report.results.length;
  }
})().catch(error=>{window.__motionQA.error=error.message;window.__motionQA.status='failed';});
'Tests started; read window.__motionQA after completion.'

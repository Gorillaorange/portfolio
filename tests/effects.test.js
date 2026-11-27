import test from 'node:test';
import assert from 'node:assert/strict';
import { EFFECT_LIMITS, effectBudget, hoverPose, createMote, stepMote, createBurst, advanceSparks, appendBounded } from '../src/effects-model.js';

test('desktop and mobile particle counts stay bounded', () => {
  assert.equal(effectBudget(3840,2160).particles,56);
  assert.equal(effectBudget(3840,2160,true).particles,20);
  assert.ok(effectBudget(390,844).particles<=20);
  assert.equal(effectBudget(1440,900).dpr,1.5);
  assert.equal(effectBudget(390,844).dpr,1);
});
test('small viewports get a valid minimum budget',()=>assert.equal(effectBudget(0,0).particles,12));
test('card center has neutral tilt and magnet',()=>assert.deepEqual(hoverPose(50,100,{left:0,top:0,width:100,height:200}),{x:50,y:50,rx:0,ry:0,mx:0,my:0}));
test('out-of-bounds pointers cannot over-tilt cards',()=>{const pose=hoverPose(-999,999,{left:0,top:0,width:100,height:100});assert.equal(pose.x,0);assert.equal(pose.y,100);assert.ok(Math.abs(pose.rx)<=2.5);assert.ok(Math.abs(pose.ry)<=2.5)});
test('zero-size hover targets never produce NaN',()=>{const pose=hoverPose(0,0,{left:0,top:0,width:0,height:0});assert.ok(Object.values(pose).every(Number.isFinite))});
test('ambient particles spawn within viewport',()=>{const m=createMote(390,844,()=>0.5);assert.equal(m.x,195);assert.equal(m.y,422);assert.ok(m.radius>0)});
test('ambient particles wrap without accumulating',()=>{const m={x:10,y:-20,speed:10,drift:0,phase:0};stepMote(m,.016,0,390,844);assert.equal(m.y,859)});
test('large resume delta is clamped',()=>{const m={x:10,y:100,speed:10,drift:0,phase:0};stepMote(m,90,0,390,844);assert.equal(m.y,99.5)});
test('pointer at particle center remains finite',()=>{const m={x:10,y:100,speed:0,drift:0,phase:0};stepMote(m,.016,0,390,844,{active:true,x:10,y:100});assert.ok(Number.isFinite(m.x)&&Number.isFinite(m.y))});
test('burst size is capped and negative counts are empty',()=>{assert.equal(createBurst(0,0,500).length,EFFECT_LIMITS.sparks);assert.equal(createBurst(0,0,-10).length,0)});
test('burst origin and lifespan are deterministic under seeded random',()=>{const sparks=createBurst(10,20,8,1,()=>0.5);assert.ok(sparks.every(s=>s.x===10&&s.y===20&&s.age===0&&Math.abs(s.life-.725)<1e-12))});
test('expired sparks are removed in place',()=>{const sparks=createBurst(10,20,8,1,()=>.5);const same=sparks;for(let i=0;i<30;i++)advanceSparks(sparks,.05);assert.equal(sparks,same);assert.equal(sparks.length,0)});
test('bounded queues discard oldest particles under rapid clicks',()=>{const queue=[1,2,3];appendBounded(queue,[4,5,6,7],3);assert.deepEqual(queue,[5,6,7])});


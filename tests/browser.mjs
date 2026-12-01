// Real-input browser playtest. Install Playwright outside the entry, then set PLAYWRIGHT_MODULE.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const output=resolve(process.env.SHOT_DIR||'screenshots');mkdirSync(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
await page.clock.install();
await page.goto(process.env.GAME_URL||'http://127.0.0.1:8772/game/');
await page.waitForFunction(()=>window.saltwake);
await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
await page.click('#begin');
const snapshot=()=>page.evaluate(()=>window.saltwake.snapshot());
const tick=ms=>page.clock.runFor(Math.round(ms));
let fighting=false;
async function defend(on=true){if(on&&!fighting){await page.keyboard.down('Space');fighting=true;}if(!on&&fighting){await page.keyboard.up('Space');fighting=false;}}
async function travel(x,y,threshold=16){
  for(let i=0;i<80;i++){
    const s=await snapshot();assert.equal(s.over,false,'keeper died during navigation');
    const dx=x-s.player.x,dy=y-s.player.y,d=Math.hypot(dx,dy);if(d<threshold)return;
    const keys=[];if(Math.abs(dx)>4)keys.push(dx>0?'d':'a');if(Math.abs(dy)>4)keys.push(dy>0?'s':'w');
    for(const k of keys)await page.keyboard.down(k);
    await tick(Math.min(400,d/132*1000));for(const k of keys)await page.keyboard.up(k);
    const after=await snapshot();if(after.player.hunger<70&&after.inventory.food)await page.keyboard.press('f');
  }
  throw Error('navigation stalled '+x+','+y+' '+JSON.stringify((await snapshot()).player));
}
async function gather(target){
  await defend();
  for(let attempt=0;attempt<250;attempt++){
    const s=await snapshot();if(Object.entries(target).every(([k,v])=>s.inventory[k]>=v))return;
    if(attempt%10===0)console.log('GATHER',attempt,JSON.stringify({inventory:s.inventory,time:s.time,player:{x:s.player.x,y:s.player.y},target}));
    const missing=Object.keys(target).filter(k=>s.inventory[k]<target[k]);
    const nodes=s.nodes.filter(n=>n.amount>0&&missing.includes(n.type==='tree'?'wood':n.type));
    nodes.sort((a,b)=>Math.hypot(a.x-s.player.x,a.y-s.player.y)-Math.hypot(b.x-s.player.x,b.y-s.player.y));
    assert.ok(nodes.length,'resource availability');
    const n=nodes[0];await travel(n.x,n.y,13);await page.keyboard.down('e');await tick(n.amount*365+130);await page.keyboard.up('e');
  }
  throw Error('gather did not converge '+JSON.stringify(target));
}
async function construct(key,x,y){
  await page.keyboard.press(key);await tick(100);
  const pos=await page.evaluate(([x,y])=>window.saltwake.project(x,y),[x,y]);await page.mouse.move(pos.x,pos.y);await page.mouse.click(pos.x,pos.y);await tick(500);
}
async function shot(name){await page.mouse.move(750,730);await tick(300);await page.screenshot({path:resolve(output,name),type:'jpeg',quality:88});const s=await snapshot();console.log('SHOT',name,JSON.stringify({player:s.player,time:s.time,inventory:s.inventory,stats:s.stats,night:s.night,enemies:s.enemies.length}));}
await gather({wood:19,stone:10,ember:3,food:4});
await travel(940,820);await construct('1',950,770);assert.equal((await snapshot()).buildings[0]?.type,'fire');
await construct('2',865,780);await construct('3',1030,790);await construct('4',1015,890);
assert.equal((await snapshot()).buildings.length,4,'all four recipes built using actual clicks');
await travel(925,845);await defend(false);
await shot('2-salvage-and-shelter.jpg');
console.log('CAMP',JSON.stringify({time:(await snapshot()).time,inventory:(await snapshot()).inventory}));
await gather({wood:26,stone:20,ember:10,food:6});
await travel(925,835);await defend(false);
// Survive naturally beside the refuge until the storm, without modifying game state.
while((await snapshot()).time<145){await tick(1000);const s=await snapshot();assert.equal(s.over,false);if(s.player.hunger<65&&s.inventory.food)await page.keyboard.press('f');}
await shot('1-the-hush-at-the-hearth.jpg');
assert.ok((await snapshot()).night>.7,'night rendered');
assert.ok((await snapshot()).enemies.length>0,'threats present in the live world');
await defend();
for(let i=0;i<3;i++){
  const ward=(await snapshot()).wards[i];await travel(ward.x,ward.y+45);await page.keyboard.down('e');await tick(400);await page.keyboard.up('e');
  assert.equal((await snapshot()).wards[i].lit,true,'ancient ward repaired through E');
  if(i===0){await defend(false);await shot('3-westwatch-in-the-storm.jpg');await defend();}
}
await travel(1250,745);await defend(false);await page.keyboard.press('e');await tick(500);
assert.equal((await snapshot()).won,true,'actual-input browser run reaches victory');
await page.click('#survey');await shot('4-a-light-to-come-home-to.jpg');
const final=await snapshot();
writeFileSync(resolve(output,'../playtest-progress.json'),JSON.stringify(final,null,2));
console.log('BROWSER WIN',JSON.stringify({time:final.time,health:final.player.hp,stats:final.stats,wards:final.wards.map(w=>w.lit),errors,requests:requests.length}));
await browser.close();assert.deepEqual(errors,[]);assert.ok(requests.every(u=>u.startsWith('http://127.0.0.1:8772/')),'offline-only requests');

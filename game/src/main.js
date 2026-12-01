import { createIsland } from './island.js';
import { build, interact, eat, RECIPES } from './crafting.js';
import { updateSurvival, strike } from './survival.js';
import { IslandRenderer } from './renderer.js';
import { KeeperHUD } from './hud.js';
import { IslandAudio } from './audio.js';
const state=createIsland(),audio=new IslandAudio(),sound=kind=>audio.play(kind);
const input={keys:new Set(),mouse:{x:innerWidth/2,y:innerHeight/2},interact:()=>interact(state,sound)};
const renderer=new IslandRenderer(document.getElementById('world'),state);
function select(type){if(!state.started||state.over)return;state.selected=state.selected===type?null:type;}
const hud=new KeeperHUD(state,select),canvas=document.getElementById('world');
canvas.addEventListener('mousemove',e=>{input.mouse.x=e.clientX;input.mouse.y=e.clientY;});
canvas.addEventListener('mousedown',e=>{
  if(!state.started||state.paused||state.over)return;
  if(e.button===2){state.selected=null;return;}
  audio.unlock();if(state.selected){const p=renderer.screenToWorld(e.clientX,e.clientY);build(state,p.x,p.y,sound);}else strike(state,sound);
});
canvas.addEventListener('contextmenu',e=>{e.preventDefault();state.selected=null;});
window.addEventListener('keydown',e=>{
  const key=e.key.length===1?e.key.toLowerCase():e.key;
  if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key))e.preventDefault();
  input.keys.add(key);if(e.repeat)return;
  if(key==='Escape'){
    if(state.selected)state.selected=null;
    else if(state.started&&!state.over){
      const modal=document.getElementById('modal');
      if(!modal.classList.contains('hidden')){modal.classList.add('hidden');state.paused=false;document.getElementById('pause').textContent='Ⅱ';}
      else togglePause();
    }
  }
  if(!state.started||state.paused||state.over)return;
  if(key==='e')interact(state,sound);
  if(key===' ')strike(state,sound);
  if(key==='f')eat(state,sound);
  const recipe=RECIPES.find(r=>r.key===key);if(recipe)select(recipe.type);
});
window.addEventListener('keyup',e=>input.keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{input.keys.clear();if(state.started&&!state.over&&!state.paused){state.paused=true;document.getElementById('pause').textContent='▶';}});
window.addEventListener('resize',()=>renderer.resize());
document.getElementById('begin').onclick=()=>{state.started=true;document.getElementById('modal').classList.add('hidden');audio.unlock();};
document.getElementById('sound').onclick=()=>{document.getElementById('sound').textContent=audio.toggle()?'SOUND ON':'SOUND OFF';};
document.getElementById('help').onclick=()=>{if(!state.over)hud.guide(state);};
function togglePause(){state.paused=!state.paused;document.getElementById('pause').textContent=state.paused?'▶':'Ⅱ';}
document.getElementById('pause').onclick=()=>{if(state.started&&!state.over)togglePause();};
let previous=performance.now(),uiTime=0;
function frame(now){
  const elapsed=Math.min(.2,(now-previous)/1000);previous=now;
  // Substeps keep cold, collision and combat consistent even on a slow software-rendered browser.
  let remaining=elapsed;while(remaining>0){const step=Math.min(1/40,remaining);updateSurvival(state,input,step,sound);remaining-=step;}
  renderer.render(state,input,elapsed);uiTime+=elapsed;
  if(uiTime>.09){hud.update(state,uiTime);uiTime=0;}requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// A read-only observability surface for browser regression tests; no hidden resources or screenshot states.
window.saltwake=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify({player:state.player,inventory:state.inventory,time:state.time,day:state.day,night:state.night,stats:state.stats,wards:state.wards,buildings:state.buildings,enemies:state.enemies,nodes:state.nodes,over:state.over,won:state.won,paused:state.paused,selected:state.selected,events:state.events})),project:(x,y)=>({x:(x-renderer.camera.x)*renderer.scale,y:(y-renderer.camera.y)*renderer.scale})});

import { RECIPES, affordable, costLabel, WARD_COST, TOWER_COST } from './crafting.js';
import { nearestInteractable } from './island.js';
import { DAY_SECONDS } from './survival.js';
const $=id=>document.getElementById(id);
export class KeeperHUD {
  constructor(state,onSelect){
    this.state=state;this.lastMessage='';this.toastTime=0;this.ended=false;
    this.initialModal=$('modal').innerHTML;
    $('toolbar').innerHTML=RECIPES.map(r=>`<button class="recipe" data-type="${r.type}" title="${costLabel(r.cost)}"><span class="key">${r.key}</span><strong>${r.name}</strong><small>${costLabel(r.cost)}</small><div class="purpose">${r.purpose}</div></button>`).join('');
    for(const b of document.querySelectorAll('.recipe'))b.onclick=()=>onSelect(b.dataset.type);
  }
  update(s,dt) {
    for(const [id,key]of [['health','hp'],['hunger','hunger'],['warmth','warmth']]){$(id+'Text').textContent=Math.ceil(s.player[key]);$(id+'Bar').style.width=s.player[key]+'%';}
    const phase=(s.time%DAY_SECONDS)/DAY_SECONDS;
    const name=phase<.38?'LOW TIDE':phase<.57?'DUSK RISING':phase<.89?'THE HUSH':'FIRST LIGHT';
    $('phase').textContent=`DAY ${String(s.day).padStart(2,'0')} · ${name}`;$('cycleDot').style.left=(phase*100)+'%';
    $('weather').textContent=s.night>.3?'Cold rain · high tide · stay in the light':phase>.38?'The shore darkens. Find warmth.':'Salt wind · low tide · gather while it is safe';
    const lit=s.wards.filter(w=>w.lit).length;
    $('objective').textContent=s.towerLit?'A light on every headland. The coast has a way home again.':lit===3?'The coast is alight. Return to the tower with your final offering.':s.stats.built?'Restore the three ancient wards. Then kindle the lighthouse.':'Salvage the shore. Build a fire before dusk.';
    $('questSteps').innerHTML=`<div class="step ${s.stats.built?'done':''}">01 &nbsp; Raise a refuge <b>${s.stats.built?'✓':'4 wood · 2 stone'}</b></div><div class="step ${lit===3?'done':''}">02 &nbsp; Restore ancient wards <b>${lit} / 3</b></div><div class="step ${s.towerLit?'done':''}">03 &nbsp; Kindle the lighthouse <b>${s.towerLit?'✓':'10w · 8s · 4e'}</b></div>`;
    const icons={wood:'╱',stone:'◆',ember:'✦',food:'●'};
    $('resources').innerHTML=Object.entries(s.inventory).map(([k,v])=>`<span class="resource"><span class="icon">${icons[k]}</span><b>${v}</b>${k.toUpperCase()}</span>`).join('');
    for(const b of document.querySelectorAll('.recipe')){const r=RECIPES.find(r=>r.type===b.dataset.type);b.classList.toggle('selected',s.selected===r.type);b.classList.toggle('unaffordable',!affordable(s,r.cost));}
    const target=nearestInteractable(s),prompt=$('interaction');
    if(s.selected){prompt.style.display='block';prompt.textContent='CLICK to build · ESC / right-click to cancel';}
    else if(target&&s.started&&!s.over){prompt.style.display='block';prompt.textContent=target.type==='ward'?`[ E ] Repair ${target.name} · ${costLabel(WARD_COST)}`:target.type==='lighthouse'?`[ E ] Light the tower · ${costLabel(TOWER_COST)}`:target.type==='fire'?`[ E ] Feed fire · 1 wood · ${Math.ceil(target.fuel)}% fuel`:`[ E ] Gather ${target.type==='tree'?'driftwood':target.type==='ember'?'ember bloom':target.type==='food'?'shoreberries':target.type} · ${target.amount} left`;}
    else prompt.style.display='none';
    if(s.message!==this.lastMessage){this.lastMessage=s.message;this.toastTime=4.5;$('toast').textContent=s.message;$('note').textContent=s.message;}
    this.toastTime-=dt;$('toast').classList.toggle('visible',this.toastTime>0&&s.started&&!s.over);
    if(s.over&&!this.ended){this.ended=true;this.showEnding(s);}
  }
  showEnding(s){
    $('modal').classList.remove('hidden');$('modal').innerHTML=`<article class="intro glass"><span class="eyebrow">${s.won?'THE SEA REMEMBERS':'ANOTHER KEEPER, ANOTHER TIDE'}</span><h2 class="end-title">${s.won?'A light to come home to.':'The lantern falls quiet.'}</h2><p>${s.won?'Three wards. One lighthouse.<br>A whole coast, no longer alone.':'You were not the first.<br>The next tide brings another chance.'}</p><p class="story">${s.day} days reached · ${s.stats.gathered} resources salvaged · ${s.stats.built} structures raised · ${s.stats.kills} threats turned away</p><button class="primary" id="restart">${s.won?'KEEP THE LIGHT AGAIN':'RETURN TO THE SHORE'} →</button><button class="survey" id="survey">LOOK OUT OVER THE COAST</button><small>Every world is built from original procedural art and sound.</small></article>`;$('restart').onclick=()=>location.reload();$('survey').onclick=()=>{$('modal').classList.add('hidden');};
  }
  guide(s){
    s.paused=true;$('pause').textContent='▶';$('modal').classList.remove('hidden');$('modal').innerHTML=`<article class="intro glass"><span class="eyebrow">THE KEEPER'S ALMANAC</span><h2 class="end-title">Read the shore.</h2><div class="guide"><b>SALVAGE</b> — E gathers nearby pine, driftwood, saltstone, pink berries and golden ember blooms. Hold E to harvest repeatedly. Resources return after a while.<br><br><b>SHELTER</b> — Select a blueprint with 1–4 or the cards. Click clear land near you. A hearthfire warms you; feed it with E and one wood. A shelter restores health when you are fed. Salt snares damage passing creatures three times.<br><br><b>THE HUSH</b> — Night brings cold rain, higher tides and flying hushwings. Ember wards repel them. Keep off the wet shoreline. Click or SPACE strikes in a circle. SHIFT sprints but needs stamina. F eats a berry.<br><br><b>HOME</b> — Follow the three gold points on your compass. Repair each old ward with 5 wood, 4 stone, 2 embers. Return to the lighthouse with 10 wood, 8 stone, 4 embers and press E. There is no time limit; each new night is harder.</div><button class="primary" id="resume">BACK TO THE SHORE →</button></article>`;$('resume').onclick=()=>{s.paused=false;$('pause').textContent='Ⅱ';$('modal').classList.add('hidden');};
  }
}

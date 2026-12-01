import { distance, landHeight } from './math.js';
import { emit, floatText, notify, nearestInteractable } from './island.js';
export const RECIPES = [
  {key:'1',type:'fire',name:'Hearthfire',cost:{wood:4,stone:2},purpose:'WARMTH · SAFETY',radius:145},
  {key:'2',type:'shelter',name:'Drift shelter',cost:{wood:7,stone:3},purpose:'REST · REGENERATION',radius:85},
  {key:'3',type:'ward',name:'Ember ward',cost:{wood:3,stone:2,ember:2},purpose:'LIGHT · REPEL HUSH',radius:170},
  {key:'4',type:'trap',name:'Salt snare',cost:{wood:3,stone:2},purpose:'DEFENCE · 3 CHARGES',radius:32}
];
export const WARD_COST={wood:5,stone:4,ember:2};
export const TOWER_COST={wood:10,stone:8,ember:4};
export function affordable(s,cost) {return Object.entries(cost).every(([k,v])=>s.inventory[k]>=v);}
export function costLabel(cost) {return Object.entries(cost).map(([k,v])=>`${v} ${k}`).join(' · ');}
export function spend(s,cost){for(const [k,v]of Object.entries(cost))s.inventory[k]-=v;}
export function buildValidity(s,x,y) {
  if(distance(s.player,{x,y})>155)return 'Build within lantern reach';
  if(landHeight(x,y)<.16)return 'Too close to the rising tide';
  if(distance(s.tower,{x,y})<85||s.wards.some(w=>distance(w,{x,y})<52))return 'Leave room for the old stonework';
  if(s.buildings.some(b=>distance(b,{x,y})<55))return 'Another structure is too close';
  return '';
}
export function build(s,x,y,sound) {
  const recipe=RECIPES.find(r=>r.type===s.selected);if(!recipe)return false;
  if(!affordable(s,recipe.cost)){notify(s,`Need ${costLabel(recipe.cost)}`);return false;}
  const error=buildValidity(s,x,y);if(error){notify(s,error);return false;}
  spend(s,recipe.cost);s.buildings.push({x,y,type:recipe.type,fuel:100,hp:100,charges:3,seed:Math.random()*10});
  s.stats.built++;emit(s,x,y,'#efc77b',25);floatText(s,x,y-45,recipe.name+' built');sound?.('build');notify(s,recipe.type==='fire'?'A little warmth, against an endless sea.':`${recipe.name} raised. The island remembers.`);s.selected=null;return true;
}
export function interact(s,sound) {
  if(s.gatherCooldown>0)return;
  const target=nearestInteractable(s);if(!target){notify(s,'Stand near driftwood, stone, blooms or a ruined ward.');return;}
  if(target.type==='lighthouse') {
    if(s.wards.some(w=>!w.lit)){notify(s,'Repair all three ancient wards before lighting the tower.');return;}
    if(!affordable(s,TOWER_COST)){notify(s,`Tower needs ${costLabel(TOWER_COST)}`);return;}
    spend(s,TOWER_COST);s.towerLit=true;s.won=true;s.over=true;emit(s,target.x,target.y-80,'#ffe4a0',100,230);sound?.('win');return;
  }
  if(target.type==='ward') {
    if(!affordable(s,WARD_COST)){notify(s,`Repair: ${costLabel(WARD_COST)}`);return;}
    spend(s,WARD_COST);target.lit=true;s.stats.built++;emit(s,target.x,target.y-20,'#87e4c4',35);sound?.('build');notify(s,`${target.name} is burning. ${s.wards.filter(w=>w.lit).length}/3 ancient wards restored.`);return;
  }
  if(target.type==='fire') {
    if(s.inventory.wood<1){notify(s,'One driftwood feeds the fire.');return;}
    s.inventory.wood--;target.fuel=Math.min(100,target.fuel+45);notify(s,'Hearthfire fed. Stay close to recover warmth.');sound?.('build');return;
  }
  const resource=target.type==='tree'?'wood':target.type;
  target.amount--;target.hit=.3;target.respawn=target.type==='food'?95:130;s.inventory[resource]++;s.stats.gathered++;s.gatherCooldown=.32;
  const colors={wood:'#d9b578',stone:'#a3c4c3',ember:'#f0bb68',food:'#d6a3a6'};
  emit(s,target.x,target.y-15,colors[resource],9);floatText(s,target.x,target.y-42,`+1 ${resource}`,colors[resource]);sound?.('gather');
  if(s.stats.gathered===1)notify(s,'Salvaged. Gather 4 wood + 2 stone to build your first hearthfire.');
  if(s.stats.gathered===8)notify(s,'F eats shoreberries. At night, fire saves warmth and wards repel the hush.');
}
export function eat(s,sound) {
  if(s.inventory.food<1){notify(s,'Gather pink shoreberries with E to eat.');return;}
  if(s.player.hunger>95){notify(s,'Save your berries. You are not hungry yet.');return;}
  s.inventory.food--;s.player.hunger=Math.min(100,s.player.hunger+32);s.player.hp=Math.min(100,s.player.hp+5);floatText(s,s.player.x,s.player.y-40,'+32 nourishment','#d4b0a3');sound?.('eat');
}

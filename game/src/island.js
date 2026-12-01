import { random, landHeight, distance, TAU } from './math.js';
export const WARDS = [{x:660,y:620,name:'Westwatch'},{x:1620,y:580,name:'Northglass'},{x:1550,y:1190,name:'Tidefall'}];
export function createIsland(seed = 17341) {
  const rng = random(seed), nodes = [], decor = [];
  const tower = {x:1250,y:670,type:'lighthouse'};
  const player = {x:1040,y:980,hp:100,hunger:86,warmth:100,stamina:100,face:-1,walk:0,attack:0,invulnerable:0};
  const clear = (x,y,r) => distance({x,y},player) > r && distance({x,y},tower)>110 && WARDS.every(w=>distance({x,y},w)>85);
  for (let i=0;i<410;i++) {
    const x=250+rng()*1870,y=240+rng()*1250,h=landHeight(x,y);
    if(h<.13 || !clear(x,y,115)) continue;
    const roll=rng(), type=roll<.37?'tree':roll<.60?'stone':roll<.78?'wood':roll<.90?'food':'ember';
    nodes.push({id:nodes.length,x,y,type,amount:type==='tree'?4:type==='stone'?3:2,seed:rng()*100,respawn:0,hit:0});
  }
  // The wreck's supplies teach gathering without gifting an inventory.
  [['wood',995,965],['stone',1120,1015],['food',970,1050],['ember',1120,900],['wood',935,895]].forEach(([type,x,y])=>nodes.push({id:nodes.length,x,y,type,amount:4,seed:rng()*100,respawn:0,hit:0}));
  for(let i=0;i<1000;i++) {
    const x=130+rng()*2150,y=170+rng()*1430;
    if(landHeight(x,y)>.04)decor.push({x,y,s:rng(),a:rng()*TAU});
  }
  return {seed,player,tower,nodes,decor,wards:WARDS.map(w=>({...w,lit:false,type:'ward'})),buildings:[],enemies:[],particles:[],texts:[],inventory:{wood:0,stone:0,ember:0,food:0},time:0,day:1,night:0,tide:0,started:false,paused:false,over:false,won:false,selected:null,spawnTimer:17,stats:{gathered:0,built:0,kills:0},message:'The tide took everything but your lantern.',lastNote:0,shake:0,flash:0,gatherCooldown:0,towerLit:false,events:[]};
}
export function nearestResource(state, range=74) {
  let nearest=null,best=range;
  for(const n of state.nodes)if(n.amount>0){const d=distance(state.player,n);if(d<best){best=d;nearest=n;}}
  return nearest;
}
export function nearestInteractable(state) {
  const p=state.player,candidates=[];
  const node=nearestResource(state);if(node)candidates.push({target:node,score:distance(p,node)});
  for(const ward of state.wards)if(!ward.lit&&distance(p,ward)<88)candidates.push({target:ward,score:distance(p,ward)});
  const entrance={x:state.tower.x,y:state.tower.y+25};
  if(distance(p,entrance)<90)candidates.push({target:state.tower,score:distance(p,entrance)});
  for(const fire of state.buildings)if(fire.type==='fire'&&distance(p,fire)<65&&fire.fuel<85)candidates.push({target:fire,score:distance(p,fire)});
  candidates.sort((a,b)=>a.score-b.score);return candidates[0]?.target||null;
}
export function emit(state, x, y, color, count=12, force=70) {
  for(let i=0;i<count;i++) {const a=Math.random()*TAU,s=force*(.3+Math.random());state.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,life:.4+Math.random()*.5,max:1,color,size:1+Math.random()*3});}
}
export function floatText(state,x,y,text,color='#e8d5a3') {state.texts.push({x,y,text,color,life:1.7});}
export function notify(state,text) {state.events.push(text);if(state.events.length>15)state.events.shift();state.message=text;}

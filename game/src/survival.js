import { clamp, distance, landHeight, TAU } from './math.js';
import { emit, floatText, notify } from './island.js';
export const DAY_SECONDS=210;
export function strike(s,sound) {
  const p=s.player;if(p.attack>0)return;p.attack=.38;sound?.('swing');
  for(const e of s.enemies)if(e.hp>0&&distance(p,e)<85) {
    e.hp-=e.kind==='crawler'?28:36;e.hit=.2;const d=distance(p,e)||1;e.x+=(e.x-p.x)/d*23;e.y+=(e.y-p.y)/d*23;
    emit(s,e.x,e.y-12,e.kind==='crawler'?'#ed9977':'#a4dbd0',12);floatText(s,e.x,e.y-40,'−'+(e.kind==='crawler'?28:36));s.shake=3;sound?.('hit');
    if(e.hp<=0){s.stats.kills++;s.inventory[e.kind==='crawler'?'food':'ember']++;floatText(s,e.x,e.y-20,e.kind==='crawler'?'+1 food':'+1 ember');}
  }
}
function spawnThreat(s) {
  const p=s.player,a=Math.random()*TAU,r=360+Math.random()*120;
  const x=clamp(p.x+Math.cos(a)*r,320,2070),y=clamp(p.y+Math.sin(a)*r,300,1400);
  if(landHeight(x,y)<.06)return;
  const kind=s.night>.35&&Math.random()<.65?'hushwing':'crawler';
  s.enemies.push({x,y,kind,hp:kind==='crawler'?70:64,hit:0,phase:Math.random()*TAU,cooldown:1});
}
export function updateSurvival(s,input,dt,sound) {
  if(!s.started||s.paused||s.over)return;
  const p=s.player;s.time+=dt;s.day=1+Math.floor(s.time/DAY_SECONDS);
  const phase=(s.time%DAY_SECONDS)/DAY_SECONDS;
  s.night=clamp((phase-.49)/.17,0,1)*(1-clamp((phase-.89)/.11,0,1));
  s.tide=.035+.115*s.night+.008*Math.sin(s.time*.07);
  const speed=input.keys.has('Shift')&&p.stamina>1?210:132;
  let dx=+(input.keys.has('d')||input.keys.has('ArrowRight'))-+(input.keys.has('a')||input.keys.has('ArrowLeft'));
  let dy=+(input.keys.has('s')||input.keys.has('ArrowDown'))-+(input.keys.has('w')||input.keys.has('ArrowUp'));
  const len=Math.hypot(dx,dy);if(len){dx/=len;dy/=len;p.face=dx===0?p.face:Math.sign(dx);p.walk+=dt*(speed/17);}
  const nx=clamp(p.x+dx*speed*dt,155,2210),ny=clamp(p.y+dy*speed*dt,220,1500);
  if(landHeight(nx,p.y)>.015)p.x=nx;if(landHeight(p.x,ny)>.015)p.y=ny;
  p.stamina=clamp(p.stamina+(len&&speed>150?-26:18)*dt,0,100);
  const lights=[...s.wards.filter(w=>w.lit),...s.buildings.filter(b=>(b.type==='ward'||b.type==='fire')&&b.fuel>0)];
  const warm=lights.some(b=>distance(p,b)<(b.type==='fire'?150:100));
  const shelter=s.buildings.some(b=>b.type==='shelter'&&distance(p,b)<85);
  p.hunger=clamp(p.hunger-dt*(speed>150&&len?.16:.085),0,100);
  const wet=landHeight(p.x,p.y)<s.tide;
  p.warmth=clamp(p.warmth+dt*(warm?8:shelter?2:s.night>.2?-.65:1)-(wet?dt*4:0),0,100);
  if(p.hunger<=0)p.hp-=dt*1.4;if(p.warmth<=0)p.hp-=dt*2;
  if(shelter&&p.hunger>20&&p.warmth>30)p.hp=clamp(p.hp+dt*2,0,100);
  else if(warm&&p.hunger>45)p.hp=clamp(p.hp+dt*.35,0,100);
  p.attack=Math.max(0,p.attack-dt);p.invulnerable=Math.max(0,p.invulnerable-dt);s.gatherCooldown=Math.max(0,s.gatherCooldown-dt);s.shake=Math.max(0,s.shake-dt*20);s.flash=Math.max(0,s.flash-dt*2);
  if(input.keys.has('e'))input.interact?.();
  if(input.keys.has(' '))strike(s,sound);
  for(const n of s.nodes){n.hit=Math.max(0,n.hit-dt);if(n.amount<=0){n.respawn-=dt;if(n.respawn<=0)n.amount=n.type==='tree'?4:2;}}
  for(const b of s.buildings)if(b.type==='fire'&&b.fuel>0){b.fuel=Math.max(0,b.fuel-dt*.30);if(Math.random()<dt*5)emit(s,b.x,b.y-27,'#e8b468',1,18);}
  s.spawnTimer-=dt;
  if(s.spawnTimer<=0&&s.enemies.filter(e=>e.hp>0).length<12){spawnThreat(s);s.spawnTimer=s.night>.3?7.5:22;}
  updateThreats(s,dt,lights,sound);
  updateParticles(s,dt);
  if(s.lastDusk!==s.day&&phase>.45){notify(s,'Dusk is coming. Feed a fire. Do not follow the voices into the sea.');s.lastDusk=s.day;}
  if(s.lastDawn!==s.day&&s.day>1){notify(s,`Dawn ${s.day}. The hush recedes; the shore has new salvage.`);s.lastDawn=s.day;}
  if(p.hp<=0){p.hp=0;s.over=true;s.won=false;sound?.('death');}
}
function updateThreats(s,dt,lights,sound) {
  const p=s.player;
  for(const e of s.enemies) {
    if(e.hp<=0)continue;e.phase+=dt*4;e.hit=Math.max(0,e.hit-dt);e.cooldown-=dt;
    const repel=lights.find(b=>(b.type==='ward')&&distance(e,b)<170);
    const target=repel?{x:e.x+(e.x-repel.x),y:e.y+(e.y-repel.y)}:p;
    const d=distance(e,target)||1,speed=e.kind==='crawler'?42+4*s.day:65+4*s.day;
    if(!repel||d>0){e.x+=(target.x-e.x)/d*speed*dt;e.y+=(target.y-e.y)/d*speed*dt;}
    // A shoal, not a single unreadable pile: give each threat its own silhouette and attack space.
    for(const other of s.enemies){
      if(other===e||other.hp<=0)continue;
      let dx=e.x-other.x,dy=e.y-other.y,apart=Math.hypot(dx,dy);
      if(apart<34){if(apart<.01){dx=1;dy=0;apart=1;}const push=(34-apart)*dt*2.5;e.x+=dx/apart*push;e.y+=dy/apart*push;}
    }
    if(landHeight(e.x,e.y)<.01){e.x+=(1180-e.x)*dt*.4;e.y+=(870-e.y)*dt*.4;}
    for(const trap of s.buildings.filter(b=>b.type==='trap'&&b.charges>0))if(e.hp>0&&distance(e,trap)<35){e.hp-=55;trap.charges--;emit(s,e.x,e.y,'#d8ba8a',15);floatText(s,e.x,e.y-30,'SNARED');if(e.hp<=0){s.stats.kills++;s.inventory[e.kind==='crawler'?'food':'ember']++;}e.x+=50;}
    if(e.hp<=0)continue;
    if(distance(e,p)<32&&e.cooldown<=0&&p.invulnerable<=0){p.hp-=e.kind==='crawler'?10:14;p.invulnerable=1;e.cooldown=1.5;s.shake=7;s.flash=.35;emit(s,p.x,p.y-15,'#e78778',12);sound?.('hurt');}
    if(e.kind==='hushwing'&&s.night<.05)e.hp-=dt*10;
  }
  s.enemies=s.enemies.filter(e=>e.hp>0);
}
function updateParticles(s,dt) {
  for(const p of s.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*45;p.life-=dt;}
  s.particles=s.particles.filter(p=>p.life>0);
  for(const t of s.texts){t.y-=dt*24;t.life-=dt;}s.texts=s.texts.filter(t=>t.life>0);
}

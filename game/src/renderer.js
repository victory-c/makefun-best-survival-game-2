import { clamp, lerp, distance, ellipse, TAU } from './math.js';
import { paintIslandGround, drawOcean, drawTide } from './terrain.js';
import { drawResource, drawKeeper, drawThreat } from './creatures.js';
import { drawStructure } from './structures.js';
import { RECIPES, buildValidity, affordable } from './crafting.js';
import { nearestInteractable } from './island.js';
export class IslandRenderer {
  constructor(canvas,state) {
    this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.ground=paintIslandGround(state);
    this.dark=document.createElement('canvas');this.sprites=new Map();this.camera={x:state.player.x-640,y:state.player.y-420};this.width=1280;this.height=800;this.scale=1;this.resize();
  }
  resize(){const dpr=Math.min(devicePixelRatio||1,2);this.width=innerWidth;this.height=innerHeight;this.canvas.width=innerWidth*dpr;this.canvas.height=innerHeight*dpr;this.dark.width=this.canvas.width;this.dark.height=this.canvas.height;this.dpr=dpr;this.scale=Math.min(this.width/1280,this.height/800)*1.08;}
  screenToWorld(x,y){return {x:x/this.scale+this.camera.x,y:y/this.scale+this.camera.y};}
  drawCachedResource(c,n,time) {
    if(n.type==='ember'||n.amount<=0){drawResource(c,n,time);return;}
    const variant=Math.floor(n.seed*10)%20,key=n.type+'-'+variant;
    let sprite=this.sprites.get(key);
    if(!sprite){sprite=document.createElement('canvas');sprite.width=160;sprite.height=180;drawResource(sprite.getContext('2d'),{...n,x:80,y:155,seed:variant*.37182,hit:0},0);this.sprites.set(key,sprite);}
    const shake=n.hit>0?Math.sin(n.hit*70)*5:0;
    c.save();c.translate(n.x+shake,n.y);if(n.type==='tree')c.rotate(Math.sin(time*.6+n.seed)*.009);c.drawImage(sprite,-80,-155);c.restore();
  }
  render(s,input,dt) {
    const c=this.c,w=this.width/this.scale,h=this.height/this.scale;
    const desiredX=s.player.x-w*.47,desiredY=s.player.y-h*.64;
    this.camera.x=lerp(this.camera.x,clamp(desiredX,70,2400-w-30),Math.min(1,dt*5));
    this.camera.y=lerp(this.camera.y,clamp(desiredY,80,1800-h-30),Math.min(1,dt*5));
    const cam={x:this.camera.x+(Math.random()-.5)*s.shake,y:this.camera.y+(Math.random()-.5)*s.shake};
    c.setTransform(this.dpr*this.scale,0,0,this.dpr*this.scale,0,0);
    drawOcean(c,w,h,cam,s);c.save();c.translate(-cam.x,-cam.y);c.drawImage(this.ground,0,0);drawTide(c,s);
    // Pale tide-lines breathe against the edges of the island.
    const list=[...s.nodes,...s.buildings,...s.wards,s.tower,{...s.player,type:'keeper'},...s.enemies.map(e=>({...e,type:'threat'}))];
    list.sort((a,b)=>a.y-b.y);
    for(const obj of list){
      if(obj.x<cam.x-100||obj.x>cam.x+w+100||obj.y<cam.y-80||obj.y>cam.y+h+250)continue;
      const behind=obj.type==='tree'&&obj.y>s.player.y&&Math.abs(obj.x-s.player.x)<43&&obj.y-s.player.y<140;
      c.save();if(behind)c.globalAlpha=.42;
      if(obj.type==='keeper')drawKeeper(c,s.player,s.time);
      else if(obj.type==='threat')drawThreat(c,obj,s.time);
      else if(obj===s.tower)drawStructure(c,{...obj,lit:s.towerLit},s.time);
      else if(['tree','wood','stone','food','ember'].includes(obj.type))this.drawCachedResource(c,obj,s.time);
      else drawStructure(c,obj,s.time);
      c.restore();
    }
    const nearest=nearestInteractable(s);
    if(nearest&&!s.selected){c.strokeStyle='#e3d6a277';c.lineWidth=1;c.setLineDash([3,5]);c.beginPath();c.ellipse(nearest.x,nearest.y+3,31,13,0,0,TAU);c.stroke();c.setLineDash([]);}
    if(s.selected){const pos=this.screenToWorld(input.mouse.x,input.mouse.y),recipe=RECIPES.find(r=>r.type===s.selected),valid=!buildValidity(s,pos.x,pos.y)&&affordable(s,recipe.cost);c.strokeStyle=valid?'#b6dbab99':'#e1907d99';c.fillStyle=valid?'#a6d2aa12':'#e1907d12';c.lineWidth=1;c.beginPath();c.ellipse(pos.x,pos.y,recipe.radius,recipe.radius*.6,0,0,TAU);c.fill();c.stroke();drawStructure(c,{...pos,type:s.selected,fuel:100},s.time,true);}
    for(const p of s.particles){c.globalAlpha=clamp(p.life*1.5,0,1);ellipse(c,p.x,p.y,p.size,p.size*.65,p.color);}c.globalAlpha=1;
    c.restore();this.drawNight(s,cam,w,h);
    c.setTransform(this.dpr*this.scale,0,0,this.dpr*this.scale,0,0);c.save();c.translate(-cam.x,-cam.y);
    for(const t of s.texts){c.globalAlpha=clamp(t.life,0,1);c.fillStyle=t.color;c.strokeStyle='#173132';c.lineWidth=3;c.font='12px system-ui';c.textAlign='center';c.strokeText(t.text,t.x,t.y);c.fillText(t.text,t.x,t.y);}c.globalAlpha=1;c.restore();
    this.drawWeather(s,w,h,cam);this.drawCompass(s,w,h,cam);
    const vignette=c.createRadialGradient(w*.5,h*.5,h*.15,w*.5,h*.5,w*.7);vignette.addColorStop(0,'#071c2200');vignette.addColorStop(1,'#06192175');c.fillStyle=vignette;c.fillRect(0,0,w,h);
    if(s.flash>0){c.fillStyle=`rgba(171,64,48,${s.flash*.6})`;c.fillRect(0,0,w,h);}
  }
  drawNight(s,cam,w,h){
    if(s.night<.02&&!s.towerLit)return;
    const c=this.c,d=this.dark.getContext('2d');d.setTransform(this.dpr*this.scale,0,0,this.dpr*this.scale,0,0);d.globalCompositeOperation='source-over';d.clearRect(0,0,w,h);d.fillStyle=`rgba(7,20,38,${.04+s.night*.65})`;d.fillRect(0,0,w,h);
    d.globalCompositeOperation='destination-out';
    const lights=[{x:s.player.x,y:s.player.y-18,r:125,p:.78},...s.buildings.filter(b=>b.fuel>0&&(b.type==='fire'||b.type==='ward')).map(b=>({...b,r:b.type==='fire'?210:230,p:1})),...s.wards.filter(b=>b.lit).map(b=>({...b,r:240,p:1}))];
    if(s.towerLit)lights.push({...s.tower,r:520,p:1});
    for(const l of lights){const x=l.x-cam.x,y=l.y-cam.y-15,r=l.r+Math.sin(s.time*4+l.x)*3,g=d.createRadialGradient(x,y,10,x,y,r);g.addColorStop(0,`rgba(0,0,0,${l.p})`);g.addColorStop(.4,`rgba(0,0,0,${l.p*.7})`);g.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=g;d.fillRect(x-r,y-r,r*2,r*2);}
    d.globalCompositeOperation='source-over';c.setTransform(1,0,0,1,0,0);c.drawImage(this.dark,0,0);
    c.setTransform(this.dpr*this.scale,0,0,this.dpr*this.scale,0,0);
    for(const l of lights.filter(l=>l.r>150)){const x=l.x-cam.x,y=l.y-cam.y-20,g=c.createRadialGradient(x,y,0,x,y,l.r*.6);g.addColorStop(0,l.type==='fire'?'#ffd17918':'#a7edca0c');g.addColorStop(1,'#ffd17900');c.fillStyle=g;c.fillRect(x-l.r,y-l.r,l.r*2,l.r*2);}
  }
  drawWeather(s,w,h,cam){const c=this.c;
    if(s.night>.3){c.strokeStyle=`rgba(190,214,206,${s.night*.15})`;c.lineWidth=1;for(let i=0;i<110;i++){const x=((i*173.13+s.time*83-cam.x*.3)%(w+100)+w+100)%(w+100)-50,y=(i*151.73+s.time*310)%(h+60)-30;c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y+15);c.stroke();}}
    for(let i=0;i<30;i++){const x=((i*183.24+s.time*6-cam.x*.6)%w+w)%w,y=((i*113.35+Math.sin(s.time*.3+i)*30-cam.y*.7)%h+h)%h;c.globalAlpha=.15+Math.sin(s.time*1.8+i)*.1;ellipse(c,x,y,1.5,1,'#e0dcad');}c.globalAlpha=1;
  }
  drawCompass(s,w,h,cam){
    const c=this.c,x=w-73,y=h-195;c.save();c.translate(x,y);c.strokeStyle='#bdd1b555';c.lineWidth=1;c.beginPath();c.arc(0,0,35,0,TAU);c.stroke();c.beginPath();c.moveTo(0,-28);c.lineTo(0,28);c.moveTo(-28,0);c.lineTo(28,0);c.stroke();c.font='9px Georgia';c.fillStyle='#d6c496';c.textAlign='center';c.fillText('N',0,-40);c.fillText('SALT REACH',0,55);
    for(const b of s.wards){const dx=(b.x-s.player.x)/28,dy=(b.y-s.player.y)/28;ellipse(c,clamp(dx,-29,29),clamp(dy,-27,27),2.5,2.5,b.lit?'#a9e2bb':'#d0b379');}ellipse(c,0,0,2.5,2.5,'#f2dfb8');c.restore();
  }
}

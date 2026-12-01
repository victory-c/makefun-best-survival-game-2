import { islandPath, ellipse, polygon, random, landHeight, TAU } from './math.js';
export function paintIslandGround(state) {
  const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=1800;const c=canvas.getContext('2d'),r=random(state.seed+1);
  // Inky depth, terraced rock, shell sand and a hand-stippled moss interior.
  for(let i=8;i>=1;i--){islandPath(c,1+i*.011,12+i*3);c.fillStyle=i>5?'#244b50':i>2?'#3c6160':'#78918a';c.fill();}
  islandPath(c,1,20);c.fillStyle='#233e41';c.fill();
  islandPath(c,1,8);c.fillStyle='#638076';c.fill();
  islandPath(c,.992,0);c.fillStyle='#b7ae83';c.fill();
  islandPath(c,.94,-4);c.fillStyle='#6e8970';c.fill();
  islandPath(c,.90,-4);const g=c.createLinearGradient(300,200,2100,1550);g.addColorStop(0,'#456e62');g.addColorStop(.4,'#668372');g.addColorStop(1,'#3c625d');c.fillStyle=g;c.fill();
  c.save();islandPath(c,.94,-4);c.clip();
  for(let i=0;i<12500;i++) {
    const x=r()*2400,y=r()*1800,s=r()*2.4;
    c.fillStyle=['#244d4630','#b4bd8630','#1f47422b','#e2d6a51e'][i%4];c.fillRect(x,y,s*3,s);
  }
  // Wind-scoured paths join the ancient wards to the lighthouse.
  const paths=[[1040,1000,1120,850,1250,670],[660,620,900,600,1250,670],[1250,670,1460,540,1620,580],[1250,670,1400,1000,1550,1190]];
  for(const p of paths){c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[2],p[3],p[4],p[5]);c.strokeStyle='#b2a77c22';c.lineWidth=48;c.stroke();c.strokeStyle='#c2b38a28';c.lineWidth=21;c.stroke();}
  for(const d of state.decor){
    if(d.s<.32){c.strokeStyle='#abc08a55';c.lineWidth=1;c.beginPath();c.moveTo(d.x,d.y);c.lineTo(d.x-2,d.y-5-d.s*10);c.moveTo(d.x,d.y);c.lineTo(d.x+4,d.y-5);c.stroke();}
    else if(d.s<.46)ellipse(c,d.x,d.y,2+d.s*4,1.6,'#b9bc9370');
    else if(d.s>.90){ellipse(c,d.x,d.y,13,6,'#3e726d55');ellipse(c,d.x,d.y,2,2,'#bdcba58a');}
  }
  c.restore();
  // A wrecked skiff: the last tangible trace of your arrival.
  c.save();c.translate(900,1140);c.rotate(.35);ellipse(c,0,5,63,23,'#253e3d55');polygon(c,[[-65,0],[-40,-20],[33,-19],[65,0],[32,16],[-37,17]],'#645840','#c0a57a');polygon(c,[[-51,0],[-32,-13],[34,-12],[51,0],[29,8],[-32,10]],'#2d423e');for(let i=-30;i<40;i+=17){c.strokeStyle='#998663';c.lineWidth=4;c.beginPath();c.moveTo(i,-14);c.lineTo(i,11);c.stroke();}c.restore();
  // Compass rose, etched rather than overlaid on the playable terrain.
  c.save();c.translate(1250,710);c.strokeStyle='#e4c78a30';c.lineWidth=2;for(let i=0;i<8;i++){c.rotate(TAU/8);c.beginPath();c.moveTo(0,-70);c.lineTo(5,-42);c.lineTo(0,-50);c.lineTo(-5,-42);c.closePath();c.stroke();}c.restore();
  return canvas;
}
export function drawOcean(c,w,h,camera,state) {
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#183e49');g.addColorStop(.5,'#214c54');g.addColorStop(1,'#10343f');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.translate(-camera.x,-camera.y);
  for(let i=0;i<105;i++){
    const x=(i*271.31)%2600,y=(i*173.71)%1900;
    if(landHeight(x,y)>.03)continue;
    c.strokeStyle=i%3===0?'#8cbaa91e':'#98c3b710';c.lineWidth=1;c.beginPath();const drift=Math.sin(state.time*.4+i)*8;c.moveTo(x+drift,y);c.quadraticCurveTo(x+24+drift,y+4,x+55+drift,y);c.stroke();
  }
  for(let i=0;i<4;i++){islandPath(c,1.025+i*.027+Math.sin(state.time*.8+i)*.004,9);c.strokeStyle=i===0?'#b8d6bc66':'#8cbcaf17';c.lineWidth=i===0?2:1;c.stroke();}
  c.restore();
}
export function drawTide(c,s) {
  if(s.night<.1)return;
  c.save();islandPath(c,.995,-2);c.clip();islandPath(c,1.04,0);islandPath(c,1-s.tide*.48,0);c.fillStyle=`rgba(41,90,98,${s.night*.5})`;c.fill('evenodd');c.restore();
}

import { ellipse, polygon, TAU } from './math.js';
export function drawResource(c,n,time) {
  c.save();c.translate(n.x,n.y);if(n.hit>0)c.translate(Math.sin(n.hit*70)*5,0);
  const k=n.seed;
  if(n.amount<=0){if(n.type==='tree'){ellipse(c,0,0,10,5,'#4d4c39');ellipse(c,0,-3,8,4,'#bc9d70');}c.restore();return;}
  if(n.type==='tree')drawWindpine(c,k,time);
  if(n.type==='wood'){
    ellipse(c,0,3,26,9,'#233f3b55');c.rotate(Math.sin(k)*.8);polygon(c,[[-26,-3],[22,-8],[30,0],[24,5],[-27,7]],'#8d7954','#bc9f6e');
    polygon(c,[[-24,-3],[23,-7],[22,-2],[-20,2]],'#b69d6c');ellipse(c,-25,2,4,6,'#c5ab78');c.strokeStyle='#594f39';c.lineWidth=1;c.beginPath();c.moveTo(-14,3);c.lineTo(18,0);c.moveTo(-8,-1);c.lineTo(3,-4);c.stroke();
    polygon(c,[[0,-5],[10,-15],[14,-14],[7,-4]],'#a38c61');
  }
  if(n.type==='stone')drawSaltstone(c,k);
  if(n.type==='ember'){
    ellipse(c,0,2,19,7,'#213f3f55');
    for(let i=0;i<5;i++){const x=Math.sin(i*2.4+k)*14,y=Math.cos(i*2.2)*5,h=16+(i%3)*7;c.strokeStyle='#779c8b';c.lineWidth=2;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+8,-h*.5,x,-h);c.stroke();ellipse(c,x,-h,5,3,'#d9b76a');ellipse(c,x-1,-h-1,2,2,'#fff0b4');c.fillStyle='#efc97733';c.beginPath();c.arc(x,-h,9+Math.sin(time*2+i)*2,0,TAU);c.fill();}
  }
  if(n.type==='food'){
    ellipse(c,0,2,24,8,'#24463a44');for(let i=0;i<7;i++){const x=Math.sin(k+i*2)*17,y=Math.cos(i*1.9)*7-5;ellipse(c,x,y-2,10,7,i%2?'#487667':'#345e53');ellipse(c,x-2,y-6,3,3,'#d4948d');ellipse(c,x+3,y-4,2.5,2.5,'#e4afa0');}
  }
  c.restore();
}
function drawWindpine(c,seed,time) {
  const h=76+(seed%1)*50,lean=Math.sin(seed)*9+Math.sin(time*.6+seed)*2;
  ellipse(c,14,6,38,12,'#1a393b40');polygon(c,[[-5,0],[4,0],[lean+3,-h*.8],[lean-2,-h]],'#5c6148');polygon(c,[[0,-6],[3,-3],[lean+2,-h*.7],[lean,-h]],'#a6a177');
  for(let i=0;i<5;i++){
    const y=-h*.28-i*h*.145,width=(5-i)*8.5,tx=lean*(i+1)/5;
    polygon(c,[[tx-width,y+9],[tx-width*.6,y-9],[tx-6,y-14],[tx,y-35],[tx+9,y-14],[tx+width*.5,y-7],[tx+width,y+5],[tx+11,y+1],[tx+6,y+9]],i%2?'#31594e':'#345f53','#416c59');
    polygon(c,[[tx-width,y+9],[tx-10,y-11],[tx,y-35],[tx-3,y-10],[tx+width*.6,y+4],[tx,y]],'#65836566');
    c.strokeStyle='#b5bb7c44';c.lineWidth=1;c.beginPath();c.moveTo(tx-width*.7,y+2);c.lineTo(tx-2,y-8);c.stroke();
  }
}
function drawSaltstone(c,seed) {
  ellipse(c,2,3,25,9,'#27454166');
  polygon(c,[[-24,0],[-20,-20],[-5,-33],[16,-26],[27,-8],[19,4],[-9,7]],'#849b8b','#9fb5a2');
  polygon(c,[[-20,-20],[-5,-33],[16,-26],[3,-14]],'#b3bfa5');polygon(c,[[3,-14],[16,-26],[27,-8],[19,4],[2,3]],'#637f79');
  c.strokeStyle='#d3d8b59c';c.lineWidth=1.5;c.beginPath();c.moveTo(-14,-10);c.lineTo(-2,-16);c.lineTo(6,-26);c.moveTo(9,-5);c.lineTo(14,-13);c.stroke();
  polygon(c,[[-29,5],[-26,-4],[-20,-2],[-18,6]],'#a5b49b');
}
export function drawKeeper(c,p,time) {
  c.save();c.translate(p.x,p.y);const bob=Math.sin(p.walk)*2;
  ellipse(c,1,4,17,7,'#0e2d3380');if(p.invulnerable>0&&Math.sin(p.invulnerable*40)>0)c.globalAlpha=.45;
  c.strokeStyle='#263c3c';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-5,-7);c.lineTo(-6+Math.sin(p.walk)*5,0);c.moveTo(5,-7);c.lineTo(6-Math.sin(p.walk)*5,0);c.stroke();
  c.translate(0,bob);polygon(c,[[-9,-27],[8,-27],[13,-9],[3,-4],[-12,-8]],'#d6ad5a','#f1d184');polygon(c,[[-9,-26],[-4,-25],[-3,-7],[-12,-8]],'#ac8147');
  c.strokeStyle='#edd091';c.lineWidth=4;c.beginPath();c.moveTo(p.face*7,-24);c.lineTo(p.face*17,-17);c.stroke();
  ellipse(c,0,-33,9,10,'#d9cba9');ellipse(c,-2,-37,9,6,'#e6e2c9');polygon(c,[[-10,-34],[-10,-40],[0,-46],[9,-40],[10,-34],[4,-38],[-4,-38]],'#d9d8c0');
  ellipse(c,p.face*4,-33,1.4,1.4,'#20383a');c.strokeStyle='#586c5e';c.lineWidth=3;c.beginPath();c.moveTo(-8,-26);c.lineTo(7,-24);c.stroke();
  const lx=p.face*18,ly=-12; c.fillStyle='#ffcd7730';c.beginPath();c.arc(lx,ly,21+Math.sin(time*6)*2,0,TAU);c.fill();
  c.fillStyle='#3b4b3e';c.fillRect(lx-4,ly-7,8,12);c.fillStyle='#ffda8d';c.fillRect(lx-2,ly-5,4,7);c.strokeStyle='#ad9a65';c.lineWidth=1;c.strokeRect(lx-4,ly-7,8,12);
  if(p.attack>0){const t=1-p.attack/.38;c.save();c.scale(p.face,1);c.strokeStyle=`rgba(255,224,160,${1-t})`;c.lineWidth=5;c.beginPath();c.arc(0,-18,52,-1.5+t,1.3+t);c.stroke();c.strokeStyle='#fff4cb';c.lineWidth=1.5;c.beginPath();c.arc(0,-18,59,-1.2+t,.8+t);c.stroke();c.restore();}
  c.restore();
}
export function drawThreat(c,e,time) {
  c.save();c.translate(e.x,e.y);ellipse(c,0,5,e.kind==='crawler'?23:17,7,'#112f3955');
  if(e.kind==='crawler'){
    const a=Math.sin(e.phase)*4;c.strokeStyle=e.hit>0?'#fff0ca':'#b37c65';c.lineWidth=3;c.lineCap='round';
    for(let side of [-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(side*9,-9+i*4);c.lineTo(side*(20+i*2),-12+i*7+a*(i%2?1:-1));c.lineTo(side*(25+i*2),i*7+a);c.stroke();}
    polygon(c,[[-16,-8],[-10,-20],[8,-22],[19,-10],[11,0],[-9,1]],e.hit>0?'#ffe6c2':'#a65c4e','#dd9673');polygon(c,[[-10,-19],[8,-21],[14,-13],[-5,-9]],'#c48161');
    for(let side of [-1,1]){polygon(c,[[side*12,-15],[side*24,-29],[side*31,-27],[side*27,-17],[side*19,-17]],'#c78060');ellipse(c,side*6,-20,2,2,'#ffe3a2');}
  }else{
    const b=Math.sin(e.phase)*5;c.translate(0,-15+b);
    const glow=c.createRadialGradient(0,-12,1,0,-12,43);glow.addColorStop(0,'#b0d4d84f');glow.addColorStop(1,'#b0d4d800');c.fillStyle=glow;c.fillRect(-45,-60,90,90);
    for(const side of [-1,1])polygon(c,[[0,-23],[side*27,-37-b],[side*37,-5],[side*18,-14],[side*13,7],[0,-2]],e.hit>0?'#e5efdc':'#637e9277','#9db0b888');
    polygon(c,[[0,-29],[7,-15],[5,0],[0,14],[-5,0],[-7,-15]],'#bdccc0');ellipse(c,-3,-18,2,2,'#f8c47b');ellipse(c,3,-18,2,2,'#f8c47b');
  }
  if(e.hp<64){c.fillStyle='#11282d';c.fillRect(-15,-49,30,3);c.fillStyle='#da9e7b';c.fillRect(-15,-49,30*e.hp/70,3);}
  c.restore();
}

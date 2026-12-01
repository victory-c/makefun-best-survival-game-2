import { ellipse, polygon, TAU } from './math.js';
export function drawStructure(c,b,time,preview=false) {
  c.save();c.translate(b.x,b.y);if(preview)c.globalAlpha=.55;
  if(b.type==='lighthouse'){drawLighthouse(c,b,time);c.restore();return;}
  ellipse(c,3,5,b.type==='shelter'?45:28,10,'#1a353b66');
  if(b.type==='fire')drawHearthfire(c,b,time);
  if(b.type==='shelter'){
    polygon(c,[[-45,2],[-20,-43],[12,-53],[47,0],[15,10]],'#a99c6b','#d6c28a');
    polygon(c,[[-45,2],[-20,-43],[15,10]],'#776d4d');polygon(c,[[-34,2],[-19,-29],[4,9]],'#233c3a');
    polygon(c,[[-20,-43],[12,-53],[47,0],[15,10]],'#a69b6a');
    c.strokeStyle='#d8c18b';c.lineWidth=2;c.beginPath();c.moveTo(-47,6);c.lineTo(-20,-46);c.lineTo(17,14);c.moveTo(12,-53);c.lineTo(49,3);c.stroke();
    c.strokeStyle='#e0c68b66';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-12+i*8,-39+i*-1);c.lineTo(21+i*7,5-i*2);c.stroke();}
    c.fillStyle='#ddc58a';c.fillRect(-49,4,3,9);c.fillRect(17,10,3,9);c.fillRect(47,0,3,10);
  }
  if(b.type==='ward')drawWard(c,b,time);
  if(b.type==='trap'){
    ellipse(c,0,0,24,11,'#b1ac7d33');c.strokeStyle=b.charges>0?'#c3b487':'#536f62';c.lineWidth=2;c.beginPath();c.ellipse(0,-2,19,8,0,0,TAU);c.stroke();for(let i=0;i<8;i++){const a=i*TAU/8;polygon(c,[[Math.cos(a)*19,Math.sin(a)*8],[Math.cos(a+.15)*15,Math.sin(a+.15)*6-6],[Math.cos(a+.3)*19,Math.sin(a+.3)*8]],'#b7ba99');}
  }
  c.restore();
}
function drawHearthfire(c,b,time) {
  for(let i=0;i<8;i++){const a=i/8*TAU;ellipse(c,Math.cos(a)*20,Math.sin(a)*9,6,4,i%2?'#91a397':'#657e77');}
  polygon(c,[[-14,-2],[12,-9],[16,-5],[-10,3]],'#715b3f');polygon(c,[[-13,-8],[15,-1],[11,4],[-16,-4]],'#9d7750');
  if(b.fuel<=0)return;
  const glow=c.createRadialGradient(0,-14,0,0,-14,66);glow.addColorStop(0,'#ffb65d38');glow.addColorStop(1,'#ffb65d00');c.fillStyle=glow;c.fillRect(-66,-80,132,132);
  for(let i=0;i<5;i++){const x=Math.sin(time*4+i*3)*5,h=22+Math.sin(time*7+i*2)*8+i*3;polygon(c,[[x-8,-4],[x-6,-18],[x+Math.sin(time*5+i)*4,-h-10],[x+3,-22],[x+10,-5]],i%2?'#f5c66d':'#e58c4c');}
  polygon(c,[[-5,-5],[0,-27],[6,-7]],'#fff0ae');
}
function drawWard(c,b,time) {
  const lit=b.lit||b.fuel>0;
  ellipse(c,0,-1,24,11,'#8a9c83');ellipse(c,0,-4,21,9,'#a4ad8b');
  polygon(c,[[-12,-7],[-15,-42],[-8,-58],[10,-56],[15,-39],[11,-5]],'#788f83','#a3b39b');
  polygon(c,[[-12,-7],[-15,-42],[-8,-58],[-3,-42],[-2,-6]],'#9caa8d');polygon(c,[[0,-51],[8,-51],[11,-38],[3,-32],[-2,-38]],lit?'#a5dfc7':'#425c57');
  c.strokeStyle=lit?'#d3f3cf':'#afb79388';c.lineWidth=1.4;c.beginPath();c.moveTo(-3,-28);c.lineTo(4,-24);c.lineTo(0,-18);c.lineTo(5,-14);c.stroke();
  if(lit){const g=c.createRadialGradient(0,-42,0,0,-42,50);g.addColorStop(0,'#b6efc544');g.addColorStop(1,'#7edfbc00');c.fillStyle=g;c.fillRect(-50,-92,100,100);for(let i=0;i<5;i++){const a=time*.7+i*TAU/5;ellipse(c,Math.cos(a)*27,-40+Math.sin(a)*12,1.4,1.4,'#c9efbc');}}
  if(b.name){c.font='9px system-ui';c.textAlign='center';c.fillStyle=lit?'#c2d7b1':'#d2c4a0';c.fillText(b.name.toUpperCase(),0,25);}
}
function drawLighthouse(c,b,time) {
  const lit=b.lit;
  ellipse(c,20,9,76,22,'#18373e55');
  // Layered basalt foundation and a warm, weathered octagonal tower.
  polygon(c,[[-45,-7],[-52,-22],[0,-43],[50,-23],[43,-4],[0,10]],'#718983','#a4b29a');
  polygon(c,[[-38,-20],[-28,-139],[0,-152],[29,-137],[37,-20],[0,-4]],'#b0b39a','#d3c9a7');
  polygon(c,[[-38,-20],[-28,-139],[0,-152],[0,-5]],'#858f7d');
  polygon(c,[[0,-152],[29,-137],[37,-20],[0,-4]],'#bfc0a0');
  c.strokeStyle='#6c84756e';c.lineWidth=1;for(let y=-125;y<-20;y+=18){c.beginPath();c.moveTo(-27,y);c.lineTo(0,y+9);c.lineTo(28,y+1);c.stroke();c.beginPath();c.moveTo((y%36===0?-10:13),y+4);c.lineTo((y%36===0?-10:13),y+20);c.stroke();}
  polygon(c,[[-11,-7],[-11,-35],[-3,-42],[6,-37],[7,-6]],'#2d4b48','#d0b984');
  c.fillStyle='#3e6059';c.fillRect(7,-108,6,16);c.fillStyle='#c2c8a3';c.fillRect(8,-108,1,15);
  polygon(c,[[-41,-141],[-41,-151],[0,-168],[40,-151],[40,-141],[0,-123]],'#626e5a','#c2b48b');
  polygon(c,[[-29,-150],[-29,-183],[0,-195],[30,-182],[30,-150],[0,-137]],lit?'#ecd69b':'#698b82','#bcb995');
  polygon(c,[[-23,-154],[-23,-178],[-3,-187],[-3,-146]],lit?'#f1cf7a':'#294d4b');polygon(c,[[4,-187],[25,-178],[25,-153],[4,-145]],lit?'#fff0b5':'#41665b');
  for(let x of [-27,0,28]){c.fillStyle='#a3a482';c.fillRect(x-2,-187,4,43);}
  polygon(c,[[-40,-184],[0,-217],[41,-183],[1,-172]],'#365b55','#9eae8e');polygon(c,[[-40,-184],[0,-217],[0,-176]],'#577669');
  c.strokeStyle='#c8bd90';c.lineWidth=2;c.beginPath();c.moveTo(0,-216);c.lineTo(0,-232);c.stroke();ellipse(c,0,-234,3,3,'#ddc48a');
  // Broken retaining wall and the original keeper's steps.
  for(let i=0;i<4;i++){polygon(c,[[-16,6+i*6],[17,6+i*6],[20,12+i*6],[-20,12+i*6]],i%2?'#9ea78e':'#8a9a85');}
  c.font='9px system-ui';c.textAlign='center';c.fillStyle='#d6cfaa';c.fillText('THE LAST LIGHTHOUSE',0,51);
  if(lit){const a=time*.3;c.save();c.translate(0,-170);c.rotate(a);const g=c.createLinearGradient(0,0,650,0);g.addColorStop(0,'#ffe0a04d');g.addColorStop(1,'#ffe0a000');polygon(c,[[0,0],[650,-170],[650,170]],g);c.restore();}
}

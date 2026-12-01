export class IslandAudio {
  constructor(){this.enabled=false;this.context=null;this.master=null;this.wind=null;}
  unlock(){if(!this.context){this.context=new (window.AudioContext||window.webkitAudioContext)();this.master=this.context.createGain();this.master.gain.value=.17;this.master.connect(this.context.destination);this.createWind();}this.context.resume();}
  toggle(){this.unlock();this.enabled=!this.enabled;this.master.gain.setTargetAtTime(this.enabled?.17:0,this.context.currentTime,.3);return this.enabled;}
  createWind(){const ctx=this.context,buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buffer.getChannelData(0);let previous=0;for(let i=0;i<data.length;i++){previous=(previous+(Math.random()*2-1)*.02)/1.02;data[i]=previous*2;}const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=450;const gain=ctx.createGain();gain.gain.value=.28;source.connect(filter);filter.connect(gain);gain.connect(this.master);source.start();this.master.gain.value=0;}
  play(kind){
    if(!this.enabled||!this.context)return;const ctx=this.context,t=ctx.currentTime;
    const tones={gather:[420,640,.08,'sine'],build:[220,880,.4,'triangle'],swing:[150,60,.11,'triangle'],hit:[220,90,.12,'square'],hurt:[120,50,.25,'sawtooth'],eat:[520,720,.15,'sine'],win:[330,1320,1.8,'sine'],death:[180,30,1.2,'triangle']};
    const [start,end,duration,type]=tones[kind]||tones.gather,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+duration+.05);
    if(kind==='build'||kind==='win')for(let i=1;i<4;i++){const v=ctx.createOscillator(),a=ctx.createGain();v.type='sine';v.frequency.value=start*[1,1.25,1.5,2][i];a.gain.setValueAtTime(0,t+i*.13);a.gain.linearRampToValueAtTime(.13,t+i*.13+.02);a.gain.exponentialRampToValueAtTime(.001,t+i*.13+.8);v.connect(a);a.connect(this.master);v.start(t+i*.13);v.stop(t+i*.13+1);}
  }
}

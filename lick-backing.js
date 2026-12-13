/* KULIKIN v2.4.2 – Web Audio clock rhythm section; never inserts bass/drum into MIDI. */
(()=>{'use strict';
let score=null,live=[],bus=null,noise=null,session=null,clockTimer=0;
const $=id=>document.getElementById(id);
const pcs={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const noteRoot=s=>{const m=/^\s*([A-G])([#b]?)/.exec(s||'');return m?pcs[m[1]+m[2]]??0:0};
const bassRoot=s=>{const m=/\/([A-G])([#b]?)/.exec(s||'');return m?pcs[m[1]+m[2]]??noteRoot(s):noteRoot(s)};
function getAudio(){const p=window.KULIKIN_LICK_AUDIO;const host=p?.engine?.();return host?.context&&host?.destination?host:null;}
function output(ctx,destination,amount){const g=ctx.createGain();g.gain.value=clamp(amount,0,.85);g.connect(destination);bus=g;return g;}
function clear(){
 if(clockTimer){clearInterval(clockTimer);clockTimer=0;}
 session=null;
 const host=getAudio(),ctx=host?.context,oldBus=bus;
 bus=null;
 if(oldBus&&ctx){const t=ctx.currentTime;oldBus.gain.cancelScheduledValues(t);oldBus.gain.setValueAtTime(oldBus.gain.value,t);oldBus.gain.setTargetAtTime(.0001,t,.008);}
 for(const obj of live){try{obj.stop((ctx?.currentTime||0)+.045)}catch(_){}}
 live=[];
 if(oldBus)setTimeout(()=>{try{oldBus.disconnect()}catch(_){}},100);
}
function nodeStop(node,end){live.push(node);node.onended=()=>{const i=live.indexOf(node);if(i>=0)live.splice(i,1)};node.stop(end)}
function randNoise(ctx){if(noise&&noise.sampleRate===ctx.sampleRate)return noise;noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.45),ctx.sampleRate);let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return noise;}
function kick(ctx,at,v=.66){const atTime=Math.max(at,ctx.currentTime+.005),end=atTime+.25,osc=ctx.createOscillator(),amp=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(132,atTime);osc.frequency.exponentialRampToValueAtTime(49,atTime+.11);amp.gain.setValueAtTime(.001,atTime);amp.gain.linearRampToValueAtTime(v*.58,atTime+.007);amp.gain.exponentialRampToValueAtTime(.001,end);osc.connect(amp);amp.connect(bus);osc.start(atTime);nodeStop(osc,end+.01);}
function snare(ctx,at,v=.44){const atTime=Math.max(at,ctx.currentTime+.005),src=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),amp=ctx.createGain(),end=atTime+.16;src.buffer=randNoise(ctx);hp.type='bandpass';hp.frequency.value=1800;hp.Q.value=.65;amp.gain.setValueAtTime(.001,atTime);amp.gain.linearRampToValueAtTime(v*.43,atTime+.002);amp.gain.exponentialRampToValueAtTime(.001,end);src.connect(hp);hp.connect(amp);amp.connect(bus);src.start(atTime);nodeStop(src,end);}
function hat(ctx,at,v=.24,open=false){const atTime=Math.max(at,ctx.currentTime+.005),src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain(),end=atTime+(open?.18:.065);src.buffer=randNoise(ctx);filter.type='highpass';filter.frequency.value=6900;amp.gain.setValueAtTime(.001,atTime);amp.gain.linearRampToValueAtTime(v*.16,atTime+.002);amp.gain.exponentialRampToValueAtTime(.001,end);src.connect(filter);filter.connect(amp);amp.connect(bus);src.start(atTime);nodeStop(src,end);}
function bass(ctx,midi,at,duration,v=.5){const t=Math.max(at,ctx.currentTime+.006),end=t+Math.max(.075,duration),freq=440*Math.pow(2,(midi-69)/12),fund=ctx.createOscillator(),sub=ctx.createOscillator(),lpf=ctx.createBiquadFilter(),env=ctx.createGain(),subGain=ctx.createGain();fund.type='triangle';sub.type='sine';fund.frequency.value=freq;sub.frequency.value=freq/2;lpf.type='lowpass';lpf.frequency.setValueAtTime(800,t);lpf.frequency.exponentialRampToValueAtTime(270,t+.16);lpf.Q.value=.8;subGain.gain.value=.42;env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(v*.45,t+.012);env.gain.exponentialRampToValueAtTime(v*.30,t+Math.min(.1,duration*.45));env.gain.exponentialRampToValueAtTime(.001,end);fund.connect(lpf);sub.connect(subGain);subGain.connect(lpf);lpf.connect(env);env.connect(bus);fund.start(t);sub.start(t);nodeStop(fund,end+.01);nodeStop(sub,end+.01);}
function createEvents(rows,bpm,genre){const beat=60/clamp(Number(bpm)||104,45,240),events=[],style=genre||'jazz';let count=0;
 for(const row of (rows||[]).slice(0,32)){const chord=String(row.chord||row||'C'),root=bassRoot(chord),next=bassRoot((rows[(count+1)%rows.length]?.chord)||chord),low=36+root,barStart=count*4*beat;
  // The backing plays separately; none of these notes are added to MIDI or the roll.
  for(let k=0;k<8;k++){const swing=(style==='jazz'||style==='progressive')&&k%2===1?.09:0;events.push({kind:'hat',at:barStart+(k*.5+swing)*beat,v:k%2===0?.25:.16});}
  for(let k=0;k<4;k++){if(k===0||k===2||((style==='rock'||style==='progressive')&&k===3))events.push({kind:'kick',at:barStart+k*beat,v:k===0?.75:.61});if(k===1||k===3)events.push({kind:'snare',at:barStart+k*beat,v:.65});}
  if(style==='jazz'||style==='progressive'){events.push({kind:'kick',at:barStart+2.75*beat,v:.31});}
  const rootMidi=low<39?low+12:low, fifth=36+((root+7)%12),fifthMidi=fifth<39?fifth+12:fifth;
  let walking=style==='jazz'||style==='progressive';const slots=walking?[[0,rootMidi,.96],[1,fifthMidi,.94],[2,rootMidi+12,.92],[3,nearestApproach(low,next),.94]]:[[0,rootMidi,1.56],[2,fifthMidi,1.55]];
  if(style==='pop')slots=[[0,rootMidi,1.40],[1.75,rootMidi+12,.42],[2,fifthMidi,1.35]];
  for(const [b,m,d] of slots)events.push({kind:'bass',midi:clamp(m,32,59),at:barStart+b*beat,dur:d*beat,v:b===0?.60:.47});count++;
 }
 return events;
}
function nearestApproach(root,next){let target=36+next;while(target<40)target+=12;return target>root?target-1:target+1;}
function volume(){const raw=Number($('lick-backing-vol')?.value||58);return clamp(raw/100,0,1);}
// Schedule only the near future. Scheduling 16 bars at once caused hundreds of active
// oscillator and noise nodes in Chromium and made subsequent notes stutter.
const LOOK_AHEAD=.38;
function pump(){
 const s=session;if(!s)return;
 const now=s.ctx.currentTime;
 while(s.index<s.events.length){
   const e=s.events[s.index];
   const at=s.anchor+(e.at-s.fromSeconds)/s.rate;
   if(at>now+LOOK_AHEAD)break;
   s.index++;
   // If the browser was asleep, skip expired transients instead of stacking hits.
   if(at<now-.095&&e.kind!=='bass')continue;
   if(e.kind==='bass'&&at+(e.dur/s.rate)<now+.02)continue;
   const when=Math.max(now+.008,at);
   if(e.kind==='kick')kick(s.ctx,when,e.v);
   else if(e.kind==='snare')snare(s.ctx,when,e.v);
   else if(e.kind==='hat')hat(s.ctx,when,e.v);
   else bass(s.ctx,e.midi,when,Math.max(.055,(at+e.dur/s.rate)-when),e.v);
 }
 if(s.index===s.events.length&&clockTimer){clearInterval(clockTimer);clockTimer=0;}
}
function schedule(data,anchor=0,fromSeconds=0,rate=1,fromRoll=false,externalClock=false){
 clear();if(!data?.rows?.length)return false;
 if(fromRoll ? !($('roll-backing-on')?.checked??true) : !($('lick-backing-on')?.checked??true))return false;
 const host=getAudio();if(!host)return false;
 const ctx=host.context;
 output(ctx,host.destination,volume()*.60);
 session={ctx,events:createEvents(data.rows,data.bpm,data.genre).sort((a,b)=>a.at-b.at),
   anchor:anchor||ctx.currentTime+.04,fromSeconds:Math.max(-5,fromSeconds),rate:clamp(rate||1,.1,4),index:0};
 pump();
 // Bank Lick pumps via its melody scheduler; Piano Roll needs its own scheduler.
 if(!externalClock)clockTimer=setInterval(pump,28);
 return true;
}
window.KULIKIN_BACKING={
 set(data){score=data&&Array.isArray(data.rows)?{rows:data.rows.map(r=>({chord:r.chord})),bpm:clamp(Number(data.bpm)||104,45,240),genre:data.genre||'jazz'}:null;const banner=$('roll-backing-banner');if(banner)banner.hidden=!score;},
 has(){return !!score},
 playLick(data,start){return schedule(data,start,0,1,false,true)},
    pump,
 playRoll(begin=0,rate=1){if(score)schedule(score,0,Math.max(0,begin),rate,true);},
 stop:clear,
 clear(){score=null;clear();const banner=$('roll-backing-banner');if(banner)banner.hidden=true},
 beat(k){for(const [i,el] of [...($('lick-beats')?.querySelectorAll('i')||[])].entries())el.classList.toggle('is-hot',k>=0&&i===(k%4));}
};
})();

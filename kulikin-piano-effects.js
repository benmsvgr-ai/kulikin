/* KULIKIN v2.9.13 — piano animation only. New original visual engine.
   MIDI/audio remains on its existing fast path. Note-on events queue lightweight
   visual actions so repeated strokes of one key create separate trails. */
(()=>{'use strict';
 const $=(sel,root=document)=>root.querySelector(sel);
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function setup(){
  const scene=$('.kulikin-stage-scene'),keyboard=$('#piano'),toolbar=$('.kulikin-stage-toolbar'),actions=$('.studio-piano-actions',toolbar||document);
  if(!scene||!keyboard||!toolbar||!actions||$('#kulikin-note-fx'))return;
  const mist=document.createElement('div');mist.id='kulikin-stage-mist';mist.setAttribute('aria-hidden','true');
  mist.innerHTML='<span></span><span></span><span></span>';
  scene.append(mist);
  const canvas=document.createElement('canvas');canvas.id='kulikin-note-fx';canvas.setAttribute('aria-hidden','true');scene.append(canvas);
  const c=canvas.getContext('2d',{alpha:true,desynchronized:true});
  if(!c)return;
  const active=new Map(),released=[],particles=[],ripples=[],incoming=[];
  const colorFor=m=>m<60?228:166;
  const prefersReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
  let raf=0,w=0,h=0,dpr=1,enabled=true,keyCache=new Map(),lastPaint=0;
  const saveKey='kulikin-stage-fx-v2911';
  try{enabled=localStorage.getItem(saveKey)!=='off';}catch(_){}
  scene.classList.toggle('kulikin-fx-disabled',!enabled);
  const fxBtn=document.createElement('button');fxBtn.id='kulikin-fx-toggle';fxBtn.type='button';fxBtn.className='outline-btn small kulikin-stage-pill';
  fxBtn.textContent=enabled?'✦ Efek nyala':'✦ Efek mati';fxBtn.setAttribute('aria-pressed',String(enabled));fxBtn.title='Animasi cahaya, nada, dan kabut';
  actions.insertBefore(fxBtn,$('.studio-piano-options',actions));
  const pressed=el=>el.classList.contains('midi-live-pressed')||el.classList.contains('is-pressed');
  function resize(){
   const b=scene.getBoundingClientRect();
   if(!b.width||!b.height)return;
   w=b.width;h=b.height;dpr=Math.min(devicePixelRatio||1,1.5);
   const ww=Math.round(w*dpr),hh=Math.round(h*dpr);
   if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;}
   c.setTransform(dpr,0,0,dpr,0,0);
   keyCache.clear();
  }
  function geometry(midi){
   let g=keyCache.get(midi);
   if(g)return g;
   const el=keyboard.querySelector('[data-midi="'+midi+'"]');
   if(!el)return null;
   const a=el.getBoundingClientRect(),b=scene.getBoundingClientRect();
   g={x:a.left-b.left+a.width/2,width:a.width};keyCache.set(midi,g);return g;
  }
  function start(){if(enabled&&!raf&&!document.hidden)raf=requestAnimationFrame(render);}
  function clear(){released.length=0;particles.length=0;ripples.length=0;incoming.length=0;c.clearRect(0,0,w,h);}
  function finish(midi,t){
   const n=active.get(midi);if(!n)return;
   active.delete(midi);n.off=t;released.push(n);
   if(released.length>100)released.splice(0,released.length-100);
  }
  function burst(n,t){
   // One burst per note-on, never only once per key-held state.
   ripples.push({x:n.x,t,hue:n.hue,width:n.width});
   if(ripples.length>36)ripples.shift();
   const count=prefersReduced?0:10;
   for(let i=0;i<count&&particles.length<170;i++){
    const a=(i+.5)/count*Math.PI*1.25+Math.PI*.86;
    const speed=24+(i*29%85);
    particles.push({x:n.x,y:h-3,vx:Math.cos(a)*speed,vy:-20-Math.abs(Math.sin(a))*speed,born:t,ttl:490+(i*71%660),hue:n.hue,r:.8+(i%3)*.55});
   }
  }
  function noteOn(midi,velocity,t){
   if(!Number.isFinite(midi)||midi<21||midi>108)return;
   if(!w||!h)resize();const g=geometry(midi);if(!g)return;
   if(active.has(midi))finish(midi,t); // retrigger: old note is its own floating segment.
   const note={midi,x:g.x,width:g.width,hue:colorFor(midi),start:t,off:0,velocity:clamp(Number(velocity)||95,1,127)};
   active.set(midi,note);
   burst(note,t);start();
  }
  // The MIDI handler and the on-screen keyboard emit separate note events.
  // Store them, then handle geometry in the next frame, off the audio callback.
  window.addEventListener('kulikin:studio-note',event=>{
   if(!enabled)return;
   const d=event.detail||{},m=Number(d.midi);
   if(!Number.isFinite(m)||m<21||m>108)return;
   incoming.push({m,on:!!d.on,velocity:d.velocity||100,t:performance.now()});
   if(incoming.length>100)incoming.splice(0,incoming.length-100);
   start();
  });
  function drain(){
   if(!incoming.length)return;
   const q=incoming.splice(0);
   for(const e of q){if(e.on)noteOn(e.m,e.velocity,e.t);else finish(e.m,e.t);}
  }
  // Other UI features still toggle key classes. Observe those as fallback,
  // without generating a duplicate pulse after an explicit event.
  function syncKeys(){
   const t=performance.now(),seen=new Set();
   for(const key of keyboard.querySelectorAll('[data-midi]')){
    const midi=Number(key.dataset.midi);if(!Number.isFinite(midi))continue;
    if(pressed(key)){seen.add(midi);if(!active.has(midi)&&!incoming.some(e=>e.m===midi&&e.on)){
      incoming.push({m:midi,on:true,velocity:90,t});
    }}
   }
   for(const midi of active.keys())if(!seen.has(midi)&&!incoming.some(e=>e.m===midi&&!e.on)){
    incoming.push({m:midi,on:false,velocity:0,t});
   }
   start();
  }
  const observer=new MutationObserver(mutations=>{
   if(mutations.some(m=>m.type==='childList'||(m.type==='attributes'&&m.attributeName==='class')))syncKeys();
  });
  observer.observe(keyboard,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  const resizeObs=window.ResizeObserver?new ResizeObserver(()=>{resize();start();}):null;
  resizeObs?.observe(scene);
  window.addEventListener('resize',()=>{resize();start();});
  const rounded=(x,y,ww,hh,r)=>{
   c.beginPath();if(c.roundRect)c.roundRect(x,y,ww,hh,Math.min(r,Math.max(0,hh/2)));
   else c.rect(x,y,ww,hh);
  };
  function drawBeam(n,now){
   const rate=clamp(h/3.35,100,270); // same linear speed on every frame
   let top=h-((now-n.start)/1000)*rate;
   let bottom=n.off?h-((now-n.off)/1000)*rate:h;
   if(bottom<0||top>h)return false;
   const minHeight=n.off?14:22;
   if(bottom-top<minHeight)top=bottom-minHeight;
   const y=clamp(top,-18,h+12),end=clamp(bottom,-18,h+12);
   if(end<=0||end-y<=0)return true;
   const bw=clamp(n.width*.80,8,29),x=n.x-bw/2,alpha=n.off?Math.max(.20,1-(now-n.off)/3000*.68):1;
   const hue=n.hue;
   c.save();c.globalAlpha=alpha;
   // Radial halo near the keyboard while the key remains held.
   if(!n.off){
    const aura=c.createRadialGradient(n.x,h-6,1,n.x,h-6,Math.max(55,bw*3.2));
    aura.addColorStop(0,`hsla(${hue},99%,73%,.35)`);aura.addColorStop(1,`hsla(${hue},95%,65%,0)`);
    c.fillStyle=aura;c.fillRect(n.x-95,h-130,190,140);
   }
   // Rounded short note segments and long sustain beams use the SAME geometry.
   const grad=c.createLinearGradient(x,0,x+bw,0);
   grad.addColorStop(0,`hsla(${hue},94%,65%,.52)`);
   grad.addColorStop(.20,`hsla(${hue},98%,76%,.92)`);
   grad.addColorStop(.5,`hsla(${hue},97%,88%,.99)`);
   grad.addColorStop(.80,`hsla(${hue},96%,74%,.88)`);
   grad.addColorStop(1,`hsla(${hue},97%,62%,.5)`);
   c.shadowColor=`hsla(${hue},99%,70%,.72)`;c.shadowBlur=10;
   rounded(x,y,bw,end-y,Math.min(7,bw/2));c.fillStyle=grad;c.fill();
   c.shadowBlur=0;
   const gloss=c.createLinearGradient(0,y,0,end);
   gloss.addColorStop(0,'#ffffff5c');gloss.addColorStop(.22,'#ffffff10');gloss.addColorStop(1,'#ffffff00');
   rounded(x+.7,y+1,Math.max(2,bw-1.4),Math.max(1,end-y-2),Math.min(6,bw/2));c.fillStyle=gloss;c.fill();
   c.restore();return true;
  }
  function drawRipple(r,now){
   const age=now-r.t;if(age>600)return false;
   const k=age/600,rad=10+k*45;
   c.save();c.globalCompositeOperation='screen';
   c.strokeStyle=`hsla(${r.hue},98%,79%,${.54*(1-k)})`;
   c.lineWidth=(1-k)*2.5;c.beginPath();c.ellipse(r.x,h-6,rad,rad*.22,0,0,Math.PI*2);c.stroke();
   c.restore();return true;
  }
  function drawSpark(p,now){
   const a=now-p.born,f=a/p.ttl;if(f>=1)return false;
   const xx=p.x+p.vx*a/1000,yy=p.y+p.vy*a/1000+Math.pow(a/1000,2)*26;
   c.fillStyle=`hsla(${p.hue},100%,84%,${Math.pow(1-f,1.35)*.76})`;
   c.beginPath();c.arc(xx,yy,Math.max(.25,p.r*(1-f*.5)),0,Math.PI*2);c.fill();return true;
  }
  function render(now){
   raf=0;
   if(!enabled||document.hidden)return;
   if(!w||!h)resize();
   // Cap to ~60fps and never change the note's travel speed with frame time.
   if(now-lastPaint<14){raf=requestAnimationFrame(render);return;}lastPaint=now;
   drain();c.clearRect(0,0,w,h);
   for(let i=released.length-1;i>=0;i--)if(!drawBeam(released[i],now))released.splice(i,1);
   for(const note of active.values())drawBeam(note,now);
   for(let i=ripples.length-1;i>=0;i--)if(!drawRipple(ripples[i],now))ripples.splice(i,1);
   c.save();c.globalCompositeOperation='screen';
   for(let i=particles.length-1;i>=0;i--)if(!drawSpark(particles[i],now))particles.splice(i,1);
   c.restore();
   if(active.size||released.length||ripples.length||particles.length||incoming.length)raf=requestAnimationFrame(render);
  }
  fxBtn.addEventListener('click',()=>{
   enabled=!enabled;fxBtn.textContent=enabled?'✦ Efek nyala':'✦ Efek mati';fxBtn.setAttribute('aria-pressed',String(enabled));
   scene.classList.toggle('kulikin-fx-disabled',!enabled);
   try{localStorage.setItem(saveKey,enabled?'on':'off');}catch(_){}
   if(!enabled){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();clear();}
   else{resize();syncKeys();start();}
  });
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;active.clear();clear();}
   else{resize();syncKeys();}
  });
  resize();syncKeys();

  // TEMPO + METRONOME: always accessible in the same bottom strip as the piano.
  const tempoBtn=document.createElement('button');tempoBtn.id='kulikin-tempo-toggle';tempoBtn.type='button';tempoBtn.className='outline-btn small kulikin-stage-pill';tempoBtn.setAttribute('aria-expanded','false');
  const metroBtn=document.createElement('button');metroBtn.id='kulikin-metro-toggle';metroBtn.type='button';metroBtn.className='outline-btn small kulikin-stage-pill';metroBtn.setAttribute('aria-pressed','false');
  actions.insertBefore(tempoBtn,$('.studio-piano-options',actions));
  actions.insertBefore(metroBtn,$('.studio-piano-options',actions));
  const pop=document.createElement('div');pop.id='kulikin-tempo-popover';pop.hidden=true;pop.innerHTML=`
    <div class="kulikin-tempo-title"><strong>Tempo &amp; ketukan</strong><button type="button" id="kulikin-tempo-close" aria-label="Tutup pengaturan tempo">✕</button></div>
    <div class="kulikin-tempo-line"><label for="kulikin-tempo-number">Kecepatan</label><span><input id="kulikin-tempo-number" type="number" min="40" max="240" step="1" value="100"/> BPM</span></div>
    <input id="kulikin-tempo-range" type="range" min="40" max="240" step="1" value="100" aria-label="Atur kecepatan tempo"/>
    <div class="kulikin-tempo-presets"><button type="button" data-bpm="60">60</button><button type="button" data-bpm="80">80</button><button type="button" data-bpm="100">100</button><button type="button" data-bpm="120">120</button><button type="button" data-bpm="140">140</button></div>
    <div class="kulikin-tempo-section">Birama</div>
    <div class="kulikin-tempo-meters" role="group" aria-label="Pilih birama"><button type="button" data-meter="2/4">2/4</button><button type="button" data-meter="3/4">3/4</button><button type="button" data-meter="4/4">4/4</button><button type="button" data-meter="6/8">6/8</button><button type="button" data-meter="1/1">1/1</button><button type="button" data-meter="3/8">3/8</button></div>
    <div class="kulikin-tempo-actions"><button type="button" id="kulikin-tap-tempo">Ketuk tempo</button><span id="kulikin-beat-display" aria-live="off">● ○ ○ ○</span></div>
    <label class="kulikin-metro-volume" for="kulikin-metro-volume">Volume ketukan <input type="range" id="kulikin-metro-volume" min="40" max="240" step="10" value="170"/><output id="kulikin-metro-volume-label">170%</output></label>
    <label class="kulikin-countin-toggle"><input type="checkbox" id="kulikin-countin" checked/> Hitungan masuk 1 birama sebelum rekam</label>
    <p>Metronom bisa dipakai saat main bebas. Tempo dan birama juga dipakai saat rekam MIDI.</p>`;
  toolbar.append(pop);
  const num=$('#kulikin-tempo-number'),slide=$('#kulikin-tempo-range'),beatDisplay=$('#kulikin-beat-display'),countIn=$('#kulikin-countin');
  const recordBpm=$('#midi-live-bpm'),recordMeter=$('#midi-live-meter'),recordClick=$('#midi-live-click'),recClickVol=$('#midi-live-click-volume');
  const preferred='kulikin-tempo-stage-2911';
  let bpm=100,meter='4/4',metroOn=false,clock=null,metroVolume=170,beatIndex=0,nextBeat=0,timer=0,tapTimes=[];
  const allowed=new Set(['1/1','2/4','3/4','3/8','4/4','6/8']);
  try{const v=JSON.parse(localStorage.getItem(preferred)||'null');if(v){if(Number.isFinite(v.bpm))bpm=clamp(Math.round(v.bpm),40,240);if(allowed.has(v.meter))meter=v.meter;if(Number.isFinite(v.volume))metroVolume=clamp(v.volume,40,240);}}catch(_){ }
  // The existing recorder is authoritative for saved settings.
  let hasSaved=false;try{hasSaved=Boolean(localStorage.getItem(preferred));}catch(_){ }
  if(recordBpm){const r=Number(recordBpm.value);if(!hasSaved&&Number.isFinite(r))bpm=clamp(r,40,240);}
  if(recordMeter&&!hasSaved)meter=recordMeter.value;
  const pair=()=>meter.split('/').map(Number),beats=()=>pair()[0],interval=()=>60/bpm*(4/pair()[1]);
  function save(){try{localStorage.setItem(preferred,JSON.stringify({bpm,meter,volume:metroVolume}));}catch(_){ }}
  function paintTempo(){
   num.value=String(bpm);slide.value=String(bpm);tempoBtn.textContent='♩ '+bpm+' BPM';
   $$('#kulikin-tempo-popover [data-bpm]').forEach(el=>el.classList.toggle('is-selected',Number(el.dataset.bpm)===bpm));
   $$('#kulikin-tempo-popover [data-meter]').forEach(el=>el.classList.toggle('is-selected',el.dataset.meter===meter));
   beatDisplay.textContent=Array.from({length:Math.min(8,beats())},(_,i)=>i===beatIndex%beats()?'●':'○').join(' ');
  }
  function $$(selector){return [...document.querySelectorAll(selector)];}
  function recording(){return Boolean($('#midi-live-record')?.classList.contains('is-recording'));}
  function updateRecord(){
   if(recordBpm&&!recordBpm.disabled){recordBpm.value=String(bpm);recordBpm.dispatchEvent(new Event('change',{bubbles:true}));}
   if(recordMeter&&!recordMeter.disabled){recordMeter.value=meter;recordMeter.dispatchEvent(new Event('change',{bubbles:true}));}
  }
  function chooseBpm(value){if(recording())return;bpm=clamp(Math.round(Number(value)||100),40,240);save();updateRecord();paintTempo();if(metroOn)resetBeat();}
  function chooseMeter(value){if(recording()||!allowed.has(value))return;meter=value;save();updateRecord();paintTempo();if(metroOn)resetBeat();}
  const stageCountinKey='kulikin-stage-countin-v2911';
  try{countIn.checked=localStorage.getItem(stageCountinKey)!=='off';}catch(_){ }
  countIn.addEventListener('change',()=>{try{localStorage.setItem(stageCountinKey,countIn.checked?'on':'off');}catch(_){ }});
  // Audio is scheduled with the WebAudio clock and does not depend on drawing FPS.
  function getClock(){
   const bridge=window.KULIKIN_LIVE_AUDIO;
   if(bridge&&!bridge.isEnabled?.())return null;
   const shared=bridge?.context?.()||window.KULIKIN_GAME_BRIDGE?.getMetronomeContext?.();
   if(shared)return shared;
   try{return window.KULIKIN_GAME_BRIDGE?.getMetronomeContext?.()||null;}catch(_){return null;}
  }
  function clickAt(t,accent){
   if(!clock||clock.state!=='running')return;
   const a=clock.createOscillator(),b=clock.createGain();
   const equal=accent?1:.72,volume=accent?.56:.39;
   a.type='triangle';a.frequency.setValueAtTime(accent?1550:1030,t);a.frequency.exponentialRampToValueAtTime(accent?660:510,t+.038);
   b.gain.setValueAtTime(.0001,t);b.gain.exponentialRampToValueAtTime(volume*equal,t+.0025);b.gain.exponentialRampToValueAtTime(.0001,t+.066);
   a.connect(b);b.connect(clock.destination);a.start(t);a.stop(t+.075);a.onended=()=>{try{a.disconnect();b.disconnect();}catch(_){}};
  }
  function schedule(){
   if(!metroOn||recording()){if(recording())setMetro(false);return;}
   if(!clock||clock.state!=='running')return;
   if(nextBeat<clock.currentTime-.15)resetBeat();
   let iterations=0;
   while(nextBeat<clock.currentTime+.13&&iterations++<12){
    clickAt(Math.max(clock.currentTime+.008,nextBeat),beatIndex%beats()===0);
    beatIndex++;nextBeat+=interval();
    // Update indicator sparingly, not every animation frame.
    beatDisplay.textContent=Array.from({length:Math.min(8,beats())},(_,i)=>i===(beatIndex-1)%beats()?'●':'○').join(' ');
   }
  }
  function resetBeat(){if(clock)nextBeat=clock.currentTime+.035;beatIndex=0;paintTempo();}
  async function setMetro(value){
   if(!value){metroOn=false;metroBtn.textContent='◉ Ketukan mati';metroBtn.setAttribute('aria-pressed','false');clearInterval(timer);timer=0;return;}
   if(recording()){metroBtn.title='Ketukan mengikuti pengaturan rekaman saat merekam';return;}
   clock=getClock();if(!clock){metroBtn.title='Aktifkan suara di Piano Studio dahulu';return;}
   try{if(clock.state==='suspended')await clock.resume();}catch(_){ }
   if(clock.state!=='running')return;
   metroOn=true;metroBtn.textContent='◉ Ketukan nyala';metroBtn.setAttribute('aria-pressed','true');metroBtn.title='Matikan metronom';
   resetBeat();if(!timer)timer=setInterval(schedule,25);schedule();
  }
  tempoBtn.addEventListener('click',()=>{
   pop.hidden=!pop.hidden;tempoBtn.setAttribute('aria-expanded',String(!pop.hidden));if(!pop.hidden){paintTempo();num.focus({preventScroll:true});}
  });
  $('#kulikin-tempo-close').addEventListener('click',()=>{pop.hidden=true;tempoBtn.setAttribute('aria-expanded','false');tempoBtn.focus({preventScroll:true});});
  document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&e.target!==tempoBtn){pop.hidden=true;tempoBtn.setAttribute('aria-expanded','false');}});
  metroBtn.addEventListener('click',()=>void setMetro(!metroOn));metroBtn.textContent='◉ Ketukan mati';
  num.addEventListener('change',()=>chooseBpm(num.value));slide.addEventListener('input',()=>chooseBpm(slide.value));
  const metroVolEl=$('#kulikin-metro-volume'),metroVolText=$('#kulikin-metro-volume-label');metroVolEl.value=String(metroVolume);metroVolText.textContent=metroVolume+'%';
  metroVolEl.addEventListener('input',()=>{metroVolume=clamp(+metroVolEl.value,40,240);metroVolText.textContent=metroVolume+'%';save();if(recClickVol){recClickVol.value=String(clamp(metroVolume,40,200));recClickVol.dispatchEvent(new Event('input',{bubbles:true}));}});
  $$('#kulikin-tempo-popover [data-bpm]').forEach(el=>el.addEventListener('click',()=>chooseBpm(el.dataset.bpm)));
  $$('#kulikin-tempo-popover [data-meter]').forEach(el=>el.addEventListener('click',()=>chooseMeter(el.dataset.meter)));
  $('#kulikin-tap-tempo').addEventListener('click',()=>{
   const now=performance.now();tapTimes=tapTimes.filter(t=>now-t<2200);tapTimes.push(now);
   if(tapTimes.length>=2){const gaps=tapTimes.slice(1).map((t,i)=>t-tapTimes[i]);const avg=gaps.reduce((a,b)=>a+b,0)/gaps.length;chooseBpm(60000/avg);}
  });
  recordBpm?.addEventListener('change',()=>{const n=Number(recordBpm.value);if(Number.isFinite(n)&&n>=40&&n<=240){bpm=n;save();paintTempo();if(metroOn)resetBeat();}});
  recordMeter?.addEventListener('change',()=>{if(allowed.has(recordMeter.value)){meter=recordMeter.value;save();paintTempo();if(metroOn)resetBeat();}});
  // Avoid playing two clicks over one another when a recording starts.
  $('#midi-live-record')?.addEventListener('click',()=>{if(metroOn)setMetro(false);},{capture:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&metroOn)void setMetro(false);});
  window.addEventListener('pagehide',()=>{if(metroOn)void setMetro(false);if(raf)cancelAnimationFrame(raf);});
  updateRecord();paintTempo();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();

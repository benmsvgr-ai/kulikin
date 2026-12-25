/* KULIKIN v2.9.11 — original key-light / note-trail effects + studio metronome.
   Effects observe classes AFTER MIDI/audio input has been handled. No audio event
   is delayed by rendering; visual work is idle when no key is active. */
(()=>{'use strict';
 const $=(sel,root=document)=>root.querySelector(sel);
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function setup(){
  const scene=$('.kulikin-stage-scene'),keyboard=$('#piano'),toolbar=$('.kulikin-stage-toolbar'),actions=$('.studio-piano-actions',toolbar||document);
  if(!scene||!keyboard||!toolbar||!actions||$('#kulikin-note-fx'))return;
  // NOTE VISUALS: a separate, low-cost canvas behind the real keyboard.
  const canvas=document.createElement('canvas');canvas.id='kulikin-note-fx';canvas.setAttribute('aria-hidden','true');scene.append(canvas);
  const context=canvas.getContext('2d',{alpha:true});
  const active=new Map(),trails=[],particles=[];
  // Keyboard has one MIDI channel: split at middle C when explicit hand data
  // is unavailable. LH = periwinkle blue; RH = mint / turquoise.
  const colorFor=(m)=>m<60?226:166;
  let raf=0,w=0,h=0,dpr=1,enabled=true,layoutNeeded=true,lastFrame=0;
  const saveKey='kulikin-stage-fx-v2911';
  try{enabled=localStorage.getItem(saveKey)!=='off';}catch(_){ }
  const fxBtn=document.createElement('button');fxBtn.id='kulikin-fx-toggle';fxBtn.type='button';fxBtn.className='outline-btn small kulikin-stage-pill';
  fxBtn.textContent=enabled?'✦ Efek nyala':'✦ Efek mati';fxBtn.setAttribute('aria-pressed',String(enabled));fxBtn.title='Nyalakan atau matikan cahaya dan partikel pada tuts';
  actions.insertBefore(fxBtn,$('.studio-piano-options',actions));
  const pressed=el=>el.classList.contains('midi-live-pressed')||el.classList.contains('is-pressed');
  function geom(el){
   const a=el.getBoundingClientRect(),b=scene.getBoundingClientRect();
   return {x:a.left-b.left+a.width/2,keyWidth:a.width};
  }
  function size(){
   const box=scene.getBoundingClientRect();if(!box.width||!box.height)return;
   w=box.width;h=box.height;dpr=Math.min(window.devicePixelRatio||1,1.6);
   const pw=Math.round(w*dpr),ph=Math.round(h*dpr);
   if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
   context.setTransform(dpr,0,0,dpr,0,0);layoutNeeded=true;
  }
  const resizeObs=window.ResizeObserver?new ResizeObserver(()=>{size();if(enabled)start();}):null;
  resizeObs?.observe(scene);
  window.addEventListener('resize',()=>{size();if(enabled)start();});
  function noteOn(el){
   const midi=+el.dataset.midi;if(!Number.isFinite(midi)||active.has(midi))return;
   const g=geom(el),t=performance.now();
   active.set(midi,{midi,x:g.x,keyWidth:g.keyWidth,start:t,off:0,lastEmit:t,color:colorFor(midi)});
   if(enabled){
    for(let i=0;i<13&&particles.length<175;i++){
     const theta=(i/13)*Math.PI*1.45+Math.PI*.76,vel=34+(i*19%76);
     particles.push({x:g.x,y:h-4,vx:Math.cos(theta)*vel,vy:-Math.abs(Math.sin(theta))*vel-12,born:t,ttl:520+(i*43%480),hue:colorFor(midi),radius:1+(i%3)*.65});
    }
    start();
   }
  }
  function noteOff(midi){const n=active.get(midi);if(!n)return;active.delete(midi);n.off=performance.now();trails.push(n);if(trails.length>70)trails.shift();if(enabled)start();}
  function start(){if(!raf&&enabled){lastFrame=0;raf=requestAnimationFrame(render);}}
  function sync(){
   const found=new Set();
   for(const key of keyboard.querySelectorAll('[data-midi]')){
    const midi=Number(key.dataset.midi);if(!Number.isFinite(midi))continue;
    if(pressed(key)){found.add(midi);if(!active.has(midi))noteOn(key);}
   }
   for(const midi of active.keys())if(!found.has(midi))noteOff(midi);
  }
  const observer=new MutationObserver(mutations=>{
   if(mutations.some(m=>m.type==='childList'||m.type==='attributes'&&m.attributeName==='class'))sync();
  });
  observer.observe(keyboard,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  function roundRect(x,y,ww,hh,r){if(context.roundRect){context.beginPath();context.roundRect(x,y,ww,hh,r);}else{context.beginPath();context.rect(x,y,ww,hh);}}
  function glow(note,now,isHeld){
   const lifetime=Math.max(0,now-note.start),post=Math.max(0,now-note.off);
   const fade=isHeld?1:Math.pow(Math.max(0,1-post/550),1.6);
   if(fade<.006)return;
   // A soft, rising pillar from the corresponding real piano key.
   const columnWidth=clamp(note.keyWidth*.72,7,29);
   const length=clamp(36+lifetime*.57,36,h*.88);
   const top=h-length;
   const hue=note.color;
   context.save();context.globalAlpha=fade;
   const aura=context.createRadialGradient(note.x,h-5,3,note.x,h-5,Math.max(36,note.keyWidth*3.2));
   aura.addColorStop(0,`hsla(${hue},95%,72%,.45)`);aura.addColorStop(1,`hsla(${hue},95%,65%,0)`);
   context.fillStyle=aura;context.fillRect(note.x-100,h-130,200,140);
   const beam=context.createLinearGradient(0,top,0,h);
   beam.addColorStop(0,`hsla(${hue},96%,86%,.0)`);
   beam.addColorStop(.16,`hsla(${hue},97%,75%,.35)`);
   beam.addColorStop(.7,`hsla(${hue},94%,73%,.53)`);
   beam.addColorStop(1,`hsla(${hue},100%,85%,.86)`);
   context.shadowColor=`hsla(${hue},100%,76%,.82)`;context.shadowBlur=20;
   roundRect(note.x-columnWidth/2,top,columnWidth,length,Math.min(8,columnWidth/2));context.fillStyle=beam;context.fill();
   context.shadowBlur=0;
   const core=context.createLinearGradient(0,top,0,h);
   core.addColorStop(0,`hsla(${hue},100%,94%,0)`);core.addColorStop(.5,`hsla(${hue},100%,92%,.20)`);core.addColorStop(1,`hsla(${hue},100%,94%,.86)`);
   roundRect(note.x-Math.max(2,columnWidth*.2),top,Math.max(4,columnWidth*.4),length,3);
   context.fillStyle=core;context.fill();context.restore();
  }
  function render(now){
   raf=0;
   if(!enabled){context.clearRect(0,0,w,h);return;}
   if(!w||!h)size();
   if(!document.hidden){
    context.clearRect(0,0,w,h);
    // Avoid source allocation or layout querying on every frame.
    const elapsed=lastFrame?Math.min(.055,(now-lastFrame)/1000):.016;lastFrame=now;
    for(const [m,n] of active){
     glow(n,now,true);
     if(now-n.lastEmit>65&&particles.length<175){
      n.lastEmit=now;
      const g=(m*31+now*.07)%17-8;
      particles.push({x:n.x+g,y:h-5,vx:g*.8,vy:-40-((m*13)%85),born:now,ttl:520+(m*17)%400,hue:n.color,radius:1.2});
     }
    }
    for(let i=trails.length-1;i>=0;i--){const n=trails[i];if(now-n.off>550)trails.splice(i,1);else glow(n,now,false);}
    context.save();context.globalCompositeOperation='screen';
    for(let i=particles.length-1;i>=0;i--){
     const p=particles[i],age=now-p.born,t=age/p.ttl;
     if(t>=1){particles.splice(i,1);continue;}
     context.fillStyle=`hsla(${p.hue},96%,82%,${(1-t)*.75})`;
     context.beginPath();context.arc(p.x+p.vx*age/1000,p.y+p.vy*age/1000+age*age*.00004,p.radius*(.75+t*.25),0,Math.PI*2);context.fill();
    }
    context.restore();
   }else{context.clearRect(0,0,w,h);trails.length=0;particles.length=0;}
   if(active.size||trails.length||particles.length)raf=requestAnimationFrame(render);
  }
  fxBtn.addEventListener('click',()=>{
   enabled=!enabled;fxBtn.textContent=enabled?'✦ Efek nyala':'✦ Efek mati';fxBtn.setAttribute('aria-pressed',String(enabled));
   try{localStorage.setItem(saveKey,enabled?'on':'off');}catch(_){ }
   if(!enabled){if(raf)cancelAnimationFrame(raf);raf=0;trails.length=0;particles.length=0;context.clearRect(0,0,w,h);}
   else{const now=performance.now();for(const n of active.values()){n.start=now;n.lastEmit=now;}start();}
  });
  size();sync();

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

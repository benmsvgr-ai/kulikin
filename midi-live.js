/* KULIKIN USB MIDI LIVE v2.8.2. Web MIDI => sample voices; no backend or polling.
   The MIDI event callback creates and starts an AudioBufferSource immediately.
   No transcription, quantization, or animation is in the sound path. */
(()=>{'use strict';
 const $=s=>document.querySelector(s);
 const btn=$('#midi-connect'),panel=$('#midi-live-panel');
 if(!btn||!panel)return;
 const deviceSelect=$('#midi-live-device'),label=$('#midi-live-message');
 const latency=$('#midi-live-latency'),light=$('#midi-live-light');
 const hint=$('#midi-live-hint'),recordBtn=$('#midi-live-record');
 const exportBtn=$('#midi-live-export'),rollBtn=$('#midi-live-to-roll');
 const volumeSlider=$('#midi-live-volume'),volumeLabel=$('#midi-live-volume-value');
 const bpmInput=$('#midi-live-bpm'),meterInput=$('#midi-live-meter'),pauseBtn=$('#midi-live-pause'),clockEl=$('#midi-live-clock'),clickInput=$('#midi-live-click');
 const clickVolumeInput=$('#midi-live-click-volume'),clickVolumeOut=$('#midi-live-click-volume-display'),previewClickInput=$('#midi-live-preview-click');
 const punchPanel=$('#midi-live-punch'),punchRange=$('#midi-live-punch-range'),punchSec=$('#midi-live-punch-seconds'),resumeBtn=$('#midi-live-resume');
 const previewPlayBtn=$('#midi-live-preview-play'),previewBackBtn=$('#midi-live-preview-back'),previewNow=$('#midi-live-preview-current'),previewTotal=$('#midi-live-preview-total');
 const soundMode=$('#midi-live-sound-mode'),outSelect=$('#midi-live-output'),outBox=$('#midi-live-out-box'),outHint=$('#midi-live-out-hint');
 const soundText=$('.midi-live-sound'),volumeArea=$('.midi-live-volume');
 const bridge=()=>window.KULIKIN_LIVE_AUDIO;
 let access=null,input=null,ctx=null,destination=null,connected=false;
 // The shared Studio context handles recording, playback and click. Notes from the
 // USB controller can use an independently requested low-latency context when it
 // actually reports a smaller output buffer. Never force a second context if not better.
 let liveCtx=null;
 function reportedLatency(c){
  if(!c)return NaN;
  const base=Number(c.baseLatency),out=Number(c.outputLatency);
  if(!Number.isFinite(base)||base<0)return NaN;
  return base+(Number.isFinite(out)&&out>0?out:0);
 }

 // The optional Windows EZkeys route is disabled in this stability release.
 // Always use KULIKIN samples, including after reloading a browser that had EZkeys selected.
 let outputMode='internal',externalOutput=null;
 const ROUTE_KEY='kulikin-midi-route-v276';
 try{localStorage.removeItem(ROUTE_KEY);}catch(_){}
 // MIDI controller has its own audio output path. The Studio mix was attenuating
 // the live notes twice (voice envelope + the global 0.7 output stage).
 // Keep the boost outside the note-on callback to preserve responsive playing.
 const VOLUME_KEY='kulikin-midi-live-volume-v271';
 let liveBus=null,liveBusCtx=null;
 let liveVolume=220;
 try { const saved=Number(localStorage.getItem(VOLUME_KEY));
  if(Number.isFinite(saved)&&saved>=60&&saved<=320)liveVolume=saved;
 } catch(_){/* private mode: keep default */}
 function renderVolume(){
  if(volumeSlider)volumeSlider.value=String(liveVolume);
  if(volumeLabel)volumeLabel.textContent=liveVolume+'%';
 }
 function setLiveVolume(value){
  liveVolume=Math.max(60,Math.min(320,Math.round(Number(value)||220)));
  renderVolume();
  try { localStorage.setItem(VOLUME_KEY,String(liveVolume)); } catch(_){}
  if(liveBusCtx&&liveBus){
   const time=liveBusCtx.currentTime;
   liveBus.gain.cancelScheduledValues(time);
   liveBus.gain.setTargetAtTime(liveVolume/100,time,.012);
  }
 }
 function liveDestination(context,standardDestination){
  if(liveBusCtx===context&&liveBus)return liveBus;
  // No look-ahead compressor on the MIDI performance path: compressors insert
  // a few ms of attack/look-ahead. A precomputed *zero-lookahead* soft limiter
  // protects high live volumes without postponing the initial piano attack.
  if(!context?.destination||!context.createWaveShaper)return standardDestination;
  try{
   const boost=context.createGain(),limiter=context.createWaveShaper(),output=context.createGain();
   const curve=new Float32Array(2049);
   const norm=Math.tanh(1.55);
   for(let i=0;i<curve.length;i++){
    const x=i/(curve.length-1)*2-1;
    curve[i]=Math.tanh(1.55*x)/norm*.94;
   }
   limiter.curve=curve;limiter.oversample='none';
   boost.gain.value=liveVolume/100;
   output.gain.value=.94;
   boost.connect(limiter);limiter.connect(output);output.connect(context.destination);
   liveBus=boost;liveBusCtx=context;
   return boost;
  }catch(err){console.warn('Fast MIDI audio bus unavailable, using original path.',err);return standardDestination;}
 }
 renderVolume();
 volumeSlider?.addEventListener('input',()=>setLiveVolume(volumeSlider.value));
 let visualFrame=0,recording=false,recordEvents=[],recordNotes=[],recordHeld=new Map();
 let recState='idle',recordOrigin=0,recordDuration=0,recordPauseAt=0,recordBpm=100,recordMeter={numerator:4,denominator:4},recordTimer=0,recordBeatIndex=0,recordNextBeatPerf=0,recordStartPerf=0;
 const preview={playing:false,origin:0,startCtx:0,startPerf:0,route:'internal',port:null,index:0,notes:[],events:[],voices:new Set(),timer:0,position:0,nextClickIndex:0};
 const bpmKey='kulikin-midi-rec-bpm-v275';
 try {const old=Number(localStorage.getItem(bpmKey));if(old>=40&&old<=240)recordBpm=old;}catch(_){ }
 bpmInput.value=String(recordBpm);
 const CLICK_VOLUME_KEY='kulikin-rec-click-volume-v281';
 let clickVolume=150;
 try{const v=Number(localStorage.getItem(CLICK_VOLUME_KEY));if(Number.isFinite(v)&&v>=40&&v<=200)clickVolume=v;}catch(_){}
 if(clickVolumeInput)clickVolumeInput.value=String(clickVolume);
 if(clickVolumeOut)clickVolumeOut.textContent=clickVolume+'%';
 clickVolumeInput?.addEventListener('input',()=>{clickVolume=Math.max(40,Math.min(200,Number(clickVolumeInput.value)||150));clickVolumeOut.textContent=clickVolume+'%';try{localStorage.setItem(CLICK_VOLUME_KEY,String(clickVolume));}catch(_){}});
 const meterKey='kulikin-midi-rec-meter-v280';
 const allowedMeters=new Set(['1/1','2/4','3/4','3/8','4/4','6/8']);
 function meterValue(){const val=meterInput?.value||'4/4';const pair=allowedMeters.has(val)?val:'4/4';const [numerator,denominator]=pair.split('/').map(Number);return {numerator,denominator};}
 try{const saved=localStorage.getItem(meterKey);if(allowedMeters.has(saved))meterInput.value=saved;}catch(_){}
 recordMeter=meterValue();
 // BPM is a quarter-note reference; the denominator changes the metronome pulse length.
 const meterBeatMs=()=>60000/recordBpm*(4/recordMeter.denominator);
 const meterCount=()=>Math.max(1,recordMeter.numerator);
 const bpmValue=()=>Math.max(40,Math.min(240,Math.round(Number(bpmInput.value)||100)));
 const recSeconds=sec=>{const s=Math.floor(Math.max(0,sec)),t=String(s%60).padStart(2,'0'),d=Math.floor((Math.max(0,sec)-s)*10);return Math.floor(s/60).toString().padStart(2,'0')+':'+t+'.'+d;};
 function recPosition(){return recState==='recording'?Math.max(0,(performance.now()-recordOrigin)/1000):recordPauseAt;}
 function recMetronome(when,accent){
  // Short dry two-tone click, separate from the recorded MIDI and piano samples.
  // Schedule on AudioContext clock; works for count-in, recording and listening back.
  if(!ctx||ctx.state!=='running')return;
  try {
   const t=Math.max(ctx.currentTime+.006,ctx.currentTime+(when-performance.now())/1000);
   const osc=ctx.createOscillator(),env=ctx.createGain(),eq=ctx.createBiquadFilter();
   osc.type='triangle';osc.frequency.setValueAtTime(accent?1240:830,t);
   osc.frequency.exponentialRampToValueAtTime(accent?610:470,t+.045);
   eq.type='highpass';eq.frequency.value=210;
   const loud=Math.min(.64,(accent?.43:.29)*clickVolume/150);
   env.gain.setValueAtTime(.0001,t);
   env.gain.exponentialRampToValueAtTime(loud,t+.003);
   env.gain.exponentialRampToValueAtTime(.0001,t+.066);
   osc.connect(eq);eq.connect(env);env.connect(ctx.destination);
   osc.start(t);osc.stop(t+.075);
   osc.onended=()=>{try{osc.disconnect();eq.disconnect();env.disconnect();}catch(_){}};
  }catch(err){console.warn('Metronom audio belum siap',err)}
 }
 function setRecUI(){
  recording=(recState==='recording');
  recordBtn.textContent=recState==='idle'?'● Rekam':recState==='countin'?'■ Batal / Selesai':'■ Selesai';
  recordBtn.classList.toggle('is-recording',recState!=='idle');
  pauseBtn.disabled=recState!=='recording';bpmInput.disabled=recState!=='idle';meterInput.disabled=recState!=='idle';
  punchPanel.hidden=recState!=='paused';
  const hasNotes=recordNotes.length>0;
  exportBtn.disabled=!hasNotes||recState==='recording'||recState==='countin';
  rollBtn.disabled=!hasNotes||recState==='recording'||recState==='countin';
  clockEl.textContent=recState==='countin'?'Masuk '+Math.min(meterCount(),Math.max(1,Math.ceil((recordStartPerf-performance.now())/meterBeatMs()))):recSeconds(recPosition());
  previewPlayBtn.textContent=preview.playing?'■ Hentikan':'▶ Dengar rekaman';
  previewPlayBtn.classList.toggle('is-playing',preview.playing);
  previewPlayBtn.disabled=recState!=='paused'||(!recordNotes.length&&!recordHeld.size);
  previewBackBtn.disabled=recState!=='paused';
 }
 // The MIDI note preview uses the exact same Concert Grand samples as live playing.
 // It runs only during Jeda, entirely separate from the low-latency MIDI callback.
 function previewPosition(){
  if(!preview.playing)return recordPauseAt;
  const elapsed=preview.route==='external'?Math.max(0,(performance.now()-preview.startPerf)/1000):ctx?Math.max(0,ctx.currentTime-preview.startCtx):0;
  return Math.min(recordDuration,preview.origin+elapsed);
 }
 function showPreviewPosition(sec){
  const val=Math.max(0,Math.min(recordDuration,Number(sec)||0));
  recordPauseAt=val;
  punchRange.value=String(Number(val.toFixed(1)));
  punchSec.value=String(Number(val.toFixed(1)));
  previewNow.textContent=recSeconds(val);
  previewTotal.textContent=recSeconds(recordDuration);
  clockEl.textContent=recSeconds(val);
 }
 function endPreviewVoice(voice){
  if(!ctx||!voice||voice.done)return;
  voice.done=true;
  try{const t=ctx.currentTime;voice.gain.gain.cancelScheduledValues(t);voice.gain.gain.setTargetAtTime(.0001,t,.01);voice.source.stop(t+.055);}catch(_){}
 }
 function stopPreview(keepCursor=true){
  if(preview.playing&&keepCursor)recordPauseAt=previewPosition();
  preview.playing=false;
  if(preview.timer){clearInterval(preview.timer);preview.timer=0;}
  for(const voice of preview.voices)endPreviewVoice(voice);
  preview.voices.clear();
  // Cancel future MIDI messages, then release all preview notes and pedal.
  // This affects preview playback only; the source recording is untouched.
  if(preview.port){
   try{preview.port.clear?.();}catch(_){}
   externalSilence(preview.port);
  }
  preview.port=null;preview.notes=[];preview.events=[];preview.index=0;
  if(recState==='paused'){
   showPreviewPosition(recordPauseAt);
   if(keepCursor)hint.textContent='Playback berhenti di '+recSeconds(recordPauseAt)+'. Tekan Rekam dari sini, atau mundur 3 detik untuk mendengar lagi.';
  }
  setRecUI();
 }
 function previewNote(n,startTime){
  if(!ctx||!destination||!bridge()?.getSample)return;
  const sample=bridge().getSample(n.midi);if(!sample?.buffer)return;
  try{
   const begin=Math.max(startTime,ctx.currentTime+.003),dur=Math.max(.03,Math.min(25,n.duration)),rate=Math.pow(2,(n.midi-sample.base)/12);
   const voice={gain:ctx.createGain(),source:ctx.createBufferSource(),done:false};
   voice.source.buffer=sample.buffer;voice.source.playbackRate.value=rate;
   const vel=Math.max(1,Math.min(127,n.velocity||90))/127,amp=.032+Math.pow(vel,1.36)*.34;
   voice.gain.gain.setValueAtTime(.0001,begin);
   voice.gain.gain.linearRampToValueAtTime(amp,begin+.004);
   const release=begin+dur;
   voice.gain.gain.setValueAtTime(amp,release);
   voice.gain.gain.exponentialRampToValueAtTime(.0001,release+.15);
   voice.source.connect(voice.gain);voice.gain.connect(destination);
   voice.source.onended=()=>{preview.voices.delete(voice);try{voice.source.disconnect();voice.gain.disconnect();}catch(_){}};
   preview.voices.add(voice);voice.source.start(begin);voice.source.stop(release+.2);
  }catch(err){console.warn('KULIKIN preview not gagal',err);}
 }
 function makeExternalPreviewEvents(from){
  const ev=[],activePedal=new Map();
  const pedals=recordEvents.filter(e=>(e.bytes?.[0]&0xf0)===0xb0&&e.bytes[1]===64).sort((a,b)=>a.sec-b.sec);
  for(const event of pedals){
   const channel=event.bytes[0]&15;
   if(event.sec<from)activePedal.set(channel,event.bytes[2]>=64);
   else if(event.sec<=recordDuration)ev.push({sec:event.sec,priority:0,bytes:event.bytes.slice()});
  }
  for(const [channel,down] of activePedal){if(down)ev.push({sec:from,priority:0,bytes:[0xb0|channel,64,127]});}
  for(const n of recordNotes){
   const end=n.start+Math.max(.025,n.duration);
   if(end<=from||n.start>=recordDuration)continue;
   const channel=Number(n.channel)||0,pitch=n.midi,vel=Math.max(1,Math.min(127,Math.round(n.velocity||90)));
   ev.push({sec:Math.max(from,n.start),priority:2,bytes:[0x90|channel,pitch,vel]});
   ev.push({sec:Math.max(from+.015,Math.min(recordDuration,end)),priority:1,bytes:[0x80|channel,pitch,0]});
  }
  ev.sort((a,b)=>a.sec-b.sec||a.priority-b.priority);
  return ev;
 }
 function tickPreview(){
  if(!preview.playing||recState!=='paused')return;
  const now=previewPosition();
  if(previewClickInput?.checked && ctx?.state==='running'){
   const beatSec=meterBeatMs()/1000;
   for(let i=0;preview.nextClickIndex<20000&&i<12;i++){
    const sec=preview.nextClickIndex*beatSec;
    if(sec>recordDuration+.005||sec>now+.115)break;
    preview.nextClickIndex++;
    if(sec>=now-.065){const when=performance.now()+Math.max(0,(sec-now)*1000);recMetronome(when,(preview.nextClickIndex-1)%meterCount()===0);}
   }
  }
  // EZkeys preview uses the virtual MIDI cable. Chrome's audio device does not
  // need to be available (important with ASIO interfaces in exclusive mode).
  if(preview.route==='external'){
   const port=preview.port;
   if(!port){stopPreview(true);hint.textContent='Output EZkeys terputus. Pilih kembali port MIDI.';return;}
   while(preview.index<preview.events.length){
    const event=preview.events[preview.index];
    if(event.sec>now+.09)break;
    preview.index++;
    const at=preview.startPerf+(event.sec-preview.origin)*1000;
    try{port.send(event.bytes,Math.max(performance.now(),at));}catch(err){console.warn('Preview EZkeys gagal',err);stopPreview(true);return;}
   }
  }else{
   // A short audio-clock horizon keeps repeated notes and chords in time.
   while(preview.index<preview.notes.length){
    const n=preview.notes[preview.index];
    if(n.start>now+.12)break;
    preview.index++;
    const sec=Math.max(n.start,preview.origin),time=preview.startCtx+(sec-preview.origin);
    if(n.start+n.duration<=preview.origin)continue;
    const duration=n.start<preview.origin?Math.max(.03,n.start+n.duration-preview.origin):n.duration;
    previewNote({...n,duration},time);
   }
  }
  showPreviewPosition(now);
  if(now>=recordDuration-.015){stopPreview(false);showPreviewPosition(recordDuration);hint.textContent='Sudah terdengar sampai akhir. Geser ke bagian yang ingin diulang atau tekan Dengar rekaman lagi.';}
 }
 async function startPreview(){
  if(recState!=='paused')return;
  if(preview.playing){stopPreview(true);return;}
  if(!recordNotes.length){hint.textContent='Belum ada nada yang direkam untuk didengar.';return;}
  const route='internal';
  if(route==='external'&&!externalOutput){hint.textContent='Pilih output MIDI virtual KULIKIN EZkeys dahulu.';return;}
  if(route==='internal'){
   if(!ctx||!destination){hint.textContent='Aktifkan output Concert Grand piano terlebih dahulu.';return;}
   try{const ready=await bridge()?.prepare?.();if(!ready?.ok)throw Error(ready?.reason||'Sampel belum siap');if(ctx.state!=='running')await ctx.resume();}catch(err){hint.textContent='Audio belum siap: '+(err?.message||err)+'. Tutup EZkeys bila audio interface tidak bisa dipakai bersama.';return;}
   if(recState!=='paused')return;
   if(ctx.state!=='running'){hint.textContent='Audio browser belum aktif. Coba Tes suara di Piano Studio.';return;}
  }
  if(recordPauseAt>=recordDuration-.02)showPreviewPosition(0);
  // During playback only, make the audible note last until sustain-pedal release.
  // The actual recorded MIDI note-off events remain unchanged.
  const pedals=recordEvents.filter(e=>(e.bytes?.[0]&0xF0)===0xB0&&e.bytes[1]===64).sort((a,b)=>a.sec-b.sec);
  preview.notes=recordNotes.map(n=>{
   const channel=n.channel||0,keyEnd=n.start+n.duration;
   let held=false;
   for(const e of pedals){if(e.sec>keyEnd+.001)break;if((e.bytes[0]&15)===channel)held=e.bytes[2]>=64;}
   if(!held)return n;
   const release=pedals.find(e=>e.sec>=keyEnd&&((e.bytes[0]&15)===channel)&&e.bytes[2]<64);
   return {...n,duration:Math.max(n.duration,Math.min(recordDuration,release?.sec??recordDuration)-n.start)};
  }).sort((a,b)=>a.start-b.start);
  preview.route=route;preview.port=null;
  preview.nextClickIndex=Math.max(0,Math.ceil((recordPauseAt-.0001)/(meterBeatMs()/1000))); 
  preview.origin=recordPauseAt;preview.startPerf=performance.now()+30;
  preview.startCtx=route==='internal'?ctx.currentTime+.03:0;
  if(route==='external'){
   preview.events=makeExternalPreviewEvents(preview.origin);preview.index=0;
  }else{
   preview.index=preview.notes.findIndex(n=>n.start+n.duration>preview.origin-.001);
   if(preview.index<0)preview.index=preview.notes.length;
  }
  preview.playing=true;
  preview.timer=setInterval(tickPreview,25);
  setRecUI();tickPreview();
  hint.textContent='Dengar rekaman pakai Concert Grand. Ketukan bisa dimatikan dari pilihan di samping tombol Dengar.';
 }
 function flushRecording(sec){
  for(const [key,n] of recordHeld){recordNotes.push({...n,duration:Math.max(.025,sec-n.start)});recordHeld.delete(key);}
  recordDuration=Math.max(recordDuration,sec);
 }
 function trimAt(sec){
  recordNotes=recordNotes.filter(n=>n.start<sec-.0001).map(n=>({...n,duration:Math.max(.025,Math.min(n.duration,sec-n.start))}));
  // Preserve pedal events before the punch point; note-on/off data is regenerated from notes at export.
  recordEvents=recordEvents.filter(e=>e.sec<sec-.0001&&(e.bytes[0]&0xF0)===0xB0);
  for(let channel=0;channel<16;channel++){const cc=recordEvents.filter(e=>(e.bytes[0]&0xF0)===0xB0&&(e.bytes[0]&15)===channel&&e.bytes[1]===64).at(-1);
   if(cc&&cc.bytes[2]>=64)recordEvents.push({sec,bytes:[0xB0|channel,64,0]});}
  recordDuration=sec;
 }
 function scheduleRecordClock(){
  if(recState==='countin'&&performance.now()>=recordStartPerf){recState='recording';hint.textContent='Merekam '+recordMeter.numerator+'/'+recordMeter.denominator+' · '+recordBpm+' BPM. Tekan Jeda untuk memperbaiki bagian tertentu.';setRecUI();}
  if(recState==='countin'||recState==='recording'){
   const beatMillis=meterBeatMs(),deadline=performance.now()+100;
   while(recordNextBeatPerf<=deadline){
    if(clickInput.checked)recMetronome(recordNextBeatPerf,recordBeatIndex%meterCount()===0);
    recordBeatIndex++;recordNextBeatPerf+=beatMillis;
    if(recordBeatIndex>50000)break;
   }
  }
  if(recState==='recording')recordDuration=Math.max(recordDuration,recPosition());
  setRecUI();
 }
 function stopRecClock(){if(recordTimer){clearInterval(recordTimer);recordTimer=0;}}
 function beginCountin(fromSec){
  // The main Piano Studio tempo panel shares its count-in preference with MIDI recording.
  const useCountin=document.querySelector('#kulikin-countin')?.checked!==false;
  recState='countin';recordPauseAt=fromSec;
  recordStartPerf=performance.now()+(useCountin?meterBeatMs()*meterCount():0)+75;
  recordOrigin=recordStartPerf-fromSec*1000;
  recordNextBeatPerf=useCountin?recordStartPerf-meterBeatMs()*meterCount():recordStartPerf;
  recordBeatIndex=0;
  stopRecClock();recordTimer=setInterval(scheduleRecordClock,40);
  hint.textContent=useCountin?'Hitung masuk 1 birama ('+recordMeter.numerator+'/'+recordMeter.denominator+'), lalu rekam '+recordBpm+' BPM.':'Rekam dimulai langsung pada '+recordBpm+' BPM.';
  setRecUI();scheduleRecordClock();
 }
 function pauseRecording(){
  if(recState!=='recording')return;
  const sec=recPosition();flushRecording(sec);recordPauseAt=sec;recState='paused';stopRecClock();
  for(let channel=0;channel<16;channel++){if(sustain[channel])recordEvents.push({sec,bytes:[0xB0|channel,64,0]});}
  punchRange.max=String(Math.max(.1,Math.ceil(recordDuration*10)/10));punchSec.max=punchRange.max;
  showPreviewPosition(sec);
  hint.textContent='Jeda pada '+recSeconds(sec)+'. Klik Dengar rekaman, cari bagian yang salah, lalu Rekam dari sini.';
  setRecUI();
 }
 function resumeRecording(){
  if(recState!=='paused')return;
  const sec=Math.max(0,Math.min(recordDuration,Number(punchSec.value)||0));
  stopPreview(false);
  trimAt(sec);recordPauseAt=sec;beginCountin(sec);
 }
 function changePunch(value){
  const val=Math.max(0,Math.min(recordDuration,Number(value)||0));
  const playing=preview.playing;
  if(playing)stopPreview(false);
  showPreviewPosition(val);
  if(playing)startPreview();
 }

 // Forward real-time MIDI to a user-selected Windows virtual port (e.g. loopMIDI).
 // EZkeys itself runs locally; KULIKIN never reads or distributes its samples.
 function availableOutputs(){return access?[...access.outputs.values()].filter(p=>p.state==='connected'):[];}
 function externalSilence(port=externalOutput){if(!port)return;for(let channel=0;channel<16;channel++){
   try{port.send([0xB0|channel,64,0]);port.send([0xB0|channel,123,0]);}catch(_){break;}
 }}
 function renderRoute(){
  if(soundMode)soundMode.value=outputMode;
  if(outBox)outBox.hidden=outputMode!=='external';
  if(volumeArea)volumeArea.hidden=outputMode==='external';
  if(soundText)soundText.textContent=outputMode==='external'?'Sound EZkeys/VST keluar dari Windows · atur volume di EZkeys':'Concert Grand Piano · velocity + sustain';
  if(outHint)outHint.textContent=outputMode==='internal'?'':externalOutput?'MIDI dikirim ke '+(externalOutput.name||'output Windows'):'Buka loopMIDI, buat port, lalu pilih di sini.';
 }
 function refreshOutputs(){
  if(!outSelect)return;
  const remembered=externalOutput?.id||outSelect.value;const ports=availableOutputs();
  outSelect.replaceChildren();
  if(!ports.length){const opt=document.createElement('option');opt.value='';opt.textContent='Belum ada output MIDI';outSelect.append(opt);externalOutput=null;renderRoute();return;}
  for(const port of ports){const opt=document.createElement('option');opt.value=port.id;opt.textContent=port.name||'MIDI Output';outSelect.append(opt);}
  // Prefer a uniquely identifiable virtual cable over arbitrary hardware devices.
  const preferred=ports.find(p=>p.id===remembered)||ports.find(p=>/kulikin|loopmidi/i.test(p.name||''));
  if(externalOutput&&externalOutput!==preferred)externalSilence(externalOutput);
  externalOutput=preferred||null;
  outSelect.value=externalOutput?.id||'';
  renderRoute();
 }
 function setOutputPort(id){if(preview.playing)stopPreview(true);const port=availableOutputs().find(p=>p.id===id)||null;
  if(externalOutput&&externalOutput!==port)externalSilence(externalOutput);
  externalOutput=port;renderRoute();
 }
 async function switchSoundMode(mode){
  const next=mode==='external'?'external':'internal';
  if(next===outputMode)return;
  if(preview.playing)stopPreview(true);
  if(outputMode==='external')externalSilence();
  allNotesOff();outputMode=next;
  try{localStorage.setItem(ROUTE_KEY,outputMode);}catch(_){}
  renderRoute();
  if(outputMode==='external'){
   if(!externalOutput)message('Buat port di loopMIDI dan pilih output MIDI Windows.',true);
   else if(connected)message('MIDI ke EZkeys · '+externalOutput.name);
   hint.textContent='EZkeys aktif: Rekam, Dengar rekaman dan Ketukan ikut memakai jalur MIDI EZkeys.';
   return;
  }
  // Re-arm and resume Chrome's piano after EZkeys mode. Merely switching the
  // select previously left a suspended Web Audio context with silent notes.
  message('Menyiapkan kembali Concert Grand KULIKIN...');
  try{
   const result=await bridge()?.prepare?.();
   if(outputMode!=='internal')return;
   ctx=bridge()?.context?.()||ctx;
   const standard=bridge()?.destination?.();
   if(ctx&&standard)destination=liveDestination(ctx,standard);
   if(!result?.ok||ctx?.state!=='running')throw Error(result?.reason||'Output browser belum aktif');
   message('Concert Grand KULIKIN siap · '+(input?.name||'MIDI'));
   hint.textContent='Suara internal Chrome aktif. Kalau masih diam, periksa output Windows dan pengaturan audio EZkeys/ASIO.';
  }catch(err){if(outputMode==='internal'){message('Grand Piano belum berbunyi: '+(err?.message||'audio tidak siap'),true);hint.textContent='Klik Tes suara di Piano Studio. Periksa Chrome & EZkeys memakai output audio interface yang bisa dipakai bersamaan.';}}
 }
 const active=new Map(),sustain=new Uint8Array(16),visualHeld=new Map();
 const MAX_VOICES=48;
 const gameSubscribers=new Set();
 function message(text,error=false){label.textContent=text;panel.classList.toggle('has-error',error);light.classList.toggle('is-on',connected&&!error);}
 function show(){panel.hidden=false;}
 function bufferLatency(){
  const c=liveCtx||ctx;
  if(!c){latency.textContent='—';return;}
  const secs=reportedLatency(c),ms=Number.isFinite(secs)?Math.round(secs*1000):0;
  latency.textContent=ms>0?'Buffer suara MIDI ≈ '+ms+' ms':'Buffer MIDI tidak dilaporkan';
  latency.title='Buffer Web Audio + output Windows (perkiraan, bukan latency total USB MIDI ke speaker). '+(ms>35?'Buffer tinggi. Coba kurangi buffer audio interface, tutup EZkeys dan pastikan output Chrome memakai audio interface.':'');
  latency.classList.toggle('midi-live-latency-high',ms>35);
  if(ms>45&&hint){hint.textContent='Buffer audio '+ms+' ms masih tinggi di Windows/Chrome. Tutup EZkeys, pilih audio interface sebagai output Windows, gunakan driver shared/WASAPI dan hindari Bluetooth.';}
 }
 function updateVisual(){
  visualFrame=0;
  const keys=$('#piano');if(!keys)return;
  keys.querySelectorAll('.midi-live-pressed').forEach(b=>b.classList.remove('midi-live-pressed'));
  visualHeld.forEach((_,midi)=>keys.querySelector('[data-midi="'+midi+'"]')?.classList.add('midi-live-pressed'));
 }
 function mark(midi,on){if(on)visualHeld.set(midi,true);else visualHeld.delete(midi);if(!visualFrame)visualFrame=requestAnimationFrame(updateVisual);}
 function midiTime(){return performance.now();}
 function finishVoice(voice,fast=false){
  if(!voice||voice.released)return;
  voice.released=true;
  const clock=voice.context||liveCtx||ctx;
  const t=clock.currentTime,env=voice.gain.gain;
  try{
   env.cancelScheduledValues(t);
   env.setValueAtTime(Math.max(.0001,Math.min(.95,voice.amp)),t);
   env.exponentialRampToValueAtTime(.0001,t+(fast?.018:.15));
   voice.source.stop(t+(fast?.035:.19));
  }catch(_){/* source already ended */}
 }
 function allNotesOff(fast=true){
  for(const voice of active.values())finishVoice(voice,fast);
  active.clear();sustain.fill(0);visualHeld.clear();
  if(!visualFrame)visualFrame=requestAnimationFrame(updateVisual);
 }
 function startVoice(channel,midi,velocity){
  const soundClock=liveCtx||ctx;
  if(!soundClock||!bridge()?.isEnabled())return;
  if(soundClock.state==='suspended'){
   // A tab/device wake-up may suspend Web Audio. Recover rather than
   // silently swallowing the next key press; normal playing is already warm.
   soundClock.resume().then(()=>{if(connected)startVoice(channel,midi,velocity);}).catch(()=>{});
   return;
  }
  if(soundClock.state!=='running')return;
  const sample=bridge().getSample(midi);
  if(!sample||!sample.buffer){message('Sampel piano belum siap. Tunggu indikator siap.',true);return;}
  const key=channel+':'+midi,prev=active.get(key);
  if(prev){finishVoice(prev,true);active.delete(key);}
  if(active.size>=MAX_VOICES){
   const oldest=active.keys().next().value;
   finishVoice(active.get(oldest),true);active.delete(oldest);
  }
  const t=soundClock.currentTime,source=soundClock.createBufferSource(),gain=soundClock.createGain();
  source.buffer=sample.buffer;source.playbackRate.value=Math.pow(2,(midi-sample.base)/12);
  const vel=Math.max(1,Math.min(127,velocity))/127;
  const amp=.032+Math.pow(vel,1.36)*.34;
  const voice={source,gain,amp,released:false,key,context:soundClock};
  gain.gain.setValueAtTime(.0001,t);
  // Shorter attack makes fast repeated keys feel more immediate.
  gain.gain.linearRampToValueAtTime(amp,t+.001);
  source.connect(gain);gain.connect(destination);
  source.onended=()=>{
   if(active.get(key)===voice)active.delete(key);
   try{source.disconnect();gain.disconnect();}catch(_){}
  };
  // No extra scheduling lead time: start on the audio clock immediately.
  source.start(t);
  active.set(key,voice);
  mark(midi,true);
 }
 function endVoice(channel,midi){
  const key=channel+':'+midi,voice=active.get(key);
  if(voice){
   if(sustain[channel]){voice.keyReleased=true;}
   else{finishVoice(voice);active.delete(key);}
  }
  mark(midi,false);
 }
 function pedal(channel,value){
  const down=value>=64;
  if(!down&&sustain[channel]){
   for(const [key,voice] of active){
    if(key.startsWith(channel+':')&&voice.keyReleased){finishVoice(voice);active.delete(key);}
   }
  }
  sustain[channel]=down?1:0;
 }
 function recordEvent(command,channel,data1,data2){
  if(recState!=='recording')return;
  const sec=Math.max(0,(midiTime()-recordOrigin)/1000);
  recordEvents.push({sec,bytes:[command|channel,data1,data2]});
  const key=channel+':'+data1;
  if(command===0x90&&data2>0){
   const previous=recordHeld.get(key);
   if(previous){previous.duration=Math.max(.025,sec-previous.start);recordNotes.push(previous);}
   recordHeld.set(key,{midi:data1,start:sec,duration:0,velocity:data2,channel});
  }else if(command===0x80||(command===0x90&&data2===0)){
   const note=recordHeld.get(key);
   if(note){note.duration=Math.max(.025,sec-note.start);recordNotes.push(note);recordHeld.delete(key);}
  }
 }
 function onMidiMessage(event){
  if(!connected||!ctx)return;
  const d=event.data;if(!d||d.length<2)return;
  const status=d[0],command=status&0xF0,channel=status&0x0F,midi=d[1],value=d[2]||0;
  // Audio is fired (locally or through a virtual MIDI port) before any scoring or rendering.
  if(outputMode==='external'){
   if(externalOutput){try{externalOutput.send(Array.from(d));}catch(err){console.warn('EZkeys MIDI output',err);}}
   if(command===0x90&&value>0)mark(midi,true);
   else if(command===0x80||(command===0x90&&value===0))mark(midi,false);
  }else{
   if(command===0x90&&value>0)startVoice(channel,midi,value);
   else if(command===0x80||(command===0x90&&value===0))endVoice(channel,midi);
   else if(command===0xB0){if(midi===64)pedal(channel,value);else if(midi===120||midi===123)allNotesOff();}
  }
  if(command===0x90&&value>0)recordEvent(0x90,channel,midi,value);
  else if(command===0x80||(command===0x90&&value===0))recordEvent(0x80,channel,midi,0);
  else if(command===0xB0&&midi===64)recordEvent(0xB0,channel,64,value);
  if(outputMode==='external'&&command===0xB0&&(midi===120||midi===123)){
   visualHeld.clear();if(!visualFrame)visualFrame=requestAnimationFrame(updateVisual);
  }
  // IMPORTANT: schedule the sound first; score/render only after source.start().
  // This keeps the game UI out of the low-latency audio-critical path.
  if(gameSubscribers.size&&(command===0x90||command===0x80)){
   const pressed=command===0x90&&value>0;
   const received=Number(event.receivedTime);
   const timestamp=Number.isFinite(received)&&received>0&&Math.abs(performance.now()-received)<2000?received:performance.now();
   for(const callback of gameSubscribers){try{callback({midi,pressed,velocity:value,channel,timestamp});}catch(err){console.warn('Piano Game input',err);}}
  }
  // Separate presentation-only event: every MIDI note-on gets its own pulse,
  // including rapid retriggers of one key. The sound has already been started.
  if(command===0x90||command===0x80){
   try{window.dispatchEvent(new CustomEvent('kulikin:studio-note',{detail:{midi,on:command===0x90&&value>0,velocity:value}}));}catch(_){}
  }
 }
 function availableInputs(){return access?[...access.inputs.values()].filter(x=>x.state==='connected'):[];}
 function selectDevice(id){
  if(input)input.onmidimessage=null;
  allNotesOff();input=availableInputs().find(x=>x.id===id)||null;
  if(input){input.onmidimessage=onMidiMessage;connected=true;deviceSelect.value=input.id;
   message('Terhubung · '+(input.name||'MIDI Controller'));
   btn.textContent='⌁ MIDI terhubung';btn.classList.add('midi-connected');}
  else{connected=false;message('Controller belum terdeteksi. Cek USB.',true);
   btn.textContent='⌁ Hubungkan MIDI';btn.classList.remove('midi-connected');}
 }
 function refreshDevices(){
  refreshOutputs();
  const remembered=input?.id||deviceSelect.value;
  const devices=availableInputs();deviceSelect.replaceChildren();
  for(const device of devices){const opt=document.createElement('option');opt.value=device.id;opt.textContent=device.name||'MIDI Input';deviceSelect.append(opt);}
  if(!devices.length){
   const opt=document.createElement('option');opt.textContent='Belum ada perangkat';opt.value='';deviceSelect.append(opt);
   selectDevice('');return;
  }
  const best=devices.some(x=>x.id===remembered)?remembered:devices[0].id;
  if(input?.id!==best||!connected)selectDevice(best);else deviceSelect.value=best;
 }
 async function connect(){
  show();
  if(!window.isSecureContext){message('MIDI butuh HTTPS atau localhost.',true);return;}
  if(!navigator.requestMIDIAccess){message('Web MIDI tidak tersedia. Gunakan Chrome/Edge desktop.',true);return;}
  if(!bridge()?.isEnabled()){message('Aktifkan Output Audio Piano Studio dulu.',true);return;}
  btn.disabled=true;message('Menyiapkan Concert Grand Piano...');
  try{
   // Audio unlock must begin inside the user click; permission request also requires gesture.
   const preparePromise=bridge().prepare();
   const midiPromise=navigator.requestMIDIAccess({sysex:false});
   let fastCandidate=null,fastReady=Promise.resolve();
   try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(Ctx){fastCandidate=new Ctx({latencyHint:.005});fastReady=fastCandidate.resume().catch(()=>{});}
   }catch(_){fastCandidate=null;}
   const [result,midiAccess]=await Promise.all([preparePromise,midiPromise,fastReady]);
   if(!result.ok)throw Error(result.reason||'Piano belum siap.');
   ctx=bridge().context();
   const standardDestination=bridge().destination();
   if(!ctx||!standardDestination)throw Error('Audio belum aktif.');
   const normalDelay=reportedLatency(ctx),fastDelay=reportedLatency(fastCandidate);
   const faster=fastCandidate&&fastCandidate.state==='running'&&Number.isFinite(fastDelay)&&
    Number.isFinite(normalDelay)&&fastDelay+.003<normalDelay;
   liveCtx=faster?fastCandidate:ctx;
   if(fastCandidate&&!faster)fastCandidate.close().catch(()=>{});
   destination=liveDestination(liveCtx,faster?liveCtx.destination:standardDestination);
   access=midiAccess;access.onstatechange=refreshDevices;
   refreshDevices();renderRoute();bufferLatency();
   if(connected){
    if(outputMode==='external'){
     hint.textContent='MIDI ke EZkeys lewat output virtual. Rekaman dan metronom juga berbunyi lewat EZkeys; Piano Roll browser tetap terpisah.';
     message(externalOutput?'Output EZkeys aktif · '+(externalOutput.name||'MIDI'):'Port MIDI tujuan belum dipilih.',!externalOutput);
     return;
    }
    hint.textContent='Jalur MIDI live siap. Pedal sustain dan velocity aktif. Audio interface mengikuti output Windows.';
    bufferLatency();
    if(!bridge().premiumReady()){
     message('Terhubung · menunggu sampel Yamaha C5 (piano lokal sudah aktif)');
     window.KULIKIN_CONCERT?.load(ctx).then(ok=>{
      if(connected)message(ok?'Concert Grand Yamaha C5 siap · '+(input?.name||'MIDI'):'Piano lokal siap · '+(input?.name||'MIDI'));
     }).catch(()=>{});
    }else message('Concert Grand Yamaha C5 siap · '+(input?.name||'MIDI'));
   }
  }catch(err){connected=false;message('Koneksi gagal: '+(err?.message||String(err)),true);}
  finally{btn.disabled=false;}
 }
 function stopRecording(){
  if(preview.playing)stopPreview(false);
  if(recState==='idle')return;
  if(recState==='recording'){const sec=recPosition();flushRecording(sec);recordPauseAt=sec;}
  if(recState==='countin')recordPauseAt=Math.max(recordPauseAt,recordDuration);
  stopRecClock();recState='idle';setRecUI();
  hint.textContent=recordNotes.length+' not tersimpan · '+recSeconds(recordDuration)+' · '+recordMeter.numerator+'/'+recordMeter.denominator+' · '+recordBpm+' BPM.';
 }
 function toggleRecording(){
  if(recState!=='idle'){stopRecording();return;}
  if(!connected){message('Hubungkan controller sebelum merekam.',true);return;}
  try{if(ctx?.state==='suspended')ctx.resume().catch(()=>{});}catch(_){}
  recordBpm=bpmValue();bpmInput.value=String(recordBpm);recordMeter=meterValue();
  try{localStorage.setItem(bpmKey,String(recordBpm));localStorage.setItem(meterKey,recordMeter.numerator+'/'+recordMeter.denominator);}catch(_){}
  if(preview.playing)stopPreview(false);
  recordEvents=[];recordNotes=[];recordHeld.clear();recordDuration=0;recordPauseAt=0;
  beginCountin(0);
 }
 function varLen(n){const a=[n&127];while((n>>=7)>0)a.unshift((n&127)|128);return a;}
 function u32(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];}
 function exportMidi(){
  if(recState!=='idle')stopRecording();if(!recordNotes.length)return;
  const ppq=480,bpm=Math.max(40,Math.min(240,recordBpm)),ticksPerSecond=ppq*bpm/60;
  const denomPow=Math.round(Math.log2(recordMeter.denominator)),clocksPerClick=24*4/recordMeter.denominator;
  const us=Math.round(60000000/bpm),ev=[{t:0,priority:0,bytes:[0xff,0x51,3,(us>>16)&255,(us>>8)&255,us&255]},{t:0,priority:0,bytes:[0xff,0x58,4,recordMeter.numerator,denomPow,clocksPerClick,8]}];
  for(const note of recordNotes){
   const channel=note.channel||0,start=Math.max(0,Math.round(note.start*ticksPerSecond));
   const finish=Math.max(start+1,Math.round((note.start+note.duration)*ticksPerSecond));
   ev.push({t:start,priority:2,bytes:[0x90|channel,note.midi,note.velocity||90]});
   ev.push({t:finish,priority:1,bytes:[0x80|channel,note.midi,0]});
  }
  for(const event of recordEvents){if((event.bytes[0]&0xf0)===0xb0)ev.push({t:Math.round(event.sec*ticksPerSecond),priority:0,bytes:event.bytes});}
  ev.sort((a,b)=>a.t-b.t||a.priority-b.priority);
  const track=[];let prev=0;for(const event of ev){track.push(...varLen(Math.max(0,event.t-prev)),...event.bytes);prev=event.t;}
  track.push(0,0xff,0x2f,0);
  const header=[...('MThd').split('').map(c=>c.charCodeAt(0)),...u32(6),0,0,0,1,ppq>>8,ppq&255];
  const trackHeader=[...('MTrk').split('').map(c=>c.charCodeAt(0)),...u32(track.length)];
  const file=new Blob([new Uint8Array([...header,...trackHeader,...track])],{type:'audio/midi'});
  const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='KULIKIN_Rekaman_'+bpm+'BPM.mid';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);
 }
 function disconnect(){
  if(preview.playing)stopPreview(false);
  if(recState!=='idle')stopRecording();externalSilence();allNotesOff();
  if(liveCtx&&liveCtx!==ctx)liveCtx.close().catch(()=>{});
  liveCtx=null;liveBus=null;liveBusCtx=null;destination=null;
  if(input)input.onmidimessage=null;input=null;connected=false;
  if(access)access.onstatechange=null;access=null;
  btn.classList.remove('midi-connected');btn.textContent='⌁ Hubungkan MIDI';
  panel.hidden=true;
 }
 renderRoute();
 soundMode?.addEventListener('change',()=>switchSoundMode('internal'));
 outSelect?.addEventListener('change',()=>setOutputPort(outSelect.value));
 btn.addEventListener('click',()=>{if(connected)show();else connect();});
 deviceSelect.addEventListener('change',()=>selectDevice(deviceSelect.value));
 setRecUI();
 $('#midi-live-record').addEventListener('click',toggleRecording);
 pauseBtn.addEventListener('click',pauseRecording);
 resumeBtn.addEventListener('click',resumeRecording);
 previewPlayBtn.addEventListener('click',startPreview);
 previewBackBtn.addEventListener('click',()=>{if(recState==='paused')changePunch(Math.max(0,previewPosition()-3));});
 punchRange.addEventListener('input',()=>changePunch(punchRange.value));
 punchSec.addEventListener('input',()=>changePunch(punchSec.value));
 bpmInput.addEventListener('change',()=>{if(recState==='idle'){recordBpm=bpmValue();bpmInput.value=String(recordBpm);try{localStorage.setItem(bpmKey,String(recordBpm));}catch(_){}}});
 meterInput.addEventListener('change',()=>{if(recState==='idle'){recordMeter=meterValue();try{localStorage.setItem(meterKey,meterInput.value);}catch(_){ }hint.textContent='Birama '+meterInput.value+' siap, tempo '+recordBpm+' BPM.';}});
 $('#midi-live-export').addEventListener('click',exportMidi);
 $('#midi-live-to-roll').addEventListener('click',()=>{
  if(recState!=='idle')stopRecording();
  if(!window.KULIKIN_LIVE_TO_ROLL?.(recordNotes,{bpm:recordBpm,meter:recordMeter}))message('Belum ada not untuk Piano Roll.',true);
 });
 $('#midi-live-panic').addEventListener('click',()=>{externalSilence();allNotesOff();hint.textContent='Semua suara dihentikan.';});
 $('#midi-live-disconnect').addEventListener('click',disconnect);
 window.addEventListener('pagehide',()=>{stopPreview(false);stopRecClock();externalSilence();allNotesOff();if(input)input.onmidimessage=null;});
 // Useful for automated testing with an injected Web MIDI device (not part of the public UI).
 window.KULIKIN_MIDI_LIVE_API={
  get connected(){return connected;},get deviceName(){return input?.name||'';},
  connect:async()=>{if(connected)return true;await connect();return connected;},
  subscribe:(handler)=>{if(typeof handler!=='function')return ()=>{};gameSubscribers.add(handler);return ()=>gameSubscribers.delete(handler);}
 };
 window.KULIKIN_MIDI_LIVE_DEBUG={get connected(){return connected;},get activeVoices(){return active.size;},get recordedNotes(){return recordNotes.length;},get recording(){return recState==='recording';},get recordState(){return recState;},get recordDuration(){return recordDuration;},get recordBpm(){return recordBpm;},get recordMeter(){return {...recordMeter};},get previewPlaying(){return preview.playing;},get previewPosition(){return previewPosition();},get notes(){return recordNotes.map(n=>({...n}));},get volumePercent(){return liveVolume;},get dedicatedBus(){return Boolean(liveBus);},get liveLatencyMS(){return Math.round(reportedLatency(liveCtx||ctx)*1000)||0;},get studioLatencyMS(){return Math.round(reportedLatency(ctx)*1000)||0;},get independentContext(){return Boolean(liveCtx&&liveCtx!==ctx);},get soundMode(){return outputMode;},get outputName(){return externalOutput?.name||'';}};
})();

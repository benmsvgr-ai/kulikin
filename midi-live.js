/* KULIKIN USB MIDI LIVE v2.7.1. Web MIDI => sample voices; no backend or polling.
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
 const bridge=()=>window.KULIKIN_LIVE_AUDIO;
 let access=null,input=null,ctx=null,destination=null,connected=false;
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
  // Use a *separate* MIDI mix, so increasing this volume does not change
  // Piano Roll, Bank Lick, and the app's other sound levels.
  if(!context?.destination||!context.createDynamicsCompressor)return standardDestination;
  try {
   const boost=context.createGain();
   const limiter=context.createDynamicsCompressor();
   const output=context.createGain();
   boost.gain.value=liveVolume/100;
   limiter.threshold.value=-13;
   limiter.knee.value=8;
   limiter.ratio.value=12;
   limiter.attack.value=.003;
   limiter.release.value=.18;
   output.gain.value=.94;
   boost.connect(limiter);limiter.connect(output);output.connect(context.destination);
   liveBus=boost;liveBusCtx=context;
   return boost;
  }catch(err){console.warn('MIDI live dedicated audio output unavailable; using original path.',err);return standardDestination;}
 }
 renderVolume();
 volumeSlider?.addEventListener('input',()=>setLiveVolume(volumeSlider.value));
 let visualFrame=0, recording=false,recordStarted=0,recordEvents=[],recordNotes=[],recordHeld=new Map();
 const active=new Map(),sustain=new Uint8Array(16),visualHeld=new Map();
 const MAX_VOICES=48;
 const gameSubscribers=new Set();
 function message(text,error=false){label.textContent=text;panel.classList.toggle('has-error',error);light.classList.toggle('is-on',connected&&!error);}
 function show(){panel.hidden=false;}
 function bufferLatency(){
  if(!ctx){latency.textContent='—';return;}
  const b=Number(ctx.baseLatency),o=Number(ctx.outputLatency);
  const ms=Math.round(((Number.isFinite(b)?b:0)+(Number.isFinite(o)?o:0))*1000);
  latency.textContent=ms>0?'Buffer audio ≈ '+ms+' ms':'Buffer audio tidak dilaporkan';
  latency.title='Perkiraan buffer Web Audio, BUKAN delay total dari tuts sampai speaker.';
 }
 function updateVisual(){
  visualFrame=0;
  const keys=$('#piano');if(!keys)return;
  keys.querySelectorAll('.midi-live-pressed').forEach(b=>b.classList.remove('midi-live-pressed'));
  visualHeld.forEach((_,midi)=>keys.querySelector('[data-midi="'+midi+'"]').classList.add('midi-live-pressed'));
 }
 function mark(midi,on){if(on)visualHeld.set(midi,true);else visualHeld.delete(midi);if(!visualFrame)visualFrame=requestAnimationFrame(updateVisual);}
 function midiTime(){return performance.now();}
 function finishVoice(voice,fast=false){
  if(!voice||voice.released)return;
  voice.released=true;
  const t=ctx.currentTime,env=voice.gain.gain;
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
  if(!ctx||ctx.state!=='running'||!bridge()?.isEnabled())return;
  const sample=bridge().getSample(midi);
  if(!sample||!sample.buffer){message('Sampel piano belum siap. Tunggu indikator siap.',true);return;}
  const key=channel+':'+midi,prev=active.get(key);
  if(prev){finishVoice(prev,true);active.delete(key);}
  if(active.size>=MAX_VOICES){
   const oldest=active.keys().next().value;
   finishVoice(active.get(oldest),true);active.delete(oldest);
  }
  const t=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=sample.buffer;source.playbackRate.value=Math.pow(2,(midi-sample.base)/12);
  const vel=Math.max(1,Math.min(127,velocity))/127;
  const amp=.032+Math.pow(vel,1.36)*.34;
  const voice={source,gain,amp,released:false,key};
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.linearRampToValueAtTime(amp,t+.0035);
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
  if(!recording)return;
  const sec=Math.max(0,(midiTime()-recordStarted)/1000);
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
  if(command===0x90&&value>0){
   startVoice(channel,midi,value);
   recordEvent(0x90,channel,midi,value);
  }else if(command===0x80||(command===0x90&&value===0)){
   endVoice(channel,midi);
   recordEvent(0x80,channel,midi,0);
  }else if(command===0xB0){
   if(midi===64){pedal(channel,value);recordEvent(0xB0,channel,64,value);}
   else if(midi===123||midi===120)allNotesOff();
  }
  // IMPORTANT: schedule the sound first; score/render only after source.start().
  // This keeps the game UI out of the low-latency audio-critical path.
  if(gameSubscribers.size&&(command===0x90||command===0x80)){
   const pressed=command===0x90&&value>0;
   const received=Number(event.receivedTime);
   const timestamp=Number.isFinite(received)&&received>0&&Math.abs(performance.now()-received)<2000?received:performance.now();
   for(const callback of gameSubscribers){try{callback({midi,pressed,velocity:value,channel,timestamp});}catch(err){console.warn('Piano Game input',err);}}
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
   const [result,midiAccess]=await Promise.all([preparePromise,midiPromise]);
   if(!result.ok)throw Error(result.reason||'Piano belum siap.');
   ctx=bridge().context();
   const standardDestination=bridge().destination();
   if(!ctx||!standardDestination)throw Error('Audio belum aktif.');
   destination=liveDestination(ctx,standardDestination);
   access=midiAccess;access.onstatechange=refreshDevices;
   refreshDevices();bufferLatency();
   if(connected){
    hint.textContent='Volume MIDI Live terpisah dari Piano Roll. Pedal sustain (CC64) & velocity aktif. Audio interface mengikuti output Windows.';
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
  if(!recording)return;
  const sec=Math.max(0,(midiTime()-recordStarted)/1000);
  recordHeld.forEach(n=>{n.duration=Math.max(.025,sec-n.start);recordNotes.push(n);recordEvents.push({sec,bytes:[0x80|n.channel,n.midi,0]});});recordHeld.clear();
  recording=false;recordBtn.textContent='● Rekam';recordBtn.classList.remove('is-recording');
  exportBtn.disabled=recordEvents.length===0;rollBtn.disabled=recordNotes.length===0;
  hint.textContent=recordNotes.length+' not tersimpan. Bisa dikirim ke Piano Roll atau unduh MIDI.';
 }
 function toggleRecording(){
  if(recording){stopRecording();return;}
  if(!connected){message('Hubungkan controller sebelum merekam.',true);return;}
  recording=true;recordStarted=midiTime();recordEvents=[];recordNotes=[];recordHeld.clear();
  exportBtn.disabled=true;rollBtn.disabled=true;
  recordBtn.textContent='■ Selesai';recordBtn.classList.add('is-recording');
  hint.textContent='Merekam permainan asli tanpa quantize. Tekan Selesai untuk menyimpan.';
 }
 function varLen(n){const a=[n&127];while((n>>=7)>0)a.unshift((n&127)|128);return a;}
 function u32(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];}
 function exportMidi(){
  if(recording)stopRecording();if(!recordEvents.length)return;
  const ppq=480,ticksPerSecond=960;
  const ev=[{t:0,priority:0,bytes:[0xff,0x51,3,0x07,0xA1,0x20]}];
  for(const item of recordEvents){
   ev.push({t:Math.round(item.sec*ticksPerSecond),priority:(item.bytes[0]&0xF0)===0x80?0:1,bytes:item.bytes});
  }
  const endTick=Math.max(...ev.map(e=>e.t));
  // Prevent hanging notes when a recording is stopped with a key still held.
  for(const note of recordHeld.values())ev.push({t:endTick,priority:0,bytes:[0x80|note.channel,note.midi,0]});
  ev.sort((a,b)=>a.t-b.t||a.priority-b.priority);
  const track=[];let prev=0;
  for(const event of ev){track.push(...varLen(Math.max(0,event.t-prev)),...event.bytes);prev=event.t;}
  track.push(0,0xff,0x2f,0);
  const header=[...('MThd').split('').map(c=>c.charCodeAt(0)),...u32(6),0,0,0,1,ppq>>8,ppq&255];
  const trackHeader=[...('MTrk').split('').map(c=>c.charCodeAt(0)),...u32(track.length)];
  const file=new Blob([new Uint8Array([...header,...trackHeader,...track])],{type:'audio/midi'});
  const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='KULIKIN_MIDI_Live.mid';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);
 }
 function disconnect(){
  if(recording)stopRecording();allNotesOff();
  if(input)input.onmidimessage=null;input=null;connected=false;
  if(access)access.onstatechange=null;access=null;
  btn.classList.remove('midi-connected');btn.textContent='⌁ Hubungkan MIDI';
  panel.hidden=true;
 }
 btn.addEventListener('click',()=>{if(connected)show();else connect();});
 deviceSelect.addEventListener('change',()=>selectDevice(deviceSelect.value));
 $('#midi-live-record').addEventListener('click',toggleRecording);
 $('#midi-live-export').addEventListener('click',exportMidi);
 $('#midi-live-to-roll').addEventListener('click',()=>{
  if(recording)stopRecording();
  if(!window.KULIKIN_LIVE_TO_ROLL?.(recordNotes))message('Belum ada not untuk Piano Roll.',true);
 });
 $('#midi-live-panic').addEventListener('click',()=>{allNotesOff();hint.textContent='Semua suara dihentikan.';});
 $('#midi-live-disconnect').addEventListener('click',disconnect);
 window.addEventListener('pagehide',()=>{allNotesOff();if(input)input.onmidimessage=null;});
 // Useful for automated testing with an injected Web MIDI device (not part of the public UI).
 window.KULIKIN_MIDI_LIVE_API={
  get connected(){return connected;},get deviceName(){return input?.name||'';},
  connect:async()=>{if(connected)return true;await connect();return connected;},
  subscribe:(handler)=>{if(typeof handler!=='function')return ()=>{};gameSubscribers.add(handler);return ()=>gameSubscribers.delete(handler);}
 };
 window.KULIKIN_MIDI_LIVE_DEBUG={get connected(){return connected;},get activeVoices(){return active.size;},get recordedNotes(){return recordNotes.length;},get recording(){return recording;},get volumePercent(){return liveVolume;},get dedicatedBus(){return Boolean(liveBus);}};
})();

/* KULIKIN Concert Grand — optional high-quality piano samples with safe offline fallback.
   Original acoustic recording: Salamander Grand Piano V3 (Yamaha C5), Alexander Holm.
   CC BY 3.0, https://github.com/sfzinstruments/SalamanderGrandPiano
   MP3 note mapping from Tonejs/audio/salamander. This module does not use Suno assets. */
(function(){'use strict';
 const BASE='https://tonejs.github.io/audio/salamander/';
 const PRIMARY=[
  [45,'A2'],[48,'C3'],[51,'Ds3'],[54,'Fs3'],[57,'A3'],[60,'C4'],
  [63,'Ds4'],[66,'Fs4'],[69,'A4'],[72,'C5'],[75,'Ds5'],[78,'Fs5'],
  [81,'A5'],[84,'C6'],[87,'Ds6'],[90,'Fs6']
 ];
 const MORE=[
  [21,'A0'],[24,'C1'],[27,'Ds1'],[30,'Fs1'],[33,'A1'],[36,'C2'],[39,'Ds2'],[42,'Fs2'],
  [93,'A6'],[96,'C7'],[99,'Ds7'],[102,'Fs7'],[105,'A7'],[108,'C8']
 ];
 const buffers=new Map();let started=false,ready=false,loading=null;
 async function fetchSample(ctx,entry){
  const [midi,note]=entry,ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),12500);
  try{
   const response=await fetch(BASE+note+'.mp3',{signal:ctrl.signal,mode:'cors',cache:'force-cache'});
   if(!response.ok)throw Error('HTTP '+response.status);
   const bytes=await response.arrayBuffer();
   if(bytes.byteLength<2048)throw Error('Invalid piano sample');
   const sound=await ctx.decodeAudioData(bytes);
   if(sound.duration>.2)buffers.set(midi,sound);
  }finally{clearTimeout(timer)}
 }
 async function batch(ctx,entries){
  // Four at a time keeps first loading light and avoids freezing the browser.
  for(let i=0;i<entries.length;i+=4){
   await Promise.allSettled(entries.slice(i,i+4).map(item=>fetchSample(ctx,item)));
  }
 }
 function load(ctx){
  if(loading)return loading;
  if(!ctx||!window.fetch)return Promise.resolve(false);
  started=true;
  loading=(async()=>{
   await batch(ctx,PRIMARY);
   ready=buffers.size>=8 && [60,69,72].some(k=>buffers.has(k));
   if(ready)batch(ctx,MORE).catch(()=>{}); // Extended 88-key range in background.
   return ready;
  })().catch(()=>false);
  return loading;
 }
 function play({context:ctx,destination,midi,when,duration=.8,volume=.3,releaseSeconds=null}){
  if(!ready||!ctx||!destination||!buffers.size)return false;
  const keys=[...buffers.keys()];
  const target=Math.max(21,Math.min(108,Number(midi)||60));
  const base=keys.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a,keys[0]);
  const buffer=buffers.get(base);
  if(!buffer)return false;
  const rate=Math.pow(2,(target-base)/12),start=Math.max(ctx.currentTime+.002,Number.isFinite(when)?when:ctx.currentTime+.01);
  const src=ctx.createBufferSource();src.buffer=buffer;src.playbackRate.value=rate;
  const env=ctx.createGain();
  const intensity=Math.max(.03,Math.min(.68,Number(volume)||.28));
  const amp=Math.min(.37,Math.max(.035,.28*Math.pow(intensity/.30,.72)));
  const sampleLength=buffer.duration/rate;
  const hold=Math.max(.055,Math.min(Number(duration)||.6,sampleLength-.16));
  const keyUp=start+hold;
  const tail=Number.isFinite(releaseSeconds)?Math.max(.15,Math.min(1.30,releaseSeconds)):Math.max(.15,Math.min(.6,.19+hold*.18));
  const end=Math.min(start+sampleLength-.015,keyUp+tail);
  if(end<=start+.05)return false;
  env.gain.setValueAtTime(.0001,start);
  env.gain.linearRampToValueAtTime(amp,start+.009);
  env.gain.setValueAtTime(amp,Math.min(keyUp,end-.04));
  env.gain.exponentialRampToValueAtTime(.0001,end);
  src.connect(env);env.connect(destination);
  src.onended=()=>{try{src.disconnect();env.disconnect()}catch(_){}};
  src.start(start);src.stop(end+.01);
  return true;
 }
 function getNearestSample(midi){
  if(!ready||!buffers.size)return null;
  const keys=[...buffers.keys()],target=Math.max(21,Math.min(108,Number(midi)||60));
  const base=keys.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a,keys[0]);
  return {buffer:buffers.get(base),base,quality:'concert'};
 }
 window.KULIKIN_CONCERT={load,play,getNearestSample,get ready(){return ready;},get sampleCount(){return buffers.size;},get loading(){return started;}};
})();

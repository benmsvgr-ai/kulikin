/* KULIKIN Concert Hall – original Web Audio room effect.
   Uses the existing legally licensed Salamander Grand Piano samples.
   Gentle stereo early reflections + room tail. No commercial samples or CDN required. */
(function(){ 'use strict';
 const IMPULSES=new WeakMap();
 function impulse(ctx){
  if(IMPULSES.has(ctx))return IMPULSES.get(ctx);
  const sr=ctx.sampleRate, secs=2.55, length=Math.round(sr*secs);
  const ir=ctx.createBuffer(2,length,sr);
  let seed=0x2457;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;}
  const early=[[.029,.22],[.041,.17],[.063,.11],[.091,.07],[.133,.035]];
  for(let channel=0;channel<2;channel++){
   const data=ir.getChannelData(channel),scale=Math.sqrt(44100/sr);
   for(let i=0;i<length;i++){
    const t=i/sr;
    // Naturally dark, exponentially decaying diffuse tail.
    const tail=Math.exp(-4.25*t)*Math.min(1,Math.max(0,(t-.045)/.12));
    const shade=(1-(t/secs)*.46);
    data[i]=(random()*2-1)*.0110*scale*tail*shade;
   }
   for(const [time,level] of early){const pos=Math.floor((time+channel*.0038)*sr);if(pos<length)data[pos]+=level*(channel===0?1:.88);}
  }
  IMPULSES.set(ctx,ir);return ir;
 }
 function create(ctx,destination,opts={}){
  if(!ctx?.createConvolver||!destination)return null;
  const input=ctx.createGain(),dry=ctx.createGain(),pre=ctx.createDelay(.25),
        high=ctx.createBiquadFilter(),conv=ctx.createConvolver(),low=ctx.createBiquadFilter(),
        wet=ctx.createGain(),output=ctx.createGain();
  dry.gain.value=.94;
  pre.delayTime.value=.022;
  high.type='highpass';high.frequency.value=220;high.Q.value=.5;
  low.type='lowpass';low.frequency.value=4900;low.Q.value=.5;
  conv.normalize=false;conv.buffer=impulse(ctx);
  wet.gain.value=opts.preview?.19:.24;
  output.gain.value=1;
  input.connect(dry);dry.connect(output);
  input.connect(pre);pre.connect(high);high.connect(conv);conv.connect(low);low.connect(wet);wet.connect(output);
  output.connect(destination);
  return {input,output,disconnect(){for(const node of [input,dry,pre,high,conv,low,wet,output]){try{node.disconnect()}catch(_){}}}};
 }
 let preview=null,previewCtx=null;
 function previewInput(ctx,destination){
  if(preview?.input&&previewCtx===ctx)return preview.input;
  preview=create(ctx,destination,{preview:true});previewCtx=ctx;
  return preview?.input||destination;
 }
 window.KULIKIN_CONCERT_HALL={create,previewInput};
})();

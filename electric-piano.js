/* KULIKIN Electric Piano — original Rhodes-style tine synthesis.
   No proprietary Rhodes samples or external downloads. Works offline.
   Separate from Grand Piano, Bank Lick, score and transcription. */
(function () {
 'use strict';
 function play({context:ctx,destination,midi,when,duration=.8,volume=.32}) {
  if (!ctx || !destination || !Number.isFinite(Number(midi))) return false;
  const pitch=Math.max(21,Math.min(108,Number(midi)));
  const frequency=440*Math.pow(2,(pitch-69)/12);
  const t=Math.max(ctx.currentTime+.005,Number.isFinite(when)?when:ctx.currentTime+.012);
  const held=Math.max(.09,Math.min(14,Number(duration)||.7));
  const releaseAt=t+held, stopAt=releaseAt+.36;
  const velocity=Math.max(.06,Math.min(.9,Number(volume)||.32));
  // The struck tine is brighter at higher velocity, while the fundamental
  // stays rounded. Damped harmonics fade sooner than the piano-like body.
  const brightness=Math.min(1.3,Math.max(.65,1.03+(pitch-60)*-.009));
  const bodyAmp=Math.max(.04,velocity*.62);
  const bellAmp=velocity*(.15+velocity*.22)*brightness;
  const hammerAmp=velocity*(.06+velocity*.11)*brightness;
  let masterOut=destination;
  let panner=null;
  if(typeof ctx.createStereoPanner==='function'){
   panner=ctx.createStereoPanner();
   panner.pan.value=Math.max(-.23,Math.min(.23,(pitch-60)*.009));
   panner.connect(destination);masterOut=panner;
  }
  const makeVoice=(type,frequency,amp,attack,decayAmount,decayTime)=>{
   const oscillator=ctx.createOscillator();oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,t);
   const gain=ctx.createGain();
   const attackEnd=Math.min(t+attack,releaseAt-.025);
   const decayEnd=Math.min(t+decayTime,releaseAt-.01);
   gain.gain.setValueAtTime(.0001,t);
   gain.gain.linearRampToValueAtTime(amp,attackEnd);
   if(decayEnd>attackEnd+.005)gain.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*decayAmount),decayEnd);
   const sustain=Math.max(.0002,amp*decayAmount);
   gain.gain.setValueAtTime(sustain,releaseAt);
   gain.gain.exponentialRampToValueAtTime(.0001,stopAt);
   oscillator.connect(gain);gain.connect(masterOut);
   oscillator.start(t);oscillator.stop(stopAt+.01);
   oscillator.onended=()=>{try{oscillator.disconnect();gain.disconnect();panner?.disconnect();}catch(_){}};
   return oscillator;
  };
  // Main body (two slightly offset tines) + bell-like transient.
  makeVoice('sine',frequency,bodyAmp,.006,.47,Math.min(1.5,Math.max(.11,held*.62)));
  const tine=makeVoice('sine',frequency*1.0018,bellAmp,.004,.065,Math.min(.68,Math.max(.09,held*.7)));
  if(frequency*3.95<14000){
   const mod=ctx.createOscillator();mod.type='sine';mod.frequency.value=frequency*3.94;
   const modAmt=ctx.createGain();
   const modulation=Math.min(2400,frequency*(.6+velocity*1.4));
   modAmt.gain.setValueAtTime(Math.max(.01,modulation),t);
   modAmt.gain.exponentialRampToValueAtTime(.01,Math.min(stopAt-.06,t+.55));
   mod.connect(modAmt);modAmt.connect(tine.frequency);
   mod.start(t);mod.stop(stopAt+.01);
   mod.onended=()=>{try{mod.disconnect();modAmt.disconnect()}catch(_){}};
  }
  if(frequency*2.01<13000){
   makeVoice('sine',frequency*2.004,hammerAmp,.003,.015,Math.min(.19,Math.max(.065,held*.4)));
  }
  return true;
 }
 window.KULIKIN_ELECTRIC_PIANO={play};
})();

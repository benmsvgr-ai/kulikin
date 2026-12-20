/* KULIKIN Classical Academy v2.8.0
 * Public-domain themes re-notated here as ORIGINAL SHORT TRAINING EXCERPTS.
 * Newly composed string accompaniment: synthesized locally, no audio files.
 * Piano melody is NEVER auto-played: only MIDI controller/onscreen keys sound it.
 */
(()=>{'use strict';
 const $=s=>document.querySelector(s);
 const host=$('#piano-academy'),grid=$('#academy-stages'),guide=$('#academy-guide'),fingers=$('#academy-finger'),stringsCheck=$('#academy-string-on');
 if(!host||!grid)return;
 const pitchClasses={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
 const pitch=s=>{const m=/^([A-G](?:#|b)?)(-?\d)$/.exec(s);if(!m)throw Error('Nama not salah: '+s);return (Number(m[2])+1)*12+pitchClasses[m[1]];};
 const fmtMidi=m=>['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'][m%12]+(Math.floor(m/12)-1);
 // Each tuple is: pitch / quarter-beat duration / recommended finger number.
 const motif=(pattern,startBeat,bpm,hand='R')=>{
  let beat=startBeat;
  return pattern.trim().split(/\s+/).filter(Boolean).map(entry=>{
   const [name,len='1',finger='3']=entry.split(':');const duration=Number(len),midi=pitch(name);
   const out={midi,hand,finger:Number(finger),start:beat*60/bpm,duration:Math.max(.055,duration*.91*60/bpm),velocity:90};
   beat+=duration;return out;
  });
 };
 const pad=(bpm,entries)=>entries.map(e=>({sec:e[0]*60/bpm,duration:e[1]*60/bpm,notes:e[2].split(' ').map(pitch)}));
 const warm='C4:1:1 D4:1:2 E4:1:3 F4:1:4 G4:2:5 F4:1:4 E4:1:3 D4:1:2 C4:2:1 C4:1:1 D4:1:2 E4:1:3 G4:1:5 E4:1:3 D4:1:2 C4:2:1';
 const ode='E4:1:3 E4:1:3 F4:1:4 G4:1:5 G4:1:5 F4:1:4 E4:1:3 D4:1:2 C4:1:1 C4:1:1 D4:1:2 E4:1:3 E4:1.5:3 D4:.5:2 D4:2:2 E4:1:3 E4:1:3 F4:1:4 G4:1:5 G4:1:5 F4:1:4 E4:1:3 D4:1:2 C4:1:1 C4:1:1 D4:1:2 E4:1:3 D4:1.5:2 C4:.5:1 C4:2:1';
 const minuet='D5:1:5 G4:1:1 A4:1:2 B4:1:3 C5:1:4 D5:1:5 G4:1:1 G4:1:1 E5:1:5 C5:1:3 D5:1:4 E5:1:5 F#5:1:5 G5:1:5 G4:1:1 A4:1:2 B4:1:3 C5:1:4 D5:1:5 G4:1:1 G4:1:1 E5:1:5 D5:1:4 C5:1:3 B4:1:2 A4:1:1 G4:2:1';
 const elise='E5:.5:5 Eb5:.5:4 E5:.5:5 Eb5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 A4:1.5:1 C4:.5:1 E4:.5:3 A4:.5:5 B4:1.5:5 E4:.5:1 Ab4:.5:3 B4:.5:5 C5:1.5:5 E4:.5:1 E5:.5:5 Eb5:.5:4 E5:.5:5 Eb5:.5:4 E5:.5:5 B4:.5:2 D5:.5:4 C5:.5:3 A4:1.5:1';
 const bach='C4:.5:1 E4:.5:2 G4:.5:3 C5:.5:5 E5:.5:5 G4:.5:3 C5:.5:4 E5:.5:5 C4:.5:1 E4:.5:2 G4:.5:3 C5:.5:5 E5:.5:5 G4:.5:3 C5:.5:4 E5:.5:5 B3:.5:1 D4:.5:2 G4:.5:3 D5:.5:5 F5:.5:5 G4:.5:3 D5:.5:4 F5:.5:5 B3:.5:1 D4:.5:2 G4:.5:3 D5:.5:5 F5:.5:5 G4:.5:3 D5:.5:4 F5:.5:5 C4:.5:1 E4:.5:2 A4:.5:3 E5:.5:5 G5:.5:5 A4:.5:3 E5:.5:4 G5:.5:5 C4:.5:1 E4:.5:2 A4:.5:3 E5:.5:5 G5:.5:5 A4:.5:3 E5:.5:4 G5:.5:5';
 const turkish='B4:.5:2 A4:.5:1 G#4:.5:3 A4:.5:1 C5:1:4 D5:.5:5 E5:.5:5 F5:.5:5 E5:.5:4 D#5:.5:3 E5:.5:4 B5:.5:5 A5:.5:4 G#5:.5:3 A5:1:4 B4:.5:2 A4:.5:1 G#4:.5:3 A4:.5:1 C5:1:4 D5:.5:5 E5:.5:5 F5:.5:5 E5:.5:4 D#5:.5:3 E5:.5:4 A5:1:5 C6:1:5 B5:1:4 A5:1:3';
 const specs=[
  {id:'warmup',tier:'PEMANASAN',title:'Posisi 5 jari',composer:'Latihan asli KULIKIN',bpm:72,meter:[4,4],melody:warm,guide:'Tangan kanan: ibu jari di C4 (1), telunjuk D4 (2), tengah E4 (3), manis F4 (4), kelingking G4 (5). Mulai perlahan, jaga pergelangan rileks.',chords:[[0,8,'C3 G3 E4'],[8,8,'F3 C4 A4']],difficulty:'01'},
  {id:'ode',tier:'BASIC',title:'Ode to Joy',composer:'L. van Beethoven · tema pendek',bpm:82,meter:[4,4],melody:ode,guide:'Posisi C mayor: jari 1 di C4. Pahami gerak E4–F4–G4. Mainkan nada sesuai angka jari, bukan menebak dari warna.',chords:[[0,8,'C3 G3 E4'],[8,8,'G2 D3 B3'],[16,8,'F3 C4 A4'],[24,8,'C3 G3 E4']],difficulty:'02'},
  {id:'minuet',tier:'EASY',title:'Minuet in G',composer:'Christian Petzold · tema pendek',bpm:92,meter:[3,4],melody:minuet,guide:'Mulai D5 dengan kelingking (5), lalu G4 dengan ibu jari (1). Rasakan ayunan 3/4: SATU-dua-tiga.',chords:[[0,6,'G3 D4 B4'],[6,6,'D3 A3 F#4'],[12,6,'C3 G3 E4'],[18,9,'G3 D4 B4']],difficulty:'03'},
  {id:'elise',tier:'INTERMEDIATE',title:'Für Elise',composer:'L. van Beethoven · tema pendek',bpm:88,meter:[3,8],melody:elise,guide:'Coba pola E5–Eb5 dengan jari 5–4. Not kromatis perlu pergantian jari yang rapi; latihan 50% dulu.',chords:[[0,3,'A2 E3 C4'],[3,3,'E3 B3 G#4'],[6,3,'A2 E3 C4'],[9,6,'E3 B3 G#4']],difficulty:'04'},
  {id:'prelude',tier:'ADVANCED',title:'Prelude in C',composer:'J. S. Bach · fragmen arpeggio',bpm:108,meter:[4,4],melody:bach,guide:'Arpeggio tangan kanan: 1–2–3–5, bergantian melebar ke oktaf tinggi. Jari tetap dekat tuts dan jangan tergesa.',chords:[[0,8,'C3 G3 E4'],[8,8,'G2 D3 B3'],[16,8,'A2 E3 C4']],difficulty:'05'},
  {id:'turkish',tier:'EXPERT',title:'Rondo alla Turca',composer:'W. A. Mozart · latihan tema',bpm:136,meter:[2,4],melody:turkish,guide:'Latihan kromatis cepat dan pergantian posisi. Mulai 50%, ulang 10 detik, naikkan ke 75%, baru 100%.',chords:[[0,4,'A2 E3 C4'],[4,4,'E3 B3 G#4'],[8,4,'A2 E3 C4'],[12,4,'E3 B3 G#4']],difficulty:'06'}
 ];
 const stages=specs.map(s=>{
  const notes=motif(s.melody,0,s.bpm);const end=notes.reduce((v,n)=>Math.max(v,n.start+n.duration),0);
  return {...s,notes,strings:pad(s.bpm,s.chords),duration:end+.8};
 });
 let selected=null;
 function selectedSnapshot(){if(!selected)return null;return {stageId:selected.id,name:'Kelas '+selected.tier+' · '+selected.title,notes:selected.notes,duration:selected.duration,bpm:selected.bpm,meter:{numerator:selected.meter[0],denominator:selected.meter[1]},tempoMap:[],division:480,transpose:0};}
 function renderStages(){grid.innerHTML='';for(const st of stages){const b=document.createElement('button');b.type='button';b.className='academy-stage'+(selected?.id===st.id?' is-selected':'');b.dataset.stage=st.id;
   const lv=document.createElement('span');lv.className='academy-tier';lv.textContent=st.difficulty+' · '+st.tier;
   const title=document.createElement('strong');title.textContent=st.title;
   const artist=document.createElement('small');artist.textContent=st.composer;
   const meta=document.createElement('span');meta.className='academy-stage-meta';meta.textContent=st.meter.join('/')+' · '+st.bpm+' BPM';
   b.append(lv,title,artist,meta);b.addEventListener('click',()=>{selected=st;renderStages();guide.textContent=st.guide;window.KULIKIN_PIANO_GAME?.loadStage?.();});grid.append(b);
 }}
 function clearSelection(){selected=null;renderStages();guide.textContent='MIDI milik lu aktif. Pilih kelas kalau ingin latihan bertahap.';fingers.hidden=true;window.KULIKIN_PIANO_GAME?.loadStage?.();}
 $('#academy-own-midi')?.addEventListener('click',clearSelection);
 $('#academy-toggle')?.addEventListener('click',()=>{const content=$('#academy-content');const willHide=!content.hidden;content.hidden=willHide;$('#academy-toggle').textContent=willHide?'Lihat kelas':'Sembunyikan kelas';$('#academy-toggle').setAttribute('aria-expanded',String(!willHide));});
 let ctx=null,index=0,playing=false,activeVoices=[];
 function ensureCtx(){try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C({latencyHint:'playback'});}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx;}catch(_){return null;}}
 function stopStrings(){playing=false;index=0;if(!ctx)return;const t=ctx.currentTime;for(const voice of activeVoices){try{voice.gain.gain.cancelScheduledValues(t);voice.gain.gain.setTargetAtTime(.00001,t,.045);voice.a.stop(t+.22);voice.b.stop(t+.22);}catch(_){}}activeVoices=[];}
 function startStrings(from=0){stopStrings();if(!selected||!stringsCheck.checked)return;playing=true;index=selected.strings.findIndex(e=>e.sec+e.duration>from);if(index<0)index=selected.strings.length;ensureCtx();}
 function voice(midi,start,duration,volume){if(!ctx)return;const time=Math.max(ctx.currentTime+.008,start),end=time+Math.max(.17,duration),frequency=440*Math.pow(2,(midi-69)/12);
  try{const a=ctx.createOscillator(),b=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   a.type='sawtooth';b.type='triangle';a.frequency.setValueAtTime(frequency,time);b.frequency.setValueAtTime(frequency,time);a.detune.value=-5;b.detune.value=5;
   filter.type='lowpass';filter.frequency.value=1800;filter.Q.value=.4;
   gain.gain.setValueAtTime(.00001,time);gain.gain.linearRampToValueAtTime(volume,time+.15);gain.gain.setTargetAtTime(volume*.78,time+.2,.3);
   gain.gain.setTargetAtTime(.00001,Math.max(time+.18,end-.3),.14);
   a.connect(filter);b.connect(filter);filter.connect(gain);gain.connect(ctx.destination);
   a.start(time);b.start(time);a.stop(end+.55);b.stop(end+.55);
   const v={a,b,gain};activeVoices.push(v);a.onended=()=>{try{a.disconnect();b.disconnect();filter.disconnect();gain.disconnect();}catch(_){}const i=activeVoices.indexOf(v);if(i>=0)activeVoices.splice(i,1);};
  }catch(err){console.warn('Iringan string tidak tersedia',err);}
 }
 function tickStrings(song,speed){if(!playing||!selected||!stringsCheck.checked||!ctx)return;const look=.32*Math.max(.1,speed);
  while(index<selected.strings.length&&selected.strings[index].sec<=song+look){const e=selected.strings[index++];if(e.sec+e.duration<=song)continue;const wait=Math.max(.008,(e.sec-song)/speed),duration=Math.max(.2,(e.sec+e.duration-Math.max(song,e.sec))/speed);
   for(let i=0;i<e.notes.length;i++)voice(e.notes[i],ctx.currentTime+wait,duration,.0125/(1+i*.33));
  }
 }
 function updateFinger(song){if(!selected){fingers.hidden=true;return;}const next=selected.notes.find(n=>n.start>=song-.05&&n.start<song+10);if(!next){fingers.hidden=true;return;}
  fingers.hidden=false;const hand=next.hand==='L'?'KIRI':'KANAN';fingers.textContent='Jari '+next.finger+' · '+fmtMidi(next.midi)+' · '+hand+'   |   1 ibu jari · 2 telunjuk · 3 tengah · 4 manis · 5 kelingking';
 }
 stringsCheck?.addEventListener('change',()=>{if(!stringsCheck.checked)stopStrings();});
 renderStages();
 window.KULIKIN_CLASSICAL_ACADEMY={stages,selectedSnapshot,get selected(){return selected;},clearSelection,startStrings,stopStrings,tickStrings,updateFinger,debug:{get playing(){return playing;},get index(){return index;}}};
})();

/* KULIKIN — musik interaktif, local-first. */
(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const NOTE_SHARPS=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const NOTE_LABELS=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const FIFTHS=[0,7,2,9,4,11,6,1,8,3,10,5];
const QUALITY={
 maj:{label:'Mayor',symbol:'',ints:[0,4,7],formula:'1 · 3 · 5'},m:{label:'Minor',symbol:'m',ints:[0,3,7],formula:'1 · ♭3 · 5'},
 '7':{label:'Dominant 7',symbol:'7',ints:[0,4,7,10],formula:'1 · 3 · 5 · ♭7'},maj7:{label:'Major 7',symbol:'maj7',ints:[0,4,7,11],formula:'1 · 3 · 5 · 7'},
 m7:{label:'Minor 7',symbol:'m7',ints:[0,3,7,10],formula:'1 · ♭3 · 5 · ♭7'},m7b5:{label:'Minor 7 ♭5',symbol:'m7♭5',ints:[0,3,6,10],formula:'1 · ♭3 · ♭5 · ♭7'},
 dim:{label:'Diminished',symbol:'dim',ints:[0,3,6],formula:'1 · ♭3 · ♭5'},dim7:{label:'Diminished 7',symbol:'dim7',ints:[0,3,6,9],formula:'1 · ♭3 · ♭5 · 6'},
 sus4:{label:'Sus 4',symbol:'sus4',ints:[0,5,7],formula:'1 · 4 · 5'},sus2:{label:'Sus 2',symbol:'sus2',ints:[0,2,7],formula:'1 · 2 · 5'},
 add9:{label:'Add 9',symbol:'add9',ints:[0,4,7,14],formula:'1 · 3 · 5 · 9'},'9':{label:'Dominant 9',symbol:'9',ints:[0,4,7,10,14],formula:'1 · 3 · 5 · ♭7 · 9'},
 maj9:{label:'Major 9',symbol:'maj9',ints:[0,4,7,11,14],formula:'1 · 3 · 5 · 7 · 9'},m9:{label:'Minor 9',symbol:'m9',ints:[0,3,7,10,14],formula:'1 · ♭3 · 5 · ♭7 · 9'},
 '7b9':{label:'7 ♭9',symbol:'7(♭9)',ints:[0,4,7,10,13],formula:'1 · 3 · 5 · ♭7 · ♭9'},'7b9b13':{label:'7 ♭9 ♭13',symbol:'7(♭9,♭13)',ints:[0,4,7,10,13,20],formula:'1 · 3 · 5 · ♭7 · ♭9 · ♭13'},
 '7#9':{label:'7 #9',symbol:'7(#9)',ints:[0,4,7,10,15],formula:'1 · 3 · 5 · ♭7 · ♯9'},'6':{label:'Major 6',symbol:'6',ints:[0,4,7,9],formula:'1 · 3 · 5 · 6'},
 m6:{label:'Minor 6',symbol:'m6',ints:[0,3,7,9],formula:'1 · ♭3 · 5 · 6'},'7b13':{label:'7 ♭13',symbol:'7(♭13)',ints:[0,4,7,10,20],formula:'1 · 3 · 5 · ♭7 · ♭13'},
 // Expanded playable chord dictionary — shared by Piano Studio and Chord Orbit.
 '5':{label:'Power chord',symbol:'5',ints:[0,7],formula:'1 · 5'},
 aug:{label:'Augmented',symbol:'aug',ints:[0,4,8],formula:'1 · 3 · ♯5'},
 madd9:{label:'Minor add9',symbol:'m(add9)',ints:[0,3,7,14],formula:'1 · ♭3 · 5 · 9'},
 '6/9':{label:'Major 6/9',symbol:'6/9',ints:[0,4,7,9,14],formula:'1 · 3 · 5 · 6 · 9'},
 'm6/9':{label:'Minor 6/9',symbol:'m6/9',ints:[0,3,7,9,14],formula:'1 · ♭3 · 5 · 6 · 9'},
 mMaj7:{label:'Minor major 7',symbol:'m(maj7)',ints:[0,3,7,11],formula:'1 · ♭3 · 5 · 7'},
 aug7:{label:'Augmented 7',symbol:'7(♯5)',ints:[0,4,8,10],formula:'1 · 3 · ♯5 · ♭7'},
 'maj7#5':{label:'Major 7 ♯5',symbol:'maj7(♯5)',ints:[0,4,8,11],formula:'1 · 3 · ♯5 · 7'},
 '7sus4':{label:'7 sus4',symbol:'7sus4',ints:[0,5,7,10],formula:'1 · 4 · 5 · ♭7'},
 '7sus2':{label:'7 sus2',symbol:'7sus2',ints:[0,2,7,10],formula:'1 · 2 · 5 · ♭7'},
 '7b5':{label:'7 ♭5',symbol:'7(♭5)',ints:[0,4,6,10],formula:'1 · 3 · ♭5 · ♭7'},
 '7#5':{label:'7 ♯5',symbol:'7(♯5)',ints:[0,4,8,10],formula:'1 · 3 · ♯5 · ♭7'},
 '11':{label:'Dominant 11',symbol:'11',ints:[0,4,7,10,14,17],formula:'1 · 3 · 5 · ♭7 · 9 · 11'},
 maj11:{label:'Major 11',symbol:'maj11',ints:[0,4,7,11,14,17],formula:'1 · 3 · 5 · 7 · 9 · 11'},
 m11:{label:'Minor 11',symbol:'m11',ints:[0,3,7,10,14,17],formula:'1 · ♭3 · 5 · ♭7 · 9 · 11'},
 '13':{label:'Dominant 13',symbol:'13',ints:[0,4,7,10,14,17,21],formula:'1 · 3 · 5 · ♭7 · 9 · 11 · 13'},
 maj13:{label:'Major 13',symbol:'maj13',ints:[0,4,7,11,14,17,21],formula:'1 · 3 · 5 · 7 · 9 · 11 · 13'},
 m13:{label:'Minor 13',symbol:'m13',ints:[0,3,7,10,14,17,21],formula:'1 · ♭3 · 5 · ♭7 · 9 · 11 · 13'},
 '9sus4':{label:'9 sus4',symbol:'9sus4',ints:[0,5,7,10,14],formula:'1 · 4 · 5 · ♭7 · 9'},
 '7#11':{label:'7 ♯11',symbol:'7(♯11)',ints:[0,4,7,10,18],formula:'1 · 3 · 5 · ♭7 · ♯11'},
 'maj7#11':{label:'Major 7 ♯11',symbol:'maj7(♯11)',ints:[0,4,7,11,18],formula:'1 · 3 · 5 · 7 · ♯11'},
 '7alt':{label:'Altered dominant',symbol:'7alt',ints:[0,4,6,10,13,15,20],formula:'1 · 3 · ♭5 · ♭7 · ♭9 · ♯9 · ♭13'},
 '7#9#5':{label:'7 ♯9 ♯5',symbol:'7(♯9,♯5)',ints:[0,4,8,10,15],formula:'1 · 3 · ♯5 · ♭7 · ♯9'},
 '7b9#11':{label:'7 ♭9 ♯11',symbol:'7(♭9,♯11)',ints:[0,4,7,10,13,18],formula:'1 · 3 · 5 · ♭7 · ♭9 · ♯11'},
 '13b9':{label:'13 ♭9',symbol:'13(♭9)',ints:[0,4,7,10,13,21],formula:'1 · 3 · 5 · ♭7 · ♭9 · 13'},
 '13#11':{label:'13 ♯11',symbol:'13(♯11)',ints:[0,4,7,10,14,18,21],formula:'1 · 3 · 5 · ♭7 · 9 · ♯11 · 13'},
 'm9b5':{label:'Minor 9 ♭5',symbol:'m9(♭5)',ints:[0,3,6,10,14],formula:'1 · ♭3 · ♭5 · ♭7 · 9'},
 'sus4b9':{label:'Sus4 ♭9',symbol:'7sus4(♭9)',ints:[0,5,7,10,13],formula:'1 · 4 · 5 · ♭7 · ♭9'}
};
const SCALES={
 major:{label:'Major (Ionian)',steps:[0,2,4,5,7,9,11],desc:'Terang, stabil, dan akrab di telinga.'},
 minor:{label:'Natural Minor (Aeolian)',steps:[0,2,3,5,7,8,10],desc:'Lebih sendu, hangat, dan reflektif.'},
 dorian:{label:'Dorian',steps:[0,2,3,5,7,9,10],desc:'Minor dengan nada ke-6 yang lebih cerah.'},
 phrygian:{label:'Phrygian',steps:[0,1,3,5,7,8,10],desc:'Minor dengan nada kedua turun, warna gelap.'},
 locrian:{label:'Locrian',steps:[0,1,3,5,6,8,10],desc:'Minor yang labil dengan nada kelima turun.'},
 mixolydian:{label:'Mixolydian',steps:[0,2,4,5,7,9,10],desc:'Groovy, sering dipakai blues dan funk.'},
 lydian:{label:'Lydian',steps:[0,2,4,6,7,9,11],desc:'Nuansa mengambang dengan nada ke-4 naik.'},
 harmonic_minor:{label:'Harmonic Minor',steps:[0,2,3,5,7,8,11],desc:'Minor dramatis dengan dominant mayor yang kuat.'},
 melodic_minor:{label:'Jazz Melodic Minor',steps:[0,2,3,5,7,9,11],desc:'Minor modern dengan warna jazz.'}
};
const ROM_MAJOR=['I','ii','iii','IV','V','vi','vii°'];
const ROM_MINOR=['i','ii°','III','iv','V','VI','VII'];
const HARMONY_MAJOR={1:[4,5,6,2],2:[5,4,7,1],3:[6,4,2,1],4:[5,1,2,6],5:[1,6,4,3],6:[2,4,5,1],7:[1,3,5,6]};
const HARMONY_MINOR={1:[4,6,5,2],2:[5,1,6,7],3:[6,4,7,5],4:[5,1,7,2],5:[1,6,4,3],6:[4,2,5,7],7:[1,3,6,5]};
const HARMONY_JAZZ={1:[6,2,4,3],2:[5,7,4,1],3:[6,2,5,4],4:[7,2,5,1],5:[1,6,3,2],6:[2,4,5,1],7:[3,1,5,2]};
const ROUTE_HINTS={1:'Pulang ke rumah. Stabil dan pas buat mengakhiri bagian lagu.',2:'Mulai membangun ketegangan; biasanya enak menuju V.',3:'Warna yang lebih lembut. Sering mengantar ke vi atau IV.',4:'Ruang baru yang terasa lega; bisa lanjut ke V atau I.',5:'Puncak ketegangan. Umumnya ingin balik ke I.',6:'Membawa rasa emosional dan membuka banyak arah.',7:'Nada penghubung yang mendorong kembali ke pusat nada.'};
const PAGES={lick:['BANK LICK','REFERENSI IMPROVISASI','Cari <em>lick.</em>','Susun frase dengan motif, jeda, dan resolusi chord.'],cheats:['PANDUAN MUSIK','SCALE · INTERVAL · CHORD','Belajar <em>harmoni.</em>','Semua teori dasar dalam satu tempat.'],transcribe:['TRANSKRIPSI LAGU','AUDIO · STEM · MIDI','Dengar, pisah, <em>latih.</em>','Ambil audio, pisahkan instrumen, lalu ulik hasilnya di piano roll.'],studio:['PIANO STUDIO','PIANO 88 TUTS','Mainkan <em>chord.</em>','Dengarkan chord dan lihat posisi nada kiri dan kanan.'],circle:['CIRCLE OF FIFTHS','LINGKARAN NADA','Kenali hubungan <em>nada.</em>','Cari keluarga chord dan nada dasar yang berdekatan.'],paths:['JALUR CHORD','PROGRESI INTERAKTIF','Rangkai <em>musikmu.</em>','Mulai dari satu chord lalu pilih ke mana lanjutannya.'],bukumanggung:['BUKU MANGGUNG','KATALOG LAGU · SETLIST','Siap <em>manggung.</em>','Cari lagu dan susun setlist untuk acara.'],learn:['BELAJAR NOTASI','LATIHAN MUSIK','Baca dan <em>mainkan.</em>','Belajar mengenali not balok lewat latihan singkat.']};
let state={page:'studio',key:0,scale:'major',transpose:0,sound:true,root:0,rootSpelling:'C',quality:'maj7',bass:-1,circleMode:'major',style:'major',start:1,progression:[],lesson:'notes',lessonNote:60,quiz:{midi:64,correct:0,total:0,streak:0,answered:false}};
let audio=null,master=null,activeKeys=new Set(),playSerial=0,toastTimer=null,graphSuggestions=[];
let hadSavedJourney=false, chordGuideEnabled=false;
function saveLocal(){try{localStorage.setItem('chord-atlas-state-v1',JSON.stringify({key:state.key,scale:state.scale,transpose:state.transpose,root:state.root,rootSpelling:state.rootSpelling,quality:state.quality,bass:state.bass,circleMode:state.circleMode,style:state.style,start:state.start,progression:state.progression}));}catch(_){/* private browsing may restrict storage */}}
function restoreLocal(){try{const raw=localStorage.getItem('chord-atlas-state-v1');if(!raw)return;const s=JSON.parse(raw);if(!s||typeof s!=='object')return;for(const k of ['key','root','transpose','bass','start'])if(Number.isInteger(s[k]))state[k]=s[k];for(const k of ['scale','quality','circleMode','style'])if(typeof s[k]==='string')state[k]=s[k];if(!SCALES[state.scale])state.scale='major';if(!QUALITY[state.quality])state.quality='maj7';if(!['major','minor'].includes(state.circleMode))state.circleMode='major';if(!['major','minor','jazz'].includes(state.style))state.style='major';state.key=mod(state.key);state.root=state.key;state.rootSpelling=(typeof s.rootSpelling==='string'&&ORBIT_ROOTS.some(r=>r[0]===s.rootSpelling&&r[1]===state.key))?s.rootSpelling:noteName(state.key);state.transpose=Math.max(-11,Math.min(11,state.transpose));state.bass=state.bass<0?-1:mod(state.bass);if(Array.isArray(s.progression)){state.progression=s.progression.filter(c=>c&&Number.isInteger(c.root)&&QUALITY[c.quality]).slice(0,64).map(c=>chordObj(c.root,c.quality,Number.isInteger(c.bass)?c.bass:-1,Number.isInteger(c.degree)?c.degree:null));hadSavedJourney=true;}}catch(_){}}
function mod(n,m=12){return ((n%m)+m)%m}
function noteName(pc){return NOTE_LABELS[mod(pc)]}
function shortName(midi){return noteName(midi)+String(Math.floor(midi/12)-1)}
function chordObj(root,quality='maj',bass=-1,degree=null){return {root:mod(root),quality,bass,degree}}
function chordText(c){if(!c)return '—';const rootLabel=c.root===state.key&&c.root===state.root?(state.rootSpelling||noteName(c.root)):noteName(c.root);return rootLabel+(QUALITY[c.quality]?.symbol||'')+(c.bass>=0?'/'+noteName(c.bass):'')}
function chordTones(c){return (QUALITY[c.quality]||QUALITY.maj).ints.map(i=>mod(c.root+i))}
function midiNotes(c){let bass=c.bass>=0?c.bass:c.root;let low=36+bass; // C2–B2
 let base=(c.root>=7?48:60)+c.root; // keys around C4, A3–B3
 let right=(QUALITY[c.quality]||QUALITY.maj).ints.map(i=>base+i);
 right=right.map(n=>n>84?n-12:n);
 return {left:[low,low+7],right,rightAll:right};}
function transposeChord(c,semi){return chordObj(c.root+semi,c.quality,c.bass<0?-1:c.bass+semi,c.degree)}
function setGlobalSelect(id,options,val){const el=$(id);el.innerHTML=options.map(o=>`<option value="${o.value}">${o.label}</option>`).join('');el.value=String(val)}
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3000)}
function syncSharedRootOptions(){
  for(const id of ['#global-key','#root-note']){
   const el=$(id);if(!el)continue;
   for(const option of el.options){const pitch=Number(option.value);option.textContent=pitch===state.key?state.rootSpelling:NOTE_LABELS[pitch];}
   el.value=String(state.key);
  }
 }
function updateRootOptions(){let opt=NOTE_LABELS.map((n,i)=>({value:i,label:n}));setGlobalSelect('#global-key',opt,state.key);setGlobalSelect('#root-note',opt,state.root);setGlobalSelect('#bass-note',[{value:-1,label:'Tanpa slash'},...opt],state.bass);syncSharedRootOptions()}
function initControls(){updateRootOptions();setGlobalSelect('#global-scale',Object.entries(SCALES).map(([value,a])=>({value,label:a.label})),state.scale);setGlobalSelect('#chord-quality',Object.entries(QUALITY).map(([value,q])=>({value,label:q.label})),state.quality);$('#year').textContent='2026';$('#bpm-value').textContent=$('#bpm').value+' BPM';}
function currentChord(){return chordObj(state.root,state.quality,state.bass)}
function audioContext(){if(!state.sound)return null;if(!audio){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx){toast('Browser ini belum mendukung audio Web Audio.');return null;}audio=new Ctx({latencyHint:'interactive'});master=audio.createDynamicsCompressor();master.threshold.value=-16;master.knee.value=24;master.ratio.value=3;master.attack.value=.006;master.release.value=.3;const gain=audio.createGain();gain.gain.value=.7;master.connect(gain);gain.connect(audio.destination);}if(audio.state==='suspended'){audio.resume().catch(err=>{console.warn('Audio belum dapat dibuka:',err);sampleIndicator('Klik Tes suara untuk mengaktifkan audio');});}return audio}
// TimGM6mb sampled grand piano bank: 17 notes, one every minor third.
// Unlike oscillators these are recordings of a sampled acoustic piano.
let pianoSamples=new Map(),pianoBankLoading=null,pianoBankReady=false,pianoQueue=[];
function sampleIndicator(t){const el=$('#sample-status');if(el)el.textContent=t;const hint=$('.roll-live-hint');if(hint&&rollInstrument==='grand'&&/Concert Grand/.test(t))hint.textContent='Concert Grand · Yamaha C5';}
async function loadPianoBank(){
 if(pianoBankLoading)return pianoBankLoading;
 const ctx=audioContext();if(!ctx)return;
 sampleIndicator('Menyiapkan piano akustik...');
 pianoBankLoading=(async()=>{
  const bank=window.CHORD_ATLAS_PIANO_BANK||{};
  const keys=Object.keys(bank);
  if(!keys.length){sampleIndicator('Sampel belum terpasang · audio-bank.js tidak ditemukan');pianoQueue.length=0;toast('File audio-bank.js tidak ditemukan. Ekstrak ZIP lengkap.');return;}
  let loaded=0;
  const results=await Promise.allSettled(keys.map(async key=>{
    // decode from inline sample bytes; no fetch(), CORS, or server required.
    const bin=atob(bank[key]);const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    const buffer=await ctx.decodeAudioData(bytes.buffer);
    pianoSamples.set(Number(key),buffer);loaded++;
    if(loaded===keys.length||loaded%4===0)sampleIndicator('Menyiapkan piano '+loaded+'/'+keys.length);
  }));
  pianoBankReady=pianoSamples.size>0;
  if(pianoBankReady){sampleIndicator('Piano siap · suara grand akustik');
   // Load the higher-quality sample set in the background; no wait or failure blocks playback.
   window.KULIKIN_CONCERT?.load(ctx).then(ok=>{if(ok)sampleIndicator('Concert Grand · Yamaha C5');}).catch(()=>{});
   const todo=pianoQueue.splice(0),now=ctx.currentTime;
   for(const item of todo)sampledTone(item.midi,now+.055+Math.max(0,item.delay),item.duration,item.volume);
  }else{sampleIndicator('Sampel piano tidak dapat dibaca');pianoQueue.length=0;toast('Audio gagal: coba Chrome atau Edge versi terbaru.');}
  const missing=results.filter(v=>v.status==='rejected').length;
  if(missing)console.warn('Sampel audio yang tidak berhasil didekode:',missing,results.find(v=>v.status==='rejected')?.reason);
 })();return pianoBankLoading;
}
function sampledTone(midi,when,duration=.9,volume=.3,destination=master,useConcert=true,concertHall=false){
 const ctx=audioContext();if(!ctx)return;
 // Concert piano is real sampled Yamaha C5; use the bundled piano if unavailable.
 if(useConcert&&window.KULIKIN_CONCERT?.play({context:ctx,destination,midi,when,duration,volume,releaseSeconds:concertHall?.94:null}))return;
 if(pianoSamples.size===0)return;
 const bases=[...pianoSamples.keys()],base=bases.reduce((best,m)=>Math.abs(m-midi)<Math.abs(best-midi)?m:best,bases[0]);
 const sample=pianoSamples.get(base);if(!sample)return;
 const src=ctx.createBufferSource();src.buffer=sample;src.playbackRate.value=Math.pow(2,(midi-base)/12);
 const g=ctx.createGain(),t=Math.max(ctx.currentTime+.002,when||ctx.currentTime+.008);
 const velocity=Math.max(.045,Math.min(.78,volume))*.82;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(velocity,t+.009);
 g.gain.setValueAtTime(velocity,t+Math.min(.23,Math.max(.1,duration*.26)));
 const length=sample.duration/src.playbackRate.value;
 const end=t+Math.min(duration,Math.max(.25,length-.04));
 const release=concertHall?.82:.22;
 const releaseEnd=Math.min(t+length-.008,end+release);
 g.gain.setValueAtTime(velocity,end);
 g.gain.exponentialRampToValueAtTime(.0001,Math.max(end+.018,releaseEnd));
 src.connect(g);g.connect(destination);src.start(t);src.stop(Math.min(t+length,releaseEnd+.01));
}
function tone(midi,when=null,duration=.8,volume=.30){
 const ctx=audioContext();if(!ctx)return;
 if(!pianoBankReady){pianoQueue.push({midi,delay:Math.max(0,(when??ctx.currentTime)-ctx.currentTime),duration,volume});loadPianoBank();return;}
 sampledTone(midi,Math.max(ctx.currentTime+.006,when??ctx.currentTime+.008),duration,volume);
}

// Browser-only USB MIDI live: direct sample access; no network or timers on note-on.
// The sampler owns its voices and envelopes; Studio audio remains unchanged.
window.KULIKIN_LIVE_AUDIO={
 prepare:async()=>{
  if(!state.sound)return {ok:false,reason:'Aktifkan OUTPUT AUDIO dahulu.'};
  const ctx=audioContext();if(!ctx)return {ok:false,reason:'Web Audio tidak didukung.'};
  try{if(ctx.state!=='running')await ctx.resume();await loadPianoBank();}
  catch(err){return {ok:false,reason:'Gagal memuat piano: '+err.message};}
  return {ok:pianoBankReady,reason:pianoBankReady?'':'Sampel piano tidak siap.'};
 },
 context:()=>audio,
 destination:()=>master,
 getSample:midi=>{
  const premium=window.KULIKIN_CONCERT?.getNearestSample?.(midi);
  if(premium)return premium;
  if(!pianoBankReady||!pianoSamples.size)return null;
  let base=null,dist=999;
  for(const k of pianoSamples.keys()){const d=Math.abs(k-midi);if(d<dist){dist=d;base=k;}}
  return base===null?null:{buffer:pianoSamples.get(base),base,quality:'local'};
 },
 isEnabled:()=>state.sound,
 premiumReady:()=>Boolean(window.KULIKIN_CONCERT?.ready),
 sampleStatus:()=>pianoBankReady
};
function playNote(midi){tone(midi+state.transpose,null,.7,.30);flashKey(midi)}
window.KULIKIN_SCORE_TONE = (midi, duration=.7) => tone(midi+state.transpose,null,duration,.24);
// Bank Lick uses the same decoded grand-piano samples as Piano Studio.
// The only way to start its audio is a user gesture (Dengar Lick).
// Bank Lick has its own lightweight voice bus. Piano Studio keeps using the original engine.
const bankLickSources=new Set();
let bankLickBus=null;
function bankLickOutput(ctx){
 if(!bankLickBus){bankLickBus=ctx.createGain();bankLickBus.gain.value=1;bankLickBus.connect(master);}
 return bankLickBus;
}
window.KULIKIN_LICK_AUDIO={
 async prepare(){
   const ctx=audioContext();
   if(!ctx)throw Error('Aktifkan Suara di bagian Output Audio.');
   if(ctx.state==='suspended')await ctx.resume();
   await loadPianoBank();
   if(!pianoBankReady||!pianoSamples.size)throw Error('Sampel grand piano belum dapat dimuat.');
   return ctx.currentTime;
 },
 now(){return audio?.currentTime??0;},
 engine(){const context=audioContext();return context&&master?{context,destination:master}:null},
 play(midi,when,duration=.65,velocity=.25){
   const ctx=audioContext();if(!ctx||!pianoBankReady)return false;
   const keys=[...pianoSamples.keys()];
   const base=keys.reduce((best,x)=>Math.abs(x-midi)<Math.abs(best-midi)?x:best,keys[0]);
   const buffer=pianoSamples.get(base);if(!buffer)return false;
   const src=ctx.createBufferSource();src.buffer=buffer;
   const rate=Math.pow(2,(midi-base)/12);src.playbackRate.value=rate;
   const gain=ctx.createGain(),at=Math.max(ctx.currentTime+.006,Number.isFinite(when)?when:ctx.currentTime+.01);
   const vol=Math.max(.025,Math.min(.48,velocity));
   // Don't cut a sample short while its envelope is still loud; release naturally.
   const sampleEnds=at+buffer.duration/rate;
   const keyUp=Math.min(at+Math.max(.09,duration),sampleEnds-.055);
   const releaseAt=Math.max(at+.016,keyUp);
   const releaseEnd=Math.min(sampleEnds-.008,releaseAt+Math.min(.12,Math.max(.055,duration*.30)));
   const safeEnd=Math.max(at+.025,releaseEnd);
   gain.gain.setValueAtTime(.0001,at);
   gain.gain.linearRampToValueAtTime(vol,Math.min(at+.008,safeEnd-.012));
   gain.gain.setValueAtTime(vol,Math.max(at+.009,releaseAt));
   gain.gain.exponentialRampToValueAtTime(.0001,safeEnd);
   src.connect(gain);gain.connect(bankLickOutput(ctx));
   src.onended=()=>{bankLickSources.delete(src);try{src.disconnect();gain.disconnect()}catch(_){}};
   bankLickSources.add(src);src.start(at);src.stop(safeEnd+.002);
   return true;
 },
 stop(){
   const ctx=audio,bus=bankLickBus;
   bankLickBus=null;
   if(ctx&&bus){
     const t=ctx.currentTime;
     bus.gain.cancelScheduledValues(t);
     bus.gain.setValueAtTime(bus.gain.value,t);
     bus.gain.setTargetAtTime(.0001,t,.008);
   }
   for(const src of bankLickSources){try{src.stop((ctx?.currentTime||0)+.045)}catch(_){}}
   bankLickSources.clear();
   if(bus)setTimeout(()=>{try{bus.disconnect()}catch(_){}},100);
 },
 flash(midi){flashKey(midi)}
};
function playChord(c=currentChord(),delaySec=0,duration=1.15){if(!state.sound){toast('Aktifkan suara di bagian OUTPUT AUDIO.');return}const ctx=audioContext();if(!ctx)return;const m=midiNotes(c),time=ctx.currentTime+delaySec+.025;
 m.left.forEach((n,i)=>tone(n+state.transpose,time+i*.022,duration,.19));m.right.forEach((n,i)=>tone(n+state.transpose,time+i*.012,duration,.16));
 if(delaySec===0){setTimeout(()=>flashChord(c),30)} }
const studioFlashTimeouts=new WeakMap();
function flashKey(midi){
 const target=$(`#piano [data-midi="${midi}"]`);if(!target)return;
 if(state.page==='studio'){
  try{window.dispatchEvent(new CustomEvent('kulikin:studio-note',{detail:{midi,on:true,velocity:100}}));}catch(_){}
 }
 const old=studioFlashTimeouts.get(target);if(old)clearTimeout(old);
 target.classList.add('is-pressed');
 studioFlashTimeouts.set(target,setTimeout(()=>{target.classList.remove('is-pressed');studioFlashTimeouts.delete(target);},270));
}
function flashChord(c){const n=midiNotes(c);[...n.left,...n.right].forEach(flashKey)}
function switchPage(page){if(!PAGES[page])return;if(page!=='transcribe')window.KULIKIN_PIANO_GAME?.leavePage();state.page=page;$$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));const meta=PAGES[page];$('#breadcrumb-name').textContent=meta[0];if($('#page-eyebrow'))$('#page-eyebrow').innerHTML=meta[1];if($('#page-title'))$('#page-title').innerHTML=meta[2];if($('#page-desc'))$('#page-desc').textContent=meta[3];$('#sidebar').classList.remove('is-open');if(page==='circle')renderCircle();if(page==='paths')renderJourney();if(page==='learn')renderLearning();if(page==='cheats')renderCheatSheet();if(page==='transcribe')renderRoll();else if(rollState.playing)stopRoll();window.scrollTo({top:0,behavior:'smooth'});}
function scaleSteps(){return SCALES[state.scale].steps}
function degreeQuality(scale,index,style='major'){const ints=[0,2,4,6].map(d=>mod(scale[(index+d)%7]-scale[index]+(index+d>=7?12:0)));const third=mod(ints[1]),fifth=mod(ints[2]),seventh=mod(ints[3]);if(style==='jazz'){if(third===4&&fifth===7&&seventh===11)return 'maj7';if(third===3&&fifth===7&&seventh===10)return 'm7';if(third===3&&fifth===6&&seventh===10)return 'm7b5';if(third===4&&seventh===10)return '7';}if(third===4&&fifth===7)return 'maj';if(third===3&&fifth===7)return 'm';if(third===3&&fifth===6)return 'dim';if(third===4&&fifth===8)return 'maj';return 'm'}
function diatonicChord(degree,style=state.style){const minor=style==='minor';const s=(minor?SCALES.harmonic_minor:SCALES.major).steps;const i=degree-1;let q=degreeQuality(s,i,style==='jazz'?'jazz':style);
 // Jazz: conventional major-key seventh chords, with dominant seventh on V.
 if(style==='jazz')q=['maj9','m9','m7','maj7','9','m7','m7b5'][i];
 if(style==='minor'){q=['m','dim','maj','m','7','maj','dim'][i];}
 return chordObj(state.key+s[i],q,-1,degree)}
function diatonicChordsForScale(){let scale=scaleSteps();return scale.map((s,i)=>chordObj(state.key+s,degreeQuality(scale,i,'jazz'),-1,i+1))}
function renderStudio(){saveLocal();const c=currentChord(),notes=midiNotes(c);$('#selected-chord').textContent=chordText(c);$('#chord-formula').textContent='Rumus '+(QUALITY[c.quality]?.formula||'1 · 3 · 5');$('#left-hand').textContent=notes.left.map(shortName).join(' · ');$('#right-hand').textContent=notes.right.map(shortName).join(' · ');$('#heard-as').textContent='Suara yang keluar: '+chordText(transposeChord(c,state.transpose));$('#transpose-value').textContent=(state.transpose>0?'+':'')+state.transpose;$('#keyboard-caption').textContent=state.transpose!==0?'Tekan '+chordText(c)+' → suara '+chordText(transposeChord(c,state.transpose)):'Klik tuts untuk bunyi';const scale=scaleSteps();$('#scale-notes').textContent=scale.map(i=>noteName(state.key+i)).join('  ·  ');$('#scale-degrees').innerHTML=scale.map((_,i)=>`<span>${['1','2','3','4','5','6','7'][i]}</span>`).join('');const degreeLabels=['TONIC','SUPERTONIC','MEDIANT','SUBDOMINANT','DOMINANT','SUBMEDIANT','LEADING'];$('#diatonic-list').innerHTML=diatonicChordsForScale().map((d,i)=>`<button class="diatonic-row" data-degree="${i}"><span class="degree-chip">${state.scale==='minor'?ROM_MINOR[i]:ROM_MAJOR[i]}</span><strong>${chordText(d)}</strong><span class="function-label">${degreeLabels[i]}</span><span class="inline-play">▶</span></button>`).join('');paintPiano();}
const PIANO_MIN=21,PIANO_MAX=108;
const pianoWhites=Array.from({length:PIANO_MAX-PIANO_MIN+1},(_,i)=>PIANO_MIN+i).filter(m=>![1,3,6,8,10].includes(m%12));
function jumpToPiano(){/* Semua 88 tuts selalu terlihat; tidak perlu menggulir. */}
function createKeyboard(){
 const shell=$('#piano'),inner=document.createElement('div');inner.className='piano-inner';
 inner.style.cssText='display:flex;position:relative;width:100%;min-width:0;height:100%';
 const unit=100/pianoWhites.length;
 for(const m of pianoWhites){const b=document.createElement('button');b.className='white-key';b.type='button';b.dataset.midi=m;b.setAttribute('aria-label',shortName(m));b.style.cssText=`flex:0 0 ${unit}%;width:${unit}%;max-width:${unit}%;min-width:0`;b.textContent=shortName(m);inner.appendChild(b)}
 for(let m=PIANO_MIN;m<=PIANO_MAX;m++){
  if(![1,3,6,8,10].includes(m%12))continue;
  const before=pianoWhites.filter(x=>x<m).length,b=document.createElement('button');b.type='button';b.className='black-key';b.dataset.midi=m;
  b.setAttribute('aria-label',shortName(m));b.textContent=shortName(m);
  b.style.left=((before-.32)*unit)+'%';b.style.width=(unit*.64)+'%';b.style.minWidth='0';inner.appendChild(b);
 }
 shell.replaceChildren(inner);
 shell.addEventListener('pointerdown',e=>{const button=e.target.closest('[data-midi]');if(!button)return;e.preventDefault();playNote(Number(button.dataset.midi));});
}
function paintPiano(){const c=currentChord(),notes=midiNotes(c),l=new Set(notes.left),r=new Set(notes.right),scale=new Set(scaleSteps().map(i=>mod(i+state.key)));$$('#piano [data-midi]').forEach(el=>{const m=Number(el.dataset.midi);el.classList.toggle('is-left',chordGuideEnabled&&l.has(m));el.classList.toggle('is-right',chordGuideEnabled&&r.has(m));el.classList.toggle('in-scale',chordGuideEnabled&&scale.has(mod(m)));});}
// SVG geometry
function polar(x,y,r,a){const t=(a-90)*Math.PI/180;return [x+r*Math.cos(t),y+r*Math.sin(t)]}
function annular(cx,cy,r1,r2,a1,a2){const p1=polar(cx,cy,r2,a1),p2=polar(cx,cy,r2,a2),p3=polar(cx,cy,r1,a2),p4=polar(cx,cy,r1,a1);return `M ${p1.join(' ')} A ${r2} ${r2} 0 0 1 ${p2.join(' ')} L ${p3.join(' ')} A ${r1} ${r1} 0 0 0 ${p4.join(' ')} Z`}
function renderCircle(){let minor=state.circleMode==='minor';$$('[data-circle-mode]').forEach(b=>b.classList.toggle('active',b.dataset.circleMode===state.circleMode));let baseMajor=minor?mod(state.key+3):state.key;const majorName=noteName(baseMajor),minorName=noteName(baseMajor+9);$('#circle-key-big').innerHTML=(minor?minorName:majorName)+' <span>'+(minor?'minor':'major')+'</span>';$('#relative-key').textContent=minor?majorName+' major':minorName+' minor';$('#circle-description').textContent=minor?'Keluarga nada minor dan progresi yang lebih emosional.':'Nada di satu keluarga bisa berpindah dengan natural.';
 const chords=(minor?Array.from({length:7},(_,i)=>diatonicChord(i+1,'minor')):Array.from({length:7},(_,i)=>diatonicChord(i+1,'major')));
 $('#circle-family').innerHTML=chords.map((c,i)=>`<button class="family-chord" data-family="${i}"><span>${minor?ROM_MINOR[i]:ROM_MAJOR[i]}</span>${chordText(c)}</button>`).join('');
 let svg=`<defs><radialGradient id="globeCore"><stop stop-color="#1c3c63"/><stop offset=".55" stop-color="#172b49"/><stop offset="1" stop-color="#0e1a33"/></radialGradient><linearGradient id="ringColor" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6cdbd1"/><stop offset="1" stop-color="#836fea"/></linearGradient><filter id="halo"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
 svg+=`<circle cx="320" cy="320" r="283" fill="#101d32" stroke="#334763" stroke-width="1"/><circle cx="320" cy="320" r="270" fill="none" stroke="#67dfd4" stroke-opacity=".27" stroke-width="2"/><circle cx="320" cy="320" r="235" fill="none" stroke="#7290b8" stroke-opacity=".15" stroke-dasharray="3 9"/>`;
 // decorative globe longitude and latitude arcs (non-interactive)
 svg+=`<g opacity=".20" pointer-events="none"><circle cx="320" cy="320" r="149" fill="url(#globeCore)" stroke="#7a83d4" stroke-width="1"/><ellipse cx="320" cy="320" rx="54" ry="147" fill="none" stroke="#61a1c8"/><ellipse cx="320" cy="320" rx="105" ry="147" fill="none" stroke="#61a1c8"/><ellipse cx="320" cy="320" rx="147" ry="59" fill="none" stroke="#61a1c8"/><ellipse cx="320" cy="320" rx="147" ry="112" fill="none" stroke="#61a1c8"/></g>`;
 FIFTHS.forEach((pc,i)=>{const a1=-15+i*30,a2=a1+30;let sel=pc===baseMajor;svg+=`<path class="wheel-slice" data-wheel="${i}" data-inner="0" d="${annular(320,320,222,268,a1+.7,a2-.7)}" fill="${sel?'#254d5b':'#192b43'}" stroke="${sel?'#74eddf':'#314960'}" stroke-width="${sel?2:1}"/>`;
 const pt=polar(320,320,245,i*30);svg+=`<text class="wheel-label ${sel?'active':''}" x="${pt[0]}" y="${pt[1]+5}" text-anchor="middle" font-size="${sel?18:15}">${noteName(pc)}</text>`;
 const rel=mod(pc+9),selMin=minor&&rel===state.key,p=polar(320,320,185,i*30);svg+=`<path class="wheel-slice" data-wheel="${i}" data-inner="1" d="${annular(320,320,165,209,a1+.7,a2-.7)}" fill="${selMin?'#493969':'#22243d'}" stroke="${selMin?'#bc99fa':'#4b4a70'}" stroke-width="${selMin?2:1}"/><text class="wheel-label minor-label ${selMin?'active':''}" x="${p[0]}" y="${p[1]+4}" text-anchor="middle">${noteName(rel)}m</text>`;
 });
 svg+=`<g pointer-events="none"><circle cx="320" cy="320" r="137" fill="#102036a1" stroke="#6a9ebd" stroke-opacity=".24"/><circle cx="320" cy="320" r="118" fill="none" stroke="#6293b2" stroke-opacity=".18" stroke-dasharray="2 8"/><text x="320" y="282" text-anchor="middle" class="orbit-center-small">CURRENT KEY</text><text x="320" y="349" text-anchor="middle" class="orbit-center-big">${minor?minorName:majorName}</text><text x="320" y="377" text-anchor="middle" class="orbit-center-small">${minor?'MINOR':'MAJOR'} • ${SCALES[state.scale].label.toUpperCase()}</text><path d="M302 404 L320 418 L338 404" fill="none" stroke="#62d7d2" stroke-width="2" opacity=".6"/></g>`;
 svg+=`<circle cx="320" cy="320" r="289" fill="none" stroke="#5879a7" stroke-opacity=".14" stroke-dasharray="4 11"/>`;$('#fifths-svg').innerHTML=svg;}
function changeKey(key,scale=null,preferredSpelling=null){
 const oldKey=state.key;
 state.key=mod(key);
 state.root=state.key;
 if(scale)state.scale=scale;
 state.rootSpelling=(preferredSpelling&&ORBIT_ROOTS.some(r=>r[0]===preferredSpelling&&r[1]===state.key))?preferredSpelling:noteName(state.key);
 orbitView.root=state.key;orbitView.spelling=state.rootSpelling;
 const shift=mod(state.key-oldKey);
 if(shift)state.progression=state.progression.map(c=>c.degree?journeyRootChord(c.degree):transposeChord(c,shift));
 syncSharedRootOptions();
 $('#global-scale').value=state.scale;
 renderStudio();renderChordOrbit();renderCircle();renderJourney();renderLearning();renderCheatSheet();
}
function journeyRootChord(degree,style=state.style){return diatonicChord(degree,style)}
function setProgression(degrees){state.progression=degrees.map(d=>journeyRootChord(d));renderJourney()}
function setPreset(preset){const patterns={1452:[1,4,5,2],1564:[1,5,6,4],251:[2,5,1],1645:[1,6,4,5]};setProgression(patterns[preset]||[1,4,5,2]);$$('.preset').forEach(b=>b.classList.toggle('active',b.dataset.preset===preset));}
function progressionStyleInfo(degree){const roman=(state.style==='minor'?ROM_MINOR:ROM_MAJOR)[degree-1];return roman}
function getSuggestions(){const last=state.progression.at(-1);const deg=last?.degree||state.start;if(last&&!last.degree){return harmonyCandidates(last).map((e,i)=>({chord:e.chord,degree:null,why:e.why,label:e.why}));}const table=state.style==='minor'?HARMONY_MINOR:state.style==='jazz'?HARMONY_JAZZ:HARMONY_MAJOR;let arr=table[deg].map((d,i)=>({chord:journeyRootChord(d),degree:d,why:ROUTE_HINTS[d],label:i===0?'Paling natural':i===1?'Alternatif enak':i===2?'Coba warna lain':'Jalur baru'}));
 if(state.style==='jazz') {const tonic=state.key;const special=deg===2?chordObj(tonic+7,'7b9',-1,null):deg===5?chordObj(tonic+1,'7',-1,null):deg===1?chordObj(tonic+9,'7',-1,null):chordObj(tonic+2,'7',-1,null);arr.push({chord:special,degree:null,why:deg===5?'Substitusi tritone: dominant alternatif yang mengarah ke I.':'Secondary dominant: memberi dorongan kuat ke chord tujuan.',label:'Jazz detour'});}
 return arr;}
// Peta harmoni melingkar. Warna = jenis chord, bukan ranking.
// Klik simpul untuk MENAMBAH chord ke jalur; bisa juga dengar chord fokus tanpa menambah.
const HARMONY_RINGS=[
 {id:'M',radius:354,quality:'maj',label:'Mayor',color:'#f27680'},
 {id:'m',radius:282,quality:'m',label:'Minor',color:'#6cd4c6'},
 {id:'7',radius:207,quality:'7',label:'Dominant 7',color:'#f5c16f'},
 {id:'d',radius:136,quality:'dim',label:'Diminished',color:'#cb91ce'}
];
let harmonyFocus={root:0,quality:'maj'};
let harmonyShowAll=false;
function harmonyNodeId(c){return ({maj:'M',m:'m','7':'7',dim:'d'})[c.quality]+mod(c.root)}
function harmonyCandidates(chord){
 const r=chord.root, q=chord.quality;
 const candidates=q==='m'?[ // minor: V7/i, relative major, iv, ♭VII, VI, leading diminished
  [r+7,'7','V7 menuju minor'],[r+3,'maj','Relatif mayor'],[r+5,'m','Subdominant minor'],[r+10,'maj','♭VII'],[r+8,'maj','♭VI'],[r+11,'dim','Leading tone']
 ]:q==='7'?[ // dominant: target perfect fourth up, secondary 5ths chain, substitute
  [r+5,'maj','Resolusi mayor'],[r+5,'m','Resolusi minor'],[r+7,'7','Siklus dominant'],[r+6,'7','Substitusi tritone'],[r+2,'m','Persiapan ii'],[r+11,'dim','Diminished penghubung']
 ]:q==='dim'?[ // diminished: lead by semitone into target
  [r+1,'maj','Resolusi semitone'],[r+1,'m','Resolusi minor'],[r+8,'7','Dominant terkait'],[r+3,'dim','Simetri diminished'],[r+6,'dim','Simetri diminished'],[r+9,'dim','Simetri diminished']
 ]:[
  [r+5,'maj','IV · subdominant'],[r+7,'7','V7 · dominant'],[r+9,'m','vi · relatif minor'],[r+2,'m','ii · persiapan V'],[r+9,'7','V7/ii · secondary dominant'],[r+4,'7','V7/vi · secondary dominant'],[r+11,'dim','vii° · leading tone']
 ];
 return candidates.map(([root,quality,why])=>({chord:chordObj(root,quality,-1,null),why}));
}
function mapCoord(radius,index){const angle=(-90+index*30)*Math.PI/180;return {x:450+radius*Math.cos(angle),y:450+radius*Math.sin(angle)}}
function renderRouteSvg(){
 const nodeMap=new Map();let nodes=[];
 for(const ring of HARMONY_RINGS)for(let i=0;i<12;i++){
  // Circle-of-fifths order makes neighbouring nodes meaningful.
  const root=FIFTHS[i],c=chordObj(root,ring.quality,-1,null),id=harmonyNodeId(c);
  const pos=mapCoord(ring.radius,i);
  const node={id,c,pos,color:ring.color,ring};nodeMap.set(id,node);nodes.push(node);
 }
 const last=state.progression.at(-1);
 const rootChord=last||chordObj(state.key,'maj');
 if(!nodeMap.has(harmonyNodeId(harmonyFocus)))harmonyFocus={root:rootChord.root,quality:nodeMap.has(harmonyNodeId(rootChord))?rootChord.quality:'maj'};
 const focused=nodeMap.get(harmonyNodeId(harmonyFocus))||nodeMap.get('M0');
 const related=harmonyCandidates(focused.c).filter(x=>nodeMap.has(harmonyNodeId(x.chord)));
 const links=new Set(related.map(x=>harmonyNodeId(x.chord)));
 let svg=`<defs><marker id="harmony-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M1 1 L7 4.5 L1 8" fill="none" stroke="#f4c67e" stroke-width="1.25"/></marker><radialGradient id="harmony-core"><stop stop-color="#23363c"/><stop offset="1" stop-color="#151c22"/></radialGradient></defs>`;
 svg+=`<g class="harmony-guides" pointer-events="none">${HARMONY_RINGS.map(r=>`<circle cx="450" cy="450" r="${r.radius}" fill="none" stroke="#ffffff" stroke-opacity=".10" stroke-width="1"/>`).join('')}<circle cx="450" cy="450" r="60" fill="url(#harmony-core)" stroke="#63716d" stroke-opacity=".8"/></g>`;
 // Thin neutral transitions help the user see how the key relationships work without a web of opaque lines.
 if(harmonyShowAll){
  for(let i=0;i<12;i++){
   const a=nodeMap.get('M'+FIFTHS[i]);
   for(const [root,qual] of [[mod(a.c.root+9),'m'],[mod(a.c.root+7),'7']]){
    const b=nodeMap.get(({m:'m','7':'7'})[qual]+root);if(!b)continue;
    const mx=(a.pos.x+b.pos.x)/2,my=(a.pos.y+b.pos.y)/2;
    svg+=`<path d="M${a.pos.x.toFixed(1)} ${a.pos.y.toFixed(1)} Q${(mx*.58+450*.42).toFixed(1)} ${(my*.58+450*.42).toFixed(1)} ${b.pos.x.toFixed(1)} ${b.pos.y.toFixed(1)}" stroke="#c8a978" stroke-opacity=".17" stroke-width="1" fill="none"/>`;
   }
  }
 }
 related.forEach((entry,i)=>{
  const target=nodeMap.get(harmonyNodeId(entry.chord));if(!target||target.id===focused.id)return;
  const a=focused.pos,b=target.pos;
  const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1;
  const pa={x:a.x+dx/dist*23,y:a.y+dy/dist*23},pb={x:b.x-dx/dist*27,y:b.y-dy/dist*27};
  const curve=(i%2?1:-1)*Math.min(52,dist*.12),cx=(pa.x+pb.x)/2-dy/dist*curve,cy=(pa.y+pb.y)/2+dx/dist*curve;
  svg+=`<path class="harmony-focused-link" d="M${pa.x.toFixed(1)} ${pa.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${pb.x.toFixed(1)} ${pb.y.toFixed(1)}" stroke="#e8bd75" stroke-opacity=".67" stroke-width="2" marker-end="url(#harmony-arrow)" fill="none" pointer-events="none"/>`;
 });
 for(const n of nodes){
  const chosen=n.id===focused.id,near=links.has(n.id),dim=!near&&!chosen;
  const label=chordText(n.c),r=n.ring.id==='M'?23:n.ring.id==='m'?22:n.ring.id==='7'?21:19;
  const font=label.length>5?12.4:label.length>3?14:16;
  svg+=`<g class="harmony-node${chosen?' focused':''}${near?' neighbor':''}${dim?' distant':''}" data-harmony-node="${n.id}" role="button" tabindex="0" aria-label="${label} — tambah ke progresi" style="--harm-color:${n.color}"><title>${label} • ${n.ring.label}</title><circle cx="${n.pos.x.toFixed(1)}" cy="${n.pos.y.toFixed(1)}" r="${r}" fill="${chosen?'#353b35':'#1b2025'}" stroke="${n.color}" stroke-width="${chosen?3:1.75}"/><text x="${n.pos.x.toFixed(1)}" y="${(n.pos.y+5).toFixed(1)}" text-anchor="middle" font-size="${font}" fill="${chosen?'#ffffff':n.color}" font-weight="${chosen?800:650}" pointer-events="none">${label}</text></g>`;
 }
 svg+=`<g class="harmony-center" pointer-events="none"><text x="450" y="437" text-anchor="middle" fill="#889998" font-size="11" font-weight="600">TERPILIH</text><text x="450" y="466" text-anchor="middle" fill="#faf5e9" font-size="25" font-weight="800">${chordText(focused.c)}</text></g>`;
 const target=$('#route-svg');target.setAttribute('viewBox','0 0 900 900');target.innerHTML=svg;
 const label=$('#harmony-focus-label'),hint=$('#harmony-focus-hint');
 if(label)label.textContent=chordText(focused.c);
 if(hint)hint.textContent=`${QUALITY[focused.c.quality].label} · klik simpul untuk menambah ke progresi; panah emas menandai hubungan yang umum.`;
 const mapToggle=$('#harmony-map-all');if(mapToggle)mapToggle.setAttribute('aria-pressed',String(harmonyShowAll));
}
function addHarmonyNode(id){const match=/^(M|m|7|d)(\d{1,2})$/.exec(id||'');if(!match)return;const cfg=HARMONY_RINGS.find(r=>r.id===match[1]);if(!cfg)return;const root=Number(match[2]);if(!Number.isInteger(root)||root>11)return;
 const chord=chordObj(root,cfg.quality,-1,null);harmonyFocus={root,quality:cfg.quality};
 state.progression.push(chord);$$('.preset').forEach(b=>b.classList.remove('active'));renderJourney();playChord(chord);
}

function renderJourney(){saveLocal();const chords=state.progression;$('#progression-count').textContent=chords.length+' CHORD';$('#progression-track').innerHTML=chords.length?chords.map((c,i)=>`${i?'<span class="progression-arrow">→</span>':''}<button class="progression-chip" data-existing="${i}">${chordText(c)}<span>${c.degree?progressionStyleInfo(c.degree):'jazz'}</span></button>`).join(''):'<span class="empty-track">Pilih titik awal atau jalur cepat untuk mulai.</span>';
 graphSuggestions=getSuggestions();if(chords.length&&['maj','m','7','dim'].includes(chords.at(-1).quality))harmonyFocus={root:chords.at(-1).root,quality:chords.at(-1).quality};$('#route-options').innerHTML=graphSuggestions.map((s,i)=>`<button class="route-option" data-add-route="${i}"><span class="route-roman">${s.degree?progressionStyleInfo(s.degree):'♯'}</span><span><strong>${chordText(s.chord)}</strong><small>${s.label}</small></span></button>`).join('');renderRouteSvg();let last=chords.at(-1),d=last?.degree;$('#journey-insight').textContent=last?`${chordText(last)} — mau ke mana lagi?`:'Mulai dari chord apa?';$('#journey-explain').textContent=d?ROUTE_HINTS[d]+' Pilih salah satu cabang untuk lanjut.':'Pilih jalur cepat, atau tentukan titik awal dari daftar.';$('#journey-style').value=state.style;$('#journey-start').value=state.start;}
function addSuggestion(index){const s=graphSuggestions[index];if(!s)return;state.progression.push({...s.chord});$$('.preset').forEach(b=>b.classList.remove('active'));renderJourney();playChord(s.chord)}
function playProgression(){if(!state.progression.length){toast('Belum ada chord dalam jalur.');return}const bpm=Number($('#bpm').value),step=60/bpm*4,sequence=++playSerial;state.progression.forEach((c,i)=>playChord(c,i*step,Math.min(2.1,step*.81)));toast(`Memutar ${state.progression.length} chord · ${bpm} BPM`);}
function downloadFile(name,bytes,type){const blob=new Blob([bytes],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function midiVar(n){let bytes=[n&127];while(n>>=7)bytes.unshift((n&127)|128);return bytes}
function writeMidi(){const ppq=480,bpm=Number($('#bpm').value),seq=state.progression;if(!seq.length){toast('Buat jalur chord dulu sebelum ekspor.');return}let events=[];function push(t,bytes,priority=1){events.push({t,bytes,priority})}push(0,[0xFF,0x51,3,...[(60000000/bpm>>16)&255,(60000000/bpm>>8)&255,(60000000/bpm)&255]]);push(0,[0xC0,0]);seq.forEach((c,i)=>{let all=midiNotes(transposeChord(c,state.transpose)),beat=i*ppq*4;[...new Set([...all.left,...all.right])].forEach(n=>{let v=Math.max(40,Math.min(100,72+(n<55?-8:0)));push(beat,[0x90,n,v],1);push(beat+ppq*3.3,[0x80,n,0],0)})});events.sort((a,b)=>a.t-b.t||a.priority-b.priority);let tr=[],prev=0;for(const e of events){tr.push(...midiVar(Math.round(e.t-prev)),...e.bytes);prev=e.t}tr.push(0,0xFF,0x2F,0);function u32(x){return [(x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255]}let data=new Uint8Array([...Array.from('MThd').map(x=>x.charCodeAt(0)),...u32(6),0,0,0,1,(ppq>>8)&255,ppq&255,...Array.from('MTrk').map(x=>x.charCodeAt(0)),...u32(tr.length),...tr]);downloadFile('KULIKIN_Progression.mid',data,'audio/midi');toast('File MIDI berhasil dibuat.');}
// Music reading & notation. Noteheads and staves generated as SVG (no image assets).
const NATURAL_LETTERS=['C','D','E','F','G','A','B'];
function pitchInfo(midi){const pc=mod(midi),name=NOTE_LABELS[pc],letter=name[0],octave=Math.floor(midi/12)-1,acc=name.includes('#')?'♯':name.includes('b')?'♭':'';return {letter,octave,acc,name:name+octave}}
function naturalStep(letter,oct){return oct*7+NATURAL_LETTERS.indexOf(letter)}
function staffY(midi,clef='treble'){const p=pitchInfo(midi),baseline=clef==='treble'?160:288,ref=clef==='treble'?naturalStep('E',4):naturalStep('G',2);return baseline-(naturalStep(p.letter,p.octave)-ref)*10}
function drawStaffLines(startX=100,endX=680){let s='';for(let y=80;y<=160;y+=20)s+=`<line x1="${startX}" x2="${endX}" y1="${y}" y2="${y}" stroke="#647b93" stroke-width="1.4"/>`;for(let y=208;y<=288;y+=20)s+=`<line x1="${startX}" x2="${endX}" y1="${y}" y2="${y}" stroke="#647b93" stroke-width="1.4"/>`;return s}
function noteSvg(midi,x,clef='treble',active=false,scale=1){const y=staffY(midi,clef),base=clef==='treble'?160:288,top=clef==='treble'?80:208;let ledgers='';if(y>base+4){for(let ly=base+20;ly<=y+2;ly+=20)ledgers+=`<line x1="${x-19*scale}" x2="${x+19*scale}" y1="${ly}" y2="${ly}" stroke="#475e78" stroke-width="1.5"/>`;}if(y<top-4){for(let ly=top-20;ly>=y-2;ly-=20)ledgers+=`<line x1="${x-19*scale}" x2="${x+19*scale}" y1="${ly}" y2="${ly}" stroke="#475e78" stroke-width="1.5"/>`;}const p=pitchInfo(midi);let accidental=p.acc?`<text x="${x-25}" y="${y+6}" font-size="24" font-family="Georgia" fill="#52728c">${p.acc}</text>`:'';return `${ledgers}${accidental}<ellipse class="${active?'staff-active':'staff-note'}" cx="${x}" cy="${y}" rx="${12*scale}" ry="${8*scale}" transform="rotate(-18 ${x} ${y})"/><line x1="${x+10*scale}" x2="${x+10*scale}" y1="${y-3}" y2="${y-60}" stroke="${active?'#179d9f':'#263650'}" stroke-width="2"/>`}
function quizSvg(midi){const y=staffY(midi,'treble');return `<svg viewBox="0 0 240 130" style="max-width:240px;width:100%;height:100%;" aria-label="Tebak nada ini"><rect width="240" height="130" fill="none"/>${[20,40,60,80,100].map(y=>`<line x1="22" y1="${y}" x2="219" y2="${y}" stroke="#8da1b4" stroke-width="1.3"/>`).join('')}<text x="37" y="98" font-size="92" font-family="Georgia" fill="#b2c5df">𝄞</text>${(()=>{let step=(naturalStep(pitchInfo(midi).letter,pitchInfo(midi).octave)-naturalStep('E',4)),qy=100-step*10,lines='';if(qy>100){for(let a=120;a<=qy;a+=20)lines+=`<line x1="114" x2="154" y1="${a}" y2="${a}" stroke="#8da1b4"/>`;}if(qy<20){for(let a=0;a>=qy;a-=20)lines+=`<line x1="114" x2="154" y1="${a}" y2="${a}" stroke="#8da1b4"/>`;}return `${lines}<ellipse cx="135" cy="${qy}" rx="12" ry="7.5" transform="rotate(-18 135 ${qy})" fill="#6ce6d6"/><line x1="145" y1="${qy-3}" x2="145" y2="${qy-47}" stroke="#6ce6d6" stroke-width="2"/>`})()}</svg>`}
function renderLearning(){let lesson=state.lesson;$$('.lesson-tab').forEach(b=>b.classList.toggle('active',b.dataset.lesson===lesson));const texts={notes:'Klik sebuah nada. Perhatikan letaknya di garis paranada dan tuts piano.',chords:'Chord dibuat dari beberapa nada yang dimainkan bersamaan. Coba ganti chord di Piano Studio.',rhythm:'Kenali lama bunyi not. Tekan contoh untuk mendengarkan ketukannya.'};$('#lesson-intro').textContent=texts[lesson];let svg=`<rect x="0" y="0" width="750" height="315" fill="#f1f5fa" rx="12"/>${drawStaffLines(112,700)}<text x="20" y="75" class="staff-label">TREBLE</text><text x="22" y="204" class="staff-label">BASS</text><text x="66" y="158" font-size="89" font-family="Georgia" fill="#253c58">𝄞</text><text x="75" y="288" font-size="84" font-family="Georgia" fill="#253c58">𝄢</text>`;
 if(lesson==='notes'){let m=state.lessonNote,clef=m<60?'bass':'treble';svg+=`<circle cx="370" cy="${staffY(m,clef)}" r="34" fill="#5ae2d1" opacity=".12"/>${noteSvg(m,370,clef,true,1.12)}<text x="516" y="155" font-size="38" font-family="Inter,Segoe UI,sans-serif" font-weight="800" fill="#23435d">${shortName(m)}</text><text x="517" y="178" class="staff-label">${clef==='bass'?'TANGAN KIRI':'TANGAN KANAN'}</text>`;}
 if(lesson==='chords'){const c=currentChord(),notes=midiNotes(c);notes.left.forEach((m,i)=>svg+=noteSvg(m,300+i*23,'bass',true,.84));notes.right.forEach((m,i)=>svg+=noteSvg(m,380+i*24,'treble',true,.84));svg+=`<text x="530" y="158" font-size="32" font-weight="800" fill="#25435b">${chordText(c)}</text>`;}
 if(lesson==='rhythm'){svg+=`<text x="155" y="140" font-size="110" font-family="Georgia" fill="#263650">𝅝</text><text x="317" y="140" font-size="108" font-family="Georgia" fill="#263650">𝅗𝅥</text><text x="478" y="140" font-size="108" font-family="Georgia" fill="#263650">♩</text><text x="624" y="140" font-size="109" font-family="Georgia" fill="#263650">♪</text>${[['1 not penuh',158],['1/2 not',310],['1/4 not',473],['1/8 not',613]].map(([t,x])=>`<text x="${x}" y="183" class="staff-label" text-anchor="middle">${t}</text>`).join('')}`;}
 svg+='<text x="114" y="303" class="staff-tiny">NOTASI STANDAR • GARIS DAN SPASI</text>';$('#staff-svg').innerHTML=svg;
 if(lesson==='notes'){$('#note-picker').innerHTML=[48,50,52,53,55,57,59,60,62,64,65,67,69,71,72].map(m=>`<button data-lesson-note="${m}" class="${state.lessonNote===m?'active':''}">${shortName(m)}</button>`).join('');$('#lesson-explain').innerHTML=`<b>${shortName(state.lessonNote)}: ${state.lessonNote<60?'kunci F / bass':'kunci G / treble'}.</b> Lima garis paranada dibaca dari bawah ke atas. Kalau not bergerak naik satu spasi/garis, namanya juga naik satu tingkat. Klik not lain untuk melihat perbedaannya.`;}
 if(lesson==='chords'){$('#note-picker').innerHTML=`<button id="lesson-play-chord">▶ Dengarkan ${chordText(currentChord())}</button><button id="lesson-go-studio">Buka Piano Studio ↗</button>`;$('#lesson-explain').innerHTML=`<b>Chord ${chordText(currentChord())}</b> — tangan kiri: ${midiNotes(currentChord()).left.map(shortName).join(', ')}. Tangan kanan: ${midiNotes(currentChord()).right.map(shortName).join(', ')}. Not ditampilkan pada dua paranada.`;}
 if(lesson==='rhythm'){$('#note-picker').innerHTML=[{label:'4 ketuk',beats:4},{label:'2 ketuk',beats:2},{label:'1 ketuk',beats:1},{label:'½ ketuk',beats:.5}].map(o=>`<button data-beats="${o.beats}">▶ ${o.label}</button>`).join('');$('#lesson-explain').innerHTML='<b>Dalam birama 4/4:</b> not penuh = 4 ketuk, setengah = 2, seperempat = 1, seperdelapan = setengah ketuk. Gunakan tempo yang stabil untuk merasakannya.';}
 renderQuiz();}
function renderQuiz(){const q=state.quiz;$('#quiz-streak').textContent=q.streak+' benar berturut-turut';$('#quiz-score').textContent=q.correct+' / '+q.total;$('#quiz-note').innerHTML=quizSvg(q.midi);const opts=new Set([mod(q.midi)]);for(let k=1;opts.size<4;k++){opts.add(mod(q.midi+k*2+1))}const possible=[...opts].sort((a,b)=>a-b);$('#quiz-options').innerHTML=possible.map(pc=>`<button data-answer="${pc}" ${q.answered?'disabled':''} class="${q.answered?(pc===mod(q.midi)?'correct':''):''}">${noteName(pc)}</button>`).join('');}
function nextQuiz(){const candidates=[60,62,64,65,67,69,71,72,74,76];let before=state.quiz.midi;let next=candidates[Math.floor(Math.random()*candidates.length)];if(next===before)next=candidates[(candidates.indexOf(next)+3)%candidates.length];state.quiz.midi=next;state.quiz.answered=false;renderQuiz();$('#quiz-feedback').textContent='Pilih jawaban untuk mulai.'}
function checkAnswer(pc){let q=state.quiz;if(q.answered)return;let good=pc===mod(q.midi);q.total++;q.correct+=good?1:0;q.streak=good?q.streak+1:0;q.answered=true;renderQuiz();const button=$(`#quiz-options [data-answer="${pc}"]`);if(button&&!good)button.classList.add('incorrect');$('#quiz-feedback').textContent=good?'Pas! Itu nada '+shortName(q.midi)+'.':'Belum tepat. Jawabannya '+shortName(q.midi)+'. Coba soal berikutnya.';if(good)playNote(q.midi)}
function playRhythm(beats){const bpm=100,ctx=audioContext();if(!ctx)return;const start=ctx.currentTime+.03,tick=60/bpm;for(let i=0;i<4;i++){tone(i===0?84:79,start+i*tick,.1,.11)}tone(60,start,Math.max(.25,beats*tick*.9),.25);toast(`Nada ditahan ${beats} ketuk · tempo ${bpm} BPM`)}
// ------------------------------------------------------------
// CHEAT SHEET: a concise, interactive reference in our own design.
// ------------------------------------------------------------
const INTERVAL_NAMES=['Unison','Minor 2nd','Major 2nd','Minor 3rd','Major 3rd','Perfect 4th','Tritone','Perfect 5th','Minor 6th','Major 6th','Minor 7th','Major 7th','Octave'];
const MODE_REFERENCES=[
 {name:'Ionian',degree:0,steps:[0,2,4,5,7,9,11],desc:'Mayor yang stabil',scale:'major'},
 {name:'Dorian',degree:1,steps:[0,2,3,5,7,9,10],desc:'Minor · nada 6 terang',scale:'dorian'},
 {name:'Phrygian',degree:2,steps:[0,1,3,5,7,8,10],desc:'Minor yang gelap',scale:'phrygian'},
 {name:'Lydian',degree:3,steps:[0,2,4,6,7,9,11],desc:'Mayor · #4',scale:'lydian'},
 {name:'Mixolydian',degree:4,steps:[0,2,4,5,7,9,10],desc:'Dominant / funky',scale:'mixolydian'},
 {name:'Aeolian',degree:5,steps:[0,2,3,5,7,8,10],desc:'Natural minor',scale:'minor'},
 {name:'Locrian',degree:6,steps:[0,1,3,5,6,8,10],desc:'Diminished / tegang',scale:'locrian'}
];
function renderCheatSheet(){
 const s=scaleSteps(),minor=['minor','harmonic_minor','melodic_minor'].includes(state.scale),key=noteName(state.key);
 $('#cheat-key').textContent=key+' '+SCALES[state.scale].label;
 $('#cheat-relative').textContent=minor?'Relatif mayor: '+noteName(state.key+3)+' mayor':'Relatif minor: '+noteName(state.key+9)+' minor';
 $('#cheat-scale').innerHTML=s.map((step,i)=>`<button class="cheat-note" data-cheat-note="${60+state.key+step}"><b>${noteName(state.key+step)}</b><small>${i+1}</small></button>`).join('');
 $('#cheat-degree').innerHTML=s.map((step,i)=>`<span>${i+1} = ${step} semitone</span>`).join('');
 $('#cheat-intervals').innerHTML=INTERVAL_NAMES.map((name,i)=>`<button class="interval-row" data-cheat-note="${60+state.key+i}"><span>${i} semitone</span><b>${name}</b><strong>${noteName(state.key+i)}</strong></button>`).join('');
 const romans=minor?ROM_MINOR:ROM_MAJOR;
 const triples=s.map((_,i)=>{
  const triad=chordObj(state.key+s[i],degreeQuality(s,i,'major'));
  const intervals=[0,2,4,6].map(d=>s[(i+d)%7]+(i+d>=7?12:0)-s[i]);
  const sev=(intervals[1]===4&&intervals[2]===7&&intervals[3]===11)?'maj7':(intervals[1]===3&&intervals[2]===7&&intervals[3]===10)?'m7':(intervals[1]===3&&intervals[2]===6&&intervals[3]===10)?'m7b5':(intervals[1]===4&&intervals[3]===10)?'7':'dim7';
  return {triad,seventh:chordObj(triad.root,sev)};
 });
 $('#cheat-diatonic').innerHTML=triples.map((x,i)=>`<div class="cheat-chord-row"><b>${romans[i]}</b><button data-cheat-chord="${i}-0">${chordText(x.triad)} <small>${chordTones(x.triad).map(noteName).join(' · ')}</small></button><button data-cheat-chord="${i}-1">${chordText(x.seventh)} <small>${chordTones(x.seventh).map(noteName).join(' · ')}</small></button></div>`).join('');
 const base=state.key;
 $('#cheat-modes').innerHTML=MODE_REFERENCES.map((m,i)=>`<button class="mode-card" data-mode-index="${i}"><span class="mode-index">0${i+1}</span><b>${noteName(base+s[i])} ${m.name}</b><small>${m.desc}</small><span>${m.steps.map(v=>noteName(base+s[i]+v)).join(' · ')}</span></button>`).join('');
 $('#cheat-diatonic').onclick=e=>{const btn=e.target.closest('[data-cheat-chord]');if(!btn)return;const [i,seven]=btn.dataset.cheatChord.split('-').map(Number);const c=seven?triples[i].seventh:triples[i].triad;playChord(c);state.quality=c.quality;state.bass=-1;$('#chord-quality').value=c.quality;$('#bass-note').value=-1;changeKey(c.root)};
 $('#cheat-modes').onclick=e=>{const btn=e.target.closest('[data-mode-index]');if(!btn)return;const m=MODE_REFERENCES[Number(btn.dataset.modeIndex)];let root=base+s[m.degree];changeKey(root,m.scale);playNote(60+mod(root))};
}

// ------------------------------------------------------------
// TRANSKRIPSI LOKAL: MIDI import, single-pitch estimate, note editor.
// Audio tab hanya melalui getDisplayMedia dengan persetujuan pengguna; tidak membaca iframe lintas-origin.
// ------------------------------------------------------------
let midiVolumePercent=240;
let rollInstrument='grand'; // independent of audio transcription and the MIDI notes
// v2.9.0: Dengar Contoh uses the same piano samples + low-latency
// soft-limited output as MIDI Live, not the older two-stage compressor/master.
// Only automatic demo notes use this bus; MIDI live and normal Piano Roll stay untouched.
let gameDemoBus=null,gameDemoLimiter=null;
// Independent mix for the auto-played hand: never change the USB MIDI or metronome gain.
let gameCompanionBus=null;
function gameDemoDestination(ctx){
 if(!ctx)return null;
 if(gameDemoBus&&gameDemoBus.context===ctx)return gameDemoBus;
 const gain=ctx.createGain(),soft=ctx.createWaveShaper(),output=ctx.createGain();
 const curve=new Float32Array(2049),norm=Math.tanh(1.55);
 for(let i=0;i<curve.length;i++){
  const x=i/(curve.length-1)*2-1;
  curve[i]=Math.tanh(1.55*x)/norm*.94;
 }
 soft.curve=curve;soft.oversample='none';output.gain.value=.94;
 gain.connect(soft);soft.connect(output);output.connect(ctx.destination);
 gameDemoBus=gain;gameDemoLimiter=soft;
 updateGameDemoVolume();
 return gameDemoBus;
}
function updateGameDemoVolume(){
 if(!gameDemoBus)return;
 const slider=document.getElementById('piano-game-demo-volume');
 const value=Math.max(50,Math.min(320,Number(slider?.value)||320));
 const ctx=gameDemoBus.context;
 gameDemoBus.gain.setTargetAtTime(value/100,ctx.currentTime,.012);
}
function playRollInstrumentNote(midi,duration=.7,volume=.3,output=null){
 const ctx=audioContext();if(!ctx)return;
 const destination=output||master;
 if(rollInstrument==='electric'){
  if(window.KULIKIN_ELECTRIC_PIANO?.play({context:ctx,destination,midi,when:ctx.currentTime+.008,duration,volume}))return;
 }
 if(rollInstrument==='grand_hall'&&(pianoBankReady||window.KULIKIN_CONCERT?.ready)){
  const hall=window.KULIKIN_CONCERT_HALL?.previewInput(ctx,destination)||destination;
  sampledTone(midi,ctx.currentTime+.008,duration,volume,hall,true,true);
  return;
 }
 if(output){
  if(pianoBankReady||window.KULIKIN_CONCERT?.ready){
   sampledTone(midi,ctx.currentTime+.008,duration,volume,destination,true,false);
  }else{
   // First use: start sample-bank loading without dropping the note.
   tone(midi,null,duration,volume);
  }
  return;
 }
 tone(midi,null,duration,volume);
}
function gameCompanionDestination(ctx){
 if(!ctx)return null;
 if(gameCompanionBus&&gameCompanionBus.context===ctx)return gameCompanionBus;
 // Same sampler/soft limiter as Dengar Contoh, but with its OWN volume control.
 const gain=ctx.createGain(),soft=ctx.createWaveShaper(),output=ctx.createGain();
 const curve=new Float32Array(2049),norm=Math.tanh(1.55);
 for(let i=0;i<curve.length;i++){
  const x=i/(curve.length-1)*2-1;curve[i]=Math.tanh(1.55*x)/norm*.94;
 }
 soft.curve=curve;soft.oversample='none';output.gain.value=.94;
 gain.connect(soft);soft.connect(output);output.connect(ctx.destination);
 gameCompanionBus=gain;updateGameCompanionVolume();return gain;
}
function updateGameCompanionVolume(){
 if(!gameCompanionBus)return;
 const slider=document.getElementById('piano-game-companion-volume');
 const percent=Math.max(50,Math.min(400,Number(slider?.value)||320));
 const ctx=gameCompanionBus.context;
 gameCompanionBus.gain.setTargetAtTime(percent/100,ctx.currentTime,.012);
}
function playGameSampleNote(midi,duration,velocity,bus){
 if(!bus)return;
 // Shared sample and velocity response, whether Dengar Contoh or auto accompaniment.
 const ctx=bus.context;
 const sample=window.KULIKIN_LIVE_AUDIO?.getSample?.(midi);
 if(!sample?.buffer){
  void loadPianoBank();
  // Fallback remains audible if sample bank has not finished loading.
  playRollInstrumentNote(midi,Math.max(.08,Number(duration)||.5),Math.max(.42,(Number(velocity)||80)/127*.75));
  return;
 }
 const t=ctx.currentTime+.004,src=ctx.createBufferSource(),env=ctx.createGain();
 const rate=Math.pow(2,(midi-sample.base)/12),vel=Math.max(1,Math.min(127,Number(velocity)||90))/127;
 const amp=.032+Math.pow(vel,1.36)*.34;
 const hold=Math.max(.06,Math.min(8,Number(duration)||.5));
 const total=Math.max(.08,sample.buffer.duration/rate);
 const stopAt=t+Math.min(total-.015,hold+.23);
 src.buffer=sample.buffer;src.playbackRate.value=rate;
 env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(amp,t+.003);
 env.gain.setValueAtTime(amp,Math.max(t+.004,stopAt-.2));
 env.gain.exponentialRampToValueAtTime(.0001,Math.max(t+.024,stopAt-.006));
 src.connect(env);env.connect(bus);
 src.onended=()=>{try{src.disconnect();env.disconnect();}catch(_){}};
 src.start(t);src.stop(Math.max(t+.04,stopAt));
}
function playGameDemoNote(midi,duration,velocity){
 const ctx=audioContext();if(!ctx)return;
 playGameSampleNote(midi,duration,velocity,gameDemoDestination(ctx));
}
function playGameCompanionNote(midi,duration,velocity){
 const ctx=audioContext();if(!ctx)return;
 playGameSampleNote(midi,duration,velocity,gameCompanionDestination(ctx));
}
function updateRollInstrumentUI(){
 const selected=$('#roll-sound');if(selected)selected.value=rollInstrument;
 const hint=$('.roll-live-hint');if(hint)hint.textContent=rollInstrument==='electric'?'Electric Piano · Rhodes-style':rollInstrument==='grand_hall'?'Concert Hall · Yamaha C5 · reverb & sustain':'Grand Piano · Yamaha C5';
}
function midiPreviewGain(){return midiVolumePercent/100;}
// Gain for Piano Roll preview only. The sample instruments clamp note velocity,
// so boosting note velocity alone did not actually raise playback volume.
function rollOutputGain(){return Math.min(4.1,1.35*midiPreviewGain());}
function updateRollOutputGain(){
 if(!rollVoiceBus)return;
 const now=rollVoiceBus.context.currentTime;
 rollVoiceBus.gain.cancelScheduledValues(now);
 rollVoiceBus.gain.setTargetAtTime(rollOutputGain(),now,.025);
}
function midiExportVelocity(){return Math.max(1,Math.min(127,Math.round(60+25*midiPreviewGain())));}
let rollTranspose=0; // Semitone offset for piano roll only; imported/analyzed notes remain unchanged.
const rollPitch=note=>note.midi+rollTranspose;
function loadRollTranspose(){try{const saved=Number(localStorage.getItem('kulikin-roll-transpose-v1'));if(Number.isInteger(saved))rollTranspose=Math.max(-12,Math.min(12,saved));}catch(_){}}
function changeRollTranspose(next){
 const shift=Math.max(-12,Math.min(12,Math.round(Number(next)||0)));
 if(shift===rollTranspose)return;
 const resume=rollState.playing;
 if(resume)stopRoll();
 rollTranspose=shift;
 try{localStorage.setItem('kulikin-roll-transpose-v1',String(shift));}catch(_){}
 renderRoll();
 if(resume)playRoll();
}
function updateRollTransposeUI(){
 const shift=rollTranspose;
 $('#roll-shift-label').textContent=(shift>0?'+':'')+shift;
 $('#roll-shift-down').disabled=shift<=-12;
 $('#roll-shift-up').disabled=shift>=12;
 $('#roll-shift-reset').disabled=shift===0;
 const hidden=rollState.notes.filter(n=>rollPitch(n)<ROLL_LOW||rollPitch(n)>ROLL_HIGH).length;
 const explanation=shift===0?'Nada asli':(shift>0?`Naik ${shift} semitone`:`Turun ${Math.abs(shift)} semitone`);
 $('#roll-shift-status').textContent=explanation+' · suara, tampilan, dan MIDI ekspor ikut berubah'+(hidden?` · ${hidden} not di luar 88 tuts`:'');
}
let rollPracticeMode=false, rollPreparedNotes=[];
let fallRenderCache=[],fallLongestNote=.1,fallBackdropCanvas=null,fallBackdropKey=""; // Source MIDI durations are the default, no hidden practice shortening.
const rollState={notes:[],seconds:16,playing:false,timers:[],raf:0,playStarted:0,playBase:0,playhead:-2.8,rate:1,objectURL:null,sourceBuffer:null,filename:'',worker:null,sourcePCM:null,sourceRate:11025,midiTempoMap:null,midiDivision:480,midiBpm:110,midiMeter:{numerator:4,denominator:4}};
// Import a live MIDI take without quantizing or altering the timestamps.
window.KULIKIN_LIVE_TO_ROLL=(events, options={})=>{
 const notes=(Array.isArray(events)?events:[]).filter(n=>Number.isInteger(n.midi)&&n.midi>=21&&n.midi<=108&&Number.isFinite(n.start)&&Number.isFinite(n.duration)&&n.duration>0)
  .map(n=>({midi:n.midi,start:Math.max(0,n.start),duration:Math.max(.025,n.duration),velocity:n.velocity||80,source:'midi-live'}))
  .sort((a,b)=>a.start-b.start||a.midi-b.midi);
 if(!notes.length)return false;
 const liveBpm=Math.max(40,Math.min(240,Math.round(Number(options.bpm)||120)));
 stopRoll();rollState.notes=notes;rollState.midiAll=null;rollState.midiTempoMap=[{tick:0,sec:0,us:Math.round(60000000/liveBpm),bpm:liveBpm}];
 rollState.sourceBuffer=null;rollState.sourcePCM=null;rollState.midiBpm=liveBpm;rollState.midiDivision=480;rollState.midiMeter=([1,2,3,4,6].includes(Number(options.meter?.numerator))&&[1,4,8].includes(Number(options.meter?.denominator)))?{numerator:Number(options.meter.numerator),denominator:Number(options.meter.denominator)}:{numerator:4,denominator:4};
 $('#midi-track-info').hidden=true;$('#roll-bpm').value=String(liveBpm);
 rollState.seconds=Math.max(16,notes.reduce((v,n)=>Math.max(v,n.start+n.duration),0)+2);rollState.playhead=-2.8;rollState.filename='KULIKIN_Live_MIDI';
 window.KulikinUI?.source('USB MIDI Live','MIDI');
 renderRoll();
 document.querySelector('[data-page="transcribe"]')?.click();
 openTranscribeTab('roll',true);
 return true;
};

// Public read-only snapshot for the optional Piano Game. The original notes and
// tempo map are never changed by game scoring or slower practice playback.
window.KULIKIN_GAME_BRIDGE={
 getSong:()=>({notes:rollState.notes.map(n=>({midi:n.midi+rollTranspose,start:n.start,duration:n.duration,velocity:n.velocity||90})).filter(n=>n.midi>=21&&n.midi<=108),
  duration:Math.max(1,rollState.notes.reduce((v,n)=>Math.max(v,n.start+n.duration),0)),name:rollState.filename||'Lagu dari Piano Roll',transpose:rollTranspose,
  bpm:Math.max(20,Math.min(400,Number(rollState.midiBpm)||120)),
  tempoMap:(Array.isArray(rollState.midiTempoMap)&&rollState.midiTempoMap.length?rollState.midiTempoMap:[]).map(e=>({tick:e.tick,sec:e.sec,bpm:e.bpm})),
  division:rollState.midiDivision||480,
  meter:rollState.midiMeter||{numerator:4,denominator:4}}),
 stopPianoRoll:()=>stopRoll(),
 // Keep the game metronome on the SAME unlocked Web Audio output as the piano.
 getMetronomeContext:()=>audioContext(),
 playClick:(midi)=>playRollInstrumentNote(midi,.5,.24),
 prepareDemoAudio:()=>{const ctx=audioContext();if(ctx){gameDemoDestination(ctx);updateGameDemoVolume();void loadPianoBank();}},
 setDemoVolume:()=>updateGameDemoVolume(),
 playDemoNote:(midi,duration,velocity)=>playGameDemoNote(midi,duration,velocity),
 playCompanionNote:(midi,duration,velocity)=>playGameCompanionNote(midi,Math.min(8,Math.max(.08,duration||.5)),velocity),
 prepareCompanionAudio:()=>{const ctx=audioContext();if(ctx){gameCompanionDestination(ctx);updateGameCompanionVolume();void loadPianoBank();}},
 setCompanionVolume:()=>updateGameCompanionVolume(),
 showMIDIImport:()=>$('#source-midi')?.click()
};
const ROLL_H=20,ROLL_LOW=21,ROLL_HIGH=108;
let FALL_W=26,FALL_B=17,FALL_WIDTH=1352,FALL_H=460,FALL_LOW=21,FALL_HIGH=108,FALL_LOOKAHEAD=3.15;
const fallWhites=Array.from({length:FALL_HIGH-FALL_LOW+1},(_,i)=>FALL_LOW+i).filter(n=>![1,3,6,8,10].includes(n%12));
const fallAll=Array.from({length:FALL_HIGH-FALL_LOW+1},(_,i)=>FALL_LOW+i);

let fallLastActive='',fallCanvasReady=false;
function fallPosition(midi){
 const idx=fallWhites.indexOf(midi);if(idx>=0)return {x:idx*FALL_W,w:FALL_W,black:false};
 const before=fallWhites.filter(n=>n<midi).length;return {x:before*FALL_W-FALL_B/2,w:FALL_B,black:true};
}
function setupFallingKeyboard(){
 if(fallCanvasReady)return;const canvas=$('#fall-canvas'), keys=$('#fall-keys');
 if(!canvas||!keys)return;
 canvas.width=FALL_WIDTH;canvas.height=FALL_H;canvas.style.width=FALL_WIDTH+'px';canvas.style.height=FALL_H+'px';
 const stage=$('#fall-stage');stage.style.width='100%';keys.style.width='100%';
 for(const midi of fallWhites){const position=fallPosition(midi),b=document.createElement('button');
  b.className='fall-white-key';b.type='button';b.dataset.fallMidi=midi;
  b.style.left=position.x+'px';b.style.width=position.w+'px';
  b.title=shortName(midi);b.textContent=mod(midi)===0?shortName(midi):'';keys.appendChild(b);}
 for(const midi of fallAll.filter(m=>[1,3,6,8,10].includes(m%12))){const position=fallPosition(midi),b=document.createElement('button');
  b.className='fall-black-key';b.type='button';b.dataset.fallMidi=midi;
  b.style.left=position.x+'px';b.style.width=position.w+'px';b.title=shortName(midi);keys.appendChild(b);}
 keys.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-fall-midi]');if(!b)return;e.preventDefault();const midi=Number(b.dataset.fallMidi);playRollInstrumentNote(midi,.7,.30);flashKey(midi);b.classList.add('is-active',midi<60?'hand-left':'hand-right');setTimeout(()=>{if(!rollState.playing){b.classList.remove('is-active','hand-left','hand-right')}},300);});
 fallCanvasReady=true;requestAnimationFrame(resizeFallCanvas);
}
function resizeFallCanvas(){
 const panel=$('#fall-scroller'),canvas=$('#fall-canvas'),stage=$('#fall-stage'),keys=$('#fall-keys');
 if(!panel||!canvas||!stage||!keys||!fallCanvasReady)return;
 // Fullscreen uses the actual space above the keys, not window.innerHeight - a fixed guess.
 // The CSS flex layout owns the visible height; the canvas pixel buffer follows it.
 const expanded=document.body.classList.contains('roll-fullscreen');
 const visibleHeight=expanded?Math.round(canvas.getBoundingClientRect().height):460;
 FALL_H=expanded?Math.max(180,visibleHeight):460;
 FALL_LOOKAHEAD=expanded?Math.min(6.0,Math.max(3.2,FALL_H/140)):3.15;
 FALL_WIDTH=Math.max(300,Math.floor(panel.clientWidth-2));FALL_W=FALL_WIDTH/fallWhites.length;FALL_B=FALL_W*.64;
 const dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1));
 const pixelW=Math.round(FALL_WIDTH*dpr),pixelH=Math.round(FALL_H*dpr);
 if(canvas.width!==pixelW||canvas.height!==pixelH){canvas.width=pixelW;canvas.height=pixelH;}
 canvas.style.width='100%';canvas.style.height=expanded?'':'460px';
 canvas.getContext('2d')?.setTransform(dpr,0,0,dpr,0,0);
 stage.style.width='100%';stage.style.minWidth='0';keys.style.width='100%';
 for(const b of keys.querySelectorAll('[data-fall-midi]')){const pos=fallPosition(Number(b.dataset.fallMidi));b.style.left=(pos.x/FALL_WIDTH*100)+'%';b.style.width=(pos.w/FALL_WIDTH*100)+'%';}
 drawFallingRoll();
}
function fallTime(sec){const x=Math.max(0,sec);return String(Math.floor(x/60)).padStart(2,'0')+':'+String(Math.floor(x%60)).padStart(2,'0')}
function preparedNotes(){return rollPreparedNotes.length?rollPreparedNotes:rollState.notes;}
function refreshPreparedNotes(){
 rollPreparedNotes=window.KulikinRollTools?.prepareNotes(rollState.notes,{practice:rollPracticeMode})||rollState.notes.map(n=>({...n,hand:n.midi<60?'left':'right'}));
 // Cache pitch names and the sorted time index only when MIDI/transpose changes.
 // The animation reads just the notes near the playhead, not the full score.
 fallRenderCache=preparedNotes().map(n=>({n,start:n.start,end:n.start+n.duration,midi:rollPitch(n),name:shortName(rollPitch(n)),low:n.hand==='left'})).sort((a,b)=>a.start-b.start||a.midi-b.midi);
 fallLongestNote=fallRenderCache.reduce((v,n)=>Math.max(v,n.end-n.start),.1);
}
function openTranscribeTab(tab,scroll=false){
 const page=$('#page-transcribe');if(!page)return;
 const pane=page.querySelector(`[data-workflow-pane="${tab}"]`);if(!pane)return;
 page.querySelectorAll('[data-workflow-pane]').forEach(p=>p.classList.toggle('is-workflow-active',p===pane));
 page.querySelectorAll('[data-workflow]').forEach(b=>{const active=b.dataset.workflow===tab;b.classList.toggle('active',active);b.setAttribute('aria-selected',active?'true':'false');});
 if(scroll){requestAnimationFrame(()=>{const nav=$('#transcribe-workflow');(nav||pane).scrollIntoView({behavior:'smooth',block:'start'});if(tab==='roll')setTimeout(resizeFallCanvas,100);});}
 else if(tab==='roll')requestAnimationFrame(resizeFallCanvas);
}
function fallDuration(){return Math.max(1,rollState.seconds,rollState.notes.reduce((max,n)=>Math.max(max,n.start+n.duration),0));}
// Every visible falling note in NORMAL Piano Roll gets a full pitch + octave
// label (C3, A#4, Bb2...), even if its bar is very short or a black key.
// Draw badges after all bars so they remain legible on dense MIDI chords.
// O(log N) search into the prepared MIDI score.
function fallIndexAt(sec){
 let lo=0,hi=fallRenderCache.length;
 while(lo<hi){const mid=(lo+hi)>>1;if(fallRenderCache[mid].start<sec)lo=mid+1;else hi=mid;}
 return lo;
}
function drawFallBackdrop(ctx,w,h,dpr){
 const signature=w+':'+h+':'+dpr;
 if(fallBackdropKey!==signature||!fallBackdropCanvas){
  const off=document.createElement('canvas');off.width=Math.round(w*dpr);off.height=Math.round(h*dpr);
  const ink=off.getContext('2d');ink.setTransform(dpr,0,0,dpr,0,0);
  const bg=ink.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#17191b');bg.addColorStop(1,'#20262a');ink.fillStyle=bg;ink.fillRect(0,0,w,h);
  for(let i=0;i<fallWhites.length;i++){
   if(i%2===0){ink.fillStyle='#24383b38';ink.fillRect(i*FALL_W,0,FALL_W,h)}
   ink.strokeStyle='#3554573a';ink.lineWidth=1;ink.beginPath();ink.moveTo(i*FALL_W+.5,0);ink.lineTo(i*FALL_W+.5,h);ink.stroke();
  }
  for(const midi of fallAll){if(![1,3,6,8,10].includes(midi%12))continue;
   const position=fallPosition(midi);ink.fillStyle='#080d0e44';ink.fillRect(position.x,0,position.w,h);
  }
  fallBackdropCanvas=off;fallBackdropKey=signature;
 }
 ctx.drawImage(fallBackdropCanvas,0,0,w,h);
}
const fallLabelWidths=new Map();
function drawFallNoteLabels(ctx,labels,w,h){
 // Clear pitch labels stay close to the note tips; don't pile up 100 badges
 // on very dense chords, which previously caused both clutter and frame drops.
 const occupied=new Map(),fontSize=w<750?9:10,badgeH=16;
 if(labels.length>64){labels.sort((a,b)=>b.tip-a.tip);labels.length=64;}
 ctx.save();ctx.font='800 '+fontSize+'px system-ui,sans-serif';
 for(const n of labels){
  let badgeW=fallLabelWidths.get(n.midi+':'+fontSize);
  if(!badgeW){badgeW=Math.min(48,Math.max(22,Math.ceil(ctx.measureText(n.name).width)+7));fallLabelWidths.set(n.midi+':'+fontSize,badgeW);}
  const cx=n.x+n.w/2,left=Math.max(2,Math.min(w-badgeW-2,cx-badgeW/2));
  const origin=Math.max(2,Math.min(h-badgeH-3,n.tip-badgeH-3));
  const lane=Math.floor((left+badgeW/2)/24);
  let y=origin,found=false;
  for(let attempt=0;attempt<6;attempt++){
   const test=Math.max(2,origin-attempt*18);
   let collision=false;
   for(let side=-1;side<=1&&!collision;side++)for(const o of occupied.get(lane+side)||[]){
    if(left<o.x+o.w+1&&left+badgeW>o.x-1&&test<o.y+o.h+1&&test+badgeH>o.y-1){collision=true;break;}
   }
   if(!collision){y=test;found=true;break;}
  }
  if(!found)continue; // don't place a label over a neighbouring note
  const bucket=occupied.get(lane)||[];bucket.push({x:left,y,w:badgeW,h:badgeH});occupied.set(lane,bucket);
  ctx.fillStyle='rgba(8,20,29,.93)';ctx.strokeStyle=n.low?'#b9c5ff':'#ffd2a3';ctx.lineWidth=.9;
  ctx.beginPath();if(ctx.roundRect)ctx.roundRect(left,y,badgeW,badgeH,4);else ctx.rect(left,y,badgeW,badgeH);
  ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(n.name,left+badgeW/2,y+badgeH/2+.5);
 }
 ctx.restore();
}
function drawFallingRoll(){
 const canvas=$('#fall-canvas');if(!canvas||!fallCanvasReady)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const w=FALL_WIDTH,h=FALL_H,now=rollState.playhead,pps=h/FALL_LOOKAHEAD;
 ctx.clearRect(0,0,w,h);
 drawFallBackdrop(ctx,w,h,Math.min(2,Math.max(1,window.devicePixelRatio||1)));
 const first=Math.max(-4,Math.ceil(now));for(let sec=first;sec<=now+FALL_LOOKAHEAD;sec++){
  const y=h-(sec-now)*pps;if(y<0||y>h)continue;ctx.strokeStyle=sec%4===0?'#659e9e46':'#7596971c';ctx.lineWidth=sec%4===0?1.4:1;
  ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(w,y+.5);ctx.stroke();
  if(sec>=0&&sec%4===0){ctx.fillStyle='#8baacc';ctx.font='11px system-ui';ctx.fillText(fallTime(sec),8,Math.max(13,y-5));}}
 const fallingLabels=[],activeHands=new Map();
 // Binary search the visible time interval: O(log N + visible notes).
 const from=fallIndexAt(now-fallLongestNote-.05),until=now+FALL_LOOKAHEAD+.05;
 for(let i=from;i<fallRenderCache.length;i++){
  const item=fallRenderCache[i];if(item.start>until)break;
  const n=item.n,displayMidi=item.midi;if(displayMidi<FALL_LOW||displayMidi>FALL_HIGH)continue;
  if(item.end<now-.05)continue;
  const yBottom=h-(n.start-now)*pps, yTop=h-(n.start+n.duration-now)*pps;
  if(yBottom<0||yTop>h)continue;
  const pos=fallPosition(displayMidi),x=pos.x+2,width=pos.w-4,top=Math.max(-2,yTop),bottom=Math.min(h+2,yBottom),height=Math.max(0,bottom-top);
  if(height<1)continue;
  const active=n.start<=now&&now<n.start+n.duration,low=item.low;
  if(active&&rollState.playing){const hand=low?'hand-left':'hand-right';if(!activeHands.has(displayMidi))activeHands.set(displayMidi,hand);else if(activeHands.get(displayMidi)!==hand)activeHands.set(displayMidi,'hand-both');}
  let topColor=low?'#c0c9ff':'#ffd1a0',baseColor=low?'#566ee5':'#d67730';
  const grad=ctx.createLinearGradient(x,top,x+width,top);grad.addColorStop(0,baseColor);grad.addColorStop(.55,topColor);grad.addColorStop(1,baseColor);
  ctx.fillStyle=grad;ctx.shadowBlur=active?18:6;ctx.shadowColor=low?'#7997ff96':'#ffa260a0';
  ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,top,width,height,Math.min(5,height/2));else ctx.rect(x,top,width,height);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle='#ffffff7a';ctx.fillRect(x+2,top+2,Math.max(1,width-4),Math.min(2,height-2));
  fallingLabels.push({midi:displayMidi,name:item.name,x,w:width,tip:bottom,low});
 }
 drawFallNoteLabels(ctx,fallingLabels,w,h);
 if(!rollState.notes.length){
  ctx.textAlign='center';ctx.fillStyle='#a5c9d6';ctx.font='600 18px system-ui';ctx.fillText('Belum ada nada',w/2,h*.42);
  ctx.font='12px system-ui';ctx.fillStyle='#769caf';ctx.fillText('Tangkap audio tab atau unggah file audio, lalu klik Deteksi Audio → MIDI',w/2,h*.42+28);
  ctx.textAlign='left';
 }
 ctx.shadowColor='#58ebdc';ctx.shadowBlur=14;ctx.fillStyle='#65ffdf';ctx.fillRect(0,h-3,w,3);ctx.shadowBlur=0;

 const signature=[...activeHands].sort((a,b)=>a[0]-b[0]).map(([m,h])=>m+':'+h).join(',');
 if(signature!==fallLastActive){$$('#fall-keys [data-fall-midi]').forEach(b=>{const hand=activeHands.get(Number(b.dataset.fallMidi));b.classList.toggle('is-active',!!hand);b.classList.toggle('hand-left',hand==='hand-left');b.classList.toggle('hand-right',hand==='hand-right');b.classList.toggle('hand-both',hand==='hand-both');});fallLastActive=signature;}
 const end=fallDuration();const clockText=fallTime(now)+' / '+fallTime(end);if($('#fall-current-time').textContent!==clockText)$('#fall-current-time').textContent=clockText;
 const seek=$('#fall-seek');if(seek.max!==String(end))seek.max=String(end);if(!seek.matches(':active'))seek.value=String(Math.max(0,Math.min(now,end)));
 $('#fall-counter').textContent=now<0?String(Math.ceil(-now))+' · mulai':rollState.playing?'● BERJALAN':'● SIAP';
}
function renderRoll(){
 refreshPreparedNotes();
 const zoom=Number($('#roll-zoom').value),bpm=Math.max(20,Math.min(400,Number($('#roll-bpm').value)||110)),length=Math.max(16,rollState.seconds+2),width=Math.ceil(length*zoom),height=(ROLL_HIGH-ROLL_LOW+1)*ROLL_H;
 const beat=60/bpm,beats=Math.ceil(length/beat);
 let grid=`<div class="roll-background" style="width:${width}px;height:${height}px"></div>`;
 for(let note=ROLL_HIGH;note>=ROLL_LOW;note--){const y=(ROLL_HIGH-note)*ROLL_H;grid+=`<div class="roll-row ${[1,3,6,8,10].includes(note%12)?'sharprow':''}" style="top:${y}px;width:${width}px"><span class="roll-note-label">${shortName(note)}</span></div>`}
 const map=rollState.midiTempoMap;
 const guide=[];
 if(map&&map.length){
   let count=0;
   for(let seg=0;seg<map.length;seg++){
     const from=map[seg].sec,to=Math.min(length,map[seg+1]?.sec??length),step=map[seg].us/1000000;
     for(let t=from;t<=to+1e-5&&guide.length<2500;t+=step){if(t<to-1e-5||seg===map.length-1){guide.push({sec:t,number:count++});}}
   }
 }else for(let i=0;i<=beats;i++)guide.push({sec:i*beat,number:i});
 for(const tick of guide){const x=tick.sec*zoom,i=tick.number;grid+=`<div class="roll-beat ${i%4===0?'is-bar':''}" style="left:${x}px;height:${height}px">${i%4===0?'<span class="roll-bar-number">'+(Math.floor(i/4)+1)+'</span>':''}</div>`}
 preparedNotes().forEach((n,i)=>{const displayMidi=rollPitch(n),x=Math.max(0,n.start*zoom),w=Math.max(9,n.duration*zoom-2),y=(ROLL_HIGH-displayMidi)*ROLL_H+2;if(displayMidi<ROLL_LOW||displayMidi>ROLL_HIGH)return;grid+=`<button class="roll-note ${n.hand==='left'?'hand-left':'hand-right'}" data-roll-note="${n.sourceIndex??i}" style="left:${x}px;top:${y}px;width:${w}px;height:${ROLL_H-3}px" title="${shortName(displayMidi)} · ${n.start.toFixed(2)}s (klik hapus)">${shortName(displayMidi)}</button>`});
 grid+=`<div id="roll-playhead" class="roll-playhead" style="left:${rollState.playhead*zoom}px;height:${height}px"></div>`;
 const el=$('#roll-track');el.style.width=width+'px';el.style.height=height+'px';el.innerHTML=grid;
 $('#roll-info').textContent=`${rollState.notes.length} nada · ${Math.round(length)} detik · editor tersedia`;
 updateRollTransposeUI();
 setupFallingKeyboard();drawFallingRoll();
 window.dispatchEvent(new Event('kulikin:roll-notes-changed'));
}
function addRollNote(midi,start,duration=null,source='manual'){
 if(!Number.isFinite(midi)||!Number.isFinite(start)||midi<ROLL_LOW||midi>ROLL_HIGH)return;
 const bpm=Math.max(20,Math.min(400,Number($('#roll-bpm').value)||110)),beat=60/bpm;
 const rawStart=Math.max(0,start),snap=$('#roll-snap-grid')?.checked;rollState.notes.push({midi:Math.round(midi),start:snap?Math.round(rawStart/beat*4)/4*beat:rawStart,duration:duration||beat,source});
 rollState.notes.sort((a,b)=>a.start-b.start||a.midi-b.midi);
 rollState.seconds=Math.max(rollState.seconds,start+(duration||beat)+1);renderRoll();
}
// Music runs from the Web Audio clock; no 10,000 individual setTimeout callbacks.
// A short look-ahead prevents stutters when painting the large falling-note canvas.
let rollVoiceBus=null,rollVoiceLimiter=null,rollTremoloOsc=null,rollTremoloDepth=null,rollTremoloGain=null,rollHallFX=null,rollScheduleTimer=0,rollPlayRequest=0;
function silenceRollAudio(){
 if(!rollVoiceBus)return;
 const bus=rollVoiceBus,limiter=rollVoiceLimiter,tremOsc=rollTremoloOsc,tremDepth=rollTremoloDepth,tremGain=rollTremoloGain,hallFX=rollHallFX;
 rollVoiceBus=null;rollVoiceLimiter=null;rollTremoloOsc=null;rollTremoloDepth=null;rollTremoloGain=null;rollHallFX=null;
 const t=bus.context.currentTime;
 try{bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(Math.max(.0001,bus.gain.value),t);bus.gain.exponentialRampToValueAtTime(.0001,t+.045);}catch(_){}
 if(tremOsc){try{tremOsc.stop(t+.07)}catch(_){}}
 setTimeout(()=>{try{bus.disconnect();limiter?.disconnect();tremOsc?.disconnect();tremDepth?.disconnect();tremGain?.disconnect();hallFX?.disconnect()}catch(_){}},360);
}
function stopRoll(){
 ++rollPlayRequest;
 window.KULIKIN_BACKING?.stop();
 rollState.playing=false;for(const t of rollState.timers)clearTimeout(t);rollState.timers=[];
 if(rollScheduleTimer){clearInterval(rollScheduleTimer);rollScheduleTimer=0;}
 silenceRollAudio();
 cancelAnimationFrame(rollState.raf);rollState.raf=0;
 $('#roll-play').textContent='▶ Putar';fallLastActive='__stopped__';drawFallingRoll();
}
async function playRoll(){
 if(rollState.playing){stopRoll();$('#roll-play').textContent='▶ Lanjutkan';return;}
 if(!rollState.notes.length){toast('Belum ada nada. Klik Contoh atau impor MIDI dulu.');return;}
 let ctx=audioContext();
 if(!ctx){
  // A previously disabled Output Audio should not leave Play seemingly running silently.
  toast('Suara masih nonaktif. Klik Suara aktif di Piano Studio sebelum memutar Piano Roll.');
  return;
 }
 // Resume from this real click before downloading samples / scheduling audio.
 try{if(ctx.state!=='running')await ctx.resume();}catch(err){toast('Chrome belum bisa mengeluarkan audio: '+(err?.message||'periksa audio interface'));return;}
 if(ctx.state!=='running'){toast('Audio Chrome belum aktif. Periksa output audio Windows.');return;}
 // Unlike the old code, start the clock only after decoding the local sample bank.
 const serial=++rollPlayRequest;
 if(rollInstrument!=='electric'&&!pianoBankReady){
  const button=$('#roll-play');button.disabled=true;button.textContent='Menyiapkan piano…';
  try{await loadPianoBank();if(ctx.state==='suspended')await ctx.resume();}finally{button.disabled=false;}
  if(serial!==rollPlayRequest)return;
  if(!pianoBankReady){button.textContent='▶ Putar';toast('Sampel piano belum siap. Coba sekali lagi.');return;}
 }
 if(rollInstrument==='grand_hall'&&!window.KULIKIN_CONCERT?.ready){
  const button=$('#roll-play');button.disabled=true;button.textContent='Menyiapkan Concert Hall…';
  try{await Promise.race([window.KULIKIN_CONCERT?.load(ctx)||Promise.resolve(false),new Promise(r=>setTimeout(r,3200))]);}
  catch(e){console.warn('Concert sample tidak tersedia, memakai piano lokal:',e)}
  finally{button.disabled=false;button.textContent='▶ Putar';}
  if(serial!==rollPlayRequest)return;
 }
 if(ctx.state==='suspended'){try{await ctx.resume();}catch(_){}}
 if(ctx.state!=='running'){toast('Piano Roll belum bisa berbunyi. Tutup EZkeys atau gunakan audio interface dalam mode bersama (shared).');return;}
 stopRoll();const end=fallDuration();if(rollState.playhead>=end)rollState.playhead=-2.8;
 if(rollState.playhead===0)rollState.playhead=-2.8;
 const begin=rollState.playhead,rate=rollState.rate;
 rollState.playing=true;$('#roll-play').textContent='❚❚ Jeda';rollState.playBase=begin;
 // Performance.now drives animation, ctx.currentTime drives sound: both share this start.
 const audioStart=ctx.currentTime+.06;
 rollState.playStarted=performance.now()+60;
 window.KULIKIN_BACKING?.playRoll(begin,rate);
 rollVoiceBus=ctx.createGain();
 rollVoiceBus.gain.value=rollOutputGain();
 // Dedicated peak control on the Piano Roll bus protects full chords from clipping.
 // The main Piano Studio, Bank Lick and drum/bass buses are untouched.
 rollVoiceLimiter=ctx.createDynamicsCompressor();
 rollVoiceLimiter.threshold.value=-10;
 rollVoiceLimiter.knee.value=8;
 rollVoiceLimiter.ratio.value=10;
 rollVoiceLimiter.attack.value=.003;
 rollVoiceLimiter.release.value=.17;
 const instrumentAtStart=rollInstrument;
 if(instrumentAtStart==='electric'){
  // Subtle 4.7 Hz Rhodes-style tremolo; once per playback, not per note.
  rollTremoloGain=ctx.createGain();rollTremoloGain.gain.value=.88;
  rollTremoloOsc=ctx.createOscillator();rollTremoloOsc.type='sine';rollTremoloOsc.frequency.value=4.7;
  rollTremoloDepth=ctx.createGain();rollTremoloDepth.gain.value=.12;
  rollTremoloOsc.connect(rollTremoloDepth);rollTremoloDepth.connect(rollTremoloGain.gain);
  rollVoiceBus.connect(rollTremoloGain);rollTremoloGain.connect(rollVoiceLimiter);rollTremoloOsc.start();
  }else if(instrumentAtStart==='grand_hall'){
  rollHallFX=window.KULIKIN_CONCERT_HALL?.create(ctx,rollVoiceLimiter)||null;
  if(rollHallFX)rollVoiceBus.connect(rollHallFX.input);
  else rollVoiceBus.connect(rollVoiceLimiter);
 }else rollVoiceBus.connect(rollVoiceLimiter);
 rollVoiceLimiter.connect(master);
 const destination=rollVoiceBus,concertAtStart=!!window.KULIKIN_CONCERT?.ready;
 const events=preparedNotes().filter(n=>n.start+n.duration>begin && n.start<=end).sort((a,b)=>a.start-b.start);
 let cursor=0;
 const schedule=()=>{
  if(!rollState.playing||!destination)return;
  const horizon=ctx.currentTime+.22;
  while(cursor<events.length){
   const n=events[cursor],startAt=Math.max(n.start,begin);
   const when=audioStart+(startAt-begin)/rate;
   if(when>horizon)break;
   ++cursor;
   const remaining=n.start+n.duration-startAt;
   if(remaining<=.005)continue;
   const volume=.32*Math.max(.55,Math.min(1.25,(Number(n.velocity)||85)/85));
   const at=Math.max(ctx.currentTime+.006,when),noteDuration=Math.max(.08,remaining/rate);
   if(instrumentAtStart==='electric'){
    if(!window.KULIKIN_ELECTRIC_PIANO?.play({context:ctx,destination,midi:rollPitch(n),when:at,duration:noteDuration,volume}))
     sampledTone(rollPitch(n),at,noteDuration,volume,destination,concertAtStart);
   }else sampledTone(rollPitch(n),at,noteDuration,volume,destination,concertAtStart,instrumentAtStart==='grand_hall');
  }
 };
 rollScheduleTimer=setInterval(schedule,35);schedule();
 const frame=()=>{
  if(!rollState.playing)return;
  rollState.playhead=rollState.playBase+(performance.now()-rollState.playStarted)/1000*rollState.rate;
  const marker=$('#roll-playhead');if(marker)marker.style.left=(Math.max(0,rollState.playhead)*Number($('#roll-zoom').value))+'px';
  drawFallingRoll();
  if(rollState.playhead>=end+.35){stopRoll();rollState.playhead=end;drawFallingRoll();return;}
  rollState.raf=requestAnimationFrame(frame);
 };frame();
}
function demoRoll(){
 window.KULIKIN_BACKING?.clear();stopRoll();rollState.midiTempoMap=null;rollState.notes=[];
 // Original four-bar example with left-hand bass, right-hand chords and a melody.
 const bars=[{bass:48,fifth:55,chord:[60,64,67,71],melody:[72,74,76,79]},
             {bass:45,fifth:52,chord:[57,60,64,69],melody:[76,74,72,69]},
             {bass:41,fifth:48,chord:[53,57,60,64],melody:[69,72,76,72]},
             {bass:43,fifth:50,chord:[55,59,62,65],melody:[71,74,77,74]}];
 const beat=60/110,add=(midi,start,duration)=>rollState.notes.push({midi,start,duration,source:'analyzed'});
 bars.forEach((b,i)=>{let t=i*beat*4;add(b.bass,t,beat*3.7);add(b.fifth,t,beat*2);
  b.chord.forEach(m=>add(m,t,beat*1.6));b.melody.forEach((m,k)=>add(m,t+k*beat,beat*.85));});
 rollState.notes.sort((a,b)=>a.start-b.start||a.midi-b.midi);
 rollState.seconds=16;rollState.playhead=-2.8;renderRoll();
 openTranscribeTab('roll',true);
 toast('Contoh lagu dua tangan siap. Klik Putar untuk melihat nada turun.');
}
let midiSelectedName='KULIKIN_Piano_Roll';
function safeExportTitle(text){return String(text||'').replace(/[<>:"/\\|?*\x00-\x1F]/g,'').replace(/\.(mid|midi|musicxml|xml)$/i,'').replace(/[. ]+$/g,'').trim().slice(0,90)||'KULIKIN_Piano_Roll';}
function askMidiFilename(){
 if(!rollState.notes.length){toast('Belum ada nada untuk diunduh.');return;}
 const dialog=$('#midi-name-dialog'),input=$('#midi-filename');
 input.value=safeExportTitle(rollState.filename?.replace(/\.[^.]+$/,'')||midiSelectedName);
 if(typeof dialog.showModal==='function'){dialog.showModal();input.focus();input.select()}
 else{const value=prompt('Judul file MIDI',input.value);if(value===null)return;midiSelectedName=safeExportTitle(value);exportRollMidi();}
}
function exportRollMidi(){
 if(!rollState.notes.length){toast('Belum ada nada untuk diekspor.');return}
 const ppq=480;
 const rawBpm=Math.max(20,Math.min(400,Number($('#roll-bpm').value)||110));
 // Imported MIDI: preserve all tempo changes. Audio-generated notes use a single reference BPM.
 const original=Array.isArray(rollState.midiTempoMap)&&rollState.midiTempoMap.length?rollState.midiTempoMap:null;
 const tempoMap=original||[{tick:0,sec:0,us:Math.round(60000000/rawBpm),bpm:rawBpm}];
 const tempoTicks=tempoMap.map(e=>({tick:Math.round(e.tick/(rollState.midiDivision||480)*ppq),sec:e.sec,us:e.us}));
 const toTick=(sec)=>{
  const t=Math.max(0,sec);let chosen=tempoTicks[0];
  for(let i=1;i<tempoTicks.length;i++){if(tempoTicks[i].sec>t)break;chosen=tempoTicks[i];}
  return Math.max(0,Math.round(chosen.tick+(t-chosen.sec)*1000000/Math.max(1,chosen.us)*ppq));
 };
 const events=[];
 const trackTitleBytes=Array.from(new TextEncoder().encode(midiSelectedName)).slice(0,110);
 events.push({t:0,priority:-1,bytes:[0xFF,0x03,...midiVar(trackTitleBytes.length),...trackTitleBytes]});
 for(const e of tempoTicks){let us=e.us|0;events.push({t:e.tick,priority:0,bytes:[0xFF,0x51,3,(us>>16)&255,(us>>8)&255,us&255]});}
 events.push({t:0,priority:0,bytes:[0xC0,0]});
 for(const n of rollState.notes){const on=toTick(n.start),off=Math.max(on+1,toTick(n.start+n.duration));
   events.push({t:on,priority:2,bytes:[0x90,rollPitch(n),midiExportVelocity()]},{t:off,priority:1,bytes:[0x80,rollPitch(n),0]});
 }
 events.sort((a,b)=>a.t-b.t||a.priority-b.priority);let tr=[],t=0;
 for(const e of events){tr.push(...midiVar(Math.max(0,e.t-t)),...e.bytes);t=e.t;}tr.push(0,0xff,0x2f,0);
 const d=x=>[(x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255];
 const filename=safeExportTitle(midiSelectedName)+(rollTranspose?('_Transpose_'+(rollTranspose>0?'+':'')+rollTranspose):'')+'.mid';
 downloadFile(filename,new Uint8Array([...Array.from('MThd').map(c=>c.charCodeAt(0)),...d(6),0,0,0,1,(ppq>>8)&255,ppq&255,...Array.from('MTrk').map(c=>c.charCodeAt(0)),...d(tr.length),...tr]),'audio/midi');
 toast(original?'MIDI diekspor dengan tempo aslinya, termasuk perubahan BPM.':'MIDI diekspor sesuai timing not pada piano roll.');
}
// Impor MIDI mempertahankan identitas instrumen per track/channel.
function readMidiNotes(arraybuffer){
 const v=new DataView(arraybuffer);let p=0;
 const byte=()=>v.getUint8(p++),u16=()=>{let a=v.getUint16(p);p+=2;return a},u32=()=>{let a=v.getUint32(p);p+=4;return a};
 const str=n=>{let a='';for(let i=0;i<n;i++)a+=String.fromCharCode(byte());return a};
 const vlq=()=>{let n=0,b=0;do{b=byte();n=(n<<7)|(b&127)}while((b&128)&&p<v.byteLength);return n};
 if(str(4)!=='MThd')throw Error('Bukan file MIDI.');
 const hsize=u32(),format=u16(),ntr=u16(),division=u16();p=8+hsize;
 if(division&0x8000)throw Error('MIDI SMPTE belum didukung.');
 let events=[],tempos=[{tick:0,us:500000}],meters=[{tick:0,numerator:4,denominator:4}];
 for(let tr=0;tr<ntr;tr++){
  if(str(4)!=='MTrk')break;
  const size=u32(),limit=p+size;let tick=0,runStatus=0,trackName='Track '+(tr+1);
  const playing=new Map(),programs=new Uint8Array(16);
  const trackEvents=[];
  while(p<limit){
   tick+=vlq();let status=byte();
   if(status<0x80){p--;status=runStatus;}else if(status<0xf0)runStatus=status;
   if(status===0xff){
    const kind=byte(),len=vlq(),metaStart=p;
    if(kind===0x51&&len===3){const us=(byte()<<16)|(byte()<<8)|byte();tempos.push({tick,us});}
    else if(kind===0x58&&len>=2){const nn=byte(),dd=byte();if(nn>=1&&nn<=32&&dd<=5)meters.push({tick,numerator:nn,denominator:2**dd});}
    else if(kind===0x03&&len>0){const bytes=new Uint8Array(arraybuffer,metaStart,Math.min(len,150));trackName=new TextDecoder('utf-8').decode(bytes).replace(/[\u0000-\u001f]/g,' ').trim()||trackName;}
    p=metaStart+len;continue;
   }
   if(status===0xf0||status===0xf7){p+=vlq();continue;}
   const type=status&0xf0,chan=status&0x0f;
   if(type===0x90||type===0x80){
    const midi=byte(),vel=byte(),key=chan+':'+midi;
    if(type===0x90&&vel>0){
     if(playing.has(key)){const prev=playing.get(key);trackEvents.push({...prev,endTick:tick});}
     playing.set(key,{tick,midi,channel:chan,program:programs[chan],track:tr,velocity:vel});
    }else if(playing.has(key)){const note=playing.get(key);trackEvents.push({...note,endTick:tick});playing.delete(key)}
   }else if(type===0xc0){programs[chan]=byte();}
   else if(type===0xd0)p++;
   else if([0xa0,0xb0,0xe0].includes(type))p+=2;
   else throw Error('Event MIDI tidak dikenali.');
  }
  for(const ev of trackEvents)ev.trackName=trackName;
  events.push(...trackEvents);p=limit;
 }
 tempos.sort((a,b)=>a.tick-b.tick);
 const timeAt=tick=>{let at=0,old=0,rate=500000;for(const ev of tempos){if(ev.tick>tick)break;at+=(ev.tick-old)/division*rate/1000000;old=ev.tick;rate=ev.us}return at+(tick-old)/division*rate/1000000};
 // MIDI tempo events are global across tracks. Keep the last event at each tick.
 const uniqueTempos=[];
 for(const entry of tempos){
  if(uniqueTempos.length&&uniqueTempos[uniqueTempos.length-1].tick===entry.tick)uniqueTempos[uniqueTempos.length-1]=entry;
  else uniqueTempos.push(entry);
 }
 const decoded=events.map(e=>({midi:e.midi,start:timeAt(e.tick),duration:Math.max(.08,timeAt(e.endTick)-timeAt(e.tick)),source:'midi',instrument:midiInstrumentGroup(e.program,e.channel,e.trackName),trackName:e.trackName,track:e.track,program:e.program,channel:e.channel,velocity:e.velocity}))
  .filter(e=>e.midi>=ROLL_LOW&&e.midi<=ROLL_HIGH).sort((a,b)=>a.start-b.start||a.midi-b.midi).slice(0,16000);
 decoded.tempoMap=uniqueTempos.map(e=>({tick:e.tick,sec:timeAt(e.tick),us:e.us,bpm:60000000/e.us}));
 meters.sort((a,b)=>a.tick-b.tick);decoded.meter={numerator:meters[0].numerator,denominator:meters[0].denominator};
 decoded.division=division;
 return decoded;
}
function midiInstrumentGroup(program,channel,trackName=''){
 if(channel===9)return 'drums';
 const name=trackName.toLowerCase();
 // MIDI program (General MIDI) is prioritized; track name helps when a track has no explicit program change.
 if(program===1)return 'piano';
 if(program>=2&&program<=23)return 'keyboard';
 if(program>=24&&program<=31)return 'guitar';
 if(program>=32&&program<=39)return 'bass';
 if(program>=40&&program<=55)return 'strings';
 if(program>=56&&program<=79)return 'lead';
 if(program>=80&&program<=103)return 'keyboard';
 if(program>=104&&program<=111)return 'lead';
 if(/synth|keyboard|keys|organ|epiano|e-piano|rhodes|electric piano|clav/i.test(name))return 'keyboard';
 if(/bass/i.test(name))return 'bass';
 if(/guitar|gtr/i.test(name))return 'guitar';
 if(/sax|horn|trumpet|flute|lead|melody|ewi/i.test(name))return 'lead';
 if(/string|brass|pad/i.test(name))return 'strings';
 if(/drum|percussion/i.test(name))return 'drums';
 return 'piano';
}

function openReference(){
 const raw=$('#source-link').value.trim(),target=$('#video-container');target.hidden=true;target.replaceChildren();
 if(!raw)return toast('Tempel link YouTube atau Instagram.');
 let url;try{url=new URL(raw)}catch{return toast('Format link tidak valid.')}if(url.protocol!=='https:')return toast('Gunakan link https.');
 const host=url.hostname.toLowerCase().replace(/^www\./,'');
 if(['youtube.com','m.youtube.com','youtu.be','music.youtube.com'].includes(host)){
  const id=host==='youtu.be'?url.pathname.slice(1).split('/')[0]:url.searchParams.get('v')||url.pathname.match(/\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  if(!id||!/^[\w-]{11}$/.test(id))return toast('ID video YouTube tidak ditemukan.');
  const directLink='https://www.youtube.com/watch?v='+id;
  const local=location.protocol==='file:';
  const out=document.createElement('div');out.className='reference-actions';
  const a=document.createElement('a');a.className='reference-open';a.href=directLink;a.target='_blank';a.rel='noopener noreferrer';a.textContent='▶ Buka video di YouTube ↗';out.appendChild(a);
  const tip=document.createElement('span');tip.textContent=local?'File lokal: YouTube tidak mengizinkan pemutar tertanam tanpa alamat situs.':'Kalau pemutar ditolak YouTube, gunakan tombol buka video.';out.appendChild(tip);
  if(!local){
    const frame=document.createElement('iframe');
    const origin=location.origin&&location.origin!=='null'?'?origin='+encodeURIComponent(location.origin):'';
    frame.src='https://www.youtube.com/embed/'+id+origin;
    frame.title='Video referensi YouTube';frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.setAttribute('allow','accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture');frame.allowFullscreen=true;
    target.appendChild(frame);
  }else{
    const message=document.createElement('div');message.className='video-file-message';
    message.innerHTML='<div class="video-file-icon">▶</div><strong>Video dibuka melalui YouTube</strong><p>Aplikasi sedang dijalankan dari folder lokal. Gunakan tombol di bawah supaya tidak muncul Error 153.</p>';
    target.appendChild(message);
  }
  target.appendChild(out);target.hidden=false;
  $('#source-feedback').textContent='Putar video di atas. Klik Rekam Video Ini, izinkan Tab ini (This Tab) + Bagikan audio tab, lalu Selesai Rekam dan Analisis Audio → MIDI.';
 }else if(host==='instagram.com'||host==='instagr.am'){
  if(!/^\/(reel|p|tv)\//.test(url.pathname))return toast('Gunakan link post atau Reel Instagram.');
  const out=document.createElement('div');out.className='reference-actions instagram-reference';
  const a=document.createElement('a');a.className='reference-open';a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Buka video di Instagram ↗';out.appendChild(a);
  target.appendChild(out);target.hidden=false;
  $('#source-feedback').textContent='Instagram tidak bisa diputar langsung di panel ini. Buka Instagram lewat tautan, lalu rekam tab tersebut atau unggah file audio.';
 }else toast('Yang didukung: YouTube dan Instagram.');
}
// Capture via browser tab sharing permission. Never download audio by URL or read iframe contents.
const captureState={stream:null,recorder:null,chunks:[],timer:null,start:0,stopping:false,lastError:''};
const CAPTURE_RATE=11025,CAPTURE_LIMIT_SEC=1800; // 30 menit; tidak dipotong diam-diam
function captureMessage(message){const el=$('#capture-status');if(el)el.textContent=message;}
function captureUI(recording){$('#capture-start').disabled=recording;$('#capture-stop').disabled=!recording;$('#tab-capture-panel').classList.toggle('is-recording',recording)}
async function startTabCapture(){
 if(captureState.stream)return;
 if(!navigator.mediaDevices?.getDisplayMedia||typeof MediaRecorder==='undefined'){
  captureMessage('Fitur tangkap tab tidak tersedia. Gunakan Chrome/Edge desktop lewat HTTPS atau pilih file audio.');return;
 }
 let stream;
 try{
  stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser'},audio:{suppressLocalAudioPlayback:false},preferCurrentTab:true,selfBrowserSurface:'include',systemAudio:'exclude'});
 }catch(err){captureMessage(err.name==='NotAllowedError'?'Izin perekaman dibatalkan. Klik Rekam Video Ini, pilih Tab ini / This Tab, dan aktifkan Bagikan audio tab.':'Gagal membuka pemilih tab: '+(err.message||err.name));return;}
 if(!stream.getAudioTracks().length){stream.getTracks().forEach(t=>t.stop());captureMessage('Audio belum dibagikan. Pilih Tab ini / This Tab di Chrome, lalu aktifkan Bagikan audio tab (Share tab audio). Jangan pilih Seluruh Layar.');return;}
 try{
  const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
  const audioStream=new MediaStream(stream.getAudioTracks());
  const recorder=new MediaRecorder(audioStream,mime?{mimeType:mime,audioBitsPerSecond:128000}:undefined);
  captureState.stream=stream;captureState.recorder=recorder;captureState.chunks=[];captureState.stopping=false;captureState.start=performance.now();
  recorder.addEventListener('dataavailable',e=>{if(e.data?.size)captureState.chunks.push(e.data)});
  recorder.addEventListener('error',e=>{captureMessage('Rekaman audio gagal: '+(e.error?.message||'MediaRecorder error'))});
  recorder.addEventListener('stop',async()=>{
   const chunks=captureState.chunks;captureState.chunks=[];
   stream.getTracks().forEach(t=>t.stop());captureState.stream=null;captureState.recorder=null;
   clearInterval(captureState.timer);captureUI(false);
   const blob=new Blob(chunks,{type:mime||recorder.mimeType||'audio/webm'});
   if(blob.size<1500){captureMessage('Rekaman kosong. Pastikan tab video sedang diputar dan “Bagikan audio tab” aktif.');return;}
   try{
    if(rollState.objectURL)URL.revokeObjectURL(rollState.objectURL);
    rollState.objectURL=URL.createObjectURL(blob);rollState.sourceBuffer=await blob.arrayBuffer();rollState.sourcePCM=null;rollState.filename='rekaman-tab.webm';window.KulikinUI?.source('rekaman-tab.webm','REKAMAN TAB');rollState.midiAll=null;rollState.midiTempoMap=null;$('#midi-track-info').hidden=true;
    $('#audio-reference').src=rollState.objectURL;$('#analyze-audio').disabled=false;
    captureMessage('Rekaman berhasil ('+Math.round(blob.size/1024)+' KB). Pilih metode analisis di bawah lalu klik Analisis Audio → MIDI. Rekaman tidak diputar ulang, jadi tidak menggema.');
    $('#analysis-message').textContent='Rekaman diterima. Pilih AI Piano Solo untuk rekaman piano, atau mode cepat untuk melodi tunggal.';
   }catch(err){captureMessage('Audio terekam tetapi belum bisa dibaca: '+err.message)}
  },{once:true});
  stream.getVideoTracks().forEach(t=>t.addEventListener('ended',()=>finishTabCapture(),{once:true}));
  recorder.start(1000);captureUI(true);$('#analysis-progress').value=0;$('#capture-elapsed').textContent='00:00';
  captureMessage('SEDANG MEREKAM TAB INI. Putar video YouTube di atas. Setelah bagian yang ingin dikulik selesai, klik Selesai Rekam → Analisis Audio → MIDI. Audio tidak diputar ulang agar tidak menggema.');
  captureState.timer=setInterval(()=>{
   if(!captureState.stream)return;
   const sec=(performance.now()-captureState.start)/1000;
   $('#capture-elapsed').textContent=fallTime(sec);
   $('#capture-meter-fill').style.width=Math.min(100,sec/CAPTURE_LIMIT_SEC*100)+'%';
   if(sec>=CAPTURE_LIMIT_SEC){captureMessage('Batas aman 30 menit tercapai; menyelesaikan rekaman untuk dianalisis.');finishTabCapture();}
  },250);
 }catch(err){stream.getTracks().forEach(t=>t.stop());captureState.stream=null;captureUI(false);captureMessage('Gagal merekam audio: '+(err.message||err.name));}
}
function finishTabCapture(){
 if(!captureState.stream||captureState.stopping)return;
 captureState.stopping=true;clearInterval(captureState.timer);
 const r=captureState.recorder;
 captureMessage('Menyelesaikan rekaman, membaca audio…');
 if(r&&r.state!=='inactive'){try{r.requestData();r.stop();}catch(err){captureMessage('Tidak dapat menyelesaikan rekaman: '+err.message);captureState.stream?.getTracks().forEach(t=>t.stop());captureState.stream=null;captureUI(false)}}
 else{captureState.stream.getTracks().forEach(t=>t.stop());captureState.stream=null;captureUI(false)}
}
// Hasil analisis audio selalu dalam detik ASLI, bukan ketukan BPM.
// Filter ini tidak bisa membuat stem campuran menjadi transkripsi akurat.
function refineAudioNotes(raw,duration,{strict=false}={}){
 const notes=(raw||[]).map(n=>({...n,midi:Number(n.midi),start:Number(n.start),duration:Number(n.duration)}))
  .filter(n=>Number.isInteger(n.midi)&&n.midi>=ROLL_LOW&&n.midi<=ROLL_HIGH&&Number.isFinite(n.start)&&Number.isFinite(n.duration)&&n.start>=0&&n.start<duration&&n.duration>0)
  .sort((a,b)=>a.start-b.start||a.midi-b.midi);
 if(!strict)return {notes:notes.slice(0,30000),dropped:0,combined:0};
 const profile=$('#audio-note-filter')?.value||'clean';
 const cleaned=[],lastByPitch=new Map();let dropped=0,combined=0;
 for(const n of notes){
  n.duration=Math.min(n.duration,duration-n.start);
  // Tiny fragment <70ms is usually a spectral/model artifact, but allow the raw mode to retain it.
  if(n.duration<(profile==='detail'?.022:.052)&&Number(n.velocity||85)<(profile==='detail'?65:105)){dropped++;continue;}
  const prior=lastByPitch.get(n.midi);
  // Model can echo the same onset; deliberate repeated attacks must survive.
  if(prior && Math.abs(prior.start-n.start)<(profile==='detail'?.014:.027)){
   prior.duration=Math.max(prior.duration,n.start+n.duration-prior.start);combined++;continue;
  }
  // A re-struck note of the same pitch should never be visually tied to the old attack.
  if(prior && prior.start+prior.duration>n.start+.02){prior.duration=Math.max(.035,n.start-prior.start-.006)}
  cleaned.push(n);lastByPitch.set(n.midi,n);
 }
 return {notes:cleaned.slice(0,30000),dropped,combined};
}
function audioFilterEnabled(){return $('#audio-note-filter')?.value!=='raw'}
// AI Piano (Magenta.js Onsets & Frames) on-demand.
// Model ini sengaja tidak dimuat saat startup, supaya piano dan menu teori langsung ringan.
let aiPianoModel=null, aiPianoLoading=null;
function loadScriptOnce(url, check){
 if(check?.())return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=url;s.async=true;s.crossOrigin='anonymous';
  const t=setTimeout(()=>{s.remove();reject(new Error('Pengunduhan pustaka terlalu lama. Periksa internet lalu coba lagi.'))},45000);
  s.onload=()=>{clearTimeout(t);if(check&&!check())reject(new Error('Pustaka gagal dibaca.'));else resolve()};
  s.onerror=()=>{clearTimeout(t);reject(new Error('Pustaka audio tidak dapat diunduh. Periksa koneksi internet atau pemblokir skrip.'))};
  document.head.appendChild(s);
 });
}
async function getAiPianoModel(status){
 if(aiPianoModel)return aiPianoModel;
 if(!aiPianoLoading){
  aiPianoLoading=(async()=>{
   status('Memuat TensorFlow.js untuk transkripsi piano…');
   await loadScriptOnce('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@1.7.4/dist/tf.min.js',()=>!!window.tf);
   status('Memuat mesin transkripsi Magenta…');
   await loadScriptOnce('https://cdn.jsdelivr.net/npm/@magenta/music@1.23.1/es6/core.js',()=>!!window.core);
   await loadScriptOnce('https://cdn.jsdelivr.net/npm/@magenta/music@1.23.1/es6/transcription.js',()=>!!window.transcription?.OnsetsAndFrames);
   status('Mengunduh model piano (±30 MB, hanya saat pertama dipakai)…');
   const model=new window.transcription.OnsetsAndFrames('https://storage.googleapis.com/magentadata/js/checkpoints/transcription/onsets_frames_uni_q2');
   await model.initialize();
   aiPianoModel=model;
   return model;
  })().catch(err=>{aiPianoLoading=null;throw err});
 }
 return aiPianoLoading;
}
// Windows high-resolution transcription is preferred for an isolated piano stem.
// This endpoint is optional. On a computer without the local engine, the existing
// in-browser Onsets & Frames model still works. No alignment/snap of note times.
const PIANO_LOCAL_URL='http://127.0.0.1:8767';
async function pianoEngineReady(timeout=1500){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),timeout);
 try{
  const r=await fetch(PIANO_LOCAL_URL+'/health',{signal:ctl.signal,cache:'no-store'});
  if(!r.ok)return false;const j=await r.json();return !!j.ready;
 }catch(_){return false}finally{clearTimeout(timer)}
}
async function updatePianoEngineLabel(){
 const el=$('#piano-engine-state');if(!el)return;
 const ready=await pianoEngineReady();
 el.textContent=ready?'Mesin piano Windows siap · baca not lebih rinci':'Mesin Windows belum aktif · tersedia pembacaan langsung di browser';
}
async function readPianoFromWindows(msg,prog){
 if(!rollState.sourceBuffer)throw new Error('Unggah file MP3/WAV piano agar bisa dibaca mesin Windows.');
 let fileName=rollState.filename||'rekaman.mp3';
 // The server accepts an explicit audio file, not a fabricated stem.
 const safeName=fileName.replace(/[^a-z0-9._-]/gi,'_').slice(0,100);
 msg.textContent='Mengirim audio piano ke mesin Windows…';prog.value=2;
 const accepted=await fetch(PIANO_LOCAL_URL+'/transcribe',{
   method:'POST',headers:{'Content-Type':'application/octet-stream','X-Kulikin-File':safeName},
   body:rollState.sourceBuffer.slice(0)
 });
 let start;try{start=await accepted.json()}catch(_){throw new Error('Balasan mesin piano bukan JSON.');}
 if(!accepted.ok||!start.job_id)throw new Error(start.error||'Mesin Windows tidak menerima rekaman.');
 for(let i=0;i<3600;i++){
  await new Promise(resolve=>setTimeout(resolve,850));
  const response=await fetch(PIANO_LOCAL_URL+'/jobs/'+encodeURIComponent(start.job_id),{cache:'no-store'});
  if(!response.ok)throw new Error('Koneksi ke proses terputus.');
  const result=await response.json();
  prog.value=Number(result.progress)||0;
  msg.textContent=(result.stage||'Memproses piano')+' · '+Math.round(prog.value)+'%';
  if(result.status==='failed')throw new Error(result.error||'Gagal membaca nada.');
  if(result.status!=='done')continue;
  const duration=Number(result.duration)||0;
  if(!duration)throw new Error('Mesin tidak mengembalikan durasi audio.');
  const notes=refineAudioNotes(result.notes||[],duration,{strict:audioFilterEnabled()}).notes;
  stopRoll();rollState.notes=notes;rollState.midiAll=null;rollState.midiTempoMap=null;
  rollState.seconds=Math.max(16,duration);rollState.playhead=-2.8;
  const hint=Number(result.tempo_hint);
  if(Number.isFinite(hint)&&hint>=45&&hint<=230){
    rollState.midiBpm=Math.round(hint);$('#roll-bpm').value=String(rollState.midiBpm);
  }
  $('#midi-track-info').hidden=true;
  renderRoll();prog.value=100;
  msg.textContent=notes.length+' not masuk Piano Roll'+(hint?' · tempo sekitar '+Math.round(hint)+' BPM':'')+'. Timing tetap sesuai audio; not tidak diratakan.';
  if(!notes.length)msg.textContent='Mesin selesai, tapi tidak menemukan not. Rekaman perlu diperiksa.';
  openTranscribeTab('roll',true);return;
 }
 throw new Error('Pemrosesan terlalu lama; periksa CMD KULIKIN Piano.');
}
async function runAiPianoAnalysis(msg,prog){
 if(!rollState.sourceBuffer&&!rollState.sourcePCM)throw new Error('Belum ada audio. Rekam tab atau unggah audio dahulu.');
 const status=s=>{msg.textContent=s};
 const model=await getAiPianoModel(status);
 const ctx=audioContext();if(!ctx)throw new Error('Web Audio tidak tersedia.');
 const requested=Number($('#ai-limit').value); // 0 = seluruh durasi
 let decoded;
 if(rollState.sourcePCM){
  const rate=rollState.sourceRate||11025;
  const length=rollState.sourcePCM.length;
  decoded=ctx.createBuffer(1,length,rate);
  decoded.copyToChannel(rollState.sourcePCM,0);
 }else{
  status('Membaca durasi audio sumber…');
  decoded=await ctx.decodeAudioData(rollState.sourceBuffer.slice(0));
 }
 const originalDuration=decoded.duration;
 if(!Number.isFinite(originalDuration)||originalDuration<1)throw new Error('Durasi audio tidak terbaca.');
 if(originalDuration>CAPTURE_LIMIT_SEC && !(requested>0&&requested<=CAPTURE_LIMIT_SEC))
  throw new Error('Audio '+fallTime(originalDuration)+' melewati batas 30 menit per proses. Pilih cuplikan, atau bagi sumber menjadi beberapa bagian.');
 const duration=Math.min(originalDuration,requested>0?requested:originalDuration,CAPTURE_LIMIT_SEC);
 const rate=decoded.sampleRate,CHUNK=16,CONTEXT=2.5,totalChunks=Math.ceil(duration/CHUNK),events=[];
 for(let i=0;i<totalChunks;i++){
  // Analyse overlapping audio with context BEFORE and AFTER each 22s window.
  // Commit only note attacks belonging to the current window: avoids shifted/duplicated notes at joins.
  const offset=i*CHUNK,contextStart=Math.max(0,offset-CONTEXT),contextEnd=Math.min(duration,offset+CHUNK+CONTEXT);
  const begin=Math.floor(contextStart*rate),size=Math.min(decoded.length-begin,Math.ceil((contextEnd-contextStart)*rate));
  if(size<=0)break;
  const part=ctx.createBuffer(decoded.numberOfChannels,size,rate);
  for(let c=0;c<decoded.numberOfChannels;c++)part.copyToChannel(decoded.getChannelData(c).subarray(begin,begin+size),c);
  status('Membaca piano: bagian '+(i+1)+'/'+totalChunks+' ('+fallTime(Math.min(offset,duration))+' / '+fallTime(duration)+').');
  await new Promise(resolve=>setTimeout(resolve,0));
  const seq=await model.transcribeFromAudioBuffer(part,1);
  for(const n of seq.notes||[]){
   const localStart=Number(n.startTime),localEnd=Number(n.endTime);
   if(!Number.isInteger(n.pitch)||n.pitch<ROLL_LOW||n.pitch>ROLL_HIGH||!Number.isFinite(localStart)||!Number.isFinite(localEnd)||localEnd-localStart<.035)continue;
   const globalStart=Math.max(0,localStart+contextStart),globalEnd=Math.min(duration,localEnd+contextStart);
   if(globalStart<offset-.015||(i<totalChunks-1&&globalStart>=offset+CHUNK-.015))continue;
   if(globalEnd-globalStart<.035)continue;
   events.push({midi:n.pitch,start:globalStart,duration:globalEnd-globalStart,velocity:Math.max(1,Math.min(127,Math.round(n.velocity||85))),source:'analyzed'});
  }
  prog.value=Math.min(98,Math.round(10+(i+1)/totalChunks*88));
 }
 const cleaned=refineAudioNotes(events,duration,{strict:audioFilterEnabled()});
 stopRoll();rollState.midiAll=null;rollState.midiTempoMap=null;$('#midi-track-info').hidden=true;
 rollState.notes=cleaned.notes;rollState.seconds=duration;rollState.playhead=-2.8;
 renderRoll();prog.value=100;
 if(!cleaned.notes.length)status('Audio '+fallTime(duration)+' diperiksa, tetapi tidak ada nada piano yang cukup jelas. Coba stem piano bersih atau MIDI asli.');
 else status('Pembacaan piano: '+cleaned.notes.length+' not dari '+fallTime(duration)+' rekaman. '+(cleaned.dropped+cleaned.combined?`${cleaned.dropped} fragmen pendek dibuang, ${cleaned.combined} duplikasi digabung. `:'')+'Timing asli dipertahankan tanpa snap BPM. Periksa hasil dengan audio sumber.');
 openTranscribeTab('roll',true);
}

const INSTRUMENTS={
 piano:{label:'PIANO',lo:36,hi:96,method:'piano_ai',mode:'poly',desc:'Piano akustik. AI Piano cocok untuk piano solo/rekaman bersih. MIDI bisa difilter berdasarkan instrumen.'},
 keyboard:{label:'KEYBOARD',lo:44,hi:96,method:'poly',mode:'poly',desc:'Keyboard / synth / organ. Dari MIDI bisa dipilih tepat menurut program instrumen. Dari audio campuran, hanya tebakan nada—bukan pemisahan synth.'},
 bass:{label:'BASS',lo:28,hi:64,method:'melody',mode:'melody',desc:'Bass: fokus register rendah dan nada tunggal. Akurat dari track MIDI; audio band bisa terganggu kick drum.'},
 guitar:{label:'GITAR',lo:40,hi:89,method:'poly',mode:'poly',desc:'Gitar: fokus register gitar. FFT perkiraan, bukan stem gitar. Untuk lagu penuh gunakan rekaman gitar terpisah.'},
 lead:{label:'MELODI',lo:52,hi:96,method:'melody',mode:'melody',desc:'Sax / EWI / melodi: fokus nada tunggal. Akurat jika instrumennya terdengar sendiri; audio band tetap perkiraan.'},
 strings:{label:'STRINGS',lo:45,hi:96,method:'poly',mode:'poly',desc:'Strings / brass: hasil audio masih perkiraan; MIDI multi-track dapat disaring berdasarkan kelompok instrumen.'},
 drums:{label:'DRUMS',lo:35,hi:81,method:'none',mode:'none',desc:'Drum bukan nada piano. Saat ini hanya bisa dipilih dari jalur drum di MIDI (channel 10). Audio drum → MIDI membutuhkan model khusus.'},
 all:{label:'SEMUA',lo:28,hi:108,method:'poly',mode:'poly',desc:'Semua instrumen: MIDI menampilkan semua jalur. Untuk audio, metode analisis dipilih terpisah; AI Piano Solo hanya membaca nada piano dari audio yang terdengar.'}
};
function selectedInstrument(){return $('#instrument-focus')?.value||'all'}
function applyImportedMidiFocus({scroll=false}={}){
 if(!rollState.midiAll)return;
 const focus=selectedInstrument();let notes=focus==='all'?rollState.midiAll:rollState.midiAll.filter(n=>n.instrument===focus);
 stopRoll();rollState.notes=notes.slice(0,30000);rollState.seconds=Math.max(16,rollState.midiAll.reduce((mx,n)=>Math.max(mx,n.start+n.duration),0)+2);rollState.playhead=-2.8;renderRoll();
 const label=INSTRUMENTS[focus]?.label||focus;
 $('#analysis-message').textContent=`MIDI: ${rollState.notes.length} nada ${label.toLowerCase()} dari ${rollState.midiAll.length} nada. ${rollState.notes.length?'Pilih Putar untuk melihatnya.':'Tidak ada jalur instrumen ini. Coba Semua instrumen.'}`;
 const box=$('#midi-track-info');
 if(box){box.hidden=false;const groups={};for(const n of rollState.midiAll)groups[n.instrument]=(groups[n.instrument]||0)+1;
  box.textContent='Jalur MIDI terdeteksi: '+Object.entries(groups).map(([k,v])=>`${INSTRUMENTS[k]?.label||k} ${v}`).join(' · ');}
 if(scroll)openTranscribeTab('roll',true);
}
function updateInstrumentFocus({autoMode=false}={}){
 const focus=selectedInstrument(),cfg=INSTRUMENTS[focus]||INSTRUMENTS.piano;
 $('#instrument-hint').textContent=cfg.desc;
 $('#instrument-mode-badge').textContent=cfg.label;
 if(autoMode){$('#analysis-mode').value=cfg.method==='none'?'melody':cfg.method;}
 const noAudio=focus==='drums';
 $('#analyze-audio').disabled=noAudio||(!rollState.sourceBuffer&&!rollState.sourcePCM);
 $('#analyze-audio').title=noAudio?'Pilih file MIDI untuk mengambil jalur drum. Deteksi audio drum belum tersedia.':'';
 if(rollState.midiAll)applyImportedMidiFocus();
 updateAnalysisModeHelp();
}
function updateAnalysisModeHelp(){
 const mode=$('#analysis-mode')?.value,focus=selectedInstrument();
 const note=$('#ai-mode-notice');if(!note)return;
 if(focus==='drums'){
  note.dataset.fft='true';note.innerHTML='<strong>Drum dari MIDI saja.</strong> Rekaman drum belum bisa dikonversi akurat menggunakan mesin deteksi audio ini. Unggah file MIDI dengan track drum.';
  $('#ai-limit').disabled=true;return;
 }
 if(mode==='piano_ai'){
  note.dataset.fft='false';
  note.innerHTML='<strong>AI Piano (Onsets &amp; Frames)</strong> — membaca onset/durasi dari rekaman, bukan dari BPM; bukan pemisah instrumen dari band. Untuk synth/keyboard, kualitasnya belum terjamin. Sebaiknya gunakan stem instrumen terpisah.';
  $('#ai-limit').disabled=false;
 }else{
  note.dataset.fft='true';
  note.innerHTML='<strong>Deteksi FFT eksperimental</strong> — mencari nada di rentang '+(INSTRUMENTS[focus]?.lo||36)+'–'+(INSTRUMENTS[focus]?.hi||96)+' (MIDI). Ini <b>bukan</b> pemisahan instrumen. Untuk track piano/keyboard yang akurat, impor MIDI multi-track atau audio stem terpisah.';
  $('#ai-limit').disabled=true;
 }
}

async function analyzeUploadedAudio(){
 const btn=$('#analyze-audio'),msg=$('#analysis-message'),prog=$('#analysis-progress');
 if(selectedInstrument()==='drums')return toast('Deteksi drum dari audio belum tersedia. Impor MIDI track drum.');
 if(!rollState.sourceBuffer&&!rollState.sourcePCM)return toast('Pilih audio atau tangkap suara tab YouTube dahulu.');
 if($('#analysis-mode').value==='piano_ai'){
  btn.disabled=true;btn.textContent='Membaca not piano…';prog.value=0;
  try{
   if(rollState.sourceBuffer && await pianoEngineReady(1800))await readPianoFromWindows(msg,prog);
   else await runAiPianoAnalysis(msg,prog);
  }catch(err){msg.textContent='Pembacaan belum berhasil: '+(err.message||err)+'. Periksa format rekaman dan mesin Windows.';toast('Pembacaan piano gagal. Lihat pesan di bawah tombol.');}
  finally{btn.disabled=false;btn.textContent='▶ Baca Not Piano → Piano Roll'}
  return;
 }
 btn.disabled=true;btn.textContent='Menganalisis dengan FFT...';prog.value=0;msg.textContent='Membaca gelombang audio...';
 try{
  let raw,max;
  if(rollState.sourcePCM){max=rollState.sourcePCM.length/rollState.sourceRate;if(max>CAPTURE_LIMIT_SEC)throw Error('Durasi melebihi 30 menit; pecah audio menjadi beberapa bagian.');raw=rollState.sourcePCM.slice();}
  else{
   const ctx=audioContext();if(!ctx)throw Error('Web Audio belum didukung.');const decoded=await ctx.decodeAudioData(rollState.sourceBuffer.slice(0));
   const rate=11025,step=decoded.sampleRate/rate;max=decoded.duration;if(max>CAPTURE_LIMIT_SEC)throw Error('Durasi melebihi 30 menit; pecah audio menjadi beberapa bagian.');
   const count=Math.floor(max*rate);raw=new Float32Array(count);const channels=Array.from({length:decoded.numberOfChannels},(_,c)=>decoded.getChannelData(c));
   for(let i=0;i<count;i++){const j=Math.floor(i*step);let val=0;for(const arr of channels)val+=arr[j]||0;raw[i]=val/channels.length;}
  }
  msg.textContent='Memisahkan nada dari rekaman (melodi atau chord)…';
  const workerCode="onmessage=e=>{\n try{\n const data=new Float32Array(e.data.buffer),mode=e.data.mode||'melody',rate=11025;\n const hop=512,N=e.data.lowMidi<=35?4096:2048,minMidi=e.data.lowMidi||36,maxMidi=e.data.highMidi||96;\n const notesByFrame=[],total=Math.max(0,Math.floor((data.length-N)/hop));\n if(!total){postMessage({done:true,notes:[]});return;}\n const real=new Float32Array(N),imag=new Float32Array(N),power=new Float32Array(N/2);\n const rev=new Uint16Array(N);\n for(let i=0;i<N;i++){let x=i,r=0;for(let b=0;b<Math.log2(N);b++){r=(r<<1)|(x&1);x>>=1;}rev[i]=r;}\n // FFT iterative radix-2 + Hann window (browser local/offline)\n function spectrum(at){\n  let rms=0;\n  for(let i=0;i<N;i++){let v=data[at+i]||0;rms+=v*v;let w=.5-.5*Math.cos(2*Math.PI*i/(N-1)),j=rev[i];real[j]=v*w;imag[j]=0;}\n  for(let size=2;size<=N;size<<=1){let h=size>>1;\n   for(let from=0;from<N;from+=size)for(let j=0;j<h;j++){\n    const a=-2*Math.PI*j/size,wr=Math.cos(a),wi=Math.sin(a),id=from+j,other=id+h;\n    const tr=wr*real[other]-wi*imag[other],ti=wr*imag[other]+wi*real[other];\n    real[other]=real[id]-tr;imag[other]=imag[id]-ti;real[id]+=tr;imag[id]+=ti;\n   }\n  }\n  for(let i=0;i<power.length;i++)power[i]=Math.sqrt(real[i]*real[i]+imag[i]*imag[i]);\n  return Math.sqrt(rms/N);\n }\n function interp(bin){\n  if(bin<1||bin>=power.length-1)return 0;\n  const low=Math.floor(bin),frac=bin-low;\n  const a=Math.max(power[Math.max(1,low-1)],power[low],power[Math.min(power.length-1,low+1)]);\n  const b=Math.max(power[Math.max(1,low)],power[Math.min(power.length-1,low+1)],power[Math.min(power.length-1,low+2)]);\n  return a*(1-frac)+b*frac;\n }\n let maxAmp=0;for(let p=0;p<data.length;p+=101)maxAmp=Math.max(maxAmp,Math.abs(data[p]));\n const threshold=Math.max(.007,maxAmp*.023);\n for(let f=0;f<total;f++){\n  const rms=spectrum(f*hop);if(rms<threshold){notesByFrame.push([]);continue;}\n  const sal=[];\n  for(let m=minMidi;m<=maxMidi;m++){\n   const freq=440*Math.pow(2,(m-69)/12),bin=freq*N/rate;\n   let score=0;\n   for(let harm=1;harm<=Math.min(5,Math.floor(rate*.48/freq));harm++)score+=interp(bin*harm)/Math.pow(harm,1.12);\n   // favor the actual fundamental over a spurious octave\n   const fundamental=interp(bin);\n   score=score*.72+fundamental*.28;\n   sal.push({m,score});\n  }\n  sal.sort((a,b)=>b.score-a.score);\n  const best=sal[0]?.score||0;\n  if(best<.1){notesByFrame.push([]);continue;}\n  if(mode==='melody'){\n   let candidate=sal[0];\n   // a lightly weighted continuity prior avoids some octave jumps\n   const previous=notesByFrame.length?notesByFrame[notesByFrame.length-1][0]:null;\n   if(previous!==undefined&&previous!==null){const near=sal.find(s=>Math.abs(s.m-previous)<=2 && s.score>=best*.75);if(near)candidate=near;}\n   notesByFrame.push([candidate.m]);\n  }else{\n   // Experimental multi-note estimation. Avoid pure harmonic false positives by limiting to 4 notes.\n   const found=[],cutoff=best*.66;\n   for(const item of sal){\n    if(found.length>=4||item.score<cutoff)break;\n    if(found.some(n=>Math.abs(n-item.m)<=1))continue;\n    // octave harmonic collisions require extra prominence\n    if(found.some(n=>Math.abs(n-item.m)===12)&&item.score<best*.88)continue;\n    found.push(item.m);\n   }\n   notesByFrame.push(found);\n  }\n  if(f%65===0)postMessage({progress:Math.round(f/total*100)});\n }\n const count=new Map(),output=[],step=hop/rate;\n for(let i=0;i<notesByFrame.length;i++){\n  const list=new Set(notesByFrame[i]);\n  for(const [m,t] of count){if(!list.has(m)){if(i-t.from>=3)output.push({midi:m,start:t.from*step,duration:(i-t.from)*step,source:'analyzed'});count.delete(m)}}\n  for(const m of list)if(!count.has(m))count.set(m,{from:i});\n }\n for(const [m,t] of count)if(notesByFrame.length-t.from>=3)output.push({midi:m,start:t.from*step,duration:(notesByFrame.length-t.from)*step,source:'analyzed'});\n output.sort((a,b)=>a.start-b.start||a.midi-b.midi);\n // Merge brief neighboring notes of same pitch to remove fragmentation.\n const merged=[];\n for(const n of output){const last=merged.findLast(x=>x.midi===n.midi&&n.start-(x.start+x.duration)<.10&&n.start>=x.start);\n  if(last)last.duration=n.start+n.duration-last.start;else merged.push(n);\n }\n postMessage({done:true,notes:merged.slice(0,30000),duration:data.length/rate});\n }catch(err){postMessage({error:String(err?.message||err)})}\n};"
  const objectURL=URL.createObjectURL(new Blob([workerCode],{type:'application/javascript'}));
  const worker=new Worker(objectURL);rollState.worker=worker;
  const notes=await new Promise((resolve,reject)=>{worker.onmessage=e=>{if(e.data.error)reject(new Error(e.data.error));if(e.data.progress!==undefined){prog.value=e.data.progress;msg.textContent='Membaca nada... '+e.data.progress+'%'}if(e.data.done)resolve(e.data.notes)};worker.onerror=reject;worker.postMessage({buffer:raw.buffer,mode:$('#analysis-mode').value,lowMidi:(INSTRUMENTS[selectedInstrument()]||INSTRUMENTS.piano).lo,highMidi:(INSTRUMENTS[selectedInstrument()]||INSTRUMENTS.piano).hi},[raw.buffer])});
  worker.terminate();rollState.worker=null;URL.revokeObjectURL(objectURL);
  stopRoll();rollState.midiAll=null;rollState.midiTempoMap=null;$('#midi-track-info').hidden=true;const refined=refineAudioNotes(notes,max,{strict:audioFilterEnabled()});rollState.notes=refined.notes;rollState.seconds=Math.max(16,max);rollState.playhead=-2.8;renderRoll();prog.value=100;
  msg.textContent=`${INSTRUMENTS[selectedInstrument()]?.label}: ${rollState.notes.length} nada perkiraan terdeteksi (bukan isolasi instrumen). Periksa hasil sebelum ekspor MIDI.`;openTranscribeTab('roll',true);
  if(!notes.length)toast('Tidak terdeteksi nada. Periksa rekamannya di pemutar audio, lalu pilih mode Melodi utama.');
 }catch(err){if(rollState.worker){rollState.worker.terminate();rollState.worker=null;}msg.textContent='Analisis gagal: '+(err.message||err);toast('Deteksi audio gagal. Coba file WAV/MP3 atau pilih mode Melodi utama.');}
 finally{btn.disabled=false;btn.textContent='♫ Analisis Audio → MIDI';}
}
// Piano Roll -> editable MusicXML. The MIDI export above stays unquantized.
let scoreViewerLoad=null,scoreRenderSerial=0;
function scoreOptions(){return {
 title:safeExportTitle($('#roll-score-title').value),bpm:Number($('#roll-score-bpm').value)||Number($('#roll-bpm').value)||100,
 meter:$('#roll-score-meter').value,fifths:Number($('#roll-score-fifths').value)||0,grid:Number($('#roll-score-grid').value)||16,
 length:fallDuration()
};}
function xmlForScore(preview=false){
 const opts=scoreOptions();if(preview)opts.maxMeasures=8;
 return window.KULIKIN_SCORE.createMusicXML(rollState.notes.map(n=>({...n,midi:rollPitch(n)})),opts);
}
async function previewRollScore(){
 const target=$('#roll-score-render'),status=$('#roll-score-status'),serial=++scoreRenderSerial;
 status.textContent='Menyiapkan not balok…';target.replaceChildren();
 if(!scoreViewerLoad)scoreViewerLoad=loadScriptOnce('https://cdn.jsdelivr.net/npm/opensheetmusicdisplay@3.0.0/build/opensheetmusicdisplay.min.js',()=>!!window.opensheetmusicdisplay?.OpenSheetMusicDisplay).catch(err=>{scoreViewerLoad=null;throw err});
 try{
  await scoreViewerLoad;if(serial!==scoreRenderSerial||!$('#roll-score-dialog').open)return;
  const display=new window.opensheetmusicdisplay.OpenSheetMusicDisplay(target,{autoResize:false,drawTitle:true,backend:'svg',drawingParameters:'compacttight'});
  await display.load(xmlForScore(true));if(serial!==scoreRenderSerial)return;
  display.Zoom=.82;display.render();status.textContent='Pratinjau 8 birama pertama. Ini partitur perkiraan dari MIDI; koreksi ritme dan not jika perlu.';
 }catch(err){if(serial!==scoreRenderSerial)return;
  status.textContent='Pratinjau belum bisa ditampilkan ('+String(err.message||err).slice(0,110)+'). File MusicXML tetap bisa diunduh dan dibuka di MuseScore.';
 }
}
function askRollScore(){
 if(!rollState.notes.length){toast('Piano Roll masih kosong. Baca not audio atau impor MIDI dulu.');return;}
 $('#roll-score-title').value=safeExportTitle(rollState.filename?.replace(/\.[^.]+$/,'')||midiSelectedName);
 $('#roll-score-bpm').value=String(Math.max(25,Math.min(300,Number($('#roll-bpm').value)||100)));
 const meter=rollState.midiMeter;if(meter){const v=String(meter.numerator)+'/'+String(meter.denominator);if([...$('#roll-score-meter').options].some(o=>o.value===v))$('#roll-score-meter').value=v;}
 const dialog=$('#roll-score-dialog');if(!dialog.open)dialog.showModal();
 previewRollScore();
}
function downloadRollScore(){
 if(!rollState.notes.length)return toast('Belum ada not.');
 const opts=scoreOptions();const name=safeExportTitle(opts.title);
 const xml=xmlForScore();downloadFile(name+'.musicxml',new TextEncoder().encode(xml),'application/vnd.recordare.musicxml+xml');
 toast('Partitur MusicXML diunduh. Buka di MuseScore untuk koreksi not dan birama.');
}

// Offline MP4 export in Windows engine; uses the piano roll's current notes and transpose.
let videoExportInProgress=false;
let videoSelectedName='KULIKIN_Piano_Roll';
function safeVideoFilename(text){return String(text||'').replace(/[<>:"/\\|?*\x00-\x1F]/g,'').replace(/[. ]+$/g,'').trim().slice(0,90)||'KULIKIN_Piano_Roll';}
function askVideoFilename(){
 if(!rollState.notes.length){toast('Isi piano roll dulu, baru ekspor video.');return;}
 const dialog=$('#video-name-dialog');$('#video-filename').value=rollState.filename?.replace(/\.[^.]+$/,'')||'KULIKIN_Piano_Roll';
 if(typeof dialog.showModal==='function'){dialog.showModal();$('#video-filename').focus();$('#video-filename').select();}else{videoSelectedName=safeVideoFilename($('#video-filename').value);exportRollVideo();}
}
async function exportRollVideo(){
 if(videoExportInProgress)return;
 if(!rollState.notes.length){toast('Belum ada nada. Impor MIDI, analisis audio, atau klik Contoh dulu.');return;}
 const msg=$('#roll-video-message'),link=$('#roll-video-download'),button=$('#roll-video-export');
 const wrap=$('#mp4-progress-wrap'),bar=$('#roll-video-progress'),pct=$('#roll-video-progress-text');
 // A video must depict the original detected notes, never the optional
 // practice-shortened copy. Only the hand colors are inferred for display.
 const exportNotes=window.KulikinRollTools?.prepareNotes(rollState.notes,{practice:false})||rollState.notes;
 const usable=exportNotes.map(n=>({...n,midi:rollPitch(n)})).filter(n=>n.midi>=21&&n.midi<=108&&n.start>=0&&n.duration>0);
 if(!usable.length){toast('Nada setelah transpose berada di luar jangkauan 88 tuts.');return;}
 videoExportInProgress=true;button.disabled=true;link.hidden=true;wrap.hidden=false;bar.value=0;pct.textContent='0%';
 msg.textContent='Menghubungi mesin lokal...';
 const url='http://127.0.0.1:8765';
 try{
  const length=fallDuration();if(length>1800)throw Error('Ekspor dibatasi 30 menit per video.');
  const payload={notes:usable.map(n=>({midi:n.midi,start:n.start,duration:n.duration,velocity:n.velocity||85,source:n.source||'analyzed',hand:n.hand||''})),duration:length,speed:rollState.rate,volume:midiVolumePercent,resolution:$('#roll-video-resolution').value,title:videoSelectedName.replace(/_/g,' ').slice(0,90)};
  let response;try{response=await fetch(url+'/api/video/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});}catch(_){throw Error('Mesin lokal tidak tersambung. Jalankan START_WINDOWS.bat dari engine KULIKIN v1.4.');}
  if(!response.ok){const err=await response.json().catch(()=>({}));throw Error(err.detail||'Mesin lokal menolak permintaan MP4. Update engine ke v1.4.');}
  const {job_id}=await response.json();
  for(;;){
   await new Promise(resolve=>setTimeout(resolve,1300));
   let statusResponse;try{statusResponse=await fetch(url+'/api/video/status/'+encodeURIComponent(job_id));}catch(_){throw Error('Koneksi mesin lokal terputus. Periksa CMD engine.');}
   if(!statusResponse.ok)throw Error('Tidak bisa memantau ekspor MP4.');
   const job=await statusResponse.json();bar.value=Math.max(0,Math.min(100,job.progress||0));pct.textContent=String(Math.round(bar.value))+'%';msg.textContent=job.stage||'Membuat MP4...';
   if(job.status==='failed')throw Error(job.error||'Gagal membuat MP4.');
   if(job.status==='done'){
     link.href=url+job.download+'?filename='+encodeURIComponent(videoSelectedName+'.mp4');
     link.download=videoSelectedName+'.mp4';link.hidden=false;
     msg.textContent='Video siap: '+videoSelectedName+'.mp4';toast('MP4 siap. Klik Unduh MP4.');break;
    }
  }
 }catch(err){msg.textContent='Ekspor gagal: '+(err.message||err);toast('MP4 gagal. Periksa mesin lokal dan FFmpeg.');}
 finally{videoExportInProgress=false;button.disabled=false;}
}


// v2.9.16 — KULIKIN's own local Suno link-to-audio integration.
// No Vocuno redirect, no credentials, no DRM/decryption or protected downloads.
function initSunoSource(){
 const q=x=>document.querySelector(x);
 const input=q('#suno-song-url'), status=q('#suno-status'), result=q('#suno-result');
 if(!input||!status||!result)return;
 const title=q('#suno-track-title'),artist=q('#suno-track-artist'),cover=q('#suno-cover'),player=q('#suno-player');
 const mp3Btn=q('#suno-download-mp3'),wavBtn=q('#suno-download-wav'),useBtn=q('#suno-use-audio');
 const serverField=q('#suno-server-url');
 const defaultServer='http://127.0.0.1:8768';
 const key='kulikin-suno-server';
 const setting=()=>{let raw=serverField?.value.trim()||defaultServer;try{const u=new URL(raw);if(u.username||u.password||u.search||u.hash)throw Error();if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))throw Error();return u.origin;}catch(_){throw new Error('Alamat mesin harus HTTPS, atau http://127.0.0.1:8768 untuk Windows.');}};
 try{serverField.value=localStorage.getItem(key)||defaultServer;}catch(_){serverField.value=defaultServer;}
 let selected=null,cached=null,loading=false;
 [mp3Btn,wavBtn,useBtn].forEach(b=>{if(b){b.dataset.unavailable='true';b.disabled=true;}});
 const tell=(message,isError=false)=>{status.textContent=message;status.dataset.error=isError?'true':'false';};
 const songUrl=()=>{let u;try{u=new URL(input.value.trim());}catch(_){throw new Error('Tempel link lagu Suno yang lengkap.');}
  if(u.protocol!=='https:'||!['suno.com','www.suno.com'].includes(u.hostname)||!/^\/(?:song\/[a-f0-9-]{36}|s\/[A-Za-z0-9_-]{5,80})\/?$/i.test(u.pathname))throw new Error('Gunakan link lagu suno.com/song/... atau suno.com/s/...');
  return u.href;
 };
 const fetchJson=async(path,options)=>{let r;try{r=await fetch(setting()+path,{...options,mode:'cors',signal:AbortSignal.timeout(20000)});}catch(_){throw new Error('Mesin pengunduh belum tersambung. Jalankan START_SUNO_WINDOWS.bat lalu coba lagi.');}
  const data=await r.json().catch(()=>({error:'Mesin mengirim respons yang tidak valid.'}));if(!r.ok)throw new Error(data.error||'Gagal memeriksa audio Suno.');return data;};
 const fileName=(name,ext)=>((name||'Lagu Suno').normalize('NFKC').replace(/[\\/:*?"<>|\x00-\x1f]/g,' ').replace(/\s+/g,' ').trim().slice(0,90)||'Lagu Suno')+'.'+ext;
 const getFile=async(format)=>{if(!selected)throw new Error('Cari lagunya dulu.');const response=await fetch(setting()+'/api/download?id='+encodeURIComponent(selected.id)+'&format='+encodeURIComponent(format),{mode:'cors',signal:AbortSignal.timeout(180000)}).catch(()=>{throw new Error('Download gagal: koneksi ke mesin terputus.');});
  if(!response.ok){const error=await response.json().catch(()=>({error:'Unduhan tidak tersedia.'}));throw new Error(error.error||'Unduhan tidak tersedia.');}
  const blob=await response.blob();if(!blob.size||blob.size<100)throw new Error('File audio kosong.');return blob;};
 const btnBusy=(busy)=>{loading=busy;[q('#suno-find'),mp3Btn,wavBtn,useBtn].forEach(b=>{if(b)b.disabled=busy||b.dataset.unavailable==='true';});};
 const downloadBlob=(blob,format)=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fileName(selected?.title,format);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);};
 const withBusy=async(cb)=>{if(loading)return;btnBusy(true);try{await cb();}catch(e){tell(e.message||'Terjadi kesalahan.',true);}finally{btnBusy(false);}};
 q('#suno-save-server')?.addEventListener('click',()=>{try{const s=setting();localStorage.setItem(key,s);selected=null;cached=null;result.hidden=true;tell('Alamat mesin tersimpan. Cari lagu lagi untuk menyambungkan.');}catch(e){tell(e.message,true);}});
 q('#suno-find')?.addEventListener('click',()=>withBusy(async()=>{
  const url=songUrl();result.hidden=true;selected=null;cached=null;[mp3Btn,wavBtn,useBtn].forEach(b=>{if(b)b.dataset.unavailable='true';});tell('Mencari audio lagu…');const data=await fetchJson('/api/resolve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})});
  selected=data;title.textContent=data.title||'Lagu Suno';artist.textContent=data.artist||'Suno';
  if(data.cover&&/^https:\/\/(?:cdn\d?\.suno\.ai|suno\.com)\//i.test(data.cover)){cover.src=data.cover;cover.hidden=false;}else{cover.hidden=true;cover.removeAttribute('src');}
  const usable=!!data.available;mp3Btn.dataset.unavailable=usable?'false':'true';useBtn.dataset.unavailable=usable?'false':'true';
  wavBtn.dataset.unavailable=usable&&data.wav_supported?'false':'true';wavBtn.title=data.wav_supported?'':'WAV memerlukan FFmpeg di mesin Windows.';
  player.hidden=!usable;player.removeAttribute('src');if(usable){player.src=setting()+'/api/download?id='+encodeURIComponent(data.id)+'&format=mp3&inline=1';player.load();}
  result.hidden=false;
  tell(usable?'MP3 publik tersedia. Bisa langsung diunduh atau dipakai di Transkripsi.':(data.message||'Suno membatasi audio langsung.')+' Buka lagu di akun Suno, gunakan Download resmi sesuai kuota, lalu tekan Impor MP3/WAV hasil unduhan.',!usable);
 }));
 async function save(format,importAudio=false){await withBusy(async()=>{
  tell(importAudio?'Mengambil file untuk transkripsi…':'Mengunduh '+format.toUpperCase()+'…');
  let blob;if(format==='mp3'&&cached)blob=cached;else{blob=await getFile(format);if(format==='mp3')cached=blob;}
  if(importAudio){const f=new File([blob],fileName(selected.title,'mp3'),{type:'audio/mpeg'});const uploader=q('#source-audio');if(!uploader)throw new Error('Kolom audio tidak ditemukan.');const dt=new DataTransfer();dt.items.add(f);uploader.files=dt.files;
   q('[data-workflow="source"]')?.click();uploader.dispatchEvent(new Event('change',{bubbles:true}));tell(f.name+' sudah masuk. Pilih Baca Not Piano atau Pisahkan Instrumen.');
  }else{downloadBlob(blob,format);tell('Unduhan '+format.toUpperCase()+' dimulai.');}
 });}
 mp3Btn?.addEventListener('click',()=>save('mp3'));
 wavBtn?.addEventListener('click',()=>save('wav'));
 useBtn?.addEventListener('click',()=>save('mp3',true));
 q('#suno-open-original')?.addEventListener('click',()=>{try{const url=songUrl();window.open(url,'_blank','noopener,noreferrer');}catch(e){tell(e.message,true);}});
 q('#suno-import-audio')?.addEventListener('click',()=>q('#source-audio')?.click());
 q('#source-audio')?.addEventListener('change',event=>{const file=event.target.files?.[0];if(file&&q('#suno-panel')?.open)tell(file.name+' siap diproses di KULIKIN.');});
}

function initTranscription(){
 initSunoSource();
 loadRollTranspose();
 try{const saved=localStorage.getItem('kulikin-roll-sound');if(['grand','grand_hall','electric'].includes(saved))rollInstrument=saved;}catch(_){}
 updateRollInstrumentUI();
 $('#roll-sound').addEventListener('change',e=>{
  const selected=['grand','grand_hall','electric'].includes(e.target.value)?e.target.value:'grand';
  if(selected===rollInstrument)return;
  const wasPlaying=rollState.playing;
  if(wasPlaying)stopRoll();else ++rollPlayRequest; // cancel an in-flight Grand sample load
  rollInstrument=selected;
  try{localStorage.setItem('kulikin-roll-sound',selected);}catch(_){}
  updateRollInstrumentUI();
  if(wasPlaying)playRoll();
 });
 $('#transcribe-workflow').addEventListener('click',e=>{const b=e.target.closest('[data-workflow]');if(b)openTranscribeTab(b.dataset.workflow)});
 $('#roll-practice-mode').addEventListener('change',e=>{const running=rollState.playing;if(running)stopRoll();rollPracticeMode=e.target.checked;renderRoll();if(running)playRoll();});
 $('#roll-snap-grid').addEventListener('change',e=>{toast(e.target.checked?'Editor: snap aktif (1/4 ketuk).':'Editor: timing bebas mengikuti rekaman.');});
 try{const v=Number(localStorage.getItem('chord-atlas-midi-volume'));if(v>=50&&v<=300)midiVolumePercent=v;}catch(_){/* local storage may be disabled */}
 const volumeInput=$('#roll-volume'),volumeLabel=$('#roll-volume-value');
 volumeInput.value=String(midiVolumePercent);volumeLabel.textContent=midiVolumePercent+'%';
 volumeInput.addEventListener('input',e=>{midiVolumePercent=Math.max(50,Math.min(300,Number(e.target.value)||240));volumeLabel.textContent=midiVolumePercent+'%';updateRollOutputGain();try{localStorage.setItem('chord-atlas-midi-volume',String(midiVolumePercent));}catch(_){/* private mode */}});
 // Default eksplisit: seluruh jalur MIDI, AI Piano Solo, profil Ketat untuk Basic Pitch lokal.
 // Pilihan instrumen dan metode analisis independen, tidak saling menimpa.
 $('#instrument-focus').value='piano';
 $('#analysis-mode').value='piano_ai';
 $('#transcription-precision').value='expressive';$('#audio-note-filter').value='clean';void updatePianoEngineLabel();
 renderRoll();updateInstrumentFocus({autoMode:false});$('#instrument-focus').addEventListener('change',()=>updateInstrumentFocus({autoMode:false}));$('#analysis-mode').addEventListener('change',updateAnalysisModeHelp);$('#open-source').addEventListener('click',openReference);$('#capture-start').addEventListener('click',startTabCapture);$('#capture-stop').addEventListener('click',finishTabCapture);
 $('#source-speed').addEventListener('change',e=>$('#audio-reference').playbackRate=Number(e.target.value));
 $('#audio-reference').addEventListener('loadedmetadata',()=>{const duration=$('#audio-reference').duration;const box=$('#source-duration');if(box)box.textContent=Number.isFinite(duration)?('Durasi sumber: '+fallTime(duration)+(duration>CAPTURE_LIMIT_SEC?' · melebihi batas 30 menit per proses':'')):'Durasi sumber tidak terbaca';});
 $('#source-audio').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;if(rollState.objectURL)URL.revokeObjectURL(rollState.objectURL);rollState.objectURL=URL.createObjectURL(file);rollState.sourceBuffer=await file.arrayBuffer();rollState.sourcePCM=null;rollState.midiAll=null;rollState.midiTempoMap=null;$('#midi-track-info').hidden=true;rollState.filename=file.name;$('#instrument-focus').value='piano';window.KulikinUI?.source(file.name,'AUDIO');
  $('#audio-reference').src=rollState.objectURL;$('#analyze-audio').disabled=false;$('#analysis-message').textContent=file.name+' · siap dianalisis';$('#analysis-progress').value=0;});
 $('#source-midi').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;if(!file.name.startsWith('KULIKIN_Bank_Lick'))window.KULIKIN_BACKING?.clear();try{const notes=readMidiNotes(await file.arrayBuffer());rollState.filename=file.name;window.KulikinUI?.source(file.name,'MIDI');rollState.midiTempoMap=notes.tempoMap;rollState.midiDivision=notes.division;rollState.midiMeter=notes.meter||{numerator:4,denominator:4};rollState.midiBpm=Math.round(notes.tempoMap?.[0]?.bpm||120);$('#roll-bpm').value=rollState.midiBpm;rollState.midiAll=notes;$('#instrument-focus').value='all';rollState.sourceBuffer=null;rollState.sourcePCM=null;applyImportedMidiFocus({scroll:true});const changes=Math.max(0,(notes.tempoMap?.length||1)-1);toast('MIDI: '+rollState.midiBpm+' BPM'+(changes?' · '+changes+' perubahan tempo':'')+'. Timing not tetap asli.');}catch(err){toast('File MIDI gagal dibaca: '+err.message)}});
 $('#analyze-audio').addEventListener('click',analyzeUploadedAudio);
 $('#analyze-deep').addEventListener('click',async()=>{if(!rollState.sourceBuffer){toast('Pilih audio dulu, baru analisis mendalam.');openTranscribeTab('source',true);return;}const name=(rollState.filename||'').toLowerCase();$('#ai-stem-mode').value=/(^|[_-])piano([_-]|\.|$)|isolated|stem/.test(name)?'clean':'piano';openTranscribeTab('create',true);await aiSeparateAndTranscribe();});
 $('#roll-shift-down').addEventListener('click',()=>changeRollTranspose(rollTranspose-1));
 $('#roll-shift-up').addEventListener('click',()=>changeRollTranspose(rollTranspose+1));
 $('#roll-shift-reset').addEventListener('click',()=>changeRollTranspose(0));
 $('#roll-play').addEventListener('click',playRoll);$('#roll-stop').addEventListener('click',()=>{stopRoll();rollState.playhead=-2.8;renderRoll()});
 $('#roll-demo').addEventListener('click',demoRoll);$('#roll-export').addEventListener('click',askMidiFilename);$('#roll-score-preview').addEventListener('click',askRollScore);$('#roll-video-export').addEventListener('click',askVideoFilename);
 $('#midi-name-close').addEventListener('click',()=>$('#midi-name-dialog').close());
 $('#midi-name-cancel').addEventListener('click',()=>$('#midi-name-dialog').close());
 $('#midi-name-form').addEventListener('submit',e=>{e.preventDefault();midiSelectedName=safeExportTitle($('#midi-filename').value);$('#midi-name-dialog').close();exportRollMidi();});
 $('#roll-score-close').addEventListener('click',()=>$('#roll-score-dialog').close());
 $('#roll-score-refresh').addEventListener('click',previewRollScore);
 $('#roll-score-download').addEventListener('click',downloadRollScore);
 $('#roll-score-dialog').addEventListener('close',()=>{scoreRenderSerial++;});
 $('#video-name-close').addEventListener('click',()=>$('#video-name-dialog').close());
 $('#video-name-cancel').addEventListener('click',()=>$('#video-name-dialog').close());
 $('#video-name-form').addEventListener('submit',e=>{e.preventDefault();videoSelectedName=safeVideoFilename($('#video-filename').value);$('#video-name-dialog').close();exportRollVideo();});
 $('#roll-clear').addEventListener('click',()=>{window.KULIKIN_BACKING?.clear();stopRoll();rollState.notes=[];rollState.midiTempoMap=null;rollState.seconds=16;rollState.playhead=-2.8;renderRoll()});
 $('#roll-edit-toggle').addEventListener('click',()=>{const wrap=$('#roll-editor-wrap'),expanded=wrap.hidden;wrap.hidden=!expanded;$('#roll-edit-toggle').setAttribute('aria-expanded',String(expanded));$('#roll-edit-toggle').textContent=expanded?'✕ Tutup editor':'✎ Editor nada';});
 $('#fall-speed').addEventListener('change',e=>{const next=Number(e.target.value);if(!Number.isFinite(next)||next<=0)return;const wasPlaying=rollState.playing;if(wasPlaying)stopRoll();rollState.rate=next;if(wasPlaying)playRoll();});
 $('#fall-seek').addEventListener('input',e=>{stopRoll();rollState.playhead=Number(e.target.value);drawFallingRoll();});
 $('#roll-zoom').addEventListener('input',renderRoll);$('#roll-bpm').addEventListener('change',renderRoll);
 $('#roll-track').addEventListener('click',e=>{const n=e.target.closest('[data-roll-note]');if(n){rollState.notes.splice(Number(n.dataset.rollNote),1);renderRoll();return}
  const rect=$('#roll-track').getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;const midi=ROLL_HIGH-Math.floor(y/ROLL_H);if(midi<ROLL_LOW||midi>ROLL_HIGH)return;
  const start=Math.max(0,x/Number($('#roll-zoom').value)),originalMidi=midi-rollTranspose;if(originalMidi<ROLL_LOW||originalMidi>ROLL_HIGH){toast('Nada ini di luar jangkauan 88 tuts setelah transpose. Kembalikan transpose untuk menambahnya.');return;}addRollNote(originalMidi,start);playRollInstrumentNote(midi,.65,.30);flashKey(midi)});
 $('#cheat-scale').addEventListener('click',e=>{const el=e.target.closest('[data-cheat-note]');if(el)playNote(Number(el.dataset.cheatNote))});
 $('#cheat-intervals').addEventListener('click',e=>{const el=e.target.closest('[data-cheat-note]');if(el){playNote(60+state.key);const n=Number(el.dataset.cheatNote);setTimeout(()=>playNote(n),260)}});
}

function wireEvents(){
 $$('.nav-link').forEach(b=>b.addEventListener('click',()=>switchPage(b.dataset.page)));
 $('#mobile-menu').addEventListener('click',()=>$('#sidebar').classList.toggle('is-open'));
 $('#sidebar-toggle').addEventListener('click',()=>{const collapsed=document.body.classList.toggle('sidebar-collapsed');$('#sidebar-toggle').setAttribute('aria-expanded',String(!collapsed));$('#sidebar-toggle').title=collapsed?'Buka sidebar':'Lipat sidebar';try{localStorage.setItem('ca-sidebar-collapsed',collapsed?'1':'0')}catch(_){}requestAnimationFrame(resizeFallCanvas)});
 try{if(localStorage.getItem('ca-sidebar-collapsed')==='1'){document.body.classList.add('sidebar-collapsed');$('#sidebar-toggle').setAttribute('aria-expanded','false')}}catch(_){}
 if(typeof ResizeObserver!=='undefined'){new ResizeObserver(()=>{if(fallCanvasReady)resizeFallCanvas()}).observe($('#fall-scroller'));}

 $('#chord-guide-toggle').addEventListener('click',()=>{chordGuideEnabled=!chordGuideEnabled;$('#chord-guide-toggle').textContent=chordGuideEnabled?'Sembunyikan panduan chord':'Lihat posisi chord';$('#chord-guide-toggle').setAttribute('aria-pressed',String(chordGuideEnabled));paintPiano();});
 
 
 $('#keys-label-toggle').addEventListener('click',()=>{const on=$('#piano').classList.toggle('show-all-notes');$('#keys-label-toggle').setAttribute('aria-pressed',String(on));$('#keys-label-toggle').textContent=on?'Sembunyikan nama nada':'Tampilkan semua nada'});
 $('#quick-start').addEventListener('click',()=>{state.style='major';switchPage('paths');setPreset('1452')});
 $('#help-button').addEventListener('click',()=>$('#help-dialog').showModal());$('#close-help').addEventListener('click',()=>$('#help-dialog').close());$('#help-done').addEventListener('click',()=>$('#help-dialog').close());
 $('#global-key').addEventListener('change',e=>changeKey(Number(e.target.value),null,e.target.selectedOptions[0]?.textContent));
 $('#global-scale').addEventListener('change',e=>changeKey(state.key,e.target.value,state.rootSpelling));
 $('#transpose-down').addEventListener('click',()=>{state.transpose=Math.max(-11,state.transpose-1);renderStudio()});
 $('#transpose-up').addEventListener('click',()=>{state.transpose=Math.min(11,state.transpose+1);renderStudio()});
 $('#audio-test').addEventListener('click',()=>{if(!state.sound){state.sound=true;$('#sound-toggle').setAttribute('aria-pressed','true');$('#sound-label').textContent='Suara aktif';}playNote(60);toast('Memainkan Do tengah (C4).');});
 $('#sound-toggle').addEventListener('click',()=>{state.sound=!state.sound;$('#sound-toggle').setAttribute('aria-pressed',String(state.sound));$('#sound-label').textContent=state.sound?'Suara aktif':'Suara mati';if(state.sound){audioContext();loadPianoBank();playChord()}else toast('Audio dimatikan')});
 $('#root-note').addEventListener('change',e=>changeKey(Number(e.target.value),null,e.target.selectedOptions[0]?.textContent));
 $('#chord-quality').addEventListener('change',e=>{state.quality=e.target.value;renderStudio();renderLearning()});
 $('#bass-note').addEventListener('change',e=>{state.bass=Number(e.target.value);renderStudio();renderLearning()});
 $('#play-chord').addEventListener('click',()=>playChord());$('#add-current').addEventListener('click',()=>{state.progression.push(currentChord());switchPage('paths');toast('Chord masuk ke jalur. Pilih cabang berikutnya.')});
 $('#play-scale').addEventListener('click',()=>{let arr=scaleSteps().map(s=>60+mod(state.key+s));const ctx=audioContext();if(!ctx)return;arr.concat(arr.slice().reverse()).forEach((n,i)=>{tone(n+state.transpose,ctx.currentTime+i*.21+.04,.3,.24);setTimeout(()=>flashKey(n),i*210+30)})});
 $('#diatonic-list').addEventListener('click',e=>{const b=e.target.closest('[data-degree]');if(!b)return;const c=diatonicChordsForScale()[Number(b.dataset.degree)];state.quality=c.quality;state.bass=-1;$('#chord-quality').value=state.quality;$('#bass-note').value=-1;changeKey(c.root);playChord(c)});
 $('#fifths-svg').addEventListener('click',e=>{const el=e.target.closest('[data-wheel]');if(!el)return;const idx=Number(el.dataset.wheel),pc=FIFTHS[idx],inner=el.dataset.inner==='1';state.circleMode=inner?'minor':'major';changeKey(inner?pc+9:pc,inner?'minor':'major');playChord(chordObj(state.key,state.circleMode==='minor'?'m':'maj'))});
 $$('[data-circle-mode]').forEach(b=>b.addEventListener('click',()=>{const to=b.dataset.circleMode;if(to===state.circleMode)return;state.circleMode=to;changeKey(to==='minor'?state.key+9:state.key+3,to==='minor'?'minor':'major') }));
 $('#circle-family').addEventListener('click',e=>{const b=e.target.closest('[data-family]');if(!b)return;playChord(diatonicChord(Number(b.dataset.family)+1,state.circleMode))});
 $('#circle-to-path').addEventListener('click',()=>{state.style=state.circleMode;state.start=1;state.progression=[journeyRootChord(1)];switchPage('paths')});
 $('#circle-play').addEventListener('click',()=>playChord(chordObj(state.key,state.circleMode==='minor'?'m':'maj')));
 $('#journey-style').addEventListener('change',e=>{state.style=e.target.value;state.progression=state.progression.map(c=>c.degree?journeyRootChord(c.degree):c);renderJourney()});
 $('#journey-start').addEventListener('change',e=>{state.start=Number(e.target.value);state.progression=[journeyRootChord(state.start)];$$('.preset').forEach(b=>b.classList.remove('active'));renderJourney()});
 $('#presets').addEventListener('click',e=>{const b=e.target.closest('[data-preset]');if(b)setPreset(b.dataset.preset)});
 $('#clear-journey').addEventListener('click',()=>{state.progression=[];renderJourney()});
 $('#progression-track').addEventListener('click',e=>{const el=e.target.closest('[data-existing]');if(!el)return;const c=state.progression[Number(el.dataset.existing)];if(c)playChord(c)});
 $('#route-options').addEventListener('click',e=>{const b=e.target.closest('[data-add-route]');if(b)addSuggestion(Number(b.dataset.addRoute))});
 $('#route-svg').addEventListener('click',e=>{const b=e.target.closest('[data-harmony-node]');if(b)addHarmonyNode(b.dataset.harmonyNode)});
 $('#route-svg').addEventListener('keydown',e=>{const b=e.target.closest('[data-harmony-node]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();addHarmonyNode(b.dataset.harmonyNode)}});
 $('#undo-journey').addEventListener('click',()=>{state.progression.pop();renderJourney()});
 $('#play-journey').addEventListener('click',playProgression);$('#export-midi').addEventListener('click',writeMidi);
 $('#bpm').addEventListener('input',e=>$('#bpm-value').textContent=e.target.value+' BPM');
 $('#harmony-map-all')?.addEventListener('click',()=>{harmonyShowAll=!harmonyShowAll;renderRouteSvg()});
 $('#harmony-preview')?.addEventListener('click',()=>{playChord(chordObj(harmonyFocus.root,harmonyFocus.quality));});
 $('#surprise-me').addEventListener('click',()=>{const list=getSuggestions();const next=list[Math.floor(Math.random()*list.length)];state.progression.push(next.chord);renderJourney();playChord(next.chord);toast('Variasi baru: '+chordText(next.chord))});
 $$('[data-lesson]').forEach(b=>b.addEventListener('click',()=>{state.lesson=b.dataset.lesson;renderLearning()}));
 $('#note-picker').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.lessonNote){state.lessonNote=Number(b.dataset.lessonNote);renderLearning();playNote(state.lessonNote)}else if(b.id==='lesson-play-chord')playChord();else if(b.id==='lesson-go-studio')switchPage('studio');else if(b.dataset.beats)playRhythm(Number(b.dataset.beats))});
 $('#quiz-options').addEventListener('click',e=>{const b=e.target.closest('[data-answer]');if(b)checkAnswer(Number(b.dataset.answer))});
 $('#next-question').addEventListener('click',nextQuiz);
 // Only mapped keyboard shortcuts for piano; bypass inputs and modified shortcuts.
 const keyMap={a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72,o:73,l:74,p:75};
 document.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)||document.activeElement.closest('dialog[open]'))return;const midi=keyMap[e.key.toLowerCase()];if(midi!==undefined&&state.page==='studio'){activeKeys.add(midi);playNote(midi);}});
 document.addEventListener('keyup',e=>activeKeys.delete(keyMap[e.key.toLowerCase()]));
 document.addEventListener('pointerdown',e=>{if(window.innerWidth<670&&$('#sidebar').classList.contains('is-open')&&!$('#sidebar').contains(e.target)&&!$('#mobile-menu').contains(e.target))$('#sidebar').classList.remove('is-open')});
}
// --- KULIKIN v11: Optional local Piano AI Studio. Original menus unchanged. ---
const AI_LOCAL_URL='http://127.0.0.1:8765';
const aiStudio={connected:false,original:null,jobId:null,processing:false,lastMidiUrl:null};
function aiReport(message,kind='normal'){
 const el=$('#ai-worker-message');if(el)el.textContent=message;
 if(kind==='error')toast(message.slice(0,140));
}
async function checkAiEngine(){
 const badge=$('#ai-server-status');badge.textContent='Menghubungkan...';badge.classList.remove('ok','bad');
 try{
  const controller=new AbortController(),t=setTimeout(()=>controller.abort(),4500);
  let response;try{response=await fetch(AI_LOCAL_URL+'/health',{signal:controller.signal,cache:'no-store'});}finally{clearTimeout(t)}
  if(!response.ok)throw new Error('Server lokal belum siap ('+response.status+')');
  const info=await response.json();if(!info.ok)throw new Error('Balasan mesin tidak valid.');
  aiStudio.connected=true;badge.classList.add('ok');badge.textContent='Mesin lokal terhubung';
  const missing=[];if(!info.ffmpeg)missing.push('FFmpeg');if(!info.separation)missing.push('Demucs');if(!info.transcription)missing.push('Basic Pitch');
  aiReport(missing.length?'Mesin tersambung, tetapi perlu pasang: '+missing.join(', '):'Mesin siap. Pilih rekaman audio dan proses. Model pertama kali harus diunduh.');
  return true;
 }catch(err){
  aiStudio.connected=false;badge.classList.add('bad');badge.textContent='Mesin belum jalan';
  aiReport('Mesin lokal belum terhubung. Jalankan engine/START_WINDOWS.bat pada komputer ini. '+(err.name==='AbortError'?'Permintaan terlalu lama.':err.message));
  return false;
 }
}
function aiSourceFile(){
 if(!rollState.sourceBuffer)return null;
 const name=rollState.filename||'rekaman-tab.webm';
 const ext=name.split('.').pop().toLowerCase();
 const mime=ext==='wav'?'audio/wav':ext==='mp3'?'audio/mpeg':ext==='m4a'?'audio/mp4':ext==='ogg'?'audio/ogg':'audio/webm';
 return new File([rollState.sourceBuffer],name,{type:mime});
}
async function aiEngineJSON(endpoint,options){
 const r=await fetch(AI_LOCAL_URL+endpoint,options);
 let data=null;try{data=await r.json()}catch(_){throw new Error('Balasan mesin AI tidak dapat dibaca ('+r.status+').')}
 if(!r.ok)throw new Error(typeof data.detail==='string'?data.detail:(data.message||'Mesin AI gagal ('+r.status+').'));
 return data;
}
async function aiSeparateAndTranscribe(){
 if(aiStudio.processing)return;
 const source=aiSourceFile();if(!source){aiReport('Belum ada audio. Rekam video di Sumber Lagu (Rekam Video Ini) atau unggah WAV/MP3 terlebih dahulu.','error');return;}
 if(!(await checkAiEngine()))return;
 const button=$('#ai-run-separate');button.disabled=true;aiStudio.processing=true;
 const progress=$('#ai-worker-progress');progress.value=3;
 $('#ai-stem-result').hidden=true;
 aiReport('Mengirim rekaman ke mesin lokal...');
 try{
  const form=new FormData();form.append('audio',source);form.append('mode',$('#ai-stem-mode').value);form.append('profile',$('#transcription-precision').value);form.append('transcriber',$('#ai-transcriber').value);
  const accepted=await aiEngineJSON('/api/process',{method:'POST',body:form});aiStudio.jobId=accepted.job_id;
  // Polling reflects real processing state; never claims the result is complete ahead of the model.
  for(let i=0;i<1800;i++){
   await new Promise(resolve=>setTimeout(resolve,1000));
   const job=await aiEngineJSON('/api/jobs/'+encodeURIComponent(aiStudio.jobId));
   progress.value=Number(job.progress||0);aiReport((job.stage||'Memproses audio')+' · '+Math.round(job.progress||0)+'%');
   if(job.status==='failed')throw new Error(job.error||'Pemrosesan audio gagal.');
   if(job.status==='done'){
    const audioLink=AI_LOCAL_URL+job.files.stem;
    $('#ai-stem-audio').src=audioLink;
    $('#ai-stem-save').href=audioLink;
    $('#ai-midi-save').href=AI_LOCAL_URL+job.files.midi;
    $('#ai-stem-result').hidden=false;
    $('#ai-result-warning').textContent=job.warning||'Periksa audio stem dan akurasi not sebelum digunakan.';
    const rawDetected=(job.notes||[]).filter(n=>Number.isFinite(n.midi)&&Number.isFinite(n.start)&&Number.isFinite(n.duration));
    const improved=refineAudioNotes(rawDetected,Math.max(Number(job.audio_duration)||0,...rawDetected.map(n=>n.start+n.duration),1),{strict:audioFilterEnabled()});
    const detected=improved.notes;
    if(detected.length){
     aiStudio.original=rollState.notes.map(n=>({...n}));$('#ai-restore-original').disabled=false;
     stopRoll();rollState.notes=detected.map(n=>({...n,source:'analyzed'}));
     rollState.seconds=Math.max(16,Number(job.audio_duration)||0,detected.reduce((m,n)=>Math.max(m,n.start+n.duration),0)+2);
     rollState.playhead=-2.8;rollState.midiAll=null;rollState.midiTempoMap=null;renderRoll();
     aiReport('Diproses oleh '+(job.transcriber||'mesin lokal')+'. Stem tersedia; '+detected.length+' nada masuk Piano Roll. Waktu not dalam detik asli, tanpa snap BPM. Periksa hasilnya.');openTranscribeTab('roll',true);
    }else aiReport('Stem piano berhasil dibuat, tapi tidak ada not yang terdeteksi. Dengarkan hasilnya atau coba mode Audio piano bersih.');
    return;
   }
  }
  throw new Error('Pekerjaan terlalu lama. Periksa terminal mesin lokal.');
 }catch(err){aiReport('Gagal: '+err.message,'error');}
 finally{aiStudio.processing=false;button.disabled=false;}
}
async function aiDevelopPiano(){
 const notes=rollState.notes.map(n=>({midi:n.midi,start:n.start,duration:n.duration,velocity:n.velocity||85})).filter(n=>Number.isFinite(n.midi)&&Number.isFinite(n.start));
 if(!notes.length){$('#ai-gen-message').textContent='Piano roll kosong. Analisis audio atau impor MIDI dulu, baru buat variasi.';return;}
 if(!(await checkAiEngine()))return;
 const btn=$('#ai-generate');btn.disabled=true;
 const msg=$('#ai-gen-message');msg.textContent='Memproses ide permainan...';
 try{
  const bpm=Number($('#roll-bpm').value)||110;
  const opts={notes:notes.slice(-1000),bpm,bars:Number($('#ai-gen-bars').value),style:$('#ai-gen-style').value,
              method:$('#ai-gen-method').value,action:$('#ai-gen-action').value,model:$('#ai-ollama-model').value.trim()||'qwen2.5:3b'};
  const result=await aiEngineJSON('/api/expand',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(opts)});
  if(!Array.isArray(result.notes)||!result.notes.length)throw new Error('Tidak ada not baru yang dihasilkan.');
  aiStudio.original=rollState.notes.map(n=>({...n}));$('#ai-restore-original').disabled=false;
  stopRoll();rollState.notes=(opts.action==='variation'?result.notes:[...rollState.notes,...result.notes]);
  rollState.seconds=Math.max(16,rollState.notes.reduce((m,n)=>Math.max(m,n.start+n.duration),0)+2);
  rollState.playhead=-2.8;renderRoll();
  msg.textContent=(opts.method==='ollama'?'AI Ollama':'Variasi otomatis')+': '+result.notes.length+' not baru. '+(result.warning||'Periksa hasilnya.')+' Klik Putar di Piano Roll.';
  openTranscribeTab('roll',true);
 }catch(err){msg.textContent='Gagal: '+err.message;}
 finally{btn.disabled=false;}
}
function aiRestoreOriginal(){
 if(!aiStudio.original)return;
 stopRoll();rollState.notes=aiStudio.original.map(n=>({...n}));
 rollState.seconds=Math.max(16,rollState.notes.reduce((m,n)=>Math.max(m,n.start+n.duration),0)+2);
 rollState.playhead=-2.8;renderRoll();$('#ai-gen-message').textContent='Versi sebelumnya dipulihkan.';
 aiStudio.original=null;$('#ai-restore-original').disabled=true;
}
function initAiStudio(){
 // v12: shortcut sekarang diarahkan ke Stem Splitter
 $('#ai-check-engine').addEventListener('click',checkAiEngine);
 $('#ai-run-separate').addEventListener('click',aiSeparateAndTranscribe);
 $('#ai-generate').addEventListener('click',aiDevelopPiano);
 $('#ai-restore-original').addEventListener('click',aiRestoreOriginal);
 $('#ai-gen-method').addEventListener('change',()=>{const ai=$('#ai-gen-method').value==='ollama';$('#ai-ollama-model').disabled=!ai;$('#ai-gen-message').textContent=ai?'Ollama harus berjalan di komputer. Model menghasilkan kreasi baru, bukan not asli.':'Variasi otomatis berbasis aturan musik, tidak memakai model AI.';});
}


// Chord Orbit: one-root interactive harmonic explorer inside the existing Piano Studio.
// Uses the shared QUALITY dictionary and original sample-based tone() engine.
const ORBIT_GROUPS={
 basic:{label:'Dasar',items:['maj','m','dim','aug','5','sus2','sus4','6','m6','add9','madd9','6/9']},
 seven:{label:'Seventh',items:['7','maj7','m7','mMaj7','m7b5','dim7','aug7','maj7#5','7sus4','7sus2','7b5','7#5']},
 extended:{label:'9 · 11 · 13',items:['9','maj9','m9','11','maj11','m11','13','maj13','m13','9sus4','m6/9','maj7#11']},
 fusion:{label:'Fusion / altered',items:['7b9','7#9','7b13','7b9b13','7#11','7alt','7#9#5','7b9#11','13b9','13#11','m9b5','sus4b9']}
};
const ORBIT_ROOTS=[['C',0],['C#',1],['Db',1],['D',2],['D#',3],['Eb',3],['E',4],['F',5],['F#',6],['Gb',6],['G',7],['G#',8],['Ab',8],['A',9],['A#',10],['Bb',10],['B',11]];
const ORBIT_PALETTE=['#ff78ad','#e3bd73','#66d9d1','#859cfb','#ac95ef','#81d8a6','#f1a37f'];
const ORBIT_NATURAL={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const ORBIT_LETTERS=['C','D','E','F','G','A','B'];
const ORBIT_FEELS={basic:'Dengar bagaimana tiga sampai lima nada mengubah warna dasar chord.',seven:'Nada ketujuh memberi arah dan karakter baru pada chord.',extended:'Warna 9, 11, dan 13 untuk voicing yang lebih kaya.',fusion:'Tegangan dan resolusi untuk fusion, gospel, dan progresi modern.'};
let orbitView={root:0,spelling:'C',group:'basic',quality:'maj',inversion:0,playTimeout:0};
function orbitGroupFor(quality){return Object.keys(ORBIT_GROUPS).find(k=>ORBIT_GROUPS[k].items.includes(quality))||'basic';}
function orbitRootLabel(root){return ORBIT_ROOTS.find(x=>x[1]===root)?.[0]||noteName(root);}
function orbitDegree(intLabel){return Math.max(1,Number((intLabel.match(/\d+/)||[])[0]||1));}
function orbitSpell(root,spelling,interval,degree){
 const from=ORBIT_LETTERS.indexOf(spelling[0]);if(from<0)return noteName(root+interval);
 const letter=ORBIT_LETTERS[mod(from+orbitDegree(degree)-1,7)];const natural=ORBIT_NATURAL[letter];
 const deviation=mod(root+interval-natural);const suffix=deviation===0?'':deviation===1?'#':deviation===11?'b':deviation===2?'x':deviation===10?'bb':'';
 return letter+suffix;
}
function orbitChordData(){
 const q=QUALITY[orbitView.quality]||QUALITY.maj;
 const degree=q.formula.split(' · ');
 const base=48+orbitView.root;
 const tones=q.ints.map((v,i)=>({midi:base+v,label:orbitSpell(orbitView.root,orbitView.spelling,v,degree[i]||'1'),degree:degree[i]||'1',color:ORBIT_PALETTE[i%ORBIT_PALETTE.length]}));
 const shift=mod(orbitView.inversion,Math.max(1,tones.length));
 const rotated=tones.slice(shift).concat(tones.slice(0,shift));
 let previous=-Infinity;
 const sorted=rotated.map(t=>{let midi=t.midi;while(midi<=previous)midi+=12;previous=midi;return {...t,midi};});
 return {tones,voicing:sorted,formula:degree.join(' · '),quality:q,title:orbitView.spelling+q.symbol};
}
function orbitBuildKeyboard(startMidi=48){
 const shell=$('#orbit-keys');if(!shell)return;
 const keyboardStart=Math.floor(startMidi/12)*12;
 let nWhite=0;const white=[],black=[];const width=100/21;
 for(let midi=keyboardStart;midi<keyboardStart+36;midi++){
  const pc=mod(midi),isBlack=[1,3,6,8,10].includes(pc),left=isBlack?nWhite*width-width*.34:nWhite*width;
  const label=shortName(midi);const type=isBlack?'black':'white';
  const markup=`<button class="orbit-key ${type}" data-orbit-midi="${midi}" style="left:${left}%;width:${isBlack?width*.68:width}%" aria-label="Mainkan nada ${label}" title="${label}" type="button"><span class="orbit-key-caption"></span><small class="orbit-key-degree"></small></button>`;
  if(isBlack)black.push(markup);else{white.push(markup);nWhite++;}
 }
 shell.innerHTML=white.join('')+black.join('');
}
function orbitPaintKeyboard(tones){
 const byMidi=new Map(tones.map(x=>[x.midi,x]));
 $$('#orbit-keys [data-orbit-midi]').forEach(key=>{
  const n=byMidi.get(Number(key.dataset.orbitMidi));key.classList.toggle('lit',Boolean(n));key.style.setProperty('--hit-color',n?n.color:'transparent');
  key.querySelector('.orbit-key-caption').textContent=n?n.label:'';key.querySelector('.orbit-key-degree').textContent=n?n.degree:'';
 });
}
function renderChordOrbit(){
 const wrap=$('#chord-orbit');if(!wrap)return;
 const data=orbitChordData(),items=ORBIT_GROUPS[orbitView.group].items;
 $('#orbit-root').value=orbitView.spelling;
 $$('#orbit-groups [data-orbit-group]').forEach(b=>{const on=b.dataset.orbitGroup===orbitView.group;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 const wheel=$('#orbit-wheel');const angleStart=-90;
 wheel.innerHTML=items.map((key,i)=>{
  const deg=angleStart+i*360/items.length,rad=deg*Math.PI/180,px=(50+40*Math.cos(rad)).toFixed(3),py=(50+40*Math.sin(rad)).toFixed(3);
  const q=QUALITY[key],selected=key===orbitView.quality;
  const sub=q.symbol||'maj';
  return `<button type="button" data-orbit-quality="${key}" class="orbit-node ${selected?'selected':''}" style="left:${px}%;top:${py}%;--node-color:${ORBIT_PALETTE[i%ORBIT_PALETTE.length]}" aria-pressed="${selected}" title="${q.label}" aria-label="Chord ${orbitView.spelling}${q.symbol}, ${q.label}">${sub}</button>`;
 }).join('');
 $('#orbit-center-chord').textContent=data.title;
 $('#orbit-center-group').textContent=ORBIT_GROUPS[orbitView.group].label;
 $('#orbit-current').textContent=data.title;
 $('#orbit-quality-name').textContent=data.quality.label;
 $('#orbit-formula').textContent=data.formula;
 $('#orbit-description').textContent=ORBIT_FEELS[orbitView.group];
 const inverter=$('#orbit-inversion');
 orbitView.inversion=mod(orbitView.inversion,data.tones.length);
 inverter.innerHTML=Array.from({length:data.tones.length},(_,i)=>`<option value="${i}">${i===0?'Posisi dasar':'Inversi '+i}</option>`).join('');
 inverter.value=String(orbitView.inversion);
 const notes=data.voicing.map(n=>`${n.label}${Math.floor(n.midi/12)-1}`);
 $('#orbit-note-list').innerHTML=data.voicing.map(n=>`<span class="orbit-tone-pill" style="--pill:${n.color}"><strong>${n.label}${Math.floor(n.midi/12)-1}</strong><small>${n.degree}</small></span>`).join('');
 $('#orbit-note-live').textContent=notes.join(' · ');
 const lowest=Math.min(...data.voicing.map(n=>n.midi));
 const keyboardFrom=Math.floor(lowest/12)*12;
 if($('#orbit-keys').dataset.from!==String(keyboardFrom)){
  orbitBuildKeyboard(keyboardFrom);$('#orbit-keys').dataset.from=String(keyboardFrom);
 }
 orbitPaintKeyboard(data.voicing);
 try{localStorage.setItem('kulikin-orbit-v1',JSON.stringify(orbitView));}catch(_){/* private mode */}
}
function orbitPlay(arpeggio=false){
 if(!state.sound){toast('Nyalakan suara piano di bagian atas untuk mendengarkan chord.');return;}
 const ctx=audioContext();if(!ctx)return;
 const voices=orbitChordData().voicing;
 const now=ctx.currentTime+.05;
 const spacing=arpeggio?.17:.018;
 voices.forEach((n,i)=>{
  const midi=n.midi,delay=i*spacing;
  tone(midi,now+delay,arpeggio?1.2:1.65,arpeggio?.21:.16);
  setTimeout(()=>{const key=$(`#orbit-keys [data-orbit-midi="${midi}"]`);if(!key)return;key.classList.add('sounding');setTimeout(()=>key.classList.remove('sounding'),190);},Math.round((delay+.05)*1000));
 });
}
function initChordOrbit(){
 if(!$('#chord-orbit'))return;
 try{const pref=JSON.parse(localStorage.getItem('kulikin-orbit-v1')||'{}');
  if(pref&&typeof pref==='object'){
   if(ORBIT_ROOTS.some(r=>r[0]===pref.spelling)){orbitView.spelling=pref.spelling;orbitView.root=ORBIT_ROOTS.find(r=>r[0]===pref.spelling)[1];}
   if(pref.group in ORBIT_GROUPS)orbitView.group=pref.group;
   if(QUALITY[pref.quality]){orbitView.quality=pref.quality;orbitView.group=orbitGroupFor(pref.quality);}
   if(Number.isInteger(pref.inversion))orbitView.inversion=Math.max(0,pref.inversion);
  }
 }catch(_){/* ignore */}
 // Nada dasar Piano Studio adalah sumber utama, bukan penyimpanan Orbit lama.
 state.root=state.key;orbitView.root=state.key;orbitView.spelling=state.rootSpelling||noteName(state.key);
 $('#orbit-root').innerHTML=ORBIT_ROOTS.map(r=>`<option value="${r[0]}">${r[0]}</option>`).join('');
 $('#orbit-groups').innerHTML=Object.entries(ORBIT_GROUPS).map(([k,v])=>`<button type="button" data-orbit-group="${k}" aria-pressed="false">${v.label}</button>`).join('');
 renderChordOrbit();
 $('#orbit-root').addEventListener('change',e=>{const r=ORBIT_ROOTS.find(x=>x[0]===e.target.value);if(!r)return;changeKey(r[1],null,r[0]);orbitPlay();});
 $('#orbit-groups').addEventListener('click',e=>{const b=e.target.closest('[data-orbit-group]');if(!b)return;orbitView.group=b.dataset.orbitGroup;orbitView.quality=ORBIT_GROUPS[orbitView.group].items[0];orbitView.inversion=0;renderChordOrbit();orbitPlay();});
 $('#orbit-wheel').addEventListener('click',e=>{const b=e.target.closest('[data-orbit-quality]');if(!b)return;orbitView.quality=b.dataset.orbitQuality;orbitView.inversion=0;renderChordOrbit();orbitPlay();});
 $('#orbit-inversion').addEventListener('change',e=>{orbitView.inversion=Number(e.target.value);renderChordOrbit();orbitPlay();});
 $('#orbit-play').addEventListener('click',()=>orbitPlay());
 $('#orbit-arpeggio').addEventListener('click',()=>orbitPlay(true));
 $('#orbit-keys').addEventListener('click',e=>{const b=e.target.closest('[data-orbit-midi]');if(!b||!state.sound)return;const midi=Number(b.dataset.orbitMidi);tone(midi,null,.85,.25);b.classList.add('sounding');setTimeout(()=>b.classList.remove('sounding'),180);});
 $('#orbit-use-studio').addEventListener('click',()=>{
  state.quality=orbitView.quality;state.bass=-1;
  $('#chord-quality').value=state.quality;$('#bass-note').value='-1';
  changeKey(orbitView.root,null,orbitView.spelling);toast('Chord '+orbitChordData().title+' dipasang di Piano Studio.');
 });
 $('#orbit-to-path').addEventListener('click',()=>{state.progression.push(chordObj(orbitView.root,orbitView.quality));switchPage('paths');toast('Chord '+orbitChordData().title+' masuk ke Jalur Chord.');});
}

function init(){restoreLocal();state.root=state.key;initControls();createKeyboard();initChordOrbit();wireEvents();renderStudio();renderCircle();if(hadSavedJourney)renderJourney();else setPreset('1452');renderLearning();renderCheatSheet();initTranscription();initAiStudio();sampleIndicator('Grand Piano · tekan tuts atau Tes suara');}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

// KULIKIN v12 - selectable stems. Does not alter the original piano engine.
const stemView={job:null,busy:false,polling:false};
const STEM_ICONS={vocals:'♫',drums:'◉',bass:'♩',guitar:'♬',piano:'♮',other:'◈',synth:'⌁',strings:'≋'};
const STEM_DESCRIPTIONS={vocals:'Vokal',drums:'Drum / perkusi',bass:'Bass',guitar:'Gitar',piano:'Piano',other:'Instrumen lain · campuran',synth:'Synth / Keyboard',strings:'Strings / gesek'};
function stemFriendlyError(error){
 const raw=String(error?.message||error||'');
 if(/No module named [\"']?pkg_resources|ModuleNotFoundError:.*pkg_resources/i.test(raw))
  return 'Mesin MIDI Windows belum lengkap (pkg_resources). Jalankan PERBAIKI_MIDI_WINDOWS.bat di folder engine, lalu restart START_WINDOWS.bat dan ulangi Jadi MIDI.';
 if(/resampy.*(?:importerror|modulenotfounderror)|from pkg_resources import/i.test(raw))
  return 'Paket pembaca audio Windows belum cocok. Jalankan PERBAIKI_MIDI_WINDOWS.bat di folder engine lalu restart mesin.';
 // Do not display multi-page Python tracebacks, paths, or full internal environment in UI.
 const first=raw.split(/Traceback \(most recent call last\):|\n|\r/).map(s=>s.trim()).filter(Boolean);
 const specific=first.filter(s=>!s.startsWith('File ')&&!s.startsWith('^')&&!s.startsWith('at ')).pop()||'Proses gagal.';
 return specific.slice(0,220);
}
function stemMsg(message,error=false){const display=error?stemFriendlyError(message):String(message);$('#split-message').textContent=display;if(error)toast(display.slice(0,145));}
async function stemJSON(path,options={}){
 const res=await fetch(AI_LOCAL_URL+path,{cache:'no-store',...options});
 let payload;try{payload=await res.json()}catch(_){throw Error('Mesin lokal tidak mengirim jawaban JSON ('+res.status+').')}
 if(!res.ok)throw Error(typeof payload.detail==='string'?payload.detail:'Permintaan gagal ('+res.status+').');
 return payload;
}
async function stemCheck(){
 try{
  const info=await stemJSON('/api/stems/capabilities');
  const missing=[];if(!info.ffmpeg)missing.push('FFmpeg');if(!info.demucs)missing.push('Demucs');
  $('#split-ready').textContent=missing.length?'Perlu instal '+missing.join(', '):'● Mesin stem siap';
  stemMsg(missing.length?'Jalankan INSTALL_WINDOWS.bat: '+missing.join(', '):'Siap memisahkan 6 stem. Untuk audio YouTube langsung dibutuhkan yt-dlp.');
  return !missing.length;
 }catch(e){$('#split-ready').textContent='Mesin lokal belum berjalan';stemMsg('Jalankan engine/START_WINDOWS.bat di Windows. '+e.message,true);return false;}
}
function stemInputChanged(){
 const mode=$('#split-input-mode').value;
 $('#split-upload-wrap').hidden=mode!=='upload';$('#split-link-wrap').hidden=mode!=='youtube';
 if(mode==='youtube'&&!$('#split-link').value)$('#split-link').value=$('#source-link').value;
}
async function stemPoll(jobid,callback){
 for(let i=0;i<1800;i++){
  await new Promise(r=>setTimeout(r,1600));
  const current=await stemJSON('/api/stems/jobs/'+encodeURIComponent(jobid));
  callback(current);
  if(current.status==='failed')throw Error(current.error||'Pemisahan gagal.');
  if(current.status==='done')return current;
 }
 throw Error('Masih diproses terlalu lama. Periksa CMD mesin lokal.');
}
async function stemRun(){
 if(stemView.busy)return;
 const mode=$('#split-input-mode').value;
 const form=new FormData();
 if(mode==='youtube'){
  let url=$('#split-link').value.trim()||$('#source-link').value.trim();
  if(!/^https:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(url)){stemMsg('Link harus berupa video YouTube HTTPS.',true);return;}
  form.set('source_url',url);
 }else if(mode==='upload'){
  let file=$('#split-upload').files?.[0];if(!file){stemMsg('Pilih file audio dahulu.',true);return;}
  form.set('audio',file,file.name);
 }else{
  const file=aiSourceFile();if(!file){stemMsg('Belum ada audio. Rekam video atau pilih mode Upload File.',true);return;}
  form.set('audio',file,file.name);
 }
 if(!(await stemCheck()))return;
 stemView.busy=true;$('#split-run').disabled=true;$('#split-results').hidden=true;$('#split-progress').value=2;
 stemMsg('Mengirim lagu ke mesin pemisah...');
 try{
  const accepted=await stemJSON('/api/stems/separate',{method:'POST',body:form});
  const job=await stemPoll(accepted.job_id,data=>{
   $('#split-progress').value=Number(data.progress||0);
   stemMsg((data.stage||'Memproses')+' · '+Math.round(data.progress||0)+'%');
  });
  stemView.job=job.id;$('#split-results').hidden=false;renderStemCards(job.stems||[]);
  stemMsg('6 stem selesai. Klik Putar / Unduh. Pilih yang ingin diubah ke MIDI.',false);
 }catch(e){stemMsg('Gagal: '+e.message,true)}
 finally{stemView.busy=false;$('#split-run').disabled=false}
}
function renderStemCards(items){
 const map=new Map(items.map(s=>[s.key,s]));
 const names=['vocals','drums','bass','guitar','piano','synth','strings','other'];
 const box=$('#split-stem-grid');box.replaceChildren();
 for(const name of names){
  const item=map.get(name),card=document.createElement('div');card.className='split-stem-card'+(item?'':' dim');
  const head=document.createElement('div');head.className='split-stem-top';
  const title=document.createElement('div');title.className='split-stem-heading';
  const ico=document.createElement('span');ico.className='split-ico';ico.textContent=STEM_ICONS[name];
  const pair=document.createElement('div');pair.innerHTML='<div class="split-stem-name"></div><div class="split-stem-status"></div>';
  pair.firstElementChild.textContent=STEM_DESCRIPTIONS[name];
  pair.lastElementChild.textContent=item?(item.provenance==='specialist'?'Model khusus MVSep':'Stem terpisah'):(name==='synth'||name==='strings'?'Perlu model khusus':'Belum tersedia');
  title.append(ico,pair);head.append(title);
  const check=document.createElement('input');check.type='checkbox';check.className='split-check';check.dataset.stemSelect=name;check.checked=!!item;check.disabled=!item;check.setAttribute('aria-label','Pilih '+STEM_DESCRIPTIONS[name]);head.append(check);card.append(head);
  if(item){
   const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=AI_LOCAL_URL+item.audio;card.append(audio);
   const actions=document.createElement('div');actions.className='split-stem-actions';
   const dlExt=$('#split-audio-format').value==='wav'&&item.wav?'wav':'mp3';
   const download=document.createElement('a');download.href=AI_LOCAL_URL+(dlExt==='wav'?item.wav:item.audio);download.download='CHORD_ATLAS_'+name+'.'+dlExt;download.textContent='↓ Unduh '+dlExt.toUpperCase();actions.append(download);
   if(item.midi_available){
    const midi=document.createElement('button');midi.type='button';midi.dataset.stemMidi=name;midi.textContent='♮ Jadi MIDI → Piano Roll';actions.append(midi);
    if(item.midi){const midilink=document.createElement('a');midilink.href=AI_LOCAL_URL+item.midi;midilink.download=name+'.mid';midilink.textContent='↓ MIDI';actions.append(midilink);}
   }
   card.append(actions);
  }
  box.append(card);
 }
}
async function stemRefresh(){
 if(!stemView.job)return;
 const job=await stemJSON('/api/stems/jobs/'+encodeURIComponent(stemView.job));
 renderStemCards(job.stems||[]);if(job.extra_status)stemMsg(job.extra_status);
}
async function stemZip(){
 if(!stemView.job){stemMsg('Pisahkan lagu terlebih dahulu.',true);return;}
 const names=[...document.querySelectorAll('[data-stem-select]:checked')].map(x=>x.dataset.stemSelect);
 if(!names.length){stemMsg('Pilih minimal satu instrumen untuk diunduh.',true);return;}
 const btn=$('#split-download-zip');btn.disabled=true;
 try{
  stemMsg('Menyiapkan ZIP '+names.length+' stem...');
  const response=await fetch(AI_LOCAL_URL+'/api/stems/jobs/'+stemView.job+'/zip',{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({stems:names,format:$('#split-audio-format').value})});
  if(!response.ok){let j=await response.json();throw Error(j.detail||'Gagal membuat ZIP');}
  const blob=await response.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='CHORD_ATLAS_stems.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  stemMsg(names.length+' stem disiapkan dalam ZIP.');
 }catch(e){stemMsg('Unduh gagal: '+e.message,true)}finally{btn.disabled=false}
}
async function stemToMidi(name,button){
 if(!stemView.job)return;
 button.disabled=true;stemMsg('Menyiapkan konversi '+name+' ke MIDI (model Basic Pitch)...');
 try{
  const accept=await stemJSON('/api/stems/jobs/'+stemView.job+'/midi/'+name+'?profile='+encodeURIComponent($('#transcription-precision').value),{method:'POST'});
  const data=await stemPoll(accept.job_id,job=>stemMsg((job.stage||'Membaca nada')+' · '+name));
  const notes=(data.notes||[]).filter(n=>Number.isFinite(n.midi)&&Number.isFinite(n.start)&&Number.isFinite(n.duration));
  if(notes.length){
   stopRoll();rollState.notes=notes.map(n=>({...n,source:'analyzed'}));rollState.midiAll=null;rollState.midiTempoMap=null;
   rollState.filename='Stem '+name+' · hasil audio';
   rollState.seconds=Math.max(16,Number(data.audio_duration)||0,notes.reduce((m,n)=>Math.max(m,n.start+n.duration),0)+2);
   rollState.playhead=-2.8;
   window.KulikinUI?.source(rollState.filename,'MIDI HASIL ANALISIS');
   renderRoll();openTranscribeTab('roll',true);
   stemMsg(notes.length+' not dari stem '+name+' masuk Piano Roll. Cek nadanya, lalu tekan Putar.');
  }else stemMsg('MIDI dibuat, tapi tidak ada not yang terbaca. Coba stem lain.');
  await stemRefresh();
 }catch(e){stemMsg('MIDI gagal: '+e.message,true)}finally{button.disabled=false}
}
async function stemSpecialist(target,btn){
 if(!stemView.job){stemMsg('Pisahkan 6 stem dulu untuk membuka model khusus.',true);return;}
 const token=$('#split-mvsep-token').value.trim();if(!token){stemMsg('Isi API token MVSep untuk model khusus '+target+'.',true);return;}
 btn.disabled=true;const form=new FormData();form.set('target',target);form.set('api_token',token);
 try{
  await stemJSON('/api/stems/jobs/'+stemView.job+'/specialist',{method:'POST',body:form});
  // Token is never stored in app state; clear it after sending.
  $('#split-mvsep-token').value='';stemMsg('Proses MVSep '+target+' dimulai. Menunggu hasil...');
  for(let i=0;i<360;i++){
   await new Promise(r=>setTimeout(r,5000));
   const job=await stemJSON('/api/stems/jobs/'+stemView.job);
   const available=(job.stems||[]).some(s=>s.key===target);
   if(available){renderStemCards(job.stems);stemMsg(target+' berhasil dipisah. Kini bisa diunduh atau dibuat MIDI.');return;}
   if((job.extra_status||'').startsWith('Pemisahan '+target+' gagal'))throw Error(job.extra_status);
   if(job.extra_status)stemMsg(job.extra_status);
  }
  stemMsg('Model MVSep masih memproses. Klik Cek mesin atau pisahkan ulang jika ingin memeriksa hasilnya.');
 }catch(e){stemMsg('Model khusus gagal: '+e.message,true)}finally{btn.disabled=false}
}
function initStemSplitter(){
 $('#split-input-mode').addEventListener('change',stemInputChanged);stemInputChanged();
 $('#split-check').addEventListener('click',stemCheck);
 $('#split-audio-format').addEventListener('change',()=>{if(stemView.job)stemRefresh().catch(e=>stemMsg(e.message,true))});
 $('#split-run').addEventListener('click',stemRun);
 $('#split-select-all').addEventListener('click',()=>{document.querySelectorAll('[data-stem-select]:not(:disabled)').forEach(x=>x.checked=true);stemZip()});
 $('#split-download-zip').addEventListener('click',stemZip);
 $('#split-stem-grid').addEventListener('click',e=>{const btn=e.target.closest('[data-stem-midi]');if(btn)stemToMidi(btn.dataset.stemMidi,btn)});
 $('#split-extra-synth').addEventListener('click',()=>stemSpecialist('synth',$('#split-extra-synth')));
 $('#split-extra-strings').addEventListener('click',()=>stemSpecialist('strings',$('#split-extra-strings')));
 $('#jump-ai-studio').addEventListener('click',()=>openTranscribeTab('split',true));
}
initStemSplitter();
})();

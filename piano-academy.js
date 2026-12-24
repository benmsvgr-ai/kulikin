/* KULIKIN Classical Academy v2.8.5
 * Ode to Joy now uses a complete 16-bar public-domain hymn tune from Mutopia.
 * The remaining stages are clearly labeled short excerpts, not repeated loops.
 * Orchestral backing MP3 files are rendered from an open SoundFont (not live orchestra).
 * Piano melody is played automatically ONLY during the explicit Dengar Contoh mode.
 */
(()=>{'use strict';
 const $=s=>document.querySelector(s);
 const host=$('#piano-academy'),grid=$('#academy-stages'),guide=$('#academy-guide'),fingers=$('#academy-finger'),stringsCheck=$('#academy-string-on');
 const facts=$('#academy-piece-facts'),filter=$('#academy-filter'),handControls=$('#academy-hand-controls');
 let handMode='both';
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
  {id:'ode',tier:'BASIC',title:'Ode to Joy',composer:'L. van Beethoven · tema klasik',bpm:82,meter:[4,4],melody:ode,guide:'Posisi C mayor: jari 1 di C4. Pahami gerak E4–F4–G4. Mainkan nada sesuai angka jari, bukan menebak dari warna.',chords:[[0,8,'C3 G3 E4'],[8,8,'G2 D3 B3'],[16,8,'F3 C4 A4'],[24,8,'C3 G3 E4']],difficulty:'02'},
  {id:'minuet',tier:'EASY',title:'Minuet in G',composer:'Christian Petzold · tema pendek',bpm:92,meter:[3,4],melody:minuet,guide:'Mulai D5 dengan kelingking (5), lalu G4 dengan ibu jari (1). Rasakan ayunan 3/4: SATU-dua-tiga.',chords:[[0,6,'G3 D4 B4'],[6,6,'D3 A3 F#4'],[12,6,'C3 G3 E4'],[18,9,'G3 D4 B4']],difficulty:'03'},
  {id:'elise',tier:'INTERMEDIATE',title:'Für Elise',composer:'L. van Beethoven · tema klasik',bpm:88,meter:[3,8],melody:elise,guide:'Coba pola E5–Eb5 dengan jari 5–4. Not kromatis perlu pergantian jari yang rapi; latihan 50% dulu.',chords:[[0,3,'A2 E3 C4'],[3,3,'E3 B3 G#4'],[6,3,'A2 E3 C4'],[9,6,'E3 B3 G#4']],difficulty:'04'},
  {id:'prelude',tier:'ADVANCED',title:'Prelude in C',composer:'J. S. Bach · fragmen arpeggio',bpm:108,meter:[4,4],melody:bach,guide:'Arpeggio tangan kanan: 1–2–3–5, bergantian melebar ke oktaf tinggi. Jari tetap dekat tuts dan jangan tergesa.',chords:[[0,8,'C3 G3 E4'],[8,8,'G2 D3 B3'],[16,8,'A2 E3 C4']],difficulty:'05'},
  {id:'turkish',tier:'EXPERT',title:'Rondo alla Turca',composer:'W. A. Mozart · latihan tema',bpm:136,meter:[2,4],melody:turkish,guide:'Latihan kromatis cepat dan pergantian posisi. Mulai 50%, ulang 10 detik, naikkan ke 75%, baru 100%.',chords:[[0,4,'A2 E3 C4'],[4,4,'E3 B3 G#4'],[8,4,'A2 E3 C4'],[12,4,'E3 B3 G#4']],difficulty:'06'}
 ];
 const fullScores=window.KULIKIN_CLASSICAL_FULL_SCORES||{};
 const provided=window.KULIKIN_CLASSICAL_MIDI_LIBRARY||[];
 const providedById=new Map(provided.map(s=>[s.id,s]));
 const oldStages=specs.map(s=>{
  const uploaded=providedById.get(s.id),source=fullScores[s.id];
  if(uploaded)return {...s,...uploaded,meter:uploaded.meter,notes:uploaded.notes,repeats:1,
   complete:true,sourceKind:'upload',backing:null,guide:uploaded.guide};
  const notes=source?source.notes.map(n=>({...n})):motif(s.melody,0,s.bpm);
  const bpm=source?.bpm||s.bpm,meter=source?.meter||s.meter;
  const duration=notes.length?Math.max(...notes.map(n=>n.start+n.duration))+.30:0;
  return {...s,title:source?.title||s.title,composer:source?'L. van Beethoven · tema klasik':s.composer,
   bpm,meter,notes,repeats:1,complete:!!source,sourceKind:source?'score':'excerpt',duration,
   backing:'assets/classical-strings/'+s.id+'.mp3?v=2.8.4',handsReliable:false};
 });
 // All newly supplied files are used as full MIDI scores; never loop excerpts
 // to inflate the duration. Two explicit hands come from the source tracks.
 const extras=provided.filter(s=>!specs.some(x=>x.id===s.id)).map(s=>({
  ...s,difficulty:'MIDI',complete:true,sourceKind:'upload',backing:null,repeats:1,handsReliable:s.handsReliable!==false
 }));
 const order={PEMANASAN:0,BASIC:1,EASY:2,INTERMEDIATE:3,ADVANCED:4,EXPERT:5};
 const stages=[...oldStages,...extras].sort((a,b)=>((order[a.tier]??6)-(order[b.tier]??6))||(a.sourceKind==='upload'?-1:1));
 const searchField=$('#academy-search');
 let selected=null;
 function selectedSnapshot(){if(!selected)return null;return {stageId:selected.id,name:'Kelas '+selected.tier+' · '+selected.title,notes:selected.notes,
  duration:selected.duration,bpm:selected.bpm,meter:{numerator:selected.meter[0],denominator:selected.meter[1]},
  tempoMap:selected.tempoMap||[],division:selected.division||480,transpose:0,handsReliable:!!selected.handsReliable};}
 const timeText=s=>{const sec=Math.max(0,Math.round(s||0));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');};
 function updateDetails(){
  if(!selected){if(facts)facts.textContent='Pilih lagu untuk melihat jumlah not, BPM, birama dan panduan latihan.';return;}
  if(facts)facts.textContent=selected.tier+' · '+timeText(selected.duration)+' · '+selected.notes.length+' not · '+Math.round(selected.bpm)+' BPM · '+selected.meter.join('/')+(selected.sourceKind==='upload'?' · MIDI yang lu unggah':'');
  const handDetail=selected.handsReliable?'Track tangan kiri dan kanan dibaca dari MIDI asli.':'Untuk materi lama, pembagian tangan belum lengkap.';
  guide.textContent=selected.guide+' '+handDetail+' · Pilih tangan kanan atau kiri untuk latihan terpisah. Tangan lainnya dimainkan otomatis sebagai piano pendamping.';
 }
 function refreshHandButtons(){
  if(!handControls)return;
  handControls.querySelectorAll('[data-academy-hand]').forEach(b=>{
   const active=b.dataset.academyHand===handMode;b.classList.toggle('is-selected',active);
   b.setAttribute('aria-pressed',String(active));
  });
  // The accompaniment slider only matters when ONE hand is played by KULIKIN.
  const companionControl=$('#piano-game-companion-control');
  if(companionControl)companionControl.hidden=handMode==='both';
 }
 function selectHand(hand){
  if(!['both','R','L'].includes(hand)||hand===handMode)return;
  handMode=hand;refreshHandButtons();
  window.KULIKIN_PIANO_GAME?.loadStage?.();
  const el=$('#piano-game-message');if(el)el.textContent=hand==='both'?'Dua tangan aktif. Semua not dinilai.':hand==='R'?'Latih tangan kanan: KULIKIN memainkan jalur kiri sebagai pendamping.':'Latih tangan kiri: KULIKIN memainkan jalur kanan sebagai pendamping.';
 }
 handControls?.querySelectorAll('[data-academy-hand]').forEach(btn=>btn.addEventListener('click',()=>selectHand(btn.dataset.academyHand)));
 refreshHandButtons();
 function renderStages(){
  grid.innerHTML='';const pick=filter?.value||'all',query=(searchField?.value||'').trim().toLocaleLowerCase('id');
  let displayed=0;
  for(const st of stages){if(pick!=='all'&&st.tier!==pick)continue;
   if(query&&!((st.title+' '+st.composer+' '+st.tier).toLocaleLowerCase('id').includes(query)))continue;
   displayed++;
   const b=document.createElement('button');b.type='button';b.className='academy-stage'+(selected?.id===st.id?' is-selected':'');b.dataset.stage=st.id;
   const lv=document.createElement('span');lv.className='academy-tier';lv.textContent=st.tier+(st.sourceKind==='upload'?' · MIDI UTUH':' · MATERI');
   const title=document.createElement('strong');title.textContent=st.title;
   const artist=document.createElement('small');artist.textContent=st.composer;
   const meta=document.createElement('span');meta.className='academy-stage-meta';meta.textContent=timeText(st.duration)+' · '+Math.round(st.bpm)+' BPM · '+st.notes.length+' not';
   b.append(lv,title,artist,meta);
   b.addEventListener('click',()=>{stopStrings();selected=st;renderStages();updateDetails();
     stringsCheck.checked=!!st.backing&&stringsCheck.checked;stringsCheck.disabled=!st.backing;
     stringsCheck.closest('label')?.classList.toggle('academy-disabled',!st.backing);
     if(st.backing)prepareBacking(st);else{backingStage='';if(backingAudio){backingAudio.pause();backingAudio.removeAttribute('src');}}
     window.KULIKIN_PIANO_GAME?.loadStage?.();
   });grid.append(b);
  }
  if(!displayed){const empty=document.createElement('p');empty.className='academy-empty';empty.textContent='Lagu tidak ditemukan. Coba kata lain atau ganti tingkat.';grid.append(empty);}
 }
 filter?.addEventListener('change',renderStages);
 searchField?.addEventListener('input',renderStages);
 function clearSelection(){stopStrings();selected=null;stringsCheck.disabled=false;stringsCheck.closest('label')?.classList.remove('academy-disabled');
  renderStages();updateDetails();fingers.hidden=true;window.KULIKIN_PIANO_GAME?.loadStage?.();}
 $('#academy-own-midi')?.addEventListener('click',clearSelection);
 $('#academy-toggle')?.addEventListener('click',()=>{const content=$('#academy-content');const willHide=!content.hidden;content.hidden=willHide;$('#academy-toggle').textContent=willHide?'Lihat kelas':'Sembunyikan kelas';$('#academy-toggle').setAttribute('aria-expanded',String(!willHide));});
 let backingAudio=null,backingStage='',playing=false,waitingToStart=false,backingError=false;
 function prepareBacking(stage){
  if(!stage||!stage.backing)return null;
  if(!backingAudio){backingAudio=new Audio();backingAudio.preload='auto';backingAudio.setAttribute('playsinline','');}
  if(backingStage!==stage.id){backingAudio.pause();backingAudio.src=stage.backing;backingStage=stage.id;backingAudio.load();}
  backingAudio.preservesPitch=true;
  return backingAudio;
 }
 function stopStrings(){playing=false;waitingToStart=false;if(backingAudio){backingAudio.pause();backingAudio.muted=false;}}
 function startStrings(from=0){
  stopStrings();if(!selected||!stringsCheck.checked)return;
  const a=prepareBacking(selected);if(!a)return;
  playing=true;waitingToStart=true;backingError=false;
  a.playbackRate=Math.max(.5,Math.min(1.5,Number($('#piano-game-speed')?.value)||1));
  try{a.currentTime=Math.max(0,from);}catch(_){}
 }
 function tickStrings(song,speed){
  if(!playing||!selected||!stringsCheck.checked||!backingAudio)return;
  const a=backingAudio;
  if(song<0)return; // Never play backing during 4-beat count-in.
  const rate=Math.max(.5,Math.min(1.5,Number(speed)||1));
  if(Math.abs(a.playbackRate-rate)>.0001)a.playbackRate=rate;
  if(waitingToStart){waitingToStart=false;try{a.currentTime=Math.max(0,song);}catch(_){}
   a.volume=.72;a.play().catch(err=>{backingError=true;console.warn('MP3 iringan belum bisa dimainkan',err);const el=$('#piano-game-message');if(el)el.textContent='Iringan belum berbunyi. Klik Mulai Game lagi atau cek output audio Chrome.';});
  }
  if(a.paused||a.seeking||!Number.isFinite(a.duration))return;
  const error=Math.abs(a.currentTime-song);
  if(error>.24&&song<a.duration-.1){try{a.currentTime=Math.max(0,song);}catch(_){}}
 }
 function updateFinger(song){
  if(!selected){if(!fingers.hidden)fingers.hidden=true;return;}
  // Avoid forcing text layout on every rAF frame. The panel retains its size
  // through rests to prevent ResizeObserver from resetting the piano canvas.
  const next=selected.notes.find(n=>n.start>=song-.05&&n.start<song+10&&(handMode==='both'||n.hand===handMode));
  const hand=next?.hand==='L'?'KIRI':'KANAN';
  const label=!next?'Tunggu not berikutnya…':Number.isInteger(next.finger)?'Jari '+next.finger+' · '+fmtMidi(next.midi)+' · '+hand+'   |   1 ibu jari · 2 telunjuk · 3 tengah · 4 manis · 5 kelingking':fmtMidi(next.midi)+' · '+hand+' · Jari bebas sesuai posisi tangan';
  if(fingers.hidden)fingers.hidden=false;
  if(fingers.textContent!==label)fingers.textContent=label;
 }
 stringsCheck?.addEventListener('change',()=>{if(!stringsCheck.checked)stopStrings();else if(selected)prepareBacking(selected);});
 renderStages();updateDetails();
 window.KULIKIN_CLASSICAL_ACADEMY={stages,selectedSnapshot,get selected(){return selected;},get handMode(){return handMode;},clearSelection,startStrings,stopStrings,tickStrings,updateFinger,debug:{get playing(){return playing;},get loading(){return waitingToStart;},get backingError(){return backingError;},get file(){return backingAudio?.currentSrc||'';}}};
})();

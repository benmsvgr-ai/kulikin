/* KULIKIN Piano Game v2.9.7 — practice MIDI with real-time USB MIDI input.
 * The source MIDI is read-only. All judgements are onset+pitch based,
 * so slowing playback never quantizes or modifies note timings. */
(()=>{'use strict';
 const $=s=>document.querySelector(s);
 const panel=$('#piano-game-panel'),roll=$('.roll-panel'),tabGame=$('#piano-game-tab-game'),tabRoll=$('#piano-game-tab-roll');
 if(!panel||!roll||!tabGame||!tabRoll)return;
 const canvas=$('#piano-game-canvas'),keys=$('#piano-game-keys'),stage=$('#piano-game-stage');
 const source=$('#piano-game-source'),device=$('#piano-game-device'),message=$('#piano-game-message');
 const startButton=$('#piano-game-start'),pauseButton=$('#piano-game-pause'),speedInput=$('#piano-game-speed');
 const areaInput=$('#piano-game-area'),range=$('#piano-game-range'),fromInput=$('#piano-game-from');
 const waitCorrectInput=$('#piano-game-wait-correct'),waitPrompt=$('#piano-game-wait-prompt'),waitNotes=$('#piano-game-wait-notes');
 const metronomeInput=$('#piano-game-metronome'),metroVolume=$('#piano-game-metro-volume'),demoButton=$('#piano-game-demo'),demoVolume=$('#piano-game-demo-volume'),bpmReadout=$('#piano-game-bpm'),tempoDetail=$('#piano-game-tempo-detail');
 const companionVolume=$('#piano-game-companion-volume'),companionVolumeLabel=$('#piano-game-companion-volume-label');
 const seekInput=$('#piano-game-seek');
 let seekDragging=false,seekPreviewValue=0;
 const white=[...Array(88)].map((_,i)=>21+i).filter(m=>![1,3,6,8,10].includes(m%12));
 const black=[...Array(88)].map((_,i)=>21+i).filter(m=>[1,3,6,8,10].includes(m%12));
 const noteName=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
 const judgementWindow=.24; // seconds of REAL performance time; survives speed changes.
 const current={active:false,playing:false,paused:false,finished:false,raf:0,speed:1,notes:[],rangeStart:0,rangeEnd:0,
  anchorSong:0,anchorMS:0,holdSong:0,score:0,combo:0,bestCombo:0,hits:0,misses:0,wrong:0,feedback:'',feedbackUntil:0,
  first:false,name:'',songDuration:0,signature:'',flash:null,demo:false,nextDemoIndex:0,waiting:false,waitTargets:[],
  bpm:120,tempoMap:[],hasMidiTempo:false,division:480,meter:{numerator:4,denominator:4},beats:[],beatEvents:[],nextBeatIndex:0,countInBeatSec:.5,effects:[],pulseUntil:0,nextCompIndex:0};
 let inputSubscription=null,observer=null,width=1100,height=450,dpr=1,keyUnit=20,metroCtx=null;
 const liveMidiHeld=new Map(); // MIDI key+channel: active until note-off, not a 170ms score flash
 let maxGameNoteLength=1,nextConnectionRead=0,nextFingerUpdate=0,nextChromeUIUpdate=0;
 let backdropCanvas=null;const noteMeasureCache=new Map();
 const visibleSongSeconds=2.9; // Stable song-time window; NEVER change with note density.
 // Prevent a second MIDI note-on for an already-accepted key from being
 // mistaken for a WRONG pitch while the next melody note is still in flight.
 const recentCorrectByPitch=new Map();
 let metroResumePending=null,metroSamples=null,metroTimer=null,metroCount=0,metroLastSong=null;
 const metroVoices=new Set();
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const timeText=t=>{t=Math.floor(Math.max(0,t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
 const midiName=m=>noteName[m%12]+(Math.floor(m/12)-1);
 function noteIndexAt(time){let lo=0,hi=current.notes.length;while(lo<hi){const m=(lo+hi)>>1;if(current.notes[m].start<time)lo=m+1;else hi=m;}return lo;}
 const midipos=m=>{const i=white.indexOf(m);if(i>=0)return {x:i*keyUnit,w:keyUnit,black:false};const below=white.filter(n=>n<m).length;return {x:below*keyUnit-keyUnit*.32,w:keyUnit*.64,black:true}};
 const songBridge=()=>window.KULIKIN_GAME_BRIDGE;
 const midiAPI=()=>window.KULIKIN_MIDI_LIVE_API;
 const academy=()=>window.KULIKIN_CLASSICAL_ACADEMY;
 const practiceHand=()=>academy()?.handMode||'both';
 const noteHand=n=>n.hand==='L'||n.hand==='R'?n.hand:(n.midi<60?'L':'R');
 const isPracticeNote=n=>practiceHand()==='both'||noteHand(n)===practiceHand();
 function nowSong(ms=performance.now()){return current.playing?current.anchorSong+(ms-current.anchorMS)/1000*current.speed:current.holdSong;}
 // Imported tempo changes are kept in musical time. Slow mode stretches time only.
 function tempoAt(second){let bpm=current.bpm;for(const point of current.tempoMap){if(point.sec>second+.000001)break;bpm=point.bpm;}return Number.isFinite(bpm)&&bpm>0?bpm:120;}
 function makeBeats(){
  const events=[],map=current.tempoMap,division=Math.max(1,current.division),maxSec=current.songDuration+2;
  if(!map.length){for(let sec=0,i=0;sec<=maxSec&&i<100000;i++,sec=i*60/current.bpm)events.push({sec,accent:i%Math.max(1,current.meter.numerator)===0});}
  else{
   let k=0;const longest=Math.ceil(maxSec/60*Math.max(400,...map.map(x=>x.bpm||120)))+32;
   for(let beat=0;beat<longest;beat++){
    const tick=beat*division*(4/Math.max(1,current.meter.denominator||4));
    while(k+1<map.length&&map[k+1].tick<=tick)k++;
    const entry=map[k],sec=entry.sec+(tick-entry.tick)/division*60/entry.bpm;
    if(sec>maxSec)break;
    events.push({sec,accent:beat%Math.max(1,current.meter.numerator)===0});
   }
  }
  return events;
 }
 function tempoText(second=current.rangeStart){const bpm=tempoAt(Math.max(0,second));
  const practice=Math.max(1,Math.round(bpm*Math.max(.1,current.speed)));
  bpmReadout.textContent=String(Math.round(bpm));const changed=current.tempoMap.length>1;
  const speedLabel=Math.round(Math.max(.1,current.speed)*100)+'%';
  tempoDetail.textContent=(changed?'Tempo berubah · ':'')+(current.hasMidiTempo?'Asli '+Math.round(bpm)+' BPM':'Tempo referensi '+Math.round(bpm)+' BPM')+' · Latihan '+practice+' BPM ('+speedLabel+')';
 }
 // Share the SAME AudioContext and Windows output as the internal Grand Piano.
 // A separate context may stay suspended while piano audio works (especially
 // after switching away from EZkeys or waking an external audio interface).
 function ensureMetro(){
  try{
   const shared=songBridge()?.getMetronomeContext?.();
   if(shared&&shared!==metroCtx){metroCtx=shared;metroSamples=null;}
   if(!metroCtx){
    const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;
    metroCtx=new Ctx({latencyHint:'interactive'});
   }
   if(metroCtx.state==='suspended'&&!metroResumePending){
    metroResumePending=metroCtx.resume().catch(e=>{console.warn('KULIKIN ketukan belum aktif:',e);})
     .finally(()=>{metroResumePending=null;});
   }
   return metroCtx;
  }catch(e){console.warn('KULIKIN tidak dapat menyiapkan ketukan:',e);return null;}
 }
 // Percussive metronome sounds, generated once in memory. Use an audible
 // low-mid 'TOK' plus a bright 'TIK' instead of a very thin oscillator.
 function makeMetroSamples(ctx){
  if(metroSamples?.context===ctx)return metroSamples;
  const make=(accent)=>{
   const rate=ctx.sampleRate,seconds=accent?.105:.088;
   const samples=ctx.createBuffer(1,Math.ceil(rate*seconds),rate),out=samples.getChannelData(0);
   let noiseState=accent?130407:93913,lowNoise=0;
   for(let i=0;i<out.length;i++){
    const t=i/rate,attack=Math.min(1,t/.0015);
    const body=Math.exp(-t*(accent?30:37));
    const high=Math.exp(-t*(accent?63:74));
    const sweep=Math.exp(-t*16);
    noiseState=(Math.imul(1664525,noiseState)+1013904223)>>>0;
    const noise=(noiseState/2147483648)-1;
    lowNoise=lowNoise*.74+noise*.26;
    // Mark the first beat with a lower woody body and stronger transient.
    const fundamental=accent?720:980;
    out[i]=attack*(
      Math.sin(2*Math.PI*(fundamental+310*sweep)*t)*body*.67+
      Math.sin(2*Math.PI*(fundamental*1.98)*t)*high*.16+
      lowNoise*high*.31
    );
   }
   const max=out.reduce((m,v)=>Math.max(m,Math.abs(v)),.001);
   for(let i=0;i<out.length;i++)out[i]=out[i]/max*.9;
   return samples;
  };
  metroSamples={context:ctx,accent:make(true),regular:make(false)};
  return metroSamples;
 }
 function stopMetroVoices(){
  for(const source of [...metroVoices]){
   try{source.stop();}catch(_){}try{source.disconnect();}catch(_){}
  }
  metroVoices.clear();
 }
 function stopMetroClock(){
  if(metroTimer!==null){clearInterval(metroTimer);metroTimer=null;}
  stopMetroVoices();
 }
 function startMetroClock(){
  stopMetroClock();
  // Audio scheduler runs independently from canvas drawing / note effects.
  metroTimer=setInterval(()=>scheduleBeats(performance.now()),25);
  scheduleBeats(performance.now());
 }
 function clickBeat(event,when){
  const ctx=ensureMetro();if(!ctx||ctx.state!=='running')return false;
  const percent=clamp(Number(metroVolume?.value)||230,0,300);if(percent<=0)return false;
  const samples=makeMetroSamples(ctx),src=ctx.createBufferSource(),gain=ctx.createGain();
  const t=Math.max(ctx.currentTime+.006,when||0);
  src.buffer=event.accent?samples.accent:samples.regular;
  // Loud enough to hear beneath piano chords but capped before clipping.
  gain.gain.value=(event.accent?.70:.54)*(.35+.65*(percent/300));
  src.connect(gain);gain.connect(ctx.destination);
  metroVoices.add(src);
  src.onended=()=>{metroVoices.delete(src);try{src.disconnect();gain.disconnect();}catch(_){}};
  src.start(t);metroCount++;metroLastSong=event.sec;
  return true;
 }
 function planBeats(){
  const four=current.countInBeatSec,pre=[-4,-3,-2,-1].map((n,i)=>({sec:current.rangeStart+n*four,accent:i===0}));
  current.beatEvents=[...pre,...current.beats.filter(e=>e.sec>=current.rangeStart-.0001&&e.sec<current.rangeEnd)].sort((a,b)=>a.sec-b.sec);
  current.nextBeatIndex=0;
 }
 function scheduleBeats(ms){
  if(!metronomeInput.checked||!current.playing)return;
  const audio=ensureMetro();if(!audio||audio.state!=='running')return;
  const now=nowSong(ms),lookahead=.14*current.speed;
  while(current.nextBeatIndex<current.beatEvents.length){
   const beat=current.beatEvents[current.nextBeatIndex];
   if(beat.sec>now+lookahead)break;
   const delay=(beat.sec-now)/current.speed;
   current.nextBeatIndex++;
   // Do not play late clicks in a burst after Windows suspends its output.
   if(delay>=-.08)clickBeat(beat,audio.currentTime+Math.max(.008,delay));
  }
 }
 function saveBest(){try{const key='kulikin-piano-game-best:'+current.name+':'+current.notes.length;const prev=Number(localStorage.getItem(key))||0;if(current.score>prev)localStorage.setItem(key,String(current.score));}catch(_){}}
 function updateScore(){
  $('#piano-game-score').textContent=current.score.toLocaleString('id-ID');
  $('#piano-game-combo').textContent=current.combo+'×';
  const total=current.hits+current.misses+current.wrong;
  $('#piano-game-accuracy').textContent=total?Math.round(100*current.hits/total)+'%':'—';
  $('#piano-game-results').textContent=current.hits+' / '+current.misses+' / '+current.wrong;
  panel.dataset.streak=String(current.combo>=8);
 }
 function feedback(text,kind='neutral',ms=820){
  current.feedback=text;current.feedbackUntil=performance.now()+ms;
  const el=$('#piano-game-judgement');el.textContent=text;el.dataset.grade=kind;
 }
 function refreshConnection(){const connected=!!midiAPI()?.connected;
  device.textContent=connected?'● '+(midiAPI().deviceName||'USB MIDI')+' terhubung':'MIDI belum terhubung · tuts di layar juga bisa dipakai';
  device.classList.toggle('is-connected',connected);
  $('#piano-game-connect').textContent=connected?'✓ MIDI aktif':'⌁ Hubungkan MIDI';
 }
 function endOfSong(){return Number.isFinite(current.rangeEnd)?current.rangeEnd:current.songDuration;}
 function segment(){const dur=current.songDuration;
  if(areaInput.value!=='10')return [0,dur];
  const start=clamp(Number(fromInput.value)||0,0,Math.max(0,dur-3));return [start,Math.min(dur,start+10)];
 }
 function refreshFrom(){
  const ten=areaInput.value==='10';range.hidden=!ten;
  fromInput.max=String(Math.max(0,Math.floor(current.songDuration-3)));
  if(Number(fromInput.value)>Number(fromInput.max))fromInput.value=fromInput.max;
  $('#piano-game-from-label').textContent=timeText(Number(fromInput.value)||0);
 }
 function loadNotes(){const snap=academy()?.selectedSnapshot()||songBridge()?.getSong();
  if(!snap){current.notes=[];current.songDuration=0;return;}
  const imported=(snap.notes||[]).filter(n=>Number.isInteger(n.midi)&&n.midi>=21&&n.midi<=108&&Number.isFinite(n.start)&&Number.isFinite(n.duration)&&n.duration>0)
   .map(n=>({...n,hand:noteHand(n),status:'pending'})).sort((a,b)=>a.start-b.start||a.midi-b.midi);
  // A single piano key cannot be struck twice at the same instant. Some
  // imported multi-track MIDIs contain two copies of the exact same onset.
  // Collapse ONLY simultaneous duplicates, not intentional repeated strikes.
  const notes=[],lastByPitch=new Map();
  for(const n of imported){
   const previous=lastByPitch.get(n.midi);
   if(previous&&Math.abs(n.start-previous.start)<=.008){
    previous.duration=Math.max(previous.duration,n.duration);
    previous.velocity=Math.max(previous.velocity||0,n.velocity||0);
    continue;
   }
   n.index=notes.length;
   // Near-contiguous events are distinct keypresses in the MIDI. Preserve
   // scoring but draw a separator instead of stacking identical note labels.
   n.repeatStrike=!!(previous&&n.start-previous.start>.03&&Math.abs(n.start-(previous.start+previous.duration))<=.025);
   notes.push(n);lastByPitch.set(n.midi,n);
  }
  current.notes=notes;maxGameNoteLength=notes.reduce((m,n)=>Math.max(m,n.duration),.1);
  current.missCursor=0;current.songDuration=Math.max(1,Number(snap.duration)||1);
  current.name=snap.name||'MIDI di Piano Roll';current.signature=current.name+'|'+notes.length+'|'+current.songDuration+'|'+(snap.transpose||0);
  current.bpm=Number.isFinite(snap.bpm)&&snap.bpm>0?snap.bpm:120;
  current.tempoMap=(snap.tempoMap||[]).filter(e=>Number.isFinite(e.tick)&&Number.isFinite(e.sec)&&e.bpm>0).sort((a,b)=>a.tick-b.tick);
  current.hasMidiTempo=current.tempoMap.length>0;current.division=Number(snap.division)||480;current.meter=snap.meter||{numerator:4,denominator:4};current.beats=makeBeats();
  tempoText();
  source.textContent=notes.length?`${current.name} · ${notes.length} not · ${timeText(current.songDuration)}`:'Belum ada not. Impor MIDI atau pakai Contoh di Piano Roll.';
  refreshFrom();
 }
 function stop(reason='Siap dimainkan',keepScore=false){
  stopMetroClock();academy()?.stopStrings();panel.classList.remove('academy-in-play');
  if(current.raf)cancelAnimationFrame(current.raf);
  current.raf=0;current.playing=false;current.paused=false;current.finished=false;current.demo=false;clearWait();
  if(demoButton){demoButton.disabled=false;demoButton.textContent='♫ Dengar contoh';}
  if(!keepScore){current.score=0;current.hits=0;current.combo=0;current.bestCombo=0;current.misses=0;current.wrong=0;}
  current.notes.forEach(n=>{n.status='pending'});recentCorrectByPitch.clear();current.holdSong=current.rangeStart;
  startButton.disabled=false;startButton.textContent='▶ Mulai game';pauseButton.disabled=true;pauseButton.textContent='Ⅱ Jeda';
  message.textContent=reason;$('#piano-game-countdown').hidden=true;updateScore();draw();
 }
 // Scrub the visible timeline. Scrubbing NEVER deletes the source MIDI: notes
 // before the chosen point are skipped, later notes are available for scoring.
 // We reset score for a fair replay after jumping backwards/forwards.
 function seekTo(songSecond){
  if(!current.active||!current.notes.length)return;
  const [start,end]=segment();
  current.rangeStart=start;current.rangeEnd=end;
  const dest=clamp(Number(songSecond)||start,start,Math.max(start,end-.02));
  stopMetroClock();academy()?.stopStrings();panel.classList.remove('academy-in-play');
  if(current.raf)cancelAnimationFrame(current.raf);
  current.raf=0;current.playing=false;current.paused=true;current.finished=false;clearWait();
  current.holdSong=dest;current.anchorSong=dest;current.anchorMS=performance.now();
  current.score=0;current.combo=0;current.bestCombo=0;current.hits=0;current.misses=0;current.wrong=0;
  current.effects=[];recentCorrectByPitch.clear();current.notes.forEach(n=>{n.status=n.start<dest-.005?'skipped':'pending'});
  const cursor=current.notes.findIndex(n=>n.start>=dest-.005);
  current.nextDemoIndex=current.nextCompIndex=current.missCursor=cursor<0?current.notes.length:cursor;
  planBeats();
  current.nextBeatIndex=current.beatEvents.findIndex(e=>e.sec>=dest-.005);
  if(current.nextBeatIndex<0)current.nextBeatIndex=current.beatEvents.length;
  startButton.textContent='▶ Lanjut dari '+timeText(dest);startButton.disabled=false;
  pauseButton.textContent='Ⅱ Jeda';pauseButton.disabled=true;
  $('#piano-game-countdown').hidden=true;
  message.textContent='Posisi dipilih '+timeText(dest)+'. Klik Lanjut untuk main dari sini. Skor diulang, MIDI asli tetap aman.';
  academy()?.updateFinger(dest);tempoText(dest);updateScore();draw();
 }
 function rebuild(reason='Siap latihan'){
  if(current.playing||current.paused)stop(reason);else if(current.active){loadNotes();current.rangeStart=segment()[0];current.rangeEnd=segment()[1];current.holdSong=current.rangeStart;draw();}
 }
 // Stop-on-wrong training: hold the entire musical clock and require
 // every pitch of the next onset (chords included) before restarting.
 function strictPractice(){return !!waitCorrectInput?.checked&&!current.demo;}
 function clearWait(){current.waiting=false;current.waitTargets=[];if(waitPrompt)waitPrompt.hidden=true;}
 function nextExpected(at){
  // Strict mode must NEVER jump to a future note just because all notes at
  // the current time were already played. Otherwise a correctly hit C4 can
  // freeze the screen on the next D4 while D4 is still above the hit line.
  // The note is actionable only once its scheduled onset is effectively due.
  const earlyTolerance=.055*current.speed;
  const lateTolerance=judgementWindow*current.speed;
  let first=null;
  for(const n of current.notes){
   if(n.start>at+earlyTolerance)break;
   if(n.status!=='pending'||!isPracticeNote(n)||n.start<current.rangeStart||n.start>=current.rangeEnd)continue;
   if(n.start<at-lateTolerance)continue;
   first=n;break;
  }
  if(!first)return [];
  return current.notes.filter(n=>n.status==='pending'&&isPracticeNote(n)&&n.start>=current.rangeStart&&n.start<current.rangeEnd&&Math.abs(n.start-first.start)<=.04);
 }
 function showWait(){
  if(!current.waiting)return;
  const names=[...new Set(current.waitTargets.filter(n=>n.status==='pending').map(n=>midiName(n.midi)))];
  if(waitNotes)waitNotes.textContent=names.length?'Tekan: '+names.join(' + '):'Siap lanjut';
  if(waitPrompt)waitPrompt.hidden=!names.length;
 }
 function holdForCorrect(at,forced=null){
  if(!strictPractice()||current.waiting)return false;
  const targets=forced?.length?forced:nextExpected(at);
  if(!targets.length)return false;
  // Freeze at the ONSET of the target, so its colored bar actually touches
  // the strike line when the overlay asks the player to press that note.
  const holdAt=targets[0].start;
  stopMetroClock();academy()?.stopStrings();panel.classList.remove('academy-in-play');
  if(current.raf)cancelAnimationFrame(current.raf);current.raf=0;
  current.holdSong=clamp(holdAt,current.rangeStart,current.rangeEnd);
  current.anchorSong=current.holdSong;current.anchorMS=performance.now();
  current.playing=false;current.paused=true;current.waiting=true;current.waitTargets=targets;
  startButton.textContent='⏸ Tunggu nada benar';startButton.disabled=true;
  pauseButton.disabled=true;pauseButton.textContent='Ⅱ Jeda';
  showWait();message.textContent='Latihan menunggu nada yang benar. Mainkan not yang tertulis pada piano atau MIDI controller untuk lanjut.';
  feedback('⏸ TUNGGU NOT BENAR','bad',999999);
  draw();return true;
 }
 function registerHit(n,ms,points=100){
  n.status='hit';recentCorrectByPitch.set(n.midi,{at:ms,onset:n.start});
  current.hits++;current.combo++;current.bestCombo=Math.max(current.combo,current.bestCombo);
  const bonus=Math.floor(current.combo/10)*5;
  current.score+=points+bonus;
  feedback((points>=100?'PERFECT':points>=70?'GREAT':'GOOD')+' +'+(points+bonus),points>=100?'perfect':points>=70?'good':'okay');
  addImpact(n.midi,'perfect',ms);flash(n.midi,'correct');
 }
 function releaseWait(){
  if(!current.waiting)return;
  clearWait();current.paused=true;
  // Keep original scoring and song position; no count-in or reset.
  current.missCursor=Math.max(0,noteIndexAt(current.holdSong-.35*current.speed));
  message.textContent='Benar! Lagu lanjut dari posisi tadi.';
  togglePause();
 }
 function tick(ms){if(!current.playing)return;
  const song=nowSong(ms),threshold=judgementWindow*current.speed;
  // Metronome already has its own 25 ms audio scheduler; avoid a redundant
  // context lookup on each animation frame.
  academy()?.tickStrings(song,current.speed);
  if(ms>=nextFingerUpdate){academy()?.updateFinger(song);nextFingerUpdate=ms+140;}
  if(Math.round(tempoAt(Math.max(0,song)))!==Number(bpmReadout.textContent))tempoText(song);
  if(current.demo){
   // Only in demo: play recorded piano notes through KULIKIN's own instrument.
   // Advance at the MIDI clock, without changing score, velocity or source notes.
   while(current.nextDemoIndex<current.notes.length){
    const n=current.notes[current.nextDemoIndex];if(n.start>song+.009*current.speed)break;
    current.nextDemoIndex++;
    if(n.start>=current.rangeStart&&n.start<current.rangeEnd&&n.start>=song-.13*current.speed)
     songBridge()?.playDemoNote?.(n.midi,n.duration/current.speed,n.velocity);
   }
  }else{
   // One-hand exercise: the opposite hand is played automatically from the
   // user's original MIDI tracks, not judged and never added to the score.
   if(practiceHand()!=='both'){
    while(current.nextCompIndex<current.notes.length){
     const n=current.notes[current.nextCompIndex];if(n.start>song+.014*current.speed)break;
     current.nextCompIndex++;
     if(n.start>=current.rangeStart&&n.start<current.rangeEnd&&n.start>=song-.12*current.speed&&!isPracticeNote(n)){
      (songBridge()?.playCompanionNote||songBridge()?.playDemoNote)?.(n.midi,n.duration/current.speed,n.velocity);
      n.status='auto';
     }
    }
   }
   // Miss detection walks forward once through MIDI; avoid scanning every
   // historical note 60 times a second on Expert scores with 1,000+ notes.
   let changed=false;
   while(current.missCursor<current.notes.length){
    const n=current.notes[current.missCursor];
    if(n.start>=current.rangeEnd||n.start>=song-threshold)break;
    current.missCursor++;
    if(n.start<current.rangeStart||!isPracticeNote(n)||n.status!=='pending')continue;
    if(strictPractice()){
     current.misses++;current.score=Math.max(0,current.score-15);current.combo=0;
     updateScore();
     holdForCorrect(n.start,current.notes.filter(x=>x.status==='pending'&&isPracticeNote(x)&&Math.abs(x.start-n.start)<=.04));
     return;
    }
    n.status='miss';current.misses++;current.score=Math.max(0,current.score-15);current.combo=0;changed=true;
   }
   if(changed){feedback('MISS −15','bad',420);updateScore();}
  }
  if(song>=current.rangeEnd+threshold){finish();return;}
  draw(ms);current.raf=requestAnimationFrame(tick);
 }
 function finish(){
  const wasDemo=current.demo;
  stopMetroClock();academy()?.stopStrings();panel.classList.remove('academy-in-play');
  if(current.raf)cancelAnimationFrame(current.raf);current.raf=0;current.playing=false;current.finished=true;
  clearWait();pauseButton.disabled=true;startButton.textContent='▶ Main lagi';startButton.disabled=false;
  $('#piano-game-countdown').hidden=true;
  if(wasDemo){current.demo=false;if(demoButton){demoButton.disabled=false;demoButton.textContent='♫ Dengar contoh';}feedback('Contoh selesai','perfect',2500);message.textContent='Contoh selesai. Klik Mulai game untuk main sendiri tanpa piano otomatis.';draw();return;}
  saveBest();const total=current.hits+current.misses+current.wrong;
  feedback('SELESAI · '+current.score.toLocaleString('id-ID')+' poin','perfect',3000);
  message.textContent=`Selesai: ${current.hits} tepat, ${current.misses} terlewat, ${current.wrong} salah tuts. Akurasi ${total?Math.round(current.hits*100/total):0}%. Klik Main lagi buat ulang.`;
  draw();
 }
 function start({demo=false}={}){
  if(!current.notes.length){message.textContent='Belum ada not. Pilih file MIDI, lalu mulai lagi.';songBridge()?.showMIDIImport();return;}
  if(current.playing)return;
  const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;
  if(b-a<.2){message.textContent='Bagian terlalu pendek.';return;}
  if(!demo&&!current.notes.some(n=>n.start>=a&&n.start<b&&isPracticeNote(n))){message.textContent='Tidak ada not untuk tangan yang dipilih. Pilih Dua Tangan atau lagu MIDI lain.';return;}
  current.notes.forEach(n=>n.status='pending');recentCorrectByPitch.clear();current.score=0;current.combo=0;current.bestCombo=0;current.hits=0;current.misses=0;current.wrong=0;
  clearWait();current.effects=[];current.demo=demo;current.nextDemoIndex=0;current.nextCompIndex=0;current.missCursor=0;current.finished=false;current.paused=false;current.playing=true;current.speed=Number(speedInput.value)||1;
  // Four MIDI beats of count-in, stretched by the chosen practice speed.
  current.countInBeatSec=60/tempoAt(a)*(4/Math.max(1,current.meter.denominator||4));current.anchorSong=a-4*current.countInBeatSec;
  current.anchorMS=performance.now();current.holdSong=current.anchorSong;planBeats();ensureMetro();tempoText(a);
  current.first=true;feedback(demo?'DENGAR CONTOH':'Siap...','neutral',300);
  if(demoButton){demoButton.disabled=demo;demoButton.textContent=demo?'♪ Contoh berjalan':'♫ Dengar contoh';}
  // Preload opposite-hand samples during count-in, before the first companion note.
  if(!demo&&practiceHand()!=='both')songBridge()?.prepareCompanionAudio?.();
  academy()?.startStrings(a);panel.classList.add('academy-in-play');
  startButton.textContent='● Berjalan';startButton.disabled=true;pauseButton.disabled=false;pauseButton.textContent='Ⅱ Jeda';
  message.textContent=demo?'Mode Dengar Contoh: piano otomatis + iringan string, skor tidak berubah.':'Latihan '+Math.round(current.speed*100)+'%: piano hanya bunyi saat tuts controller ditekan.';
  songBridge()?.stopPianoRoll();updateScore();startMetroClock();current.raf=requestAnimationFrame(tick);
 }
 function togglePause(){if(current.waiting)return;if(current.playing){stopMetroClock();academy()?.stopStrings();panel.classList.remove('academy-in-play');current.holdSong=nowSong();current.playing=false;current.paused=true;if(current.raf)cancelAnimationFrame(current.raf);current.raf=0;
    pauseButton.textContent='Ⅱ Jeda';pauseButton.disabled=true;startButton.textContent='▶ Lanjut';startButton.disabled=false;message.textContent='Jeda. Tekan Lanjut untuk meneruskan dari posisi ini.';draw();return;}
  if(current.paused){current.playing=true;current.paused=false;academy()?.startStrings(current.holdSong);panel.classList.add('academy-in-play');current.anchorSong=current.holdSong;current.anchorMS=performance.now();
   current.nextCompIndex=current.notes.findIndex(n=>n.start>=current.holdSong-.005);if(current.nextCompIndex<0)current.nextCompIndex=current.notes.length;
   current.nextDemoIndex=current.nextCompIndex;
   current.nextBeatIndex=current.beatEvents.findIndex(e=>e.sec>=current.holdSong-.005);if(current.nextBeatIndex<0)current.nextBeatIndex=current.beatEvents.length;
   pauseButton.disabled=false;pauseButton.textContent='Ⅱ Jeda';startButton.textContent='● Berjalan';startButton.disabled=true;startMetroClock();current.raf=requestAnimationFrame(tick);}
 }
 function judge(midi,ms=performance.now()){
  if(!current.active||(!current.playing&&!current.waiting)||current.demo||!Number.isInteger(midi)||midi<21||midi>108)return;
  if(current.waiting){
   const target=current.waitTargets.find(n=>n.status==='pending'&&n.midi===midi);
   if(target){
    registerHit(target,ms,100);
    showWait();updateScore();
    if(current.waitTargets.every(n=>n.status==='hit'))releaseWait();
   }else{
    // Once C4 in a C4+E4 chord is accepted, pressing C4 again does not
    // make the exercise request a different (future) note.
    if(current.waitTargets.some(n=>n.midi===midi&&n.status==='hit')){
     showWait();draw(ms);return;
    }
    current.wrong++;current.combo=0;current.score=Math.max(0,current.score-20);
    feedback('MASIH SALAH −20','bad',900);flash(midi,'wrong');addImpact(midi,'bad',ms);
    showWait();updateScore();
   }
   draw(ms);return;
  }
  const song=nowSong(ms),windowSec=judgementWindow*current.speed;
  // Count-in is a preparation period, not a scorable wrong note.
  if(song<current.rangeStart-.02)return;
  // Ignore keys belonging solely to the auto-accompaniment hand, but never
  // ignore a coincident note that the player is supposed to perform.
  if(practiceHand()!=='both'){
   const candidates=current.notes.filter(n=>n.midi===midi&&Math.abs(n.start-song)<=windowSec&&n.start>=current.rangeStart&&n.start<current.rangeEnd);
   if(candidates.some(n=>!isPracticeNote(n))&&!candidates.some(n=>isPracticeNote(n)&&n.status==='pending'))return;
  }
  let match=null,best=Infinity;
  for(const n of current.notes){
   if(n.start>song+windowSec)break;
   if(n.status!=='pending'||!isPracticeNote(n)||n.midi!==midi||n.start<current.rangeStart||n.start>=current.rangeEnd)continue;
   const distance=Math.abs(song-n.start)/current.speed;
   if(distance<=judgementWindow&&distance<best){match=n;best=distance;}
  }
  if(match){
   registerHit(match,ms,best<=.075?100:best<=.15?70:40);
  }else{
   if(strictPractice()){
    const last=recentCorrectByPitch.get(midi);
    // Some controllers send multiple note-ons when a key is retriggered.
    // Never count a recently accepted correct note as a new wrong note.
    if(last&&ms-last.at<145&&Math.abs(song-last.onset)<.45*current.speed)return;
    const due=nextExpected(song);
    // If the next target is not yet at its hit line there is NO mistake to
    // freeze on. A player can release/restrike C4 while D4 is still falling.
    // Let the scheduled miss detector stop at D4 when it actually arrives.
    if(!due.length){
     feedback('TUNGGU NOT BERIKUTNYA','neutral',380);
     draw(ms);return;
    }
    current.wrong++;current.combo=0;current.score=Math.max(0,current.score-20);
    feedback('SALAH TUTS −20','bad');addImpact(midi,'bad',ms);flash(midi,'wrong');
    holdForCorrect(due[0].start,due);
   }else{
    current.wrong++;current.combo=0;current.score=Math.max(0,current.score-20);
    feedback('SALAH TUTS −20','bad');addImpact(midi,'bad',ms);flash(midi,'wrong');
   }
  }
  updateScore();draw(ms);
 }
 function flash(midi,grade){const key=keys.querySelector('[data-game-midi="'+midi+'"]');if(!key)return;
  key.classList.remove('game-correct','game-wrong');key.classList.add(grade==='correct'?'game-correct':'game-wrong');
  setTimeout(()=>key.classList.remove('game-correct','game-wrong'),170);
 }

 // Each note owns its own label, attached to the LOWER END of the falling bar.
 // The previous helper made detached badges above the keyboard; do not use it.
 function drawBarLabel(ctx, n, x, y, barW, barH, lower, used){
  const text=midiName(n.midi);
  const baseSize=width<650?9:11;
  ctx.save();ctx.font='800 '+baseSize+'px system-ui, sans-serif';
  const metricKey=baseSize+':'+text;
  let contentW=noteMeasureCache.get(metricKey);if(contentW===undefined){contentW=Math.ceil(ctx.measureText(text).width);noteMeasureCache.set(metricKey,contentW);}
  const badgeW=Math.min(48,Math.max(barW,contentW+7,24)),badgeH=17;
  const cx=x+barW/2;
  let left=clamp(cx-badgeW/2,2,width-badgeW-2),top=clamp(lower-badgeH-2,2,height-badgeH-2);
  // Nearby notes (including chords) may have labels wider than their bar.
  // Move a colliding label a LITTLE upward, keeping it on the same note.
  for(let step=0;step<5;step++){
   if(!used.some(r=>left<r.x+r.w+1&&left+badgeW>r.x-1&&top<r.y+r.h+1&&top+badgeH>r.y-1))break;
   top=Math.max(2,Math.min(lower-badgeH-2-(step+1)*19,height-badgeH-2));
  }
  used.push({x:left,y:top,w:badgeW,h:badgeH});
  const border=n.status==='hit'?'#9cfbda':n.midi<60?'#76d7ff':'#ffc28f';
  ctx.fillStyle='rgba(8,23,34,.93)';ctx.strokeStyle=border;ctx.lineWidth=1;
  ctx.beginPath();if(ctx.roundRect)ctx.roundRect(left,top,badgeW,badgeH,4);else ctx.rect(left,top,badgeW,badgeH);
  ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.textBaseline='middle';
  const fittedSize=contentW>badgeW-5?Math.max(8,Math.floor(baseSize*(badgeW-5)/contentW)):baseSize;
  ctx.font='800 '+fittedSize+'px system-ui, sans-serif';
  ctx.fillText(text,left+badgeW/2,top+badgeH/2+.5);
  ctx.restore();
 }
 function addImpact(midi,grade,ms){
  const p=midipos(midi),cx=p.x+p.w/2;
  current.pulseUntil=ms+380;
  const color=grade==='bad'?'#ff8c87':grade==='perfect'?'#92ffda':'#a4dfff';
  for(let i=0;i<7;i++){
   const a=Math.PI*2*(i/7)+((i%3)*.22),speed=26+(i%4)*16;
   current.effects.push({x:cx,y:height-6,vx:Math.cos(a)*speed,vy:-Math.abs(Math.sin(a))*speed-10,when:ms,end:ms+480,color});
  }
  if(current.effects.length>60)current.effects.splice(0,current.effects.length-60);
 }
 function initKeys(){if(keys.children.length)return;
  for(const m of white){const p=midipos(m),k=document.createElement('button');k.className='piano-game-white';k.type='button';k.dataset.gameMidi=m;k.title=midiName(m);k.style.left=(p.x/52/keyUnit*100)+'%';k.style.width=(1/52*100)+'%';if(m%12===0)k.textContent=midiName(m);keys.append(k);}
  for(const m of black){const p=midipos(m),k=document.createElement('button');k.className='piano-game-black';k.type='button';k.dataset.gameMidi=m;k.title=midiName(m);k.style.left=(p.x/(52*keyUnit)*100)+'%';k.style.width=(p.w/(52*keyUnit)*100)+'%';keys.append(k);}
  keys.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-game-midi]');if(!el)return;e.preventDefault();
   const midi=Number(el.dataset.gameMidi);songBridge()?.playClick(midi);judge(midi);});
 }
 // Background grid is static. Render it only after a real size change; don't
 // repaint 52 lanes, gradients and register labels 60 times per second.
 function buildBackdrop(){
  const background=document.createElement('canvas');background.width=canvas.width;background.height=canvas.height;
  const ctx=background.getContext('2d');if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const w=width,h=height;
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#02040a');bg.addColorStop(.5,'#081023');bg.addColorStop(1,'#0d1930');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const ambience=ctx.createRadialGradient(w*.48,h*.88,10,w*.48,h*.88,w*.52);ambience.addColorStop(0,'#668bff23');ambience.addColorStop(1,'#203b8200');ctx.fillStyle=ambience;ctx.fillRect(0,0,w,h);
  for(let i=0;i<52;i++){const x=i*keyUnit;ctx.fillStyle=i%2?'#ffffff03':'#42dcd909';ctx.fillRect(x,0,keyUnit,h);ctx.strokeStyle='#a8b7c513';ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,h);ctx.stroke();}
  const hitGuide=ctx.createLinearGradient(0,h-160,0,h);hitGuide.addColorStop(0,'#7499ff00');hitGuide.addColorStop(1,'#7c9eff24');ctx.fillStyle=hitGuide;ctx.fillRect(0,h-160,w,160);
  const split=midipos(60).x;
  ctx.save();ctx.setLineDash([5,8]);ctx.strokeStyle='#83c8c42c';ctx.beginPath();ctx.moveTo(split,0);ctx.lineTo(split,h);ctx.stroke();ctx.setLineDash([]);
  ctx.font='750 10px system-ui';ctx.textBaseline='top';ctx.fillStyle='#86cffa7a';ctx.textAlign='left';ctx.fillText('◀ TANGAN KIRI',12,12);
  ctx.textAlign='right';ctx.fillStyle='#a6efdc9d';ctx.fillText('TANGAN KANAN ▶',w-12,12);ctx.restore();
  backdropCanvas=background;
 }
 function resize(){
  if(!current.active)return;
  const rect=canvas.getBoundingClientRect();
  const newWidth=Math.max(300,Math.round(rect.width||canvas.parentElement.clientWidth||1100));
  const newHeight=Math.max(220,Math.round(rect.height||450));
  const newDpr=Math.min(1.5,window.devicePixelRatio||1);
  // Canvas backing-store writes erase its contents and can cause layout
  // thrashing. Skip the work unless the viewport actually changed.
  if(backdropCanvas&&newWidth===width&&newHeight===height&&newDpr===dpr)return;
  width=newWidth;height=newHeight;dpr=newDpr;keyUnit=width/52;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  canvas.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
  noteMeasureCache.clear();buildBackdrop();draw();
 }
 function draw(ms=performance.now()){
  if(!current.active)return;const ctx=canvas.getContext('2d');if(!ctx)return;
  const w=width,h=height,head=nowSong(ms),speed=Math.max(.1,current.speed);
  // Previously density thresholds changed the vertical scale from 1.95 to
  // 2.22 seconds *during playback*. Every crossing teleported all falling
  // notes by dozens of pixels. Stable geometry fixes that visible judder.
  // Song-time, not real-time: 50% speed now REALLY falls half as fast.
  const pixelsPerSongSec=h/visibleSongSeconds;
  const visibleFrom=noteIndexAt(head-Math.max(visibleSongSeconds+1,maxGameNoteLength+.1));
  const minBarPx=24;
  ctx.clearRect(0,0,w,h);
  if(!backdropCanvas)buildBackdrop();
  if(backdropCanvas)ctx.drawImage(backdropCanvas,0,0,w,h);
  // Grid follows the original MIDI beat positions, even when BPM changes mid-song.
  for(const beat of current.beats){if(beat.sec<head-visibleSongSeconds)continue;if(beat.sec>head+visibleSongSeconds+.1)break;
   const y=h-(beat.sec-head)*pixelsPerSongSec;if(y<0||y>h)continue;
   ctx.strokeStyle=beat.accent?'#57cabe66':'#68a0a624';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
  }
  const firstVisible=head-Math.max(visibleSongSeconds+1,maxGameNoteLength+.1),lastVisible=head+visibleSongSeconds+.1,barLabels=[];
  // Label from the FIRST visible pixel of each note, not after waiting
  // for a previous note of the same pitch to leave the lane. Only suppress
  // truly overlapping labels (about one badge height apart).
  const labelBottomByPitch=new Map();
  for(let i=visibleFrom;i<current.notes.length;i++){const n=current.notes[i];
   if(n.start<current.rangeStart||n.start>=current.rangeEnd||n.status==='miss')continue;
   if(n.start>lastVisible)break;
   if(n.start+n.duration<firstVisible)continue;
   const passive=!current.demo&&!isPracticeNote(n);
   const p=midipos(n.midi),inset=passive?6:2,x=p.x+inset,nw=Math.max(passive?2:3,p.w-inset*2),
    bottom=h-(n.start-head)*pixelsPerSongSec,top=bottom-n.duration*pixelsPerSongSec;
   if(bottom<0||top>h)continue;
   const y=clamp(top,-4,h+4),z=clamp(bottom,-4,h+4),nheight=z-y;
   if(nheight<=0)continue;
   // Dense expert passages need slimmer bars so the note names stay readable.
   const visualMin=passive?Math.max(12,minBarPx-8):minBarPx;
   const barTop=Math.max(0,z-Math.max(visualMin,nheight)),barHeight=z-barTop;
   const shade=n.status==='hit'?(noteHand(n)==='L'?['#708cf6','#e2e7ff']:['#ed8b3b','#ffe1be']):n.status==='miss'?['#5b7182','#758a99']:noteHand(n)==='L'?['#596bdf','#bac5ff']:['#ce6d26','#ffd5a6'];
   const waitingTarget=current.waiting&&current.waitTargets.includes(n)&&n.status==='pending';
   if(waitingTarget){shade[0]='#e1ba52';shade[1]='#fff4b2';}
   const gradient=ctx.createLinearGradient(x,y,x+nw,y);gradient.addColorStop(0,shade[0]);gradient.addColorStop(.5,shade[1]);gradient.addColorStop(1,shade[0]);ctx.fillStyle=gradient;
   ctx.globalAlpha=passive?.18:n.status==='miss'?.35:1;ctx.shadowBlur=n.status==='hit'?12:(passive?2:5);ctx.shadowColor=n.status==='hit'?'#4dffbc90':noteHand(n)==='L'?'#6f83ff55':'#ff995b70';
   ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,barTop,nw,barHeight,Math.min(5,barHeight/2));else ctx.rect(x,barTop,nw,barHeight);ctx.fill();ctx.globalAlpha=1;ctx.shadowBlur=0;
   // Explicit key-restrike seam on connected repeated notes. It is a visual
   // cue only: the original MIDI onset and judgement time are unchanged.
   if(n.repeatStrike&&z>=1&&z<h+1){
    ctx.strokeStyle='rgba(7,22,34,.85)';ctx.lineWidth=2.3;
    ctx.beginPath();ctx.moveTo(x+1,z-.6);ctx.lineTo(x+nw-1,z-.6);ctx.stroke();
   }
   // Labels appear as soon as a bar is visible, even near the top.
   // Repeated notes at distinct positions keep names unless their badges
   // would actually overlap. No artificial delayed-label animation.
   if(current.demo||isPracticeNote(n)){
    const last=labelBottomByPitch.get(n.midi);
    if(last===undefined||Math.abs(z-last)>=22){
     labelBottomByPitch.set(n.midi,z);
     drawBarLabel(ctx,n,x,barTop,nw,barHeight,z,barLabels);
    }
   }
  }
  current.effects=current.effects.filter(f=>f.end>ms);
  for(const fx of current.effects){const life=(ms-fx.when)/1000,opacity=Math.max(0,1-(ms-fx.when)/480);ctx.globalAlpha=opacity*.85;ctx.fillStyle=fx.color;
   ctx.beginPath();ctx.arc(fx.x+fx.vx*life,fx.y+fx.vy*life+30*life*life,Math.max(.5,2.6*(1-life)),0,Math.PI*2);ctx.fill();}
  ctx.globalAlpha=1;
  ctx.shadowColor='#769cff';ctx.shadowBlur=18;ctx.fillStyle='#a1b9ff';ctx.fillRect(0,h-4,w,4);ctx.shadowBlur=0;
  const counting=current.playing&&head<current.rangeStart;
  const counter=$('#piano-game-countdown');counter.hidden=!counting;
  if(counting)counter.textContent=String(Math.max(1,Math.min(4,Math.ceil((current.rangeStart-head)/current.countInBeatSec))));
  // The DOM controls only need 10 updates/s. Rewriting the range value,
  // titles and text every animation frame can induce layout/repaint stalls.
  if(!current.playing||ms>=nextChromeUIUpdate){
   nextChromeUIUpdate=ms+100;
   const progressed=clamp((Math.max(current.rangeStart,head)-current.rangeStart)/Math.max(.01,current.rangeEnd-current.rangeStart),0,1);
   const fill=$('#piano-game-progress-fill'),percent=$('#piano-game-progress-percent');
   if(fill)fill.style.width=Math.round(progressed*100)+'%';if(percent)percent.textContent=Math.round(progressed*100)+'%';
   if(seekInput){
    const min=current.rangeStart,max=Math.max(min+.1,current.rangeEnd);
    if(seekInput.min!==String(min))seekInput.min=String(min);
    if(seekInput.max!==String(max))seekInput.max=String(max);
    seekInput.disabled=!current.notes.length;
    if(!seekDragging)seekInput.value=String(clamp(head,min,max));
    seekInput.title='Geser untuk ulang dari '+timeText(seekDragging?seekPreviewValue:clamp(head,min,max))+' / '+timeText(current.rangeEnd);
    seekInput.setAttribute('aria-valuetext',timeText(clamp(head,min,max))+' dari '+timeText(current.rangeEnd));
   }
   if(!seekDragging)$('#piano-game-position').textContent=timeText(clamp(head,current.rangeStart,current.rangeEnd))+' / '+timeText(current.rangeEnd)+' · Kecepatan '+Math.round(speed*100)+'%';
   const upcoming=[];for(let i=noteIndexAt(Math.max(current.rangeStart,head-.05*speed));i<current.notes.length&&upcoming.length<6;i++){
    const n=current.notes[i];if(n.start>=current.rangeEnd)break;
    if(n.status==='pending'&&(current.demo||isPracticeNote(n)))upcoming.push(n);
   }
   const nextText='Tekan: '+(upcoming.length?upcoming.map(n=>midiName(n.midi)).join(' · '):'—');
   if($('#piano-game-next').textContent!==nextText)$('#piano-game-next').textContent=nextText;
  }
  if(ms>current.feedbackUntil&&current.playing){const el=$('#piano-game-judgement');el.textContent='♪ Ikuti not';el.dataset.grade='neutral';current.feedbackUntil=Infinity;}
  if(ms>nextConnectionRead){refreshConnection();nextConnectionRead=ms+550;}
 }
 function changeMode(game){
  if(current.active===game)return;
  if(game)songBridge()?.stopPianoRoll();
  current.active=game;roll.classList.toggle('piano-game-active',game);panel.hidden=!game;
  const originalStage=$('#fall-scroller');if(originalStage){originalStage.hidden=game;originalStage.setAttribute('aria-hidden',String(game));}
  const name=$('.roll-live-left strong');if(name)name.textContent=game?'PIANO GAME':'PIANO ROLL';
  tabGame.classList.toggle('is-current',game);tabRoll.classList.toggle('is-current',!game);
  tabGame.setAttribute('aria-pressed',String(game));tabRoll.setAttribute('aria-pressed',String(!game));
  if(game){loadNotes();academy()?.updateFinger(0);const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;initKeys();updateScore();requestAnimationFrame(resize);}
  else{if(current.playing||current.paused)stop('Game dihentikan.');if(current.raf)cancelAnimationFrame(current.raf);current.raf=0;}
 }
 tabRoll.addEventListener('click',()=>changeMode(false));tabGame.addEventListener('click',()=>changeMode(true));
 $('#piano-game-connect').addEventListener('click',async()=>{const api=midiAPI();if(!api){message.textContent='Mesin MIDI belum siap. Muat ulang halaman KULIKIN.';return;}
  message.textContent='Menghubungkan USB MIDI...';const ok=await api.connect();refreshConnection();message.textContent=ok?'MIDI terhubung. Tekan Mulai game, lalu mainkan not yang jatuh.':'MIDI belum terhubung. Periksa Chrome, kabel USB, dan output suara Piano Studio.';
 });
 // A native range control supports mouse/touch dragging and keyboard arrows.
 // Seeking during playback pauses it first; Resume restarts from this time.
 seekInput?.addEventListener('pointerdown',()=>{seekDragging=true;});
 seekInput?.addEventListener('input',()=>{
  seekDragging=true;seekPreviewValue=Number(seekInput.value);
  seekInput.title='Mulai ulang dari '+timeText(seekPreviewValue);
  $('#piano-game-position').textContent='Pilih titik: '+timeText(seekPreviewValue)+' / '+timeText(current.rangeEnd);
 });
 seekInput?.addEventListener('change',()=>{
  const target=Number(seekInput.value);seekDragging=false;seekTo(target);
 });
 seekInput?.addEventListener('pointercancel',()=>{seekDragging=false;draw();});
 waitCorrectInput?.addEventListener('change',()=>{
  try{localStorage.setItem('kulikin-game-wait-correct',waitCorrectInput.checked?'1':'0');}catch(_){}
  if(!waitCorrectInput.checked&&current.waiting)releaseWait();
 });
 try{const saved=localStorage.getItem('kulikin-game-wait-correct');if(saved!==null&&waitCorrectInput)waitCorrectInput.checked=saved!=='0';}catch(_){}
 metronomeInput.addEventListener('change',()=>{if(!metronomeInput.checked){stopMetroVoices();}else if(current.playing){ensureMetro();current.nextBeatIndex=current.beatEvents.findIndex(e=>e.sec>nowSong());if(current.nextBeatIndex<0)current.nextBeatIndex=current.beatEvents.length;}});
 startButton.addEventListener('click',()=>current.paused?togglePause():start());pauseButton.addEventListener('click',togglePause);
 demoButton?.addEventListener('click',()=>{songBridge()?.prepareDemoAudio?.();if(current.playing||current.paused)stop('Beralih ke Dengar Contoh.');start({demo:true});});
 demoVolume?.addEventListener('input',()=>{const v=Number(demoVolume.value);$('#piano-game-demo-volume-label').textContent=v+'%';songBridge()?.setDemoVolume?.();try{localStorage.setItem('kulikin-game-demo-volume-v290',String(v));}catch(_){}});
 try{if(demoVolume){const saved=Number(localStorage.getItem('kulikin-game-demo-volume-v290'));if(saved>=50&&saved<=320)demoVolume.value=String(saved);else demoVolume.value=String(Math.min(320,Math.max(250,Number(window.KULIKIN_MIDI_LIVE_DEBUG?.volumePercent)||320)));$('#piano-game-demo-volume-label').textContent=demoVolume.value+'%';}}catch(_){}
 songBridge()?.setDemoVolume?.();
 // Separate volume for the hand that KULIKIN plays on the user's behalf.
 companionVolume?.addEventListener('input',()=>{
  if(companionVolumeLabel)companionVolumeLabel.textContent=companionVolume.value+'%';
  songBridge()?.setCompanionVolume?.();
  try{localStorage.setItem('kulikin-game-companion-volume-v297',companionVolume.value);}catch(_){}
 });
 try{
  if(companionVolume){
   const saved=Number(localStorage.getItem('kulikin-game-companion-volume-v297'));
   if(saved>=50&&saved<=400)companionVolume.value=String(saved);
   if(companionVolumeLabel)companionVolumeLabel.textContent=companionVolume.value+'%';
  }
 }catch(_){}
 songBridge()?.setCompanionVolume?.();
 metroVolume?.addEventListener('input',()=>{$('#piano-game-metro-label').textContent=metroVolume.value+'%';try{localStorage.setItem('kulikin-game-metro-volume',metroVolume.value);}catch(_){}});
 try{if(metroVolume){const v=Number(localStorage.getItem('kulikin-game-metro-volume'));if(v>=20&&v<=300)metroVolume.value=String(v);$('#piano-game-metro-label').textContent=metroVolume.value+'%';}}catch(_){}
 $('#piano-game-metro-test')?.addEventListener('click',async()=>{
  const ctx=ensureMetro();if(!ctx){message.textContent='Audio browser belum aktif.';return;}
  try{if(ctx.state==='suspended')await ctx.resume();}catch(_){message.textContent='Chrome belum mengizinkan audio ketukan. Coba klik Tes Ketukan lagi.';return;}
  const t=ctx.currentTime+.045;
  const played=clickBeat({accent:true,sec:0},t);
  clickBeat({accent:false,sec:.5},t+.48);
  clickBeat({accent:false,sec:1},t+.96);
  message.textContent=played?'Tes ketukan: TOK · tik · tik. Klik Mulai Game / Dengar Contoh untuk ketukan mengikuti BPM.':'Output ketukan belum aktif. Periksa suara Chrome dan output Windows.';
 });
 $('#piano-game-reset').addEventListener('click',()=>{if(current.active){stop('Diulang. Tekan Mulai game saat siap.');loadNotes();const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();}});
 speedInput.addEventListener('change',()=>{current.speed=Number(speedInput.value)||1;if(current.playing||current.paused)stop('Kecepatan diubah ke '+Math.round(current.speed*100)+'%. Tekan Mulai game untuk mengulang.');tempoText();draw();});
 areaInput.addEventListener('change',()=>{refreshFrom();if(current.playing||current.paused)stop('Bagian latihan diubah. Tekan Mulai game.');const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();});
 fromInput.addEventListener('input',()=>{$('#piano-game-from-label').textContent=timeText(Number(fromInput.value));if(current.playing||current.paused)stop('Titik awal diubah. Tekan Mulai game.');const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();});
 window.addEventListener('kulikin:roll-notes-changed',()=>{if(!current.active)return;
  const snapshot=academy()?.selectedSnapshot()||songBridge()?.getSong();if(!snapshot)return;
  const signature=(snapshot.name||'')+'|'+snapshot.notes.length+'|'+snapshot.duration+'|'+(snapshot.transpose||0);
  if(signature!==current.signature){stop('Lagu berubah. Siap main MIDI yang baru.');loadNotes();const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();}
 });
 let resizePending=false;
 function queueResize(){if(!current.active||resizePending)return;resizePending=true;requestAnimationFrame(()=>{resizePending=false;resize();});}
 window.addEventListener('resize',queueResize);
 if(window.ResizeObserver){observer=new ResizeObserver(queueResize);observer.observe(stage);}
 function midiChanged(event){
  if(!current.active)return;
  const midi=Number(event.midi),channel=Number(event.channel)||0;
  if(!Number.isInteger(midi)||midi<21||midi>108)return;
  const token=channel+':'+midi, key=keys.querySelector('[data-game-midi="'+midi+'"]');
  if(event.pressed){
   liveMidiHeld.set(token,midi);
   if(key){key.classList.add('game-midi-held');key.style.setProperty('--game-held-color',midi<60?'#9bb5ff':'#ffb66f');}
   judge(midi,event.timestamp||performance.now());
  }else{
   liveMidiHeld.delete(token);
   if(key&&![...liveMidiHeld.values()].includes(midi))key.classList.remove('game-midi-held');
  }
 }
 function subscribe(){if(inputSubscription||!midiAPI())return;inputSubscription=midiAPI().subscribe(midiChanged);}
 subscribe();window.addEventListener('pageshow',subscribe);
 window.addEventListener('pagehide',()=>{academy()?.stopStrings();if(current.playing||current.paused)stop();});
 window.KULIKIN_PIANO_GAME={
  resize:queueResize,
  loadStage:()=>{if(!current.active){changeMode(true);return;}stop('Stage siap. Atur kecepatan lalu tekan Mulai game.');loadNotes();const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;academy()?.updateFinger(a);draw();},
  leavePage:()=>{if(current.active){if(current.playing||current.paused)stop('Game dihentikan saat keluar Piano Roll.');changeMode(false);}},
  debug:{get active(){return current.active},get playing(){return current.playing},get waiting(){return current.waiting},get waitNotes(){return current.waitTargets.filter(n=>n.status==='pending').map(n=>n.midi)},get score(){return current.score},get hits(){return current.hits},get wrong(){return current.wrong},get misses(){return current.misses},get song(){return nowSong()},get notes(){return current.notes.length},get metroClicks(){return metroCount},get metroState(){return metroCtx?.state||'none'},get metroLastSong(){return metroLastSong},
   inject:(midi,when)=>judge(midi,when||performance.now())}
 };
})();

/* KULIKIN Piano Game v2.7.0 — practice MIDI with real-time USB MIDI input.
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
 const white=[...Array(88)].map((_,i)=>21+i).filter(m=>![1,3,6,8,10].includes(m%12));
 const black=[...Array(88)].map((_,i)=>21+i).filter(m=>[1,3,6,8,10].includes(m%12));
 const noteName=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
 const judgementWindow=.24; // seconds of REAL performance time; survives speed changes.
 const current={active:false,playing:false,paused:false,finished:false,raf:0,speed:1,notes:[],rangeStart:0,rangeEnd:0,
  anchorSong:0,anchorMS:0,holdSong:0,score:0,combo:0,bestCombo:0,hits:0,misses:0,wrong:0,feedback:'',feedbackUntil:0,
  first:false,name:'',songDuration:0,signature:'',flash:null};
 let inputSubscription=null,observer=null,width=1100,height=450,dpr=1,keyUnit=20;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const timeText=t=>{t=Math.floor(Math.max(0,t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
 const midiName=m=>noteName[m%12]+(Math.floor(m/12)-1);
 const midipos=m=>{const i=white.indexOf(m);if(i>=0)return {x:i*keyUnit,w:keyUnit,black:false};const below=white.filter(n=>n<m).length;return {x:below*keyUnit-keyUnit*.32,w:keyUnit*.64,black:true}};
 const songBridge=()=>window.KULIKIN_GAME_BRIDGE;
 const midiAPI=()=>window.KULIKIN_MIDI_LIVE_API;
 function nowSong(ms=performance.now()){return current.playing?current.anchorSong+(ms-current.anchorMS)/1000*current.speed:current.holdSong;}
 function saveBest(){try{const key='kulikin-piano-game-best:'+current.name+':'+current.notes.length;const prev=Number(localStorage.getItem(key))||0;if(current.score>prev)localStorage.setItem(key,String(current.score));}catch(_){}}
 function updateScore(){
  $('#piano-game-score').textContent=current.score.toLocaleString('id-ID');
  $('#piano-game-combo').textContent=current.combo+'×';
  const total=current.hits+current.misses+current.wrong;
  $('#piano-game-accuracy').textContent=total?Math.round(100*current.hits/total)+'%':'—';
  $('#piano-game-results').textContent=current.hits+' / '+current.misses+' / '+current.wrong;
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
 function loadNotes(){const snap=songBridge()?.getSong();
  if(!snap){current.notes=[];current.songDuration=0;return;}
  const notes=(snap.notes||[]).filter(n=>Number.isInteger(n.midi)&&n.midi>=21&&n.midi<=108&&Number.isFinite(n.start)&&Number.isFinite(n.duration)&&n.duration>0)
   .map((n,i)=>({...n,index:i,status:'pending'})).sort((a,b)=>a.start-b.start||a.midi-b.midi);
  current.notes=notes;current.songDuration=Math.max(1,Number(snap.duration)||1);
  current.name=snap.name||'MIDI di Piano Roll';current.signature=current.name+'|'+notes.length+'|'+current.songDuration+'|'+(snap.transpose||0);
  source.textContent=notes.length?`${current.name} · ${notes.length} not · ${timeText(current.songDuration)}`:'Belum ada not. Impor MIDI atau pakai Contoh di Piano Roll.';
  refreshFrom();
 }
 function stop(reason='Siap dimainkan',keepScore=false){
  if(current.raf)cancelAnimationFrame(current.raf);
  current.raf=0;current.playing=false;current.paused=false;current.finished=false;
  if(!keepScore){current.score=0;current.hits=0;current.combo=0;current.bestCombo=0;current.misses=0;current.wrong=0;}
  current.notes.forEach(n=>{n.status='pending'});current.holdSong=current.rangeStart;
  startButton.disabled=false;startButton.textContent='▶ Mulai game';pauseButton.disabled=true;pauseButton.textContent='Ⅱ Jeda';
  message.textContent=reason;$('#piano-game-countdown').hidden=true;updateScore();draw();
 }
 function rebuild(reason='Siap latihan'){
  if(current.playing||current.paused)stop(reason);else if(current.active){loadNotes();current.rangeStart=segment()[0];current.rangeEnd=segment()[1];current.holdSong=current.rangeStart;draw();}
 }
 function tick(ms){if(!current.playing)return;
  const song=nowSong(ms),threshold=judgementWindow*current.speed;
  for(const n of current.notes){
   if(n.start>=current.rangeEnd)break;
   if(n.start<current.rangeStart)continue;
   if(n.status==='pending'&&song-n.start>threshold){n.status='miss';current.misses++;current.score=Math.max(0,current.score-15);current.combo=0;feedback('MISS −15','bad',420);updateScore();}
  }
  if(song>=current.rangeEnd+threshold){finish();return;}
  draw(ms);current.raf=requestAnimationFrame(tick);
 }
 function finish(){
  if(current.raf)cancelAnimationFrame(current.raf);current.raf=0;current.playing=false;current.finished=true;
  pauseButton.disabled=true;startButton.textContent='▶ Main lagi';startButton.disabled=false;
  $('#piano-game-countdown').hidden=true;
  saveBest();const total=current.hits+current.misses+current.wrong;
  feedback('SELESAI · '+current.score.toLocaleString('id-ID')+' poin','perfect',3000);
  message.textContent=`Selesai: ${current.hits} tepat, ${current.misses} terlewat, ${current.wrong} salah tuts. Akurasi ${total?Math.round(current.hits*100/total):0}%. Klik Main lagi buat ulang.`;
  draw();
 }
 function start(){
  if(!current.notes.length){message.textContent='Belum ada not. Pilih file MIDI, lalu mulai lagi.';songBridge()?.showMIDIImport();return;}
  if(current.playing)return;
  const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;
  if(b-a<.2){message.textContent='Bagian terlalu pendek.';return;}
  current.notes.forEach(n=>n.status='pending');current.score=0;current.combo=0;current.bestCombo=0;current.hits=0;current.misses=0;current.wrong=0;
  current.finished=false;current.paused=false;current.playing=true;current.speed=Number(speedInput.value)||1;
  // Three REAL seconds of count-in, regardless of the selected training speed.
  current.anchorSong=a-3*current.speed;current.anchorMS=performance.now();current.holdSong=current.anchorSong;
  current.first=true;feedback('Siap...','neutral',300);
  startButton.textContent='● Berjalan';startButton.disabled=true;pauseButton.disabled=false;pauseButton.textContent='Ⅱ Jeda';
  message.textContent='Tunggu hitungan 3–2–1, lalu mainkan not yang sampai garis hijau. Tidak ada suara panduan otomatis.';
  songBridge()?.stopPianoRoll();updateScore();current.raf=requestAnimationFrame(tick);
 }
 function togglePause(){if(current.playing){current.holdSong=nowSong();current.playing=false;current.paused=true;if(current.raf)cancelAnimationFrame(current.raf);current.raf=0;
    pauseButton.textContent='▶ Lanjut';startButton.textContent='▶ Lanjut';startButton.disabled=false;message.textContent='Jeda. Tekan Lanjut untuk meneruskan dari posisi ini.';draw();return;}
  if(current.paused){current.playing=true;current.paused=false;current.anchorSong=current.holdSong;current.anchorMS=performance.now();pauseButton.textContent='Ⅱ Jeda';startButton.textContent='● Berjalan';startButton.disabled=true;current.raf=requestAnimationFrame(tick);}
 }
 function judge(midi,ms=performance.now()){
  if(!current.active||!current.playing||!Number.isInteger(midi)||midi<21||midi>108)return;
  const song=nowSong(ms),windowSec=judgementWindow*current.speed;
  let match=null,best=Infinity;
  for(const n of current.notes){
   if(n.start>song+windowSec)break;
   if(n.status!=='pending'||n.midi!==midi||n.start<current.rangeStart||n.start>=current.rangeEnd)continue;
   const distance=Math.abs(song-n.start)/current.speed;
   if(distance<=judgementWindow&&distance<best){match=n;best=distance;}
  }
  if(match){match.status='hit';current.hits++;current.combo++;current.bestCombo=Math.max(current.combo,current.bestCombo);
   const perfect=best<=.075,good=best<=.15;
   const base=perfect?100:good?70:40,bonus=Math.floor(current.combo/10)*5;
   const points=base+bonus;current.score+=points;
   feedback((perfect?'PERFECT':good?'GREAT':'GOOD')+' +'+points,perfect?'perfect':good?'good':'okay');
   flash(midi,'correct');
  }else{
   current.wrong++;current.combo=0;current.score=Math.max(0,current.score-20);
   feedback('SALAH TUTS −20','bad');flash(midi,'wrong');
  }
  updateScore();draw(ms);
 }
 function flash(midi,grade){const key=keys.querySelector('[data-game-midi="'+midi+'"]');if(!key)return;
  key.classList.remove('game-correct','game-wrong');key.classList.add(grade==='correct'?'game-correct':'game-wrong');
  setTimeout(()=>key.classList.remove('game-correct','game-wrong'),170);
 }
 function initKeys(){if(keys.children.length)return;
  for(const m of white){const p=midipos(m),k=document.createElement('button');k.className='piano-game-white';k.type='button';k.dataset.gameMidi=m;k.title=midiName(m);k.style.left=(p.x/52/keyUnit*100)+'%';k.style.width=(1/52*100)+'%';if(m%12===0)k.textContent=midiName(m);keys.append(k);}
  for(const m of black){const p=midipos(m),k=document.createElement('button');k.className='piano-game-black';k.type='button';k.dataset.gameMidi=m;k.title=midiName(m);k.style.left=(p.x/(52*keyUnit)*100)+'%';k.style.width=(p.w/(52*keyUnit)*100)+'%';keys.append(k);}
  keys.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-game-midi]');if(!el)return;e.preventDefault();
   const midi=Number(el.dataset.gameMidi);songBridge()?.playClick(midi);judge(midi);});
 }
 function resize(){if(!current.active)return;const rect=canvas.getBoundingClientRect();width=Math.max(300,Math.round(rect.width||canvas.parentElement.clientWidth||1100));height=Math.max(220,Math.round(rect.height||450));
  dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
  keyUnit=width/52;draw();
 }
 function draw(ms=performance.now()){
  if(!current.active)return;const ctx=canvas.getContext('2d');if(!ctx)return;
  const w=width,h=height,head=nowSong(ms),speed=Math.max(.1,current.speed),pixelsPerRealSec=h/3.3;
  ctx.clearRect(0,0,w,h);
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0d1826');bg.addColorStop(.55,'#142731');bg.addColorStop(1,'#081a23');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  for(let i=0;i<52;i++){const x=i*keyUnit;ctx.fillStyle=i%2?'#ffffff04':'#36d4df06';ctx.fillRect(x,0,keyUnit,h);ctx.strokeStyle='#a8b7c514';ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,h);ctx.stroke();}
  // Time grid follows the original MIDI timestamps; slow mode scales the falling animation only.
  for(let s=Math.floor(head);s<=head+3.3*speed;s++){
   if(s<0)continue;const y=h-((s-head)/speed)*pixelsPerRealSec;
   if(y<0||y>h)continue;ctx.strokeStyle=s%4===0?'#57abaf4b':'#68a0a61d';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
   if(s%4===0){ctx.fillStyle='#81b7c5';ctx.font='11px system-ui';ctx.fillText(timeText(s),8,Math.max(14,y-5));}
  }
  const firstVisible=head-8*speed,lastVisible=head+3.5*speed;
  for(const n of current.notes){
   if(n.start<current.rangeStart||n.start>=current.rangeEnd)continue;
   if(n.start>lastVisible)break;
   if(n.start+n.duration<firstVisible)continue;
   const p=midipos(n.midi),x=p.x+2,nw=Math.max(3,p.w-4),
    bottom=h-((n.start-head)/speed)*pixelsPerRealSec,top=bottom-(n.duration/speed)*pixelsPerRealSec;
   if(bottom<0||top>h)continue;
   const y=clamp(top,-4,h+4),z=clamp(bottom,-4,h+4),nheight=z-y;
   if(nheight<2)continue;
   const shade=n.status==='hit'?['#29edba','#b4ffe2']:n.status==='miss'?['#5b7182','#758a99']:n.midi<60?['#167cbb','#95e1ff']:['#dc7e4a','#ffd19e'];
   const gradient=ctx.createLinearGradient(x,y,x+nw,y);gradient.addColorStop(0,shade[0]);gradient.addColorStop(.5,shade[1]);gradient.addColorStop(1,shade[0]);ctx.fillStyle=gradient;
   ctx.globalAlpha=n.status==='miss'?.35:1;ctx.shadowBlur=n.status==='hit'?12:5;ctx.shadowColor=n.status==='hit'?'#4dffbc90':n.midi<60?'#35b4fe55':'#ff9d5555';
   ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,nw,nheight,Math.min(5,nheight/2));else ctx.rect(x,y,nw,nheight);ctx.fill();ctx.globalAlpha=1;ctx.shadowBlur=0;
   if(nheight>26&&nw>18){ctx.fillStyle='#09202c';ctx.font='bold 9px system-ui';ctx.fillText(noteName[n.midi%12],x+3,y+14);}
  }
  ctx.shadowColor='#58f2d6';ctx.shadowBlur=18;ctx.fillStyle='#6affdf';ctx.fillRect(0,h-4,w,4);ctx.shadowBlur=0;
  const counting=current.playing&&head<current.rangeStart;
  const counter=$('#piano-game-countdown');counter.hidden=!counting;
  if(counting)counter.textContent=String(Math.max(1,Math.ceil((current.rangeStart-head)/speed)));
  $('#piano-game-position').textContent=timeText(clamp(head,current.rangeStart,current.rangeEnd))+' / '+timeText(current.rangeEnd);
  const upcoming=current.notes.filter(n=>n.status==='pending'&&n.start>=Math.max(current.rangeStart,head-.05*speed)&&n.start<current.rangeEnd).slice(0,4);
  $('#piano-game-next').textContent='Berikutnya: '+(upcoming.length?upcoming.map(n=>midiName(n.midi)).join(' · '):'—');
  if(ms>current.feedbackUntil&&current.playing){const el=$('#piano-game-judgement');el.textContent='♪ Ikuti not';el.dataset.grade='neutral';current.feedbackUntil=Infinity;}
  refreshConnection();
 }
 function changeMode(game){
  if(current.active===game)return;
  if(game)songBridge()?.stopPianoRoll();
  current.active=game;roll.classList.toggle('piano-game-active',game);panel.hidden=!game;
  tabGame.classList.toggle('is-current',game);tabRoll.classList.toggle('is-current',!game);
  tabGame.setAttribute('aria-pressed',String(game));tabRoll.setAttribute('aria-pressed',String(!game));
  if(game){loadNotes();const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;initKeys();updateScore();requestAnimationFrame(resize);}
  else{if(current.playing||current.paused)stop('Game dihentikan.');if(current.raf)cancelAnimationFrame(current.raf);current.raf=0;}
 }
 tabRoll.addEventListener('click',()=>changeMode(false));tabGame.addEventListener('click',()=>changeMode(true));
 $('#piano-game-connect').addEventListener('click',async()=>{const api=midiAPI();if(!api){message.textContent='Mesin MIDI belum siap. Muat ulang halaman KULIKIN.';return;}
  message.textContent='Menghubungkan USB MIDI...';const ok=await api.connect();refreshConnection();message.textContent=ok?'MIDI terhubung. Tekan Mulai game, lalu mainkan not yang jatuh.':'MIDI belum terhubung. Periksa Chrome, kabel USB, dan output suara Piano Studio.';
 });
 startButton.addEventListener('click',()=>current.paused?togglePause():start());pauseButton.addEventListener('click',togglePause);
 $('#piano-game-reset').addEventListener('click',()=>{if(current.active){stop('Diulang. Tekan Mulai game saat siap.');loadNotes();const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();}});
 speedInput.addEventListener('change',()=>{current.speed=Number(speedInput.value)||1;if(current.playing||current.paused)stop('Kecepatan diubah. Tekan Mulai game untuk mengulang.');});
 areaInput.addEventListener('change',()=>{refreshFrom();if(current.playing||current.paused)stop('Bagian latihan diubah. Tekan Mulai game.');const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();});
 fromInput.addEventListener('input',()=>{$('#piano-game-from-label').textContent=timeText(Number(fromInput.value));if(current.playing||current.paused)stop('Titik awal diubah. Tekan Mulai game.');const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();});
 window.addEventListener('kulikin:roll-notes-changed',()=>{if(!current.active)return;
  const snapshot=songBridge()?.getSong();if(!snapshot)return;
  const signature=(snapshot.name||'')+'|'+snapshot.notes.length+'|'+snapshot.duration+'|'+(snapshot.transpose||0);
  if(signature!==current.signature){stop('Lagu berubah. Siap main MIDI yang baru.');loadNotes();const [a,b]=segment();current.rangeStart=a;current.rangeEnd=b;current.holdSong=a;draw();}
 });
 window.addEventListener('resize',()=>{if(current.active)requestAnimationFrame(resize)});
 if(window.ResizeObserver){observer=new ResizeObserver(()=>{if(current.active)resize()});observer.observe(stage);}
 function midiChanged(event){if(event.pressed)judge(event.midi,event.timestamp||performance.now());}
 function subscribe(){if(inputSubscription||!midiAPI())return;inputSubscription=midiAPI().subscribe(midiChanged);}
 subscribe();window.addEventListener('pageshow',subscribe);
 window.addEventListener('pagehide',()=>{if(current.playing||current.paused)stop();});
 window.KULIKIN_PIANO_GAME={
  leavePage:()=>{if(current.active){if(current.playing||current.paused)stop('Game dihentikan saat keluar Piano Roll.');changeMode(false);}},
  debug:{get active(){return current.active},get playing(){return current.playing},get score(){return current.score},get hits(){return current.hits},get wrong(){return current.wrong},get misses(){return current.misses},get song(){return nowSong()},get notes(){return current.notes.length},
   inject:(midi,when)=>judge(midi,when||performance.now())}
 };
})();

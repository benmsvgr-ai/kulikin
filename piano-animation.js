/* KULIKIN v2.9.23 — Animasi Piano: original falling-note player.
   MIDI is read-only. No third-party code or assets. No transcription filters. */
(()=>{'use strict';
 const $=s=>document.querySelector(s);
 const page=$('#page-animasi'),player=$('#pa-player'),scene=$('#pa-scene'),canvas=$('#pa-canvas'),keyBed=$('#pa-keys');
 if(!page||!canvas||!keyBed)return;
 const ctx=canvas.getContext('2d',{alpha:true});
 const labels=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
 const WHITE=[];for(let p=21;p<=108;p++)if(![1,3,6,8,10].includes(p%12))WHITE.push(p);
 const MIDI_MIN=21,MIDI_MAX=108,LOOKAHEAD=4.8;
 const s={notes:[],name:'',duration:0,position:0,playing:false,rate:1,hand:'both',sound:true,hands:true,mark:false,
  anchorPosition:0,anchorMs:0,raf:0,nextSound:0,keys:new Map(),width:1000,height:520,dpr:1,hitY:360,lastHandAt:0,flags:new Set(),lastTimeUI:0};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const timeLabel=t=>{const v=Math.max(0,Math.floor(Number(t)||0));return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')};
 const noteLabel=m=>labels[m%12]+(Math.floor(m/12)-1);
 const handOf=n=>n.hand==='L'||n.hand==='left'?'L':n.hand==='R'||n.hand==='right'?'R':(n.midi<60?'L':'R');
 const useNote=n=>s.hand==='both'||handOf(n)===(s.hand==='left'?'L':'R');
 const findAt=(t)=>{let lo=0,hi=s.notes.length;while(lo<hi){let mid=(lo+hi)>>1;if(s.notes[mid].start<t)lo=mid+1;else hi=mid;}return lo;};
 function noteX(m){const u=s.width/52;if(![1,3,6,8,10].includes(m%12))return (WHITE.indexOf(m)+.5)*u;let count=0;for(const w of WHITE){if(w>=m)break;count++}return(count-.02)*u;}
 function noteW(m){return s.width/52*([1,3,6,8,10].includes(m%12)?.70:.82);}
 function emitStatus(text){$('#pa-scene-status').textContent=text;}
 function freshKeys(){keyBed.replaceChildren();s.keys.clear();for(let i=0;i<WHITE.length;i++){
  const m=WHITE[i],b=document.createElement('div');b.className='pa-key white';b.dataset.midi=String(m);b.style.left=(i/52*100)+'%';b.style.width=(100/52)+'%';if(m%12===0||m===21||m===108){let label=document.createElement('small');label.textContent=noteLabel(m);b.append(label)}keyBed.append(b);s.keys.set(m,b);
 }for(let m=MIDI_MIN;m<=MIDI_MAX;m++)if(!WHITE.includes(m)){
  let after=WHITE.filter(w=>w<m).length;const b=document.createElement('div');b.className='pa-key black';b.dataset.midi=String(m);b.style.left=((after-.32)/52*100)+'%';b.style.width=(.64/52*100)+'%';keyBed.append(b);s.keys.set(m,b);
 }}
 keyBed.addEventListener('pointerdown',e=>{const k=e.target.closest('.pa-key');if(!k)return;const m=Number(k.dataset.midi);if(!Number.isInteger(m))return;e.preventDefault();window.KULIKIN_GAME_BRIDGE?.prepareDemoAudio?.();window.KULIKIN_GAME_BRIDGE?.playDemoNote?.(m,.55,105);k.classList.add(m<60?'is-left':'is-right');setTimeout(()=>k.classList.remove('is-left','is-right'),280);});
 function resize(){const rect=scene.getBoundingClientRect();if(rect.width<2)return;
  s.width=rect.width;s.height=rect.height;s.dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(rect.width*s.dpr);canvas.height=Math.round(rect.height*s.dpr);
  ctx.setTransform(s.dpr,0,0,s.dpr,0,0);s.hitY=s.height-keyBed.getBoundingClientRect().height;
  render();
 }
 const observer=new ResizeObserver(()=>resize());observer.observe(scene);
 function musicNow(){return s.playing?s.anchorPosition+(performance.now()-s.anchorMs)/1000*s.rate:s.position;}
 function resetSoundIndex(t){s.nextSound=findAt(t-.02)}
 function stop(){if(s.playing)s.position=clamp(musicNow(),0,s.duration);s.playing=false;cancelAnimationFrame(s.raf);s.raf=0;$('#pa-play').textContent='▶ Putar';emitStatus('SIAP DIMAINKAN');render();}
 function goPlay(){if(!s.notes.length)return; if(s.playing){stop();return}if(s.position>=s.duration-.03)s.position=0;
  window.KULIKIN_GAME_BRIDGE?.stopPianoRoll?.();if(s.sound)window.KULIKIN_GAME_BRIDGE?.prepareDemoAudio?.();
  s.anchorPosition=s.position;s.anchorMs=performance.now();s.playing=true;resetSoundIndex(s.position);
  $('#pa-play').textContent='❚❚ Jeda';emitStatus('BERJALAN');s.raf=requestAnimationFrame(frame);
 }
 function seekTo(value){const was=s.playing;s.position=clamp(value,0,s.duration);s.anchorPosition=s.position;s.anchorMs=performance.now();resetSoundIndex(s.position);if(was)emitStatus('BERJALAN');render()}
 function updateKeys(t){for(const b of s.keys.values())b.classList.remove('is-left','is-right');
  let near={L:[],R:[]};for(let i=Math.max(0,findAt(t-5.5));i<s.notes.length;i++){
   const n=s.notes[i];if(n.start>t+.1)break;if(n.start<=t&&n.start+n.duration>t&&useNote(n)){
    s.keys.get(n.midi)?.classList.add(handOf(n)==='L'?'is-left':'is-right');near[handOf(n)].push(n.midi);
   }
  }
  return near;
 }
 function showHands(t,near){for(const side of ['L','R']){
  const el=$('#pa-hand-'+(side==='L'?'left':'right'));if(!el)continue;
  if(!s.hands){el.style.opacity='0';continue}
  let pitches=near[side];if(!pitches.length){for(let i=findAt(Math.max(0,t-.03));i<s.notes.length;i++){
    const n=s.notes[i];if(n.start>t+.70)break;if(handOf(n)===side&&useNote(n))pitches.push(n.midi);
  }}
  if(!pitches.length){el.style.opacity='0';continue;}
  const avg=pitches.reduce((a,b)=>a+b,0)/pitches.length;let x=noteX(Math.round(avg));
  el.style.left=(clamp(x/s.width*100,5,95))+'%';el.style.opacity=side==='L'?'0.72':'0.78';
 }}
 function roundRect(x,y,w,h,r){if(w<=0||h<=0)return;const q=Math.min(r,w/2,h/2);ctx.beginPath();ctx.roundRect(x,y,w,h,q)}
 function drawNote(n,t,pps){
  const yBottom=s.hitY-(n.start-t)*pps;
  const yTop=yBottom-clamp(n.duration,.04,20)*pps;
  if(yBottom<-35||yTop>s.hitY+8)return;
  const top=clamp(yTop,4,s.hitY-1),bottom=clamp(yBottom,4,s.hitY);
  const h=bottom-top;if(h<1)return;
  const l=handOf(n)==='L',color=l?'#a5afff':'#f3b57f',edge=l?'#7383ec':'#d68446';
  const width=noteW(n.midi),x=noteX(n.midi)-width/2;
  if(s.mark&&s.flags.has(n)){ctx.save();ctx.shadowColor='#ffdc83';ctx.shadowBlur=13;ctx.strokeStyle='#ffe597';ctx.lineWidth=2;roundRect(x-2,top-2,width+4,h+4,6);ctx.stroke();ctx.restore()}
  const g=ctx.createLinearGradient(x,0,x+width,0);g.addColorStop(0,edge);g.addColorStop(.35,color);g.addColorStop(.70,l?'#d7dcff':'#ffe0b9');g.addColorStop(1,edge);
  ctx.shadowColor=l?'#7987ff':'#f0a46c';ctx.shadowBlur=7;roundRect(x,top,width,h,Math.min(7,width/3));ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle=l?'#d8e1ff':'#ffe1c5';ctx.lineWidth=.7;ctx.stroke();
  if(width>=15&&h>=19){const label=noteLabel(n.midi);ctx.font=`800 ${clamp(width/3.3,8,10)}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';const yy=clamp(bottom-12,top+10,bottom-6);
   const tw=Math.min(31,ctx.measureText(label).width+8);ctx.fillStyle='#0e1120';roundRect(x+width/2-tw/2,yy-8,tw,16,4);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(label,x+width/2,yy+1);
  }
 }
 function render(){if(!s.width||!s.height)return;
  const t=clamp(musicNow(),0,s.duration||0),w=s.width,h=s.height,pps=Math.max(30,(s.hitY-6)/LOOKAHEAD);
  ctx.clearRect(0,0,w,h);ctx.save();
  ctx.fillStyle='#060a12';ctx.fillRect(0,0,w,s.hitY);
  const glow=ctx.createLinearGradient(0,0,0,s.hitY);glow.addColorStop(0,'#080a13');glow.addColorStop(.64,'#141a33');glow.addColorStop(1,'#242953');ctx.fillStyle=glow;ctx.fillRect(0,0,w,s.hitY);
  ctx.strokeStyle='#6277b521';ctx.lineWidth=1;
  for(let i=0;i<=52;i++){const x=i*w/52;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,s.hitY);ctx.stroke()}
  for(let i=1;i<5;i++){const y=s.hitY-i*pps;ctx.strokeStyle=i%2?'#839bd01e':'#889fbd2c';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  const start=Math.max(0,findAt(t-12));for(let i=start;i<s.notes.length;i++){
    const n=s.notes[i];if(n.start>t+LOOKAHEAD+1)break;if(!useNote(n))continue;
    drawNote(n,t,pps);
  }
  ctx.strokeStyle='#c0caff';ctx.lineWidth=3;ctx.shadowColor='#adb9ff';ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(0,s.hitY-1);ctx.lineTo(w,s.hitY-1);ctx.stroke();ctx.shadowBlur=0;
  ctx.restore();
  const near=updateKeys(t);if(performance.now()-s.lastHandAt>75){showHands(t,near);s.lastHandAt=performance.now()}
  if(performance.now()-s.lastTimeUI>70){$('#pa-now').textContent=timeLabel(t);$('#pa-seek').value=String(Math.round(t/Math.max(1,s.duration)*1000));s.lastTimeUI=performance.now()}
 }
 function frame(){if(!s.playing)return;const t=musicNow();
  if(t>=s.duration+.16){s.position=s.duration;stop();return;}
  if(s.sound){let qty=0;while(s.nextSound<s.notes.length&&s.notes[s.nextSound].start<=t+.012&&qty<40){const n=s.notes[s.nextSound++];if(n.start>=s.anchorPosition-.025&&useNote(n)){
    try{window.KULIKIN_GAME_BRIDGE?.playDemoNote?.(n.midi,Math.max(.08,n.duration/s.rate),n.velocity||85)}catch(_){}qty++;
  }}}
  render();s.raf=requestAnimationFrame(frame);
 }
 function refreshStats(){s.flags=new Set();const byNote=new Map();
  for(const n of s.notes){const prev=byNote.get(n.midi);if(prev&&n.start-prev.start<.22&&n.start-prev.start>.01)s.flags.add(n);byNote.set(n.midi,n)}
  $('#pa-detail').textContent=`${s.notes.length.toLocaleString('id-ID')} not · ${s.flags.size} not punya pendahulu nada sama dalam 220 ms (indikasi, bukan vonis salah). Panduan jari ilustrasi perkiraan. MIDI tidak diubah.`;
 }
 function setSong(notes,name){stop();s.notes=notes.filter(n=>Number.isFinite(n.start)&&Number.isFinite(n.duration)&&Number.isInteger(n.midi)&&n.midi>=MIDI_MIN&&n.midi<=MIDI_MAX)
  .map(n=>({midi:n.midi,start:Math.max(0,n.start),duration:clamp(n.duration,.04,30),velocity:clamp(n.velocity||85,1,127),hand:n.hand||''})).sort((a,b)=>a.start-b.start||a.midi-b.midi);
  s.duration=Math.max(1,...s.notes.map(n=>n.start+n.duration));s.position=0;s.name=name||'MIDI';s.nextSound=0;
  $('#pa-title').textContent=s.name;$('#pa-subtitle').textContent='MIDI • '+s.notes.length.toLocaleString('id-ID')+' not • '+timeLabel(s.duration);$('#pa-total').textContent=timeLabel(s.duration);refreshStats();emitStatus('SIAP DIMAINKAN');render();
 }
 function importFromRoll(){const bridge=window.KULIKIN_GAME_BRIDGE?.getSong?.();if(!bridge||!bridge.notes?.length){$('#pa-subtitle').textContent='Piano Roll masih kosong. Pilih MIDI dahulu.';return false}
  setSong(bridge.notes,bridge.name||'Dari Piano Roll');return true;
 }
 // Standards-compliant SMF format 0/1 reader. Timing is derived from the MIDI tempo map.
 function midiRead(buf){const v=new DataView(buf);let p=0;
  const need=n=>{if(p+n>v.byteLength)throw Error('File MIDI tidak lengkap.')};
  const u8=()=>{need(1);return v.getUint8(p++)},u16=()=>{need(2);let x=v.getUint16(p);p+=2;return x},u32=()=>{need(4);let x=v.getUint32(p);p+=4;return x};
  const tag=()=>String.fromCharCode(u8(),u8(),u8(),u8());
  const vlq=()=>{let n=0;for(let i=0;i<4;i++){const b=u8();n=(n<<7)|(b&127);if(!(b&128))return n}throw Error('Waktu MIDI rusak')};
  if(tag()!=='MThd')throw Error('Bukan file MIDI standar');const hdrLen=u32();if(hdrLen<6)throw Error('Header MIDI rusak');const fmt=u16(),tracks=u16(),division=u16();p+=hdrLen-6;
  if(fmt>2||!tracks||division&0x8000)throw Error('Format waktu MIDI belum didukung. Ekspor sebagai MIDI biasa (PPQ).');
  const events=[],tempos=[{tick:0,us:500000}];
  for(let k=0;k<tracks;k++){if(tag()!=='MTrk')throw Error('Track MIDI rusak');const trackLength=u32(),end=p+trackLength;need(trackLength);let tick=0,run=0,held=new Map();
   while(p<end){tick+=vlq();let status=u8();if(status<128){p--;status=run}else run=status;
    if(!status)throw Error('Data MIDI tidak dikenali');
    if(status===255){const type=u8(),len=vlq(),begin=p;need(len);if(type===81&&len===3){const us=(u8()<<16)|(u8()<<8)|u8();tempos.push({tick,us})}p=begin+len;continue}
    if(status===240||status===247){const len=vlq();need(len);p+=len;run=0;continue;}
    const cmd=status&240,ch=status&15,a=u8(),b=(cmd===192||cmd===208)?0:u8();if(cmd!==128&&cmd!==144)continue;
    const key=ch+':'+a;if(cmd===144&&b>0){if(!held.has(key))held.set(key,[]);held.get(key).push({tick,vel:b,pitch:a});}
    else{const q=held.get(key);if(q&&q.length){const on=q.shift();if(tick>on.tick)events.push({startTick:on.tick,endTick:tick,midi:on.pitch,velocity:on.vel,track:k})}}
   }p=end;
  }
  tempos.sort((a,b)=>a.tick-b.tick);let t=0,prev=tempos[0];for(let i=1;i<tempos.length;i++){const n=tempos[i];t+=(n.tick-prev.tick)*prev.us/(division*1e6);n.sec=t;prev=n}tempos[0].sec=0;
  const toSec=tick=>{let lo=0,hi=tempos.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(tempos[mid].tick<=tick)lo=mid;else hi=mid-1;}const e=tempos[lo];return e.sec+(tick-e.tick)*e.us/(division*1e6)};
  return events.map(n=>({midi:n.midi,start:toSec(n.startTick),duration:Math.max(.04,toSec(n.endTick)-toSec(n.startTick)),velocity:n.velocity}));
 }
 async function loadDemo(){try{const r=await fetch('assets/classical-midi/ode.mid?v=2.9.23');if(!r.ok)throw Error('Tidak tersedia');setSong(midiRead(await r.arrayBuffer()),'Ode to Joy · Contoh Animasi')}catch(err){$('#pa-title').textContent='Siap membuka MIDI';$('#pa-subtitle').textContent='Pilih Buka MIDI atau Dari Piano Roll';emitStatus('PILIH MIDI');}}
 $('#pa-file').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{setSong(midiRead(await f.arrayBuffer()),f.name.replace(/\.midi?$/i,''));}catch(err){$('#pa-subtitle').textContent='Gagal membaca MIDI: '+err.message}e.target.value=''});
 $('#pa-from-roll').addEventListener('click',()=>importFromRoll());
 $('#roll-to-animation')?.addEventListener('click',()=>{document.querySelector('[data-page="animasi"]')?.click();requestAnimationFrame(()=>{importFromRoll();resize()})});
 $('#pa-play').addEventListener('click',goPlay);$('#pa-reset').addEventListener('click',()=>{stop();seekTo(0)});
 $('#pa-seek').addEventListener('input',e=>seekTo(Number(e.target.value)/1000*s.duration));
 $('#pa-speed').addEventListener('change',e=>{const t=musicNow();s.position=clamp(t,0,s.duration);s.anchorPosition=s.position;s.anchorMs=performance.now();s.rate=clamp(Number(e.target.value)||1,.5,1.25);render()});
 for(const type of ['both','left','right']){$('#pa-'+type).addEventListener('click',()=>{s.hand=type;for(const choice of ['both','left','right']){$('#pa-'+choice).classList.toggle('is-on',choice===type);$('#pa-'+choice).classList.toggle('pa-selected-right',choice==='right'&&type===choice)}if(s.playing)resetSoundIndex(musicNow());render()})}
 $('#pa-hands').addEventListener('change',e=>{s.hands=e.target.checked;render()});$('#pa-mark').addEventListener('change',e=>{s.mark=e.target.checked;render()});$('#pa-sound').addEventListener('change',e=>{s.sound=e.target.checked});
 $('#pa-fullscreen').addEventListener('click',()=>{if(document.fullscreenElement===player)document.exitFullscreen?.();else player.requestFullscreen?.().catch(()=>{});});
 document.addEventListener('fullscreenchange',()=>{$('#pa-fullscreen').textContent=document.fullscreenElement===player?'✕ Tutup layar penuh':'⛶ Layar penuh';resize()});
 document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.page!=='animasi')stop();else requestAnimationFrame(resize)}));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.playing)stop()});
 window.KULIKIN_ANIMASI={fromRoll:importFromRoll,getState:()=>({name:s.name,notes:s.notes.length,duration:s.duration,position:musicNow()})};
 freshKeys();loadDemo();resize();
})();

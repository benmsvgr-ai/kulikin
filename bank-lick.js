/* KULIKIN Bank Lick — original jazz/fusion vocabulary, not copies of recorded solos. */
(()=>{'use strict';
const root=document.querySelector('#page-lick');if(!root)return;
const $=id=>document.getElementById(id);
const NOTE=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const PITCH={C:0,'B#':0,'C#':1,DB:1,D:2,'D#':3,EB:3,E:4,FB:4,'E#':5,F:5,'F#':6,GB:6,G:7,'G#':8,AB:8,A:9,'A#':10,BB:10,B:11,CB:11};
const refInfo={
  herbie:['Herbie Hancock','Groove, ruang antarnada, motif quartal dan nada penghubung chromatic.'],
  chick:['Chick Corea','Fusion modal, dorian, aksen ritmis, dan loncatan melodi.'],
  cory:['Cory Henry','Gospel, soul, blues, grace notes, dan minor-to-major lift.'],
  oscar:['Oscar Peterson','Bebop, blues, arpeggio, dan frase swing dengan resolusi kuat.'],
  hiromi:['Hiromi Uehara','Fusion progresif, pola berulang, lompatan register, dan aksen tak terduga.'],
  mccoy:['McCoy Tyner','Quartal harmony, pentatonic, dorian, dan motif interval keempat.'],
  joe:['Joe Zawinul','Jazz-funk, vamp modal, motif pendek, dan ruang ritmis.'],
  mukaiya:['Minoru Mukaiya','Japanese fusion, melody line yang terang, aksen funk, dan motif keyboard.'],
  izumi:['Hirotaka Izumi','Melodi smooth fusion yang liris, warna pop, dan resolusi chord yang lembut.'],
  jordan:['Jordan Rudess','Progressive metal/rock: arpeggio, ganjil ritmis, register lebar.'],
  emerson:['Keith Emerson','Progressive rock dan organ solo: motif klasik, blues, dan perubahan aksen.'],
  wakeman:['Rick Wakeman','Progressive rock: melodi keyboard ekspresif, arpeggio, dan harmoni klasik.'],
  sherinian:['Derek Sherinian','Progressive metal: riff keyboard tajam dan frase blues-rock.'],
  jonlord:['Jon Lord','Rock: pendekatan Hammond, blues, riff dan frase pentatonic.'],
  foster:['David Foster','Pop ballad: melodi kuat, chord extensions, dan voice leading yang halus.'],
  greg:['Greg Phillinganes','Pop/R&B: groove keyboard, jazz voicing dan ritme yang presisi.'],
  richardtee:['Richard Tee','Soul/jazz-funk: gospel chords, groove dan phrasing santai.'],
  none:['Tanpa referensi pemain','Hasil mengikuti pilihan teknik dan progresi chord.']
};
// Each genre offers references grounded in that keyboard playing context.
// Changing genre rebuilds the list instead of silently keeping an unrelated player.
const genreRefs={
 jazz:['herbie','chick','cory','oscar','hiromi','mccoy','joe','mukaiya','izumi','richardtee','none'],
 progressive:['jordan','emerson','wakeman','sherinian','hiromi','mukaiya','chick','none'],
 rock:['jonlord','emerson','sherinian','jordan','wakeman','none'],
 pop:['foster','greg','richardtee','izumi','cory','mukaiya','none']
};
function updateReferences(preferred=null){
 const select=$('lick-ref'),genre=$('lick-genre').value,allowed=genreRefs[genre]||genreRefs.jazz;
 const old=preferred||select.value;
 select.innerHTML='';
 for(const id of allowed){const o=document.createElement('option');o.value=id;o.textContent=refInfo[id][0];select.append(o);}
 select.value=allowed.includes(old)?old:allowed[0];
 renderReference();
}
function renderReference(){
 const info=refInfo[$('lick-ref').value]||refInfo.none;
 $('lick-ref-info').querySelector('strong').textContent=info[0];
 $('lick-ref-info').querySelector('p').textContent=info[1];
 const panel=$('lick-reference-videos');if(panel)panel.hidden=$('lick-ref').value!=='cory';
}
const techNames={chromatic:'Chromatic',bebop:'Bebop',gospel:'Gospel',soul:'Soul / R&B',major:'Mayor Pentatonic',minor:'Minor Pentatonic',blues:'Blues',dorian:'Dorian',mixo:'Mixolydian',altered:'Altered',quartal:'Quartal',fusion:'Fusion',sync:'Syncopation',rock:'Rock',pop:'Pop'};
const presets={
  'Jazz Chromatic':['chromatic','bebop','dorian'],
  'Gospel Fusion':['gospel','soul','minor','chromatic'],
  'Gospel Soul Runs':['gospel','soul','blues','minor','chromatic','sync'],
  'Jazz Funk':['soul','mixo','blues','sync'],
  'Progressive Fusion':['fusion','quartal','dorian','sync'],
  'Smooth Pop':['pop','major','soul'],
  'Blues Rock':['rock','blues','minor']
};
const qualities={maj:[0,4,7],maj7:[0,4,7,11],maj9:[0,4,7,11,14],m:[0,3,7],m7:[0,3,7,10],m9:[0,3,7,10,14],m11:[0,3,7,10,14,17],dom:[0,4,7,10],dom9:[0,4,7,10,14],dom13:[0,4,7,10,14,21],domB9:[0,4,7,10,13],domSharp9:[0,4,7,10,15],domSharp11:[0,4,7,10,18],sus:[0,5,7,10],dim:[0,3,6],half:[0,3,6,10],aug:[0,4,8],maj6:[0,4,7,9],m6:[0,3,7,9]};
let notes=[],barsData=[],saved=[],playing=false,playTimer=0,playStart=0,playIndex=0,playGeneration=0,seed=1,generatedBpm=104; 
const mod=(n,m=12)=>(n%m+m)%m;
const name=m=>NOTE[mod(m)]+(Math.floor(m/12)-1);
const localKey='kulikin-bank-lick-favs-v1';
try{const raw=JSON.parse(localStorage.getItem(localKey)||'[]');saved=Array.isArray(raw)?raw.slice(0,20):[]}catch(_){saved=[]}
function status(s){$('lick-status').textContent=s}
function selections(){return [...root.querySelectorAll('[data-tech]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.tech)}
function setTechs(names){root.querySelectorAll('[data-tech]').forEach(b=>{const on=names.includes(b.dataset.tech);b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on))});}
function parseChord(s){const str=s.trim();const m=/^([A-Ga-g])([#b]?)([^/]*)?(?:\/([A-Ga-g])([#b]?))?$/i.exec(str);if(!m)return null;const p=PITCH[(m[1]+m[2]).toUpperCase()];if(p===undefined)return null;const qual=(m[3]||'').replace(/\s/g,'').toLowerCase();let q='maj';if(/m7b5|ø|half|dim7/.test(qual))q='half';else if(/dim|°/.test(qual))q='dim';else if(/aug|\+/.test(qual))q='aug';else if(/sus/.test(qual))q='sus';else if(/maj9|ma9|△9/.test(qual))q='maj9';else if(/maj7|ma7|△7/.test(qual))q='maj7';else if(/^m(?!aj)|^min|^−/.test(qual))q=qual.includes('11')?'m11':qual.includes('9')?'m9':qual.includes('7')?'m7':qual.includes('6')?'m6':'m';else if(/7b9/.test(qual))q='domB9';else if(/7#9/.test(qual))q='domSharp9';else if(/7#11/.test(qual))q='domSharp11';else if(qual.includes('13'))q='dom13';else if(qual.includes('9'))q='dom9';else if(qual.includes('7'))q='dom';else if(qual.includes('6'))q='maj6';return {raw:str,root:p,q,pc:qualities[q].map(n=>mod(p+n)),bassPc:m[4]===undefined?p:PITCH[(m[4]+(m[5]||'')).toUpperCase()]??p};}
// Chord names guide melodic landing notes; no backing track is generated.
const performanceNotes=()=>notes.slice();
const pcIndex=m=>mod(m);
function nearest(pc,around=67){let cand=Array.from({length:5},(_,i)=>pc+12*(i+3)).filter(n=>n>=51&&n<=91);return cand.length?cand.reduce((a,b)=>Math.abs(b-around)<Math.abs(a-around)?b:a):pc+60;}
function scaleFor(ch,tech){const isMinor=/^(m|half|dim)/.test(ch.q);if(tech.has('blues'))return [0,3,5,6,7,10];if(tech.has('minor')&&isMinor)return [0,3,5,7,10];if(tech.has('major')&&!isMinor)return [0,2,4,7,9];if(tech.has('dorian')&&isMinor)return [0,2,3,5,7,9,10];if(tech.has('altered')&&ch.q.startsWith('dom'))return [0,1,3,4,6,8,10];if(tech.has('mixo')&&ch.q.startsWith('dom'))return [0,2,4,5,7,9,10];if(isMinor)return [0,2,3,5,7,9,10];if(ch.q.startsWith('dom'))return [0,2,4,5,7,9,10];return [0,2,4,5,7,9,11];}
const shapes=[
  [0,1,2,4,3,2,1,0], [0,2,4,5,4,2,1,0], [0,1,3,4,3,2,1,2], [0,2,1,3,5,4,2,1],
  [0,4,3,2,1,3,2,0],[0,1,2,3,5,4,3,1],[0,2,4,2,5,3,1,0]
];
const rhythms=[
  [[0,.82],[1,.36],[1.5,.39],[2,.68],[2.8,.32],[3.22,.50],[3.75,.23]],
  [[0,.42],[.52,.45],[1.12,.34],[1.60,.37],[2.2,.65],[3.08,.38],[3.62,.28]],
  [[0,.75],[1,.62],[1.75,.32],[2.25,.36],[2.78,.35],[3.25,.58]],
  [[.32,.48],[.95,.34],[1.36,.46],[1.90,.42],[2.48,.4],[2.95,.33],[3.44,.4]],
  [[0,.66],[.75,.28],[1.25,.27],[1.65,.32],[2.25,.52],[3.05,.68]]
];
const sample=(rng,arr)=>arr[Math.floor(rng()*arr.length)];
function rand(seed){let x=(seed>>>0)||1234567;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
function renderResult(){
 const list=$('lick-result');list.replaceChildren();
 for(let bar=0;bar<barsData.length;bar++){
  const part=barsData[bar], row=document.createElement('div');row.className='lick-bar';
  const head=document.createElement('div');head.innerHTML='<div class="lick-bar-number">BAR '+(bar+1)+'</div><div class="lick-bar-chord"></div><small class="lick-phrase"></small>';
  head.querySelector('.lick-bar-chord').textContent=part.chord;
  head.querySelector('.lick-phrase').textContent=part.phrase||'';row.append(head);
  const tags=document.createElement('div');tags.className='lick-notes';
  for(const n of part.notes){const tag=document.createElement('span');tag.className='lick-one'+(n.flavor==='chromatic'?' chrm':n.flavor==='gospel'?' gosp':'');
    const label=document.createElement('span');label.textContent=name(n.midi);
    const dur=document.createElement('small');dur.textContent=(n.duration/(60/generatedBpm)).toFixed(2)+' kt';
    tag.append(label,dur);tags.append(tag);
  }
  row.append(tags);list.append(row);
 }
}
// Original gospel-jazz exercises: motivic space, call/response, a fast turnaround,
// chord-tone landings and chromatic approach notes. No extracted song phrases.
const coryPatterns=[
 [[.15,.68],[1.12,.42],[1.86,.65],[2.87,.35],[3.43,.42]],
 [[0,.53],[.73,.31],[1.27,.30],[1.85,.49],[2.59,.26],[3.02,.32],[3.55,.31]],
 [[.0,.40],[.57,.34],[1.12,.34],[1.66,.27],[2.11,.28],[2.53,.23],[2.93,.23],[3.32,.24],[3.7,.19]],
 [[0,.28],[.35,.24],[.72,.25],[1.07,.27],[1.46,.23],[1.8,.24],[2.13,.22],[2.45,.24],[2.79,.24],[3.13,.25],[3.48,.27],[3.79,.16]]
];
const phraseNames=['Mulai pelan','Jawab motif','Bangun energi','Run & resolusi'];
function nearestPc(pc,around,lo=55,hi=92){
 let best=null,dist=Infinity;for(let m=lo;m<=hi;m++)if(mod(m)===mod(pc)&&Math.abs(m-around)<dist){best=m;dist=Math.abs(m-around)}
 return best??nearest(pc,around);
}
function leadTone(ch){return ch.pc.includes(mod(ch.root+3))?mod(ch.root+3):ch.pc.includes(mod(ch.root+4))?mod(ch.root+4):ch.pc[0]}
function buildRhythm(rng,ref,styles,stage,level){
 let r;
 if(ref==='cory'||(styles.has('gospel')&&styles.has('soul')))r=coryPatterns[stage].map(v=>v.slice());
 else r=sample(rng,rhythms).map(v=>v.slice());
 if(level==='Pemula')r=r.filter((_,i)=>i%2===0||i===r.length-1);
 else if(level==='Mahir'&&ref!=='cory'&&stage>=2){
  const denser=[];r.forEach(([t,d],i)=>{if(d>.5&&t+.31<3.9){denser.push([t,.22],[t+.29,Math.max(.18,d-.33)]);}else denser.push([t,d]);});r=denser;
 }
 if((styles.has('sync')||styles.has('soul'))&&stage!==0){r=r.map(([t,d],i)=>[Math.min(3.89,t+((i%4===1)?.065:0)),d]);}
 return r.sort((a,b)=>a[0]-b[0]);
}
function make(){
 stop();let chords=$('lick-progression').value.trim().split(/[|,;\n]+/).map(s=>s.trim()).filter(Boolean).slice(0,16);
 if(!chords.length)chords=['Am9','Dm9','G13','Cmaj9'];
 const parsed=chords.map(parseChord);if(parsed.some(x=>!x)){status('Ada chord yang tidak dikenali. Coba: Am9 | Dm7/G | G13 | Cmaj7.');return;}
 const styles=new Set(selections());if(!styles.size){status('Pilih minimal satu karakter lick.');return;}
 const rng=rand(++seed*90199),barCount=Number($('lick-bars').value),bpm=Math.max(45,Math.min(240,Number($('lick-bpm').value)||104));
 generatedBpm=bpm;const beat=60/bpm,reference=$('lick-ref').value,level=$('lick-level').value;
 const out=[],rows=[];let previous=nearest(PITCH[$('lick-start').value.toUpperCase()],64);
 const contour=[0,1,3,2,4,3,2,1,0,2,4,5,6,4,3,2];
 for(let bar=0;bar<barCount;bar++){
  const ch=parsed[bar%parsed.length],next=parsed[(bar+1)%parsed.length],stage=bar%4;
  const scale=scaleFor(ch,styles),rhythm=buildRhythm(rng,reference,styles,stage,level);
  const rowNotes=[];const isMinor=/^(m|half|dim)/.test(ch.q);
  const nextAnchor=leadTone(next);
  for(let i=0;i<rhythm.length;i++){
   const [at,d]=rhythm[i];let midi,flavor='scale';
   const last=i===rhythm.length-1;const strong=i===0||Math.abs(at-Math.round(at))<.09;
   if(bar===0&&i===0){midi=previous;}
   else if(last&&bar<barCount-1&&(styles.has('chromatic')||reference==='cory')){
    const dest=nearestPc(nextAnchor,previous+1);
    midi=dest+(rng()<.5?-1:1);flavor='chromatic';
   }
   else if(i===0){midi=nearestPc(leadTone(ch),previous);}
   else{
    let degree=contour[(i+bar*3)%contour.length];
    if(stage===2&&reference==='cory')degree=Math.min(6,degree+1);
    if(stage===3&&reference==='cory')degree=Math.min(6,Math.floor(i/2)+((i%2)===0?0:1));
    if(styles.has('minor')&&styles.has('major')&&!isMinor&&i%5===2)degree=2;
    const pc=mod(ch.root+scale[degree%scale.length]);
    const directional=(stage>=2&&reference==='cory'&&i<rhythm.length-2)?Math.min(86,previous+2):previous;
    midi=nearestPc(pc,directional);
    if((styles.has('blues')||styles.has('gospel'))&&i>0&&i%5===3&&isMinor){midi=nearestPc(mod(ch.root+6),previous);flavor='gospel';}
    if((styles.has('chromatic')||styles.has('bebop'))&&i>1&&!strong&&i%6===2){midi=Math.min(91,Math.max(55,midi+(rng()<.5?-1:1)));flavor='chromatic';}
   }
   if(last&&(bar+1)%4===0) {midi=nearestPc(leadTone(next),midi);flavor='resolve';}
   // Avoid accidental repeated pitches in rapid runs; let repeats occur only at a distinct motif start.
   if(i>0&&midi===previous&&stage>=2&&flavor==='scale'){
     const direction=stage===3?1:(i%2?1:-1);
     const neighbors=Array.from({length:7},(_,k)=>nearestPc(mod(ch.root+scale[k]),midi+direction*2)).filter(n=>n!==midi&&n>=55&&n<=91);
     if(neighbors.length)midi=neighbors.sort((a,b)=>Math.abs(a-(previous+direction*2))-Math.abs(b-(previous+direction*2)))[0];
   }
   midi=Math.min(91,Math.max(55,midi));
   // A lick is one note at a time. Release before next onset, rather than stacking a block chord.
   let dur=Math.max(.075,Math.min(d*beat,(4-at)*beat));
   if(i<rhythm.length-1)dur=Math.min(dur,Math.max(.065,(rhythm[i+1][0]-at)*beat*.965));
   const n={midi,start:(bar*4+at)*beat,duration:dur,flavor,chord:ch.raw,bar,hand:'right',velocity:Math.round(82+rng()*26)};
   rowNotes.push(n);out.push(n);previous=midi;
  }
  rows.push({chord:ch.raw,notes:rowNotes,phrase:reference==='cory'?phraseNames[stage]:''});
 }
 notes=out;barsData=rows;
 const info=refInfo[reference];$('lick-summary').innerHTML=`<strong>${barCount} bar · ${bpm} BPM · ${notes.length} not melodi</strong><span>${info[0]} · ${[...styles].map(s=>techNames[s]).join(' + ')}</span>`;
 renderResult();renderReference();status('Lick siap. Drum & bass sebagai audio pendamping; MIDI hanya berisi not melodi.');
}
function stop(){
 playGeneration++;if(playTimer)clearInterval(playTimer);
 playTimer=0;playing=false;playIndex=0;
 window.KULIKIN_LICK_AUDIO?.stop();window.KULIKIN_BACKING?.stop();window.KULIKIN_BACKING?.beat(-1);
 $('lick-play').textContent='▶ Dengar lick';
}
function currentBpm(){return Math.max(45,Math.min(240,Number($('lick-bpm').value)||104));}
async function play(){
 if(!notes.length){status('Tekan Buat Lick terlebih dahulu.');return;}
 if(playing){stop();return;}
 const piano=window.KULIKIN_LICK_AUDIO;
 if(!piano){status('Pemutar piano belum terhubung.');return;}
 playing=true;const current=++playGeneration;
 $('lick-play').textContent='Memuat suara…';status('Menyiapkan sampel Grand Piano…');
 try{
   await piano.prepare();
   if(!playing||current!==playGeneration)return;
   const bpm=currentBpm(),scale=generatedBpm/bpm;
   const sorted=performanceNotes().sort((a,b)=>a.start-b.start||a.midi-b.midi);
   if(!sorted.length){stop();status('Belum ada nada untuk diputar.');return;}
   // A single AudioContext clock drives BOTH melody and rhythm. Timers only queue
   // a short window ahead and never determine the exact note-on timestamp.
   playIndex=0;playStart=piano.now()+.28;
   const band=window.KULIKIN_BACKING;
   band?.playLick({rows:barsData,bpm,genre:$('lick-genre').value},playStart);
   const end=Math.max(...sorted.map(n=>(n.start+n.duration)*scale));
   const beatSec=60/bpm;
   $('lick-play').textContent='■ Sedang diputar';
   status($('lick-backing-on').checked?'Melodi piano + drum & bass, sinkron. Grid dan MIDI hanya melodi.':'Melodi piano tanpa iringan.');
   const tick=()=>{
     if(!playing||current!==playGeneration)return;
     const now=piano.now(),cursor=now-playStart;
     while(playIndex<sorted.length&&sorted[playIndex].start*scale<=cursor+.38){
       const n=sorted[playIndex++];
       if(playStart+n.start*scale<now-.08)continue;
       const velocity=.12+Math.min(127,Math.max(40,n.velocity||95))/127*.12;
       piano.play(n.midi,playStart+n.start*scale,Math.max(.085,n.duration*scale),velocity);
     }
     band?.pump?.();
     band?.beat(Math.floor(cursor/beatSec));
     if(cursor>=end+.35){stop();status('Selesai. Tekan Dengar lick untuk mengulang.');}
   };
   tick();playTimer=setInterval(tick,28);
 }catch(e){stop();status('Suara gagal: '+String(e.message||e));}
}
function asMidi(){
 if(!notes.length)return null;
 const bpm=Math.max(45,Math.min(240,Number($('lick-bpm').value)||104));
 const ppq=480,secToTick=t=>Math.max(0,Math.round(t*generatedBpm/60*ppq));
 const vlq=n=>{let a=[n&127];while((n>>=7)>0)a.unshift((n&127)|128);return a};
 const u32=x=>[(x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255];
 const textMeta=(type,text)=>{const enc=[...new TextEncoder().encode(text)];return [255,type,...vlq(enc.length),...enc]};
 function makeTrack(events){events.sort((a,b)=>a.t-b.t||a.order-b.order);let prev=0,bytes=[];
   for(const e of events){bytes.push(...vlq(e.t-prev),...e.d);prev=e.t;}
   bytes.push(0,255,47,0);return [77,84,114,107,...u32(bytes.length),...bytes];
 }
 const mpq=Math.round(60000000/bpm);
 const tempo=makeTrack([{t:0,order:0,d:textMeta(3,'KULIKIN Tempo')},{t:0,order:1,d:[255,81,3,(mpq>>>16)&255,(mpq>>>8)&255,mpq&255]}]);
 function noteTrack(title,noteList,channel){
   const events=[{t:0,order:0,d:textMeta(3,title)},{t:0,order:1,d:[192|channel,0]}];
   for(const n of noteList){const start=secToTick(n.start),end=Math.max(start+1,secToTick(n.start+n.duration));
     events.push({t:start,order:2,d:[144|channel,n.midi,Math.max(1,Math.min(127,n.velocity||95))]});
     events.push({t:end,order:0,d:[128|channel,n.midi,0]});
   }
   return makeTrack(events);
 }
 const tracks=[tempo,noteTrack('Lick - Melody Only',notes,0)];
 return new Uint8Array([77,84,104,100,...u32(6),0,1,0,tracks.length,ppq>>8,ppq&255,...tracks.flat()]);
}
function download(){const midi=asMidi();if(!midi){status('Belum ada lick untuk diunduh.');return;}const name='KULIKIN_Lick_'+$('lick-genre').value+'_'+Date.now()+'.mid';const blob=new Blob([midi],{type:'audio/midi'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('MIDI diunduh. Bisa digunakan di DAW atau KULIKIN.');}
function send(){const midi=asMidi();if(!midi){status('Buat lick dahulu.');return;}const input=$('source-midi');if(!input){status('Input MIDI KULIKIN tidak ditemukan. Gunakan Unduh MIDI.');return;}try{window.KULIKIN_BACKING?.set({rows:barsData,bpm:Number($('lick-bpm').value)||104,genre:$('lick-genre').value});const file=new File([midi],'KULIKIN_Bank_Lick.mid',{type:'audio/midi'}),dt=new DataTransfer();dt.items.add(file);input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));root.ownerDocument.querySelector('.nav-link[data-page="transcribe"]')?.click();setTimeout(()=>root.ownerDocument.querySelector('[data-workflow="roll"]')?.click(),150);status('Lick dikirim ke Transkripsi Lagu → Piano Roll.');}catch(err){status('Browser membatasi impor otomatis. Pakai Unduh MIDI, lalu Impor MIDI di Transkripsi Lagu.');}}
function renderFavs(){const wrap=$('lick-favorites');wrap.innerHTML='';if(!saved.length){wrap.innerHTML='<span class="lick-empty-note">Belum ada lick tersimpan.</span>';return;}saved.forEach((item,i)=>{const row=document.createElement('div');row.className='lick-saved-item';const span=document.createElement('span');span.textContent=item.title;const load=document.createElement('button');load.textContent='Buka';load.onclick=()=>{stop();generatedBpm=item.bpm||currentBpm();$('lick-bpm').value=generatedBpm;notes=(item.notes||[]).map(n=>({...n,hand:'right'}));barsData=(item.rows||[]).map(row=>({...row,notes:(row.notes||[]).map(n=>({...n,hand:'right'}))}));$('lick-summary').textContent=item.title;renderResult();status('Lick favorit dibuka.');};const del=document.createElement('button');del.textContent='Hapus';del.onclick=()=>{saved.splice(i,1);localStorage.setItem(localKey,JSON.stringify(saved));renderFavs()};row.append(span,load,del);wrap.append(row);});}
function favorite(){if(!notes.length){status('Buat lick dulu sebelum menyimpan.');return;}const title=prompt('Nama lick','Lick '+$('lick-genre').value+' '+new Date().toLocaleDateString('id-ID'));if(!title)return;saved.unshift({title:title.slice(0,90),bpm:generatedBpm,notes:notes.map(n=>({...n})),rows:barsData.map(b=>({...b,notes:b.notes.map(n=>({...n})),phrase:b.phrase||''}))});saved=saved.slice(0,20);try{localStorage.setItem(localKey,JSON.stringify(saved));status('Disimpan di browser ini.')}catch(_){status('Penyimpanan penuh atau tidak diizinkan. Silakan unduh MIDI sebagai cadangan.')}renderFavs()}
function init(){root.querySelectorAll('[data-tech]').forEach(b=>b.addEventListener('click',()=>{const next=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(next));b.classList.toggle('is-on',next)}));root.querySelectorAll('[data-lick-preset]').forEach(b=>b.addEventListener('click',()=>{setTechs(presets[b.dataset.lickPreset]);status('Pilihan teknik: '+b.dataset.lickPreset)}));$('lick-ref').onchange=renderReference;$('lick-genre').onchange=e=>{if(e.target.value==='jazz')setTechs(presets['Jazz Chromatic']);if(e.target.value==='rock')setTechs(presets['Blues Rock']);if(e.target.value==='pop')setTechs(presets['Smooth Pop']);if(e.target.value==='progressive')setTechs(presets['Progressive Fusion']);updateReferences();status('Referensi pemain disesuaikan dengan genre '+e.target.options[e.target.selectedIndex].text+'.');};$('lick-make').onclick=make;$('lick-reroll').onclick=make;$('lick-play').onclick=play;$('lick-stop').onclick=stop;$('lick-midi').onclick=download;$('lick-send').onclick=send;$('lick-save').onclick=favorite;setTechs(['chromatic','bebop','dorian']);updateReferences('herbie');renderFavs();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

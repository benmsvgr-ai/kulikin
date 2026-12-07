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
  jordan:['Jordan Rudess','Progressive rock, interval lebar, arpeggio cepat, dan permainan sinkopasi.'],
  none:['Tanpa referensi pemain','Hasil mengikuti pilihan teknik dan progresi chord.']
};
const techNames={chromatic:'Chromatic',bebop:'Bebop',gospel:'Gospel',soul:'Soul / R&B',major:'Mayor Pentatonic',minor:'Minor Pentatonic',blues:'Blues',dorian:'Dorian',mixo:'Mixolydian',altered:'Altered',quartal:'Quartal',fusion:'Fusion',sync:'Syncopation',rock:'Rock',pop:'Pop'};
const presets={
  'Jazz Chromatic':['chromatic','bebop','dorian'],
  'Gospel Fusion':['gospel','soul','minor','chromatic'],
  'Jazz Funk':['soul','mixo','blues','sync'],
  'Progressive Fusion':['fusion','quartal','dorian','sync'],
  'Smooth Pop':['pop','major','soul'],
  'Blues Rock':['rock','blues','minor']
};
const qualities={maj:[0,4,7],maj7:[0,4,7,11],maj9:[0,4,7,11,14],m:[0,3,7],m7:[0,3,7,10],m9:[0,3,7,10,14],m11:[0,3,7,10,14,17],dom:[0,4,7,10],dom9:[0,4,7,10,14],dom13:[0,4,7,10,14,21],domB9:[0,4,7,10,13],domSharp9:[0,4,7,10,15],domSharp11:[0,4,7,10,18],sus:[0,5,7,10],dim:[0,3,6],half:[0,3,6,10],aug:[0,4,8],maj6:[0,4,7,9],m6:[0,3,7,9]};
let notes=[],barsData=[],saved=[],playing=false,playTimer=0,playStart=0,playIndex=0,seed=1;
const mod=(n,m=12)=>(n%m+m)%m;
const name=m=>NOTE[mod(m)]+(Math.floor(m/12)-1);
const localKey='kulikin-bank-lick-favs-v1';
try{const raw=JSON.parse(localStorage.getItem(localKey)||'[]');saved=Array.isArray(raw)?raw.slice(0,20):[]}catch(_){saved=[]}
function status(s){$('lick-status').textContent=s}
function selections(){return [...root.querySelectorAll('[data-tech]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.tech)}
function setTechs(names){root.querySelectorAll('[data-tech]').forEach(b=>{const on=names.includes(b.dataset.tech);b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on))});}
function parseChord(s){const str=s.trim();const m=/^([A-Ga-g])([#b]?)([^/]*)?(?:\/([A-Ga-g])([#b]?))?$/i.exec(str);if(!m)return null;const p=PITCH[(m[1]+m[2]).toUpperCase()];if(p===undefined)return null;const qual=(m[3]||'').replace(/\s/g,'').toLowerCase();let q='maj';if(/m7b5|ø|half|dim7/.test(qual))q='half';else if(/dim|°/.test(qual))q='dim';else if(/aug|\+/.test(qual))q='aug';else if(/sus/.test(qual))q='sus';else if(/maj9|ma9|△9/.test(qual))q='maj9';else if(/maj7|ma7|△7/.test(qual))q='maj7';else if(/^m(?!aj)|^min|^−/.test(qual))q=qual.includes('11')?'m11':qual.includes('9')?'m9':qual.includes('7')?'m7':qual.includes('6')?'m6':'m';else if(/7b9/.test(qual))q='domB9';else if(/7#9/.test(qual))q='domSharp9';else if(/7#11/.test(qual))q='domSharp11';else if(qual.includes('13'))q='dom13';else if(qual.includes('9'))q='dom9';else if(qual.includes('7'))q='dom';else if(qual.includes('6'))q='maj6';return {raw:str,root:p,q,pc:qualities[q].map(n=>mod(p+n))};}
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
function make(){stop();let chords=$('lick-progression').value.trim().split(/[|,;\n]+/).map(s=>s.trim()).filter(Boolean).slice(0,16);if(!chords.length)chords=['Am9','Dm9','G13','Cmaj9'];const parsed=chords.map(parseChord);if(parsed.some(x=>!x)){status('Ada chord yang belum dikenali. Contoh penulisan: Am9 | Dm7/G | G13 | Cmaj7.');return;}
 const styles=new Set(selections());if(!styles.size){status('Pilih minimal satu karakter lick.');return;}
 const rng=rand(++seed*90199),barCount=Number($('lick-bars').value),bpm=Math.max(45,Math.min(240,Number($('lick-bpm').value)||104));const beat=60/bpm,reference=$('lick-ref').value,level=$('lick-level').value;
 const isFast=['oscar','hiromi','chick','jordan'].includes(reference),isGroove=['cory','joe','herbie','mukaiya'].includes(reference);
 let last=nearest(PITCH[$('lick-start').value.toUpperCase()],64),rows=[];const out=[];
 for(let bar=0;bar<barCount;bar++){
  const ch=parsed[bar%parsed.length],next=parsed[(bar+1)%parsed.length];const scale=scaleFor(ch,styles);
  const includeSync=styles.has('sync')||reference==='hiromi';const strong=ch.pc.find(pc=>pc===mod(ch.root+3)||pc===mod(ch.root+4))??ch.pc[0];
  const baseStart=bar===0?last:nearest(strong,last+sample(rng,[-2,0,2]));
  const base=nearest(ch.root+scale[0],baseStart);const pool=scale.map(pc=>mod(ch.root+pc));
  let r=sample(rng,rhythms).map(([at,d])=>[at,d]);if((isGroove||styles.has('soul'))&&rng()<.45)r=r.filter((_,i)=>i!==1);if(styles.has('pop')&&rng()<.6)r=r.filter((_,i)=>i%3!==1);if(includeSync&&rng()<.4)r=r.map(([t,d],i)=>[Math.min(3.75,t+(i%3===1?.125:0)),d]);if(level==='Pemula')r=r.filter((_,i)=>i%2===0);
  if(level==='Mahir'){const dense=[];r.forEach(([t,d],i)=>{if(d>.5 && (i%2===0||rng()<.5) && t+.31<4){dense.push([t,.24],[t+.31,Math.max(.13,d-.34)]);}else dense.push([t,d]);});r=dense;if((styles.has('bebop')||styles.has('fusion'))&&r.length<9)r.push([3.84,.12]);}
  if(styles.has('bebop')||reference==='oscar')r=r.map(([t,d])=>[Math.min(3.86,t+(t%1>.40&&t%1<.80?.08:0)),d]);
  let shape=sample(rng,shapes);if(reference==='mccoy'||styles.has('quartal'))shape=[0,3,1,4,2,5,3,1];
  if(reference==='oscar')shape=[0,1,2,3,4,3,2,0];if(reference==='hiromi'||reference==='jordan'||styles.has('fusion'))shape=[0,4,1,5,3,6,2,4];if(reference==='mukaiya')shape=[0,2,4,3,5,4,2,0];if(reference==='izumi')shape=[0,1,2,4,3,2,1,0];if(reference==='herbie'&&styles.has('quartal'))shape=[0,3,1,4,3,2,1,0];if(reference==='cory'&&styles.has('gospel'))shape=[0,2,4,3,2,1,0,2];
  const thisbar=[];for(let i=0;i<r.length;i++){
   const [at,duration]=r[i];let target=base+Math.floor((shape[i%shape.length]||0)/Math.max(1,scale.length))*12+scale[mod(shape[i%shape.length]||0,scale.length)];
   if(i===0){target=bar===0?last:nearest(strong,baseStart);}
   else{target=nearest(mod(target),last+sample(rng,[-2,-1,0,1,2]));}
   let flavor='scale';
   if(i===r.length-1&&styles.has('chromatic')&&bar<barCount-1){const approach=nearest(next.pc.find(pc=>pc===mod(next.root+3)||pc===mod(next.root+4))??next.pc[0],target);target=approach+(rng()<.5?1:-1);flavor='chromatic';}
   else if(i>0&&(styles.has('chromatic')||styles.has('bebop'))&&rng()<.23){target+=rng()<.5?-1:1;flavor='chromatic';}
   else if(styles.has('gospel')&&i===2&&rng()<.7){target=nearest(mod(ch.root+3),target);flavor='gospel';}
   else if(styles.has('dorian')&&/^(m)/.test(ch.q)&&i===3){target=nearest(mod(ch.root+9),target);}
   if(styles.has('quartal')&&i===3)target=nearest(mod(last+5),target);
   if(styles.has('rock')&&i>1&&rng()<.35)target=nearest(mod(ch.root+7),target);if(styles.has('major')&&styles.has('minor')&&i===4&&rng()<.8)target=nearest(mod(ch.root+4),target);
   target=Math.min(91,Math.max(52,target));
   // Keep harmonic anchors on strong beats unless specifically passing through an approach tone.
   if((Math.abs(at-Math.round(at))<.05)&&(i===0||rng()<.45)&&flavor==='scale'){
    const anchor=sample(rng,ch.pc);if(i===0)target=nearest(mod(target),target);else target=nearest(anchor,target);
   }
   const n={midi:target,start:(bar*4+at)*beat,duration:Math.max(.075,Math.min(duration*beat,(4-at)*beat)),flavor,chord:ch.raw,bar};out.push(n);thisbar.push(n);last=target;
  }
  rows.push({chord:ch.raw,notes:thisbar});
 }
 notes=out;barsData=rows;const nameText=refInfo[reference][0];$('lick-summary').innerHTML=`<strong>${barCount} bar · ${bpm} BPM · ${notes.length} not</strong><span>${nameText} · ${[...styles].map(s=>techNames[s]).join(' + ')}</span>`;
 const list=$('lick-result');list.innerHTML='';for(let i=0;i<rows.length;i++){const row=document.createElement('div');row.className='lick-bar';const ch=document.createElement('div');ch.innerHTML=`<div class="lick-bar-number">BAR ${i+1}</div><div class="lick-bar-chord"></div>`;ch.querySelector('.lick-bar-chord').textContent=rows[i].chord;row.append(ch);const all=document.createElement('div');all.className='lick-notes';for(const n of rows[i].notes){const tag=document.createElement('span');tag.className='lick-one'+(n.flavor==='chromatic'?' chrm':n.flavor==='gospel'?' gosp':'');const top=document.createElement('span');top.textContent=name(n.midi);const bottom=document.createElement('small');bottom.textContent=Number((n.duration/beat).toFixed(2))+' kt';tag.append(top,bottom);all.append(tag);}row.append(all);list.append(row)}
 const info=refInfo[reference];$('lick-ref-info').querySelector('strong').textContent=info[0];$('lick-ref-info').querySelector('p').textContent=info[1];
 status('Lick dibuat. Dengarkan dulu, lalu kirim ke Piano Roll atau unduh MIDI.');
 }
function stop(){if(playTimer)clearInterval(playTimer);playTimer=0;playing=false;$('lick-play').textContent='▶ Dengar lick';}
function play(){if(!notes.length){status('Buat lick terlebih dahulu.');return;}if(playing){stop();return;}if(typeof window.tone!=='function'||typeof window.audioContext!=='function'){status('Mesin piano belum siap. Coba tekan Tes suara di piano atas.');return;}const ctx=window.audioContext();if(!ctx){status('Aktifkan output audio di bagian atas terlebih dahulu.');return;}playing=true;playIndex=0;playStart=ctx.currentTime+.1;$('lick-play').textContent='■ Stop';const sorted=[...notes].sort((a,b)=>a.start-b.start);const maxEnd=Math.max(...sorted.map(x=>x.start+x.duration));playTimer=setInterval(()=>{if(!playing)return;const cur=ctx.currentTime-playStart;while(playIndex<sorted.length&&sorted[playIndex].start<cur+.1){const n=sorted[playIndex++];window.tone(n.midi,playStart+n.start,Math.max(.12,n.duration),.24);if(typeof window.flashKey==='function')setTimeout(()=>window.flashKey(n.midi),Math.max(0,(playStart+n.start-ctx.currentTime)*1000));}if(cur>maxEnd+.28)stop();},35)}
function asMidi(){if(!notes.length)return null;const bpm=Number($('lick-bpm').value)||104,ppq=480,secToTick=t=>Math.max(0,Math.round(t*bpm/60*ppq)),ev=[];ev.push({t:0,p:0,d:[0xFF,0x51,0x03,...((us)=>[(us>>>16)&255,(us>>>8)&255,us&255])(Math.round(60000000/bpm))]});ev.push({t:0,p:0,d:[0xC0,0]});for(const n of notes){let start=secToTick(n.start),end=secToTick(n.start+n.duration);ev.push({t:start,p:1,d:[0x90,n.midi,96]});ev.push({t:Math.max(start+1,end),p:0,d:[0x80,n.midi,0]});}ev.sort((a,b)=>a.t-b.t||a.p-b.p);const vlq=n=>{let a=[n&127];while((n>>=7)>0)a.unshift((n&127)|128);return a};let prev=0,tr=[];for(const e of ev){tr.push(...vlq(e.t-prev),...e.d);prev=e.t}tr.push(0,255,47,0);const u32=x=>[(x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255];return new Uint8Array([77,84,104,100,...u32(6),0,0,0,1,ppq>>8,ppq&255,77,84,114,107,...u32(tr.length),...tr]);}
function download(){const midi=asMidi();if(!midi){status('Belum ada lick untuk diunduh.');return;}const name='KULIKIN_Lick_'+$('lick-genre').value+'_'+Date.now()+'.mid';const blob=new Blob([midi],{type:'audio/midi'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('MIDI diunduh. Bisa digunakan di DAW atau KULIKIN.');}
function send(){const midi=asMidi();if(!midi){status('Buat lick dahulu.');return;}const input=$('source-midi');if(!input){status('Input MIDI KULIKIN tidak ditemukan. Gunakan Unduh MIDI.');return;}try{const file=new File([midi],'KULIKIN_Bank_Lick.mid',{type:'audio/midi'}),dt=new DataTransfer();dt.items.add(file);input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));root.ownerDocument.querySelector('.nav-link[data-page="transcribe"]')?.click();setTimeout(()=>root.ownerDocument.querySelector('[data-workflow="roll"]')?.click(),150);status('Lick dikirim ke Transkripsi Lagu → Piano Roll.');}catch(err){status('Browser membatasi impor otomatis. Pakai Unduh MIDI, lalu Impor MIDI di Transkripsi Lagu.');}}
function renderFavs(){const wrap=$('lick-favorites');wrap.innerHTML='';if(!saved.length){wrap.innerHTML='<span class="lick-empty-note">Belum ada lick tersimpan.</span>';return;}saved.forEach((item,i)=>{const row=document.createElement('div');row.className='lick-saved-item';const span=document.createElement('span');span.textContent=item.title;const load=document.createElement('button');load.textContent='Buka';load.onclick=()=>{stop();notes=item.notes||[];barsData=item.rows||[];$('lick-summary').textContent=item.title;const output=$('lick-result');output.innerHTML='';barsData.forEach((bar,j)=>{const div=document.createElement('div');div.className='lick-bar';const label=document.createElement('b');label.textContent=`${j+1}. ${bar.chord}`;const n=document.createElement('span');n.textContent=(bar.notes||[]).map(x=>name(x.midi)).join(' – ');div.append(label,n);output.append(div)});status('Lick favorit dibuka.');};const del=document.createElement('button');del.textContent='Hapus';del.onclick=()=>{saved.splice(i,1);localStorage.setItem(localKey,JSON.stringify(saved));renderFavs()};row.append(span,load,del);wrap.append(row);});}
function favorite(){if(!notes.length){status('Buat lick dulu sebelum menyimpan.');return;}const title=prompt('Nama lick','Lick '+$('lick-genre').value+' '+new Date().toLocaleDateString('id-ID'));if(!title)return;saved.unshift({title:title.slice(0,90),notes:notes.map(n=>({...n})),rows:barsData.map(b=>({...b,notes:b.notes.map(n=>({...n}))}))});saved=saved.slice(0,20);try{localStorage.setItem(localKey,JSON.stringify(saved));status('Disimpan di browser ini.')}catch(_){status('Penyimpanan penuh atau tidak diizinkan. Silakan unduh MIDI sebagai cadangan.')}renderFavs()}
function init(){root.querySelectorAll('[data-tech]').forEach(b=>b.addEventListener('click',()=>{const next=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(next));b.classList.toggle('is-on',next)}));root.querySelectorAll('[data-lick-preset]').forEach(b=>b.addEventListener('click',()=>{setTechs(presets[b.dataset.lickPreset]);status('Pilihan teknik: '+b.dataset.lickPreset)}));$('lick-ref').onchange=()=>{const inf=refInfo[$('lick-ref').value];$('lick-ref-info').querySelector('strong').textContent=inf[0];$('lick-ref-info').querySelector('p').textContent=inf[1]};$('lick-genre').onchange=e=>{if(e.target.value==='jazz')setTechs(presets['Jazz Chromatic']);if(e.target.value==='rock')setTechs(presets['Blues Rock']);if(e.target.value==='pop')setTechs(presets['Smooth Pop']);if(e.target.value==='progressive')setTechs(presets['Progressive Fusion']);};$('lick-make').onclick=make;$('lick-reroll').onclick=make;$('lick-play').onclick=play;$('lick-stop').onclick=stop;$('lick-midi').onclick=download;$('lick-send').onclick=send;$('lick-save').onclick=favorite;setTechs(['chromatic','bebop','dorian']);renderFavs();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

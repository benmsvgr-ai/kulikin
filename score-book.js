/* KULIKIN — Buku Partitur. Semua pekerjaan tersimpan di browser pengguna. */
(()=>{
'use strict';
const KEY='kulikin.scorebooks.1',NS='http://www.w3.org/2000/svg',NAMES=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const MODES=[{suffix:'maj9',a:[0,2,4,7,11]},{suffix:'m9',a:[0,2,3,7,10]},{suffix:'9',a:[0,2,4,7,10]},{suffix:'maj7',a:[0,4,7,11]},{suffix:'m7',a:[0,3,7,10]},{suffix:'7',a:[0,4,7,10]},{suffix:'m7♭5',a:[0,3,6,10]},{suffix:'dim7',a:[0,3,6,9]},{suffix:'m(maj7)',a:[0,3,7,11]},{suffix:'6',a:[0,4,7,9]},{suffix:'m6',a:[0,3,7,9]},{suffix:'',a:[0,4,7]},{suffix:'m',a:[0,3,7]},{suffix:'dim',a:[0,3,6]},{suffix:'aug',a:[0,4,8]},{suffix:'sus4',a:[0,5,7]},{suffix:'sus2',a:[0,2,7]}];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>((typeof crypto!=='undefined' && crypto.randomUUID)?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));
const pitchLabel=m=>NAMES[((m%12)+12)%12]+(Math.floor(m/12)-1);
const naturalIdx=['C','D','E','F','G','A','B'];
const baseLetter={treble:2,bass:4}; // E4 and G2 (bottom staff lines)
function midiFromStep(clef,step,acc){const octave=clef==='treble'?4:2;const i=baseLetter[clef]+step;const o=octave+Math.floor(i/7),letter=naturalIdx[((i%7)+7)%7];return 12*(o+1)+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[letter])+acc;}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mod=(n,m=12)=>(n%m+m)%m;
function noteName(n){const i=baseLetter[n.clef]+n.step,letter=naturalIdx[((i%7)+7)%7],oct=(n.clef==='treble'?4:2)+Math.floor(i/7),natural=12*(oct+1)+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[letter]),delta=n.midi-natural;return letter+(delta===1?'♯':delta===-1?'♭':delta===0?'':'')+oct;}
const KEY_LABELS={'0':'C mayor / Am','1':'G mayor / Em','2':'D mayor / Bm','3':'A mayor / F♯m','4':'E mayor / C♯m','5':'B mayor / G♯m','-1':'F mayor / Dm','-2':'B♭ mayor / Gm','-3':'E♭ mayor / Cm','-4':'A♭ mayor / Fm'};
const SHARP_ORDER=['F','C','G','D','A','E','B'],FLAT_ORDER=['B','E','A','D','G','C','F'];
function keyAcc(letter,fifths){const n=Number(fifths)||0;return n>0&&SHARP_ORDER.slice(0,n).includes(letter)?1:n<0&&FLAT_ORDER.slice(0,-n).includes(letter)?-1:0;}
function stepLetter(clef,step){return naturalIdx[((baseLetter[clef]+step)%7+7)%7];}
function keySigSvg(fifths,offset,clef){const n=Number(fifths)||0,steps=clef==='treble'?(n>0?[8,5,9,6,3,7,4]:[4,7,3,6,2,5,1]):(n>0?[6,3,7,4,1,5,2]:[2,5,1,4,0,3,6]);const bottom=(clef==='treble'?134:226)+offset;return Array.from({length:Math.abs(n)},(_,i)=>`<text x="${98+i*13}" y="${bottom-steps[i]*6+7}" font-family="Georgia,serif" font-size="26" fill="#28313d">${n>0?'♯':'♭'}</text>`).join('');}
function labelChord(nums){const pcs=[...new Set(nums.map(n=>((n%12)+12)%12))];if(pcs.length<3)return null;const bass=nums.reduce((a,b)=>Math.min(a,b));let best=null;
 for(let root=0;root<12;root++){for(const mode of MODES){const tones=mode.a.map(i=>(root+i)%12),hits=pcs.filter(p=>tones.includes(p)).length,extra=pcs.length-hits,missing=tones.length-hits;if(!pcs.includes(root)||hits<3||extra>1||missing>1)continue;let score=hits*12-missing*14-extra*18+(mode.a.length===4?2:0);if(extra===0&&missing===0)score+=40;if(!best||score>best.score)best={root,mode,score};}}
 if(!best||best.score<22)return null;let name=NAMES[best.root]+best.mode.suffix;const bp=((bass%12)+12)%12;if(bp!==best.root && pcs.includes(bp))name+='/'+NAMES[bp];return name;
}
const freshBar=()=>({id:id(),notes:[],symbols:[]});const freshPage=(index)=>({id:id(),name:'Halaman '+index,bars:[freshBar(),freshBar(),freshBar(),freshBar()]});
let books=[],bookId=null,pageId=null,selected=null,undo=[],timers=[],mode='create';
function load(){try{let b=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(b)?b.filter(x=>x&&typeof x.title==='string'&&Array.isArray(x.pages)):[]}catch{return []}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(books));const el=$('#score-save-state');if(el)el.textContent='Tersimpan otomatis · '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});return true}catch{const el=$('#score-save-state');if(el)el.textContent='Penyimpanan browser penuh. Unduh berkas buku.';return false}}
function book(){return books.find(b=>b.id===bookId)||null}function page(){return book()?.pages.find(p=>p.id===pageId)||null}
function currentMeter(){let x=Number(book()?.meter)||4;return x===3?3:x===3.01?3:4}
function formatMeter(){return book()?.meter===3.01?'6/8':book()?.meter===3?'3/4':'4/4'}
function snapshot(){const b=book();if(!b)return;undo.push(JSON.stringify(b));if(undo.length>30)undo.shift()}
function changed(){const b=book();if(!b)return;b.updatedAt=new Date().toISOString();persist();render();}
function listBooks(){const container=$('#score-book-list');if(!container)return;container.innerHTML='';if(!books.length){const p=document.createElement('p');p.className='score-empty';p.textContent='Belum ada buku. Klik “Buku baru” untuk mulai.';container.append(p);return;}
 for(const b of [...books].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)))){const div=document.createElement('div');div.className='score-book-item';const left=document.createElement('div');left.innerHTML=`<strong>${esc(b.title)}</strong><small>${b.pages.length} halaman · Diubah ${esc(new Date(b.updatedAt||b.createdAt||Date.now()).toLocaleDateString('id-ID'))}</small>`;const controls=document.createElement('div');controls.className='score-book-item-actions';const open=document.createElement('button');open.className='score-btn score-secondary';open.textContent='Buka';open.addEventListener('click',()=>openBook(b.id));const del=document.createElement('button');del.className='score-btn score-danger';del.textContent='Hapus';del.addEventListener('click',()=>{if(!confirm('Hapus buku “'+b.title+'”? Tindakan ini tidak bisa dibatalkan.'))return;books=books.filter(x=>x.id!==b.id);if(bookId===b.id){bookId=null;pageId=null}persist();render();});controls.append(open,del);div.append(left,controls);container.append(div);}}
function openBook(which){const b=books.find(x=>x.id===which);if(!b)return;bookId=b.id;pageId=b.pages[0]?.id||null;selected=null;undo=[];render();setTimeout(()=>$('#score-workspace')?.scrollIntoView({behavior:'smooth',block:'start'}),0)}
function render(){listBooks();const b=book(),workspace=$('#score-workspace');workspace.hidden=!b;if(!b)return;let p=page()||b.pages[0];if(!p){p=freshPage(1);b.pages.push(p);}pageId=p.id;$('#score-current-title').textContent=b.title;
 $('#score-key').value=String(b.keyFifths||0);
 $('#score-meter').value=String(b.meter||4);if(Number(b.meter)===3.01)$('#score-meter').value='3.0e';
 $('#score-pages').innerHTML=b.pages.map((x,i)=>`<button type="button" class="score-page-tab ${x.id===pageId?'is-active':''}" data-score-page="${esc(x.id)}">${i+1}. ${esc(x.name||'Halaman '+(i+1))}</button>`).join('');
 $('#score-delete-note').disabled=!selected;
 const svg=$('#score-score');svg.innerHTML=drawPage(p,b);const count=Math.max(1,Math.ceil(p.bars.length/4));svg.setAttribute('viewBox',`0 0 1130 ${count*300}`);svg.style.aspectRatio=`1130 / ${count*300}`;
 renderChordList(p);if(!selected)$('#score-note-info').textContent='Klik tempat pada paranada untuk menulis not. Klik not untuk memilihnya.';}
const xmlEsc=esc;
function drawPage(p,b){const rows=Math.max(1,Math.ceil(p.bars.length/4)),meter=currentMeter();let result=`<rect width="1130" height="${rows*300}" fill="#fff"/><text x="20" y="19" class="score-clef-label">${xmlEsc(KEY_LABELS[String(b.keyFifths||0)]||KEY_LABELS[0])}</text>`;
 for(let row=0;row<rows;row++){let offset=row*300;result+=`<text x="58" y="${offset+58}" class="score-clef-text" text-anchor="middle">𝄞</text><text x="58" y="${offset+200}" class="score-clef-text" text-anchor="middle">𝄢</text>`;
  for(const startY of [offset+86,offset+178])for(let line=0;line<5;line++)result+=`<line x1="86" x2="1110" y1="${startY+line*12}" y2="${startY+line*12}" stroke="#526172" stroke-width="1.3"/>`;
  result+=`<text x="84" y="${offset+72}" class="score-clef-label">KANAN</text><text x="84" y="${offset+165}" class="score-clef-label">KIRI</text>`;
  result+=keySigSvg(b.keyFifths||0,offset,'treble')+keySigSvg(b.keyFifths||0,offset,'bass');
  if(row===0)result+=`<text x="${146}" y="${offset+111}" class="score-meter-mark">${formatMeter()}</text>`;
  for(let col=0;col<4;col++){const barIndex=row*4+col;if(barIndex>=p.bars.length)break;const bar=p.bars[barIndex],x=184+col*230;
   result+=`<line x1="${x}" x2="${x}" y1="${offset+86}" y2="${offset+226}" stroke="#667080" stroke-width="1"/><text x="${x+9}" y="${offset+68}" class="score-bar-label">${barIndex+1}</text>`;
   for(let step=0;step<=meter*2;step++){let xpos=x+14+(step/(meter*2))*200;result+=`<line x1="${xpos}" x2="${xpos}" y1="${offset+86}" y2="${offset+226}" stroke="#e9eef0" stroke-width=".7" stroke-dasharray="2 6"/>`}
   const groups=new Map();for(const n of bar.notes||[]){if(n.type==='rest')continue;const k=n.beat.toFixed(3);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n.midi);}for(const [beat,nums] of groups){const symbol=(bar.symbols||[]).find(q=>Math.abs(Number(q.beat)-Number(beat))<.001);const chord=symbol?.name||labelChord(nums);if(chord)result+=`<text class="score-chord-label" x="${x+14+Number(beat)/meter*200}" y="${offset+38}">${xmlEsc(chord)}</text>`;}
   for(const n of bar.notes||[])result+=drawNote(n,x,offset,meter,barIndex);
  }
  let end=184+Math.min(4,p.bars.length-row*4)*230;result+=`<line x1="${end}" x2="${end}" y1="${offset+86}" y2="${offset+226}" stroke="#46525c" stroke-width="1.5"/>`;
 }
 return result;
}
function drawNote(n,x,offset,meter,barIndex){const cx=x+14+(Number(n.beat)/meter)*200,dur=Number(n.duration)||1,selectedClass=selected?.id===n.id?' is-selected':'',cid=esc(n.id);if(n.type==='rest'){return `<g data-score-note="${cid}" data-score-bar="${barIndex}" class="score-svg-note${selectedClass}" tabindex="0" role="button" aria-label="Tanda diam, ketukan ${n.beat+1}"><text x="${cx}" y="${offset+130}" font-size="22" fill="#526172">𝄽</text><rect x="${cx-14}" y="${offset+110}" width="25" height="30" fill="transparent"/></g>`;}
 const bottom=n.clef==='treble'?offset+134:offset+226,y=bottom-(n.step||0)*6,acc=n.displayAcc || (n.acc? (n.acc===1?'♯':'♭'):''),st=dur===4?'none':'#343a40';let ledger='';if(n.step<=-2)for(let k=-2;k>=n.step;k-=2){let ly=bottom-k*6;ledger+=`<line x1="${cx-16}" x2="${cx+14}" y1="${ly}" y2="${ly}" stroke="#4a5560"/>`;}if(n.step>=10)for(let k=10;k<=n.step;k+=2){let ly=bottom-k*6;ledger+=`<line x1="${cx-16}" x2="${cx+14}" y1="${ly}" y2="${ly}" stroke="#4a5560"/>`;}
 const stemX=cx+10,stem=dur===4?'':`<line x1="${stemX}" x2="${stemX}" y1="${y-2}" y2="${y-40}" stroke="${st}" stroke-width="2"/>`;const flag=dur===.5?`<path d="M ${stemX} ${y-40} Q ${stemX+20} ${y-25} ${stemX+7} ${y-12}" stroke="${st}" stroke-width="2" fill="none"/>`:'';
 const fill=dur>=2?'#fff':(n.clef==='bass'?'#2693ca':'#bf7940');return `<g data-score-note="${cid}" data-score-bar="${barIndex}" class="score-svg-note${selectedClass}" tabindex="0" role="button" aria-label="${xmlEsc(noteName(n))}, ketukan ${n.beat+1}">${ledger}${acc?`<text x="${cx-23}" y="${y+5}" font-size="19" fill="#4b5563">${acc}</text>`:''}${stem}${flag}<ellipse cx="${cx}" cy="${y}" rx="11" ry="6.6" transform="rotate(-14 ${cx} ${y})" fill="${fill}" stroke="#343a40" stroke-width="1.6"/><rect x="${cx-13}" y="${y-10}" width="26" height="20" fill="transparent"/><title>${xmlEsc(noteName(n))} · ketukan ${n.beat+1}</title></g>`;}
function renderChordList(p){const el=$('#score-chords'),items=[];for(let i=0;i<p.bars.length;i++){const bar=p.bars[i];const starts=[...new Set((bar.notes||[]).filter(n=>n.type!=='rest').map(n=>Number(n.beat)))].sort((a,b)=>a-b);for(const beat of starts){const nums=bar.notes.filter(n=>n.type!=='rest'&&n.beat<=beat+1e-5&&n.beat+n.duration>beat+1e-5).map(n=>n.midi);const name=labelChord(nums);if(name)items.push(`Birama ${i+1} · ketukan ${beat+1}: <b>${esc(name)}</b>`);}}
 el.innerHTML=items.length?items.map(n=>`<span class="score-chord-item">${n}</span>`).join(''):'Belum ada chord. Masukkan minimal tiga nada pada ketukan yang sama.';}
function writeAt(event){const p=page(),b=book();if(!p||!b)return;const clicked=event.target.closest('[data-score-note]');if(clicked){const bar=p.bars[Number(clicked.dataset.scoreBar)],n=bar?.notes.find(x=>x.id===clicked.dataset.scoreNote);if(!n)return;if($('#score-tool').value==='erase'){snapshot();bar.notes=bar.notes.filter(x=>x.id!==n.id);selected=null;changed();return;}selected={id:n.id,barIndex:Number(clicked.dataset.scoreBar)};$('#score-note-info').textContent=`${n.type==='rest'?'Tanda diam':noteName(n)} · birama ${Number(clicked.dataset.scoreBar)+1} · ketukan ${n.beat+1} · durasi ${n.duration} ketuk`;render();return;}
 const r=event.currentTarget.getBoundingClientRect(),vb=event.currentTarget.viewBox.baseVal,x=(event.clientX-r.left)*vb.width/r.width,y=(event.clientY-r.top)*vb.height/r.height;const row=clamp(Math.floor(y/300),0,Math.ceil(p.bars.length/4)-1),localY=y-row*300,col=Math.floor((x-184)/230),i=row*4+col;if(x<184||col<0||col>3||i<0||i>=p.bars.length)return;
 const clef=localY<168?'treble':'bass';if(localY<68||localY>273)return;const duration=Number($('#score-duration').value)||1,beatStep=.5,meter=currentMeter(),barX=184+col*230,raw=(x-barX-14)/200*meter,beat=clamp(Math.round(raw/beatStep)*beatStep,0,meter-.5);const dur=clamp(duration,.5,meter-beat);const tool=$('#score-tool').value;
 if(tool==='erase'){let notes=p.bars[i].notes.filter(n=>n.clef===clef&&Math.abs(n.beat-beat)<.25);if(!notes.length)return;snapshot();let n=notes[0];p.bars[i].notes=p.bars[i].notes.filter(x=>x.id!==n.id);selected=null;changed();return;}
 const rawAcc=$('#score-accidental').value,automatic=rawAcc==='auto',accidental=automatic?keyAcc(stepLetter(clef,clamp(Math.round(((clef==='treble'?134:226)-localY)/6),-7,16)),b.keyFifths):Number(rawAcc)||0,bot=clef==='treble'?134:226,step=clamp(Math.round((bot-localY)/6),-7,16),midi=midiFromStep(clef,step,accidental);if(midi<21||midi>108)return;
 snapshot();const n={id:id(),displayAcc:automatic?'':(accidental===0&&keyAcc(stepLetter(clef,step),b.keyFifths)?'♮':undefined),type:tool==='rest'?'rest':'note',clef,step,acc:automatic?0:accidental,midi,beat,duration:dur};const bar=p.bars[i];if(n.type==='rest')bar.notes=bar.notes.filter(old=>Math.abs(old.beat-beat)>.01||old.clef!==clef);else bar.notes=bar.notes.filter(old=>!(old.type==='rest'&&Math.abs(old.beat-beat)<.01&&old.clef===clef));bar.notes.push(n);selected={id:n.id,barIndex:i};changed();$('#score-note-info').textContent=n.type==='rest'?`Diam pada birama ${i+1}`:`${noteName(n)} · birama ${i+1} · ketukan ${n.beat+1} · ${n.duration} ketuk`;
 if(n.type==='note')window.KULIKIN_SCORE_TONE?.(midi,Math.min(1,dur*.5));}
// Chord directly to vertical staff noteheads, with deliberate spelling of root/third/fifth/seventh.
const CHORD_TONES={
 '':[ [0,0],[4,2],[7,4] ],maj:[[0,0],[4,2],[7,4]],m:[[0,0],[3,2],[7,4]],
 '7':[[0,0],[4,2],[7,4],[10,6]],maj7:[[0,0],[4,2],[7,4],[11,6]],
 m7:[[0,0],[3,2],[7,4],[10,6]],m9:[[0,0],[3,2],[7,4],[10,6],[14,8]],
 maj9:[[0,0],[4,2],[7,4],[11,6],[14,8]],'9':[[0,0],[4,2],[7,4],[10,6],[14,8]],
 '13':[[0,0],[4,2],[7,4],[10,6],[21,12]],m11:[[0,0],[3,2],[7,4],[10,6],[17,10]],
 '6':[[0,0],[4,2],[7,4],[9,5]],m6:[[0,0],[3,2],[7,4],[9,5]],
 dim:[[0,0],[3,2],[6,4]],dim7:[[0,0],[3,2],[6,4],[9,6]],
 aug:[[0,0],[4,2],[8,4]],sus4:[[0,0],[5,3],[7,4]],sus2:[[0,0],[2,1],[7,4]],
 m7b5:[[0,0],[3,2],[6,4],[10,6]],add9:[[0,0],[4,2],[7,4],[14,8]]
};
const NAT_SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function chordAuto(){
 const b=book(),p=page(),status=$('#score-chord-status');if(!b||!p)return;
 const raw=$('#score-chord-symbol').value.trim().replaceAll('♯','#').replaceAll('♭','b');
 const match=/^([A-Ga-g])([#b]?)(maj9|maj7|m7b5|dim7|sus4|sus2|add9|m11|m9|m7|maj|dim|aug|13|9|7|m6|6|m)?(?:\/([A-Ga-g])([#b]?))?$/i.exec(raw);
 if(!match){status.textContent='Coba G, Gm, G#m7, Gmaj9, D7/F#.';return;}
 const quality=(match[3]||'').toLowerCase(),tones=CHORD_TONES[quality];
 if(!tones){status.textContent='Jenis chord belum tersedia.';return;}
 const clef=$('#score-chord-clef').value,barNo=clamp(Math.round(Number($('#score-chord-bar').value)||1),1,40),beat=Number($('#score-chord-beat').value)||0;
 if(beat>=currentMeter()){status.textContent='Ketukan melebihi birama. Pilih ketukan lebih awal.';return;}
 const rootLetter=match[1].toUpperCase(),rootAcc=match[2]==='#'?1:match[2]==='b'?-1:0;
 const baseOct=clef==='treble'?4:3;
 const rootMidi=12*(baseOct+1)+NAT_SEMI[rootLetter]+rootAcc,letterAt=naturalIdx.indexOf(rootLetter);
 const parsed=[];
 for(const [semitones,diatonic] of tones){
  const letterIndex=letterAt+diatonic,letter=naturalIdx[letterIndex%7];
  const oct=baseOct+Math.floor(letterIndex/7);
  const noteMidi=rootMidi+semitones,naturalMidi=12*(oct+1)+NAT_SEMI[letter],acc=noteMidi-naturalMidi;
  const step=letterIndex+7*(baseOct-(clef==='treble'?4:2))-baseLetter[clef];
  if(step<-7||step>16||acc<-2||acc>2){status.textContent='Chord berada di luar jangkauan paranada atau perlu notasi ganda. Coba tangan lain.';return;}
  const signature=keyAcc(letter,b.keyFifths);
  const visible=acc===signature?'':acc===0?'♮':acc===1?'♯':acc===-1?'♭':acc===2?'𝄪':'𝄫';
  parsed.push({id:id(),type:'note',clef,step,acc:0,displayAcc:visible,midi:noteMidi,beat,duration:Math.min(1,currentMeter()-beat)});
 }
 // For slash chords, put the separately voiced bass on the bass staff.
 if(match[4]){
  const bassLetter=match[4].toUpperCase(),bassAcc=match[5]==='#'?1:match[5]==='b'?-1:0;
  const bassMidi=36+NAT_SEMI[bassLetter]+bassAcc; // C2-B2
  const idx=naturalIdx.indexOf(bassLetter)+7*(2-2)-baseLetter.bass;
  if(idx>=-7&&idx<=16){
   const sig=keyAcc(bassLetter,b.keyFifths);
   parsed.push({id:id(),type:'note',clef:'bass',step:idx,acc:0,displayAcc:bassAcc===sig?'':bassAcc===0?'♮':bassAcc===1?'♯':'♭',midi:bassMidi,beat,duration:Math.min(1,currentMeter()-beat)});
  }
 }
 snapshot();while(p.bars.length<barNo)p.bars.push(freshBar());const target=p.bars[barNo-1];
 target.notes=target.notes.filter(n=>!(n.clef===clef&&Math.abs(n.beat-beat)<.001));
 target.notes.push(...parsed);
 target.symbols=(target.symbols||[]).filter(q=>Math.abs(q.beat-beat)>.001);
 target.symbols.push({name:raw,beat});
 selected=null;changed();status.textContent=raw+' · '+parsed.length+' not sudah ditulis di birama '+barNo+'.';
 $('#score-chord-bar').value=String(Math.min(40,barNo));
}
function setTitleModal(renaming){mode=renaming?'rename':'create';$('#score-title-heading').textContent=renaming?'Ubah judul buku':'Buku Partitur Baru';$('#score-title-input').value=renaming?(book()?.title||''):'';$('#score-title-dialog').showModal();$('#score-title-input').focus()}
function saveTitle(){const title=$('#score-title-input').value.trim();if(title.length<2){$('#score-title-input').setCustomValidity('Isi judul minimal 2 karakter');$('#score-title-input').reportValidity();return false;}$('#score-title-input').setCustomValidity('');if(mode==='rename'){snapshot();book().title=title;changed()}else{const b={id:id(),title,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),meter:4,keyFifths:0,pages:[freshPage(1)]};books.push(b);persist();openBook(b.id)}$('#score-title-dialog').close();return true}
function fileDownload(name,data,mime){const blob=new Blob([data],{type:mime}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
function nameFile(t){return String(t||'Partitur').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,70)||'Partitur'}
function importFile(file){if(!file)return;file.text().then(raw=>{let data=JSON.parse(raw),b=data.book||data;if(!b||typeof b.title!=='string'||!Array.isArray(b.pages)||b.pages.length>100)throw Error('Format buku tidak sesuai');const total=b.pages.reduce((sum,p)=>sum+(Array.isArray(p.bars)?p.bars.length:9999),0);if(total>1500)throw Error('Buku terlalu besar');let fresh={id:id(),title:b.title.slice(0,80),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),meter:[3,3.01,4].includes(Number(b.meter))?Number(b.meter):4,keyFifths:clamp(Number(b.keyFifths)||0,-4,5),pages:b.pages.map((p,i)=>({id:id(),name:String(p.name||'Halaman '+(i+1)).slice(0,80),bars:(p.bars||[]).slice(0,80).map(bar=>({id:id(),symbols:(bar.symbols||[]).filter(q=>typeof q.name==='string'&&Number.isFinite(Number(q.beat))).slice(0,50).map(q=>({name:q.name.slice(0,30),beat:clamp(Number(q.beat),0,4)})),notes:(bar.notes||[]).slice(0,2000).filter(n=>Number.isFinite(n.midi)&&Number.isFinite(n.beat)&&Number.isFinite(n.duration)).map(n=>({id:id(),type:n.type==='rest'?'rest':'note',displayAcc:typeof n.displayAcc==='string'?n.displayAcc:'',clef:n.clef==='bass'?'bass':'treble',step:clamp(Number(n.step)||0,-7,16),acc:clamp(Number(n.acc)||0,-1,1),midi:clamp(Number(n.midi),21,108),beat:clamp(Number(n.beat),0,4),duration:clamp(Number(n.duration),.5,4)}))}))}))};if(!fresh.pages.length)fresh.pages.push(freshPage(1));books.push(fresh);persist();openBook(fresh.id);}).catch(e=>alert('Buku tidak dapat dibuka: '+e.message));}
function printBook(){const b=book();if(!b)return;const win=window.open('','_blank');if(!win){alert('Izinkan pop-up untuk mencetak buku.');return;}let pages=b.pages.map((p,i)=>`<section class="print-page"><h2>${esc(b.title)}</h2><p>${esc(p.name||'Halaman '+(i+1))} · ${formatMeter()}</p><svg viewBox="0 0 1130 ${Math.max(1,Math.ceil(p.bars.length/4))*300}" width="100%">${drawPage(p,b)}</svg></section>`).join('');win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(b.title)}</title><style>@page{size:A4 portrait;margin:14mm}body{font-family:Arial,sans-serif;color:#222}.print-page{break-after:page;margin:0 auto}.print-page h2{margin:0;font-size:19px}.print-page p{margin:6px 0 12px;font-size:12px}.print-page svg{max-height:240mm}.score-clef-text{font-family:Georgia;font-size:73px}.score-clef-label,.score-bar-label{font:10px Arial;fill:#777}.score-meter-mark{font:bold 15px Arial}.score-chord-label{font:bold 13px Arial;fill:#202020}.score-svg-note{cursor:default}@media screen{.print-page{max-width:850px;padding:28px;border:1px solid #ddd;margin-bottom:12px}}</style></head><body>${pages}</body></html>`);win.document.close();win.focus();setTimeout(()=>win.print(),450);}
function playPage(){const p=page();if(!p)return;timers.forEach(clearTimeout);timers=[];const tempo=90,sec=60/tempo,meter=currentMeter();let count=0;for(let i=0;i<p.bars.length;i++)for(const n of p.bars[i].notes){if(n.type==='rest')continue;let time=Math.max(0,Math.round((i*meter+n.beat)*sec*1000));if(time>120000)continue;timers.push(setTimeout(()=>window.KULIKIN_SCORE_TONE?.(n.midi,Math.max(.25,n.duration*sec)),time));count++;}$('#score-note-info').textContent=count?'Memainkan '+count+' not · 90 BPM':'Halaman ini belum memiliki not.';}
let scoreFullscreen=false;
function toggleScoreFullscreen(force){const b=book();if(!b)return;scoreFullscreen=typeof force==='boolean'?force:!scoreFullscreen;const root=$('#score-workspace');document.body.classList.toggle('score-focus-lock',scoreFullscreen);$('#score-fullscreen').setAttribute('aria-pressed',String(scoreFullscreen));$('#score-fullscreen').textContent=scoreFullscreen?'↙ Keluar layar penuh':'⛶ Layar penuh';if(scoreFullscreen){$('#score-score-scroll').scrollTop=0;if(!document.fullscreenElement&&root.requestFullscreen)root.requestFullscreen().catch(()=>{});}else if(document.fullscreenElement===root&&document.exitFullscreen){document.exitFullscreen().catch(()=>{});}}
function quickEntry(){const b=book(),p=page();if(!b||!p)return;const input=$('#score-quick-notes').value.trim(),status=$('#score-quick-status'),clef=$('#score-quick-clef').value;
 if(!input){status.textContent='Masukkan not dulu, misalnya C4 E4 G4 | F4+A4+C5.';return;}
 const chunks=input.replaceAll('♯','#').replaceAll('♭','b').split(/(\|)/).filter(x=>x.trim()),meter=currentMeter(),duration=Number($('#score-duration').value)||1;
 let bar=Math.max(0,Math.floor(Number($('#score-quick-bar').value)||1)-1),beat=0,added=0,skipped=[];
 const commands=[];
 for(const chunk of chunks){if(chunk==='|'){if(beat>0){bar++;beat=0;}else{bar++;}continue;}
  const seq=chunk.trim().split(/\s+/).filter(Boolean);
  for(const group of seq){if(beat+duration>meter+.001){bar++;beat=0;}if(bar>=40){skipped.push('Maksimal 40 birama per halaman');break;}
   const pitches=[];
   for(const token of group.split('+')){const m=/^([A-Ga-g])([#b]?)(-?\d)$/.exec(token);if(!m){skipped.push(token);continue;}
     const letter=m[1].toUpperCase(),oct=Number(m[3]),index=naturalIdx.indexOf(letter)+7*(oct-(clef==='treble'?4:2))-baseLetter[clef],step=index;
     if(step< -7||step>16){skipped.push(token);continue;}
     const hasAcc=!!m[2],acc=hasAcc?(m[2]==='#'?1:-1):keyAcc(letter,b.keyFifths),midi=midiFromStep(clef,step,acc);
     if(midi<21||midi>108){skipped.push(token);continue;}
     pitches.push({id:id(),type:'note',clef,step,acc:hasAcc?acc:0,displayAcc:hasAcc&&acc===0?'♮':'',midi,beat,duration:Math.min(duration,meter-beat)});
   }
   if(pitches.length){commands.push({bar,notes:pitches});added+=pitches.length;}beat+=duration;
  }
 }
 if(!added){status.textContent='Tidak ada not valid. Pakai format C4, F#4, Bb3. '+skipped.slice(0,4).join(', ');return;}
 snapshot();for(const c of commands){while(p.bars.length<=c.bar)p.bars.push(freshBar());p.bars[c.bar].notes.push(...c.notes);}
 selected=null;changed();$('#score-quick-bar').value=String(Math.min(40,bar+1));status.textContent=added+' not ditulis otomatis ke '+clef+' · '+(skipped.length?skipped.length+' token dilewati: '+skipped.slice(0,4).join(', '):'semua masuk.');
}
function bind(){const root=$('#score-library');if(!root)return;books=load();render();
 $('#score-fullscreen').addEventListener('click',()=>toggleScoreFullscreen());document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scoreFullscreen)toggleScoreFullscreen(false)});document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&scoreFullscreen)toggleScoreFullscreen(false)});
 $('#score-chord-add').addEventListener('click',chordAuto);$('#score-chord-symbol').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chordAuto();}});$('#score-quick-add').addEventListener('click',quickEntry);$('#score-quick-notes').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();quickEntry();}});
 $('#score-jump-to-book')?.addEventListener('click',()=>root.scrollIntoView({block:'start',behavior:'smooth'}));
 $('#score-create').addEventListener('click',()=>setTitleModal(false));$('#score-rename').addEventListener('click',()=>setTitleModal(true));$('#score-title-cancel').addEventListener('click',()=>$('#score-title-dialog').close());$('#score-title-form').addEventListener('submit',e=>{e.preventDefault();saveTitle()});$('#score-title-input').addEventListener('input',e=>e.target.setCustomValidity(''));
 $('#score-import-file').addEventListener('change',e=>{importFile(e.target.files?.[0]);e.target.value=''});
 $('#score-pages').addEventListener('click',e=>{const target=e.target.closest('[data-score-page]');if(!target)return;pageId=target.dataset.scorePage;selected=null;render()});
 $('#score-page-rename').addEventListener('click',()=>{const p=page();if(!p)return;let next=prompt('Nama halaman',p.name);if(next===null)return;next=next.trim().slice(0,80);if(!next)return;snapshot();p.name=next;changed()});
 $('#score-page-delete').addEventListener('click',()=>{const b=book();if(!b||b.pages.length<=1){alert('Buku harus memiliki minimal satu halaman.');return;}if(!confirm('Hapus halaman ini beserta seluruh notnya?'))return;snapshot();b.pages=b.pages.filter(x=>x.id!==pageId);pageId=b.pages[0].id;selected=null;changed()});
 $('#score-close').addEventListener('click',()=>{if(scoreFullscreen)toggleScoreFullscreen(false);bookId=null;pageId=null;timers.forEach(clearTimeout);timers=[];render()});$('#score-add-page').addEventListener('click',()=>{snapshot();let b=book();let p=freshPage(b.pages.length+1);b.pages.push(p);pageId=p.id;selected=null;changed()});
 $('#score-add-bar').addEventListener('click',()=>{let p=page();if(p.bars.length>=40){alert('Maksimal 40 birama per halaman. Tambah halaman baru.');return;}snapshot();p.bars.push(freshBar());changed()});
 $('#score-remove-bar').addEventListener('click',()=>{let p=page();if(p.bars.length<=1)return;if(!confirm('Hapus birama terakhir pada halaman ini?'))return;snapshot();p.bars.pop();selected=null;changed()});
 $('#score-key').addEventListener('change',e=>{snapshot();book().keyFifths=clamp(Number(e.target.value)||0,-4,5);changed()});
 $('#score-meter').addEventListener('change',e=>{snapshot();book().meter=e.target.value==='3.0e'?3.01:Number(e.target.value);selected=null;changed()});
 $('#score-score').addEventListener('click',writeAt);
 $('#score-delete-note').addEventListener('click',()=>{if(!selected)return;const p=page(),bar=p.bars[selected.barIndex];if(!bar)return;snapshot();bar.notes=bar.notes.filter(n=>n.id!==selected.id);selected=null;changed()});
 $('#score-undo').addEventListener('click',()=>{if(!undo.length)return;const b=book(),previous=JSON.parse(undo.pop()),index=books.findIndex(x=>x.id===b.id);if(index>=0)books[index]=previous;selected=null;persist();render()});
 $('#score-play').addEventListener('click',playPage);
 $('#score-export').addEventListener('click',()=>{const b=book();if(!b)return;fileDownload(nameFile(b.title)+'.kulikin.json',JSON.stringify({format:'kulikin-scorebook',version:1,book:b},null,2),'application/json;charset=utf-8')});
 $('#score-print').addEventListener('click',printBook);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
})();

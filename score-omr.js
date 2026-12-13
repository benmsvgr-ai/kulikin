/* KULIKIN v2.4 — PDF score (local Audiveris OMR) / MusicXML -> MIDI -> existing piano roll. */
(()=>{'use strict';
const $=id=>document.getElementById(id),OMR_URL='http://127.0.0.1:8766';
let currentFile=null,previewURL=null,busy=false;
const textOf=(node)=>node?.textContent?.trim()||'';
const child=(node,tag)=>[...(node?.children||[])].find(x=>x.localName===tag)||null;
const children=(node,tag)=>[...(node?.children||[])].filter(x=>x.localName===tag);
const inText=(node,tag)=>textOf(child(node,tag));
const number=(n,fallback=0)=>{const v=Number(n);return Number.isFinite(v)?v:fallback};
const limited=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const pitchClasses={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const vlq=n=>{n=Math.max(0,Math.round(n));const a=[n&127];while((n=Math.floor(n/128))>0)a.unshift((n&127)|128);return a};
const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
const meta=(type,label)=>{const bytes=Array.from(new TextEncoder().encode(label));return [255,type,...vlq(bytes.length),...bytes]};
function makeTrack(events){events.sort((a,b)=>a.tick-b.tick||a.order-b.order);let prev=0,bytes=[];for(const ev of events){bytes.push(...vlq(ev.tick-prev),...ev.data);prev=ev.tick;}bytes.push(0,255,47,0);return [77,84,114,107,...u32(bytes.length),...bytes];}
function toMidi(xmlString){const xml=new DOMParser().parseFromString(xmlString,'application/xml');const parseError=xml.querySelector('parsererror');if(parseError)throw Error('MusicXML rusak atau tidak dapat dibaca.');const root=xml.documentElement;if(!root||root.localName!=='score-partwise')throw Error('Format partitur harus MusicXML score-partwise.');
 const pList=child(root,'part-list'),partNames=new Map();for(const part of children(pList,'score-part')){const id=part.getAttribute('id');partNames.set(id,inText(part,'part-name')||inText(part,'part-abbreviation')||'Piano');}
 const parts=children(root,'part');if(!parts.length)throw Error('MusicXML tidak memiliki jalur not.');
 const all=[],tempos=[{beat:0,bpm:120}],ppq=480;
 for(const part of parts){let divisions=1,measureStart=0,meterBeats=4,total=0;const notes=[],ties=new Map();
  for(const measure of children(part,'measure')){let pos=0,maxPos=0,previousOnset=0;
   for(const el of [...measure.children]){
    switch(el.localName){
    case 'attributes':{const d=number(inText(el,'divisions'),divisions);if(d>0)divisions=d;const time=child(el,'time');if(time){const beats=number(inText(time,'beats'),4),beatType=number(inText(time,'beat-type'),4);if(beats>0&&beatType>0)meterBeats=beats*4/beatType;}break;}
    case 'backup':pos=Math.max(0,pos-number(inText(el,'duration'))/divisions);break;
    case 'forward':pos+=Math.max(0,number(inText(el,'duration'))/divisions);maxPos=Math.max(maxPos,pos);break;
    case 'direction':{const sound=child(el,'sound'),metronome=child(child(el,'direction-type'),'metronome'),t=number(sound?.getAttribute('tempo')||inText(metronome,'per-minute'));
       if(t>=20&&t<=400)tempos.push({beat:measureStart+pos,bpm:t});break;}
    case 'note':{
     const duration=Math.max(0,number(inText(el,'duration'))/divisions),isChord=!!child(el,'chord'),start=isChord?previousOnset:pos;
     if(!isChord){previousOnset=pos;pos+=duration;maxPos=Math.max(maxPos,pos)}
     const pitch=child(el,'pitch');if(!pitch||child(el,'rest')||child(el,'cue'))break;
     const step=inText(pitch,'step').toUpperCase(),alter=number(inText(pitch,'alter'),0),oct=number(inText(pitch,'octave'),4),pc=pitchClasses[step];
     if(pc===undefined)break;const midi=12*(oct+1)+pc+Math.round(alter);if(midi<21||midi>108)break;
     // Ties across measures and voices should be played as a single sustained note.
     const voice=inText(el,'voice')||'1',staff=inText(el,'staff')||'1',tieKey=[voice,staff,midi].join(':'),tieTypes=children(el,'tie').map(t=>t.getAttribute('type'));
     let note={midi,from:measureStart+start,to:measureStart+start+Math.max(duration,.075),velocity:88};
     if(tieTypes.includes('stop')&&ties.has(tieKey)){note=ties.get(tieKey);note.to=Math.max(note.to,measureStart+start+duration);}else{notes.push(note);total++;}
     if(tieTypes.includes('start'))ties.set(tieKey,note);else ties.delete(tieKey);
     break;}
    default:break;
    }
   }
   const implicit=measure.getAttribute('implicit')==='yes';measureStart+=maxPos>0?Math.max(maxPos,implicit?0:Math.min(meterBeats,maxPos)):meterBeats;
  }
  all.push({name:partNames.get(part.getAttribute('id'))||'Piano',notes});
 }
 // Tempo marks on multiple piano parts are identical; deduplicate by beat.
 tempos.sort((a,b)=>a.beat-b.beat);const tidy=[];for(const t of tempos){if(tidy.length&&Math.abs(tidy.at(-1).beat-t.beat)<1e-6)tidy[tidy.length-1]=t;else tidy.push(t);}
 const tempoTrack=tidy.map((t,i)=>{const micros=Math.round(60000000/t.bpm);return {tick:Math.round(t.beat*ppq),order:i?1:0,data:[255,81,3,(micros>>>16)&255,(micros>>>8)&255,micros&255]}});
 tempoTrack.unshift({tick:0,order:-2,data:meta(3,'KULIKIN MusicXML · Tempo')});
 const tracks=[makeTrack(tempoTrack)];let count=0;
 for(let idx=0;idx<all.length;idx++){const part=all[idx],channel=idx%15+(idx%15>=9?1:0),events=[{tick:0,order:-3,data:meta(3,part.name)},{tick:0,order:-2,data:[0xc0|channel,0]}];
  for(const n of part.notes){const start=Math.max(0,Math.round(n.from*ppq)),end=Math.max(start+1,Math.round(n.to*ppq));events.push({tick:start,order:1,data:[0x90|channel,n.midi,n.velocity]},{tick:end,order:0,data:[0x80|channel,n.midi,0]});count++;}
  tracks.push(makeTrack(events));
 }
 if(!count)throw Error('Tidak ditemukan not musik yang dapat dijadikan piano roll. Periksa hasil pembacaan partitur.');
 const bytes=new Uint8Array([77,84,104,100,...u32(6),0,1,(tracks.length>>8)&255,tracks.length&255,ppq>>8,ppq&255,...tracks.flat()]);
 return {bytes,count,parts:all.length,tempos:tidy.length,bpm:tidy[0]?.bpm||120};
}
function setStatus(text){const el=$('score-omr-state');if(el)el.textContent=text;}
function setBusy(v){busy=v;const b=$('score-omr-convert');if(b)b.disabled=v||!currentFile;}
function loadJSZip(){if(window.JSZip)return Promise.resolve(window.JSZip);return new Promise((res,rej)=>{const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';script.onload=()=>window.JSZip?res(window.JSZip):rej(Error('Pembaca berkas MXL tidak tersedia.'));script.onerror=()=>rej(Error('Tidak bisa mengunduh pembaca MXL. Pastikan koneksi internet aktif.'));document.head.append(script)});}
async function asMusicXml(file){const lower=file.name.toLowerCase();if(lower.endsWith('.xml')||lower.endsWith('.musicxml'))return file.text();if(lower.endsWith('.mxl')){const JSZip=await loadJSZip(),zip=await JSZip.loadAsync(await file.arrayBuffer());
 let path=null;const container=zip.file('META-INF/container.xml');if(container){const doc=new DOMParser().parseFromString(await container.async('text'),'application/xml');path=doc.querySelector('rootfile')?.getAttribute('full-path');}
 const entry=(path&&zip.file(path))||Object.values(zip.files).find(x=>/\.xml$/i.test(x.name)&&!x.name.startsWith('META-INF/')&&!x.dir);if(!entry)throw Error('Berkas MXL tidak berisi partitur MusicXML.');return entry.async('text');}
 throw Error('Pilih file PDF, MusicXML, XML, atau MXL.');}
async function convertPdf(file){setStatus('Memeriksa mesin OMR di komputer…');const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9*60*1000);
 try{let resp;try{resp=await fetch(OMR_URL+'/health',{signal:ctrl.signal,cache:'no-store'});}catch{throw Error('Mesin pembaca PDF belum aktif di 127.0.0.1:8766. Jalankan MULAI_OMR_WINDOWS.bat dan pastikan Audiveris terpasang.');}
  if(!resp.ok)throw Error('Mesin OMR belum dapat dihubungi.');const health=await resp.json();if(!health.ready)throw Error(health.message||'Audiveris belum ditemukan. Ikuti petunjuk pembaca PDF di bawah.');
  setStatus('Membaca not PDF secara lokal dengan Audiveris… PDF panjang atau not padat bisa memerlukan pemrosesan lebih lama.');
  const response=await fetch(OMR_URL+'/omr',{method:'POST',headers:{'Content-Type':'application/pdf','X-Score-Name':encodeURIComponent(file.name)},body:file,signal:ctrl.signal});
  let output;try{output=await response.json();}catch{throw Error('Mesin tidak mengembalikan hasil partitur yang terbaca.');}
  if(!response.ok||!output.ok||!output.musicxml)throw Error(output.error||'PDF belum berhasil dikenali.');return output.musicxml;
 }catch(err){if(err.name==='AbortError')throw Error('Proses OMR melewati batas waktu. Coba file PDF yang lebih pendek atau jalankan Audiveris untuk memeriksa error.');throw err;}finally{clearTimeout(timer);}
}
function sendMidi(result,sourceName){const el=$('source-midi');if(!el)throw Error('Input MIDI Transkripsi Lagu tidak ditemukan.');
 const clean=(sourceName.replace(/\.[^.]+$/,'').replace(/[^\w\- ]/g,'_').slice(0,45)||'Partitur');
 const file=new File([result.bytes],clean+'-dari-partitur.mid',{type:'audio/midi'});const transfer=new DataTransfer();transfer.items.add(file);el.files=transfer.files;el.dispatchEvent(new Event('change',{bubbles:true}));
 const nav=document.querySelector('.nav-link[data-page="transcribe"]');nav?.click();setTimeout(()=>document.querySelector('[data-workflow="roll"]')?.click(),120);
 return clean;}
async function run(){if(!currentFile||busy)return;setBusy(true);try{const file=currentFile,isPdf=/\.pdf$/i.test(file.name);setStatus('Membaca berkas '+file.name+'…');const xml=isPdf?await convertPdf(file):await asMusicXml(file);
 const result=toMidi(xml);sendMidi(result,file.name);setStatus('Selesai: '+result.count+' not dari '+result.parts+' jalur masuk ke piano roll ('+result.bpm+' BPM awal). Cek kembali ritme, kres/mol, triplet, dan pengulangan, terutama untuk PDF.');
 }catch(e){setStatus('Belum berhasil: '+(e.message||e));}finally{setBusy(false)}}
function selectFile(file){if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}currentFile=file&&/\.(pdf|xml|musicxml|mxl)$/i.test(file.name)?file:null;
 const pdf=!!currentFile&&/\.pdf$/i.test(currentFile.name);$('score-omr-convert').disabled=!currentFile;
 $('score-omr-preview-toggle').disabled=!pdf;$('score-omr-preview').hidden=true;const frame=$('score-omr-frame');if(frame)frame.src='about:blank';if(pdf){previewURL=URL.createObjectURL(file);frame.src=previewURL+'#view=FitH&page=1';}
 setStatus(currentFile?file.name+' · '+(file.size/1024).toFixed(0)+' KB · '+(pdf?'PDF: perlu mesin OMR Windows':'MusicXML: siap dibaca langsung'):'Berkas tidak sesuai. Pilih PDF, MXL, XML, atau MusicXML.');}
function init(){const input=$('score-omr-file');if(!input)return;input.addEventListener('change',e=>{selectFile(e.target.files?.[0]);});$('score-omr-convert').addEventListener('click',run);
 $('score-omr-preview-toggle').addEventListener('click',()=>{if(!currentFile||!/\.pdf$/i.test(currentFile.name))return;const preview=$('score-omr-preview');preview.hidden=!preview.hidden;$('score-omr-preview-toggle').textContent=preview.hidden?'Lihat PDF':'Tutup pratinjau';});
 $('score-omr-engine-help').addEventListener('click',()=>{$('score-omr-help').hidden=!$('score-omr-help').hidden;});
 window.addEventListener('beforeunload',()=>{if(previewURL)URL.revokeObjectURL(previewURL);});}
window.KULIKIN_MUSICXML={toMidi};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

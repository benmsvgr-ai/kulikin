/* KULIKIN 1.8 — urutan penggunaan YouTube → audio → MIDI → piano roll. */
(()=>{
 'use strict';
 const id=n=>document.getElementById(n);
 const guideId='youtube-guide';
 let requestedResult=false;
 let lastSource='';
 let queued=false;
 const states=[
  {title:'Langkah 1 · Buka video',detail:'Tempel link YouTube di kolom tautan lalu klik Buka.',button:'Ke kolom link',target:'source-link'},
  {title:'Langkah 2 · Rekam tab ini',detail:'Klik Rekam Video Ini. Di Chrome pilih Tab ini (This Tab) dan aktifkan Bagikan audio tab.',button:'Ke tombol Rekam',target:'capture-start'},
  {title:'Langkah 3 · Putar dan selesaikan rekaman',detail:'Putar video YouTube di atas. Setelah bagian yang diinginkan selesai, klik Selesai Rekam.',button:'Ke tombol Selesai Rekam',target:'capture-stop'},
  {title:'Langkah 4 · Ubah audio jadi MIDI',detail:'Audio sudah tersedia. Pastikan metode analisis sesuai, lalu klik Analisis Audio → MIDI.',button:'Ke tombol Analisis',target:'analyze-audio'},
  {title:'Langkah 5 · Lihat piano roll',detail:'Not sudah tersedia. Putar, periksa, edit, atau unduh hasil MIDI di Piano Roll.',button:'Buka Piano Roll',target:'roll'}
 ];
 function isRecording(){return Boolean(id('capture-stop')&&!id('capture-stop').disabled);}
 function videoIsOpen(){return Boolean(id('video-container')&&!id('video-container').hidden&&id('video-container').children.length);}
 function hasNotes(){return /^\s*[1-9]\d*\s+nada\b/i.test(id('roll-info')?.textContent||'');}
 function sourceKind(){return (id('active-source-kind')?.textContent||'').toUpperCase();}
 function sourceName(){return (id('active-source-name')?.textContent||'').trim();}
 function audioReady(){return sourceKind().includes('AUDIO')||sourceKind().includes('REKAMAN TAB')||Boolean(id('analyze-audio')&&!id('analyze-audio').disabled&&sourceName()&&!sourceName().includes('Belum ada'))}
 function midiReady(){return sourceKind().includes('MIDI')&&hasNotes();}
 function analyzed(){
  const msg=id('analysis-message')?.textContent||'';
  return hasNotes() && (requestedResult && (/\bnada\b/i.test(msg)) && !/gagal|memeriksa bagian|membaca nada|menghubungi|memproses|menganalisis/i.test(msg));
 }
 function state(){
  const message=id('analysis-message')?.textContent||'';
  const recordStatus=id('capture-status')?.textContent||'';
  if(midiReady()||analyzed())return {step:4};
  if(isRecording())return {step:2};
  if(audioReady()){
   if(/\b(?:tidak menemukan nada|0 nada|gagal|error)\b/i.test(message))return {step:3,warning:'Analisis belum menghasilkan not yang bisa dipakai. Coba stem piano yang lebih bersih atau impor MIDI.'};
   if(requestedResult&&id('analyze-audio')?.disabled)return {step:3,processing:true};
   return {step:3};
  }
  if(/merekam|menyelesaikan rekaman/i.test(recordStatus)&&!audioReady())return {step:2};
  if(videoIsOpen())return {step:1};
  return {step:0};
 }
 function draw(){
  queued=false;
  if(!id(guideId))return;
  const x=state(),index=x.step;
  id('youtube-guide-steps')?.querySelectorAll('[data-guide-step]').forEach((li,i)=>{
   li.classList.toggle('is-current',i===index);
   li.classList.toggle('is-done',i<index);
   if(i===index)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
  });
  const data=states[index];
  const t=id('guide-status-title'),d=id('guide-status-detail'),b=id('guide-next-button');
  if(t)t.textContent=x.processing?'Sedang membaca audio…':data.title;
  if(d)d.textContent=x.warning|| (x.processing?'Biarkan proses selesai. Hasilnya masuk ke Piano Roll setelah not terbaca.':data.detail);
  if(b){b.textContent=data.button;b.dataset.target=data.target;}
 }
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(draw);}
 function go(target){
  if(target==='roll'){
   const tab=document.querySelector('#transcribe-workflow [data-workflow="roll"]');
   if(tab)tab.click();
   id('transcribe-workflow')?.scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  const el=id(target);if(!el)return;
  el.scrollIntoView({behavior:'smooth',block:'center'});
  if(target==='source-link')el.focus({preventScroll:true});
  else if(target==='analyze-audio'){
   // Keep browser user activation under the main application's existing Analyze button.
   id('analysis-mode')?.focus({preventScroll:true});
  }
 }
 function setExpanded(expanded){
  const body=id('youtube-guide-body'),btn=id('guide-toggle'),parent=id(guideId);if(!body||!btn)return;
  body.hidden=!expanded;parent?.classList.toggle('is-collapsed',!expanded);
  btn.setAttribute('aria-expanded',String(expanded));btn.textContent=expanded?'Sembunyikan':'Tampilkan';
 }
 function init(){
  if(!id(guideId))return;
  id('guide-toggle')?.addEventListener('click',()=>setExpanded(id('youtube-guide-body').hidden));
  id('guide-next-button')?.addEventListener('click',()=>go(id('guide-next-button').dataset.target));
  id('guide-help-open')?.addEventListener('click',()=>{
   document.querySelector('#transcribe-workflow [data-workflow="source"]')?.click();
   setExpanded(true);
   id(guideId)?.scrollIntoView({behavior:'smooth',block:'start'});
  });
  // Watch actual app states rather than treating clicks as successful recordings.
  ['video-container','capture-start','capture-stop','capture-status','analysis-message','analyze-audio','roll-info','active-source-name','active-source-kind'].forEach(name=>{
   const el=id(name);if(!el)return;
   new MutationObserver(schedule).observe(el,{attributes:true,childList:true,characterData:true,subtree:true,attributeFilter:undefined});
  });
  id('source-link')?.addEventListener('input',schedule);
  id('open-source')?.addEventListener('click',()=>{requestedResult=false;schedule();});
  id('source-audio')?.addEventListener('change',()=>{requestedResult=false;lastSource=id('source-audio')?.files?.[0]?.name||'';schedule();});
  id('source-midi')?.addEventListener('change',()=>{requestedResult=false;lastSource=id('source-midi')?.files?.[0]?.name||'';schedule();});
  id('capture-start')?.addEventListener('click',schedule);
  id('capture-stop')?.addEventListener('click',schedule);
  id('analyze-audio')?.addEventListener('click',()=>{requestedResult=true;schedule();});
  setExpanded(true);draw();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* KULIKIN v1.9.1 – Piano Roll label and source navigation fix. */
(function(){
 'use strict';
 const $=s=>document.querySelector(s);
 let lastFile={name:'',kind:''},oldScrollY=0;
 function source(name,kind){
   const clean=String(name||'').trim().slice(0,160);
   if(!clean)return;
   lastFile={name:clean,kind:String(kind||'SUMBER')};
   const label=$('#active-source-name'),kindLabel=$('#active-source-kind'),roll=$('#roll-active-source');
   if(label)label.textContent=clean;
   if(kindLabel)kindLabel.textContent=lastFile.kind+' · berhasil dipilih';
   if(roll)roll.textContent=clean;
   $('#active-source-banner')?.classList.add('has-source');
   $('.roll-source-strip')?.classList.add('has-source');
 }
 window.KulikinUI={source};
 function refreshSize(){
   if(typeof resizeFallCanvas==='function')requestAnimationFrame(()=>requestAnimationFrame(resizeFallCanvas));
   window.KULIKIN_PIANO_GAME?.resize?.();
 }
 function toggleFullscreen(force){
   const panel=$('.roll-panel'),btn=$('#roll-toggle-fullscreen');if(!panel||!btn)return;
   const active=document.body.classList.contains('roll-fullscreen');const next=typeof force==='boolean'?force:!active;
   if(next===active)return;
   if(next){
     oldScrollY=window.scrollY;document.body.classList.add('roll-fullscreen');
     const controls=$('.fall-controls'),quick=$('#roll-fullscreen-quick-actions');
     if(controls&&quick&&!panel.classList.contains('piano-game-active')){
       for(const id of ['roll-play','roll-stop','roll-toggle-fullscreen']){const el=$('#'+id);if(el)quick.append(el);}
     }
     panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
     if(!document.fullscreenElement && panel.requestFullscreen)panel.requestFullscreen().catch(()=>{});
   }else{
     const actions=$('#roll-live-actions');if(actions){for(const id of ['roll-play','roll-stop','roll-toggle-fullscreen']){const el=$('#'+id);if(el)actions.append(el);}}
     document.body.classList.remove('roll-fullscreen');panel.removeAttribute('role');panel.removeAttribute('aria-modal');
     if(document.fullscreenElement===panel&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
     requestAnimationFrame(()=>window.scrollTo({top:oldScrollY,behavior:'instant'}));
   }
   for(const button of [btn,$('#piano-game-fullscreen')]){
     if(!button)continue;
     button.textContent=next?'✕ Tutup layar penuh':'⛶ Layar penuh';
     button.setAttribute('aria-pressed',String(next));
     button.setAttribute('aria-label',next?'Tutup layar penuh':'Tampilkan latihan layar penuh');
   }
   refreshSize();
 }
 function init(){
   // Keep the simple menu name. Falling notes are a visual mode, not the title.
   const rollHeading=$('.roll-panel .section-heading h2');
   if(rollHeading)rollHeading.textContent='Piano Roll';
   const actions=$('#roll-live-actions');if(!actions)return;
   for(const id of ['roll-stop','roll-play']){const btn=$('#'+id);if(btn)actions.insertBefore(btn,actions.firstElementChild);}
   // Guard against mode switching/fullscreen returning the Play control into a hidden toolbar.
   const ensurePlay=()=>{
     if(document.body.classList.contains('roll-fullscreen')&&!$('.roll-panel')?.classList.contains('piano-game-active')){
       const quick=$('#roll-fullscreen-quick-actions');const play=$('#roll-play');if(quick&&play&&play.parentElement!==quick)quick.prepend(play);
     }else if(!document.body.classList.contains('roll-fullscreen')){
       const play=$('#roll-play'),stop=$('#roll-stop');if(play&&play.parentElement!==actions)actions.prepend(play);
       if(stop&&stop.parentElement!==actions)actions.insertBefore(stop,$('#roll-toggle-fullscreen'));
     }
     const play=$('#roll-play');if(play){if(!play.textContent.trim())play.textContent='▶ Putar';play.setAttribute('aria-label','Putar atau jeda Piano Roll');}
   };
   ensurePlay();
   const rollPanel=$('.roll-panel');if(rollPanel){const observer=new MutationObserver(()=>requestAnimationFrame(ensurePlay));observer.observe(rollPanel,{attributes:true,attributeFilter:['class']});}
   // The original play/stop handlers remain attached because the same DOM nodes are moved.
   const quick=document.createElement('div');quick.id='roll-fullscreen-quick-actions';
   $('.roll-panel .fall-controls')?.append(quick);
   // Back to source: openTranscribeTab lives inside app.js's closure, not on window.
   // Use the existing workflow button instead so the original app handles state.
   const back=$('#roll-back-source');
   if(back)back.addEventListener('click',()=>{
     if(document.body.classList.contains('roll-fullscreen'))toggleFullscreen(false);
     const sourceTab=$('#transcribe-workflow [data-workflow="source"]');
     if(!sourceTab)return;
     sourceTab.click();
     requestAnimationFrame(()=>{
       const sourcePane=$('#page-transcribe [data-workflow-pane="source"]');
       (sourcePane||sourceTab).scrollIntoView({behavior:'smooth',block:'start'});
     });
   });
   for(const selector of ['#roll-toggle-fullscreen','#piano-game-fullscreen']){
     const full=$(selector);if(full)full.addEventListener('click',()=>toggleFullscreen());
   }
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('roll-fullscreen')){e.preventDefault();toggleFullscreen(false);}});
   document.addEventListener('fullscreenchange',()=>{
     if(!document.fullscreenElement&&document.body.classList.contains('roll-fullscreen'))toggleFullscreen(false);
     refreshSize();
   });
   window.addEventListener('resize',()=>{if(document.body.classList.contains('roll-fullscreen'))refreshSize()},{passive:true});
   // For same-tab and local audio where metadata arrived before initialization.
   const audio=$('#source-audio'),midi=$('#source-midi');
   for(const [el,kind] of [[audio,'AUDIO'],[midi,'MIDI']])if(el)el.addEventListener('change',()=>{if(el.files?.[0])source(el.files[0].name,kind);});
   const status=$('#instrument-hint');if(status&&$('#instrument-focus')?.value==='all'){
     status.textContent='Semua instrumen: tampilkan seluruh jalur MIDI. Untuk audio campuran, hasil analisis tetap perlu diperiksa.';
   }
   // If the user loads a prior file in the same session, never show a misleading success state until selected.
   refreshSize();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

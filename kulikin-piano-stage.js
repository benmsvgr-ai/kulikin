/* KULIKIN v2.9.10 – performance-stage layout (no sound / MIDI code changes). */
(()=>{
 'use strict';
 const $=(s,root=document)=>root.querySelector(s);
 function ready(){
  const dock=$('.piano-dock'),piano=$('#piano');
  if(dock&&piano&&!$('.kulikin-grand-stage',dock)){
   const range=$('.piano-range-row',dock),legend=$('.piano-legend',dock);
   const stage=document.createElement('div');stage.className='kulikin-grand-stage';
   const scene=document.createElement('div');scene.className='kulikin-stage-scene';scene.setAttribute('aria-hidden','true');
   scene.innerHTML='<span class="kulikin-stage-brand">KULIKIN</span><span class="kulikin-stage-prompt">MAIN LANGSUNG · USB MIDI</span>';
   piano.parentNode.insertBefore(stage,range||piano);
   stage.append(scene);
   if(range)stage.append(range);
   stage.append(piano);if(legend)stage.append(legend);
   const actions=$('.studio-piano-actions',dock);
   if(actions){
    const toolbar=document.createElement('div');toolbar.className='kulikin-stage-toolbar';
    stage.insertAdjacentElement('afterend',toolbar);toolbar.append(actions);
    const expand=document.createElement('button');expand.id='kulikin-studio-fullscreen';expand.type='button';expand.className='outline-btn small';expand.textContent='⛶ Layar penuh';expand.setAttribute('aria-label','Buka piano layar penuh');
    actions.append(expand);
    const update=()=>{
     const opened=document.fullscreenElement===dock||dock.classList.contains('kulikin-studio-fallback');
     expand.textContent=opened?'✕ Tutup layar penuh':'⛶ Layar penuh';
     expand.setAttribute('aria-pressed',String(opened));
     expand.setAttribute('aria-label',opened?'Tutup piano layar penuh':'Buka piano layar penuh');
    };
    expand.addEventListener('click',async()=>{
     if(document.fullscreenElement===dock){await document.exitFullscreen().catch(()=>{});return;}
     if(dock.classList.contains('kulikin-studio-fallback')){dock.classList.remove('kulikin-studio-fallback');update();return;}
     try{if(dock.requestFullscreen)await dock.requestFullscreen();else throw Error('unavailable');}
     catch{dock.classList.add('kulikin-studio-fallback');update();}
    });
    document.addEventListener('fullscreenchange',update);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dock.classList.contains('kulikin-studio-fallback')){dock.classList.remove('kulikin-studio-fallback');update();}});
   }
  }
  const gameControls=$('.piano-game-controls'),panel=$('#piano-game-panel');
  if(gameControls&&panel&&!$('#kulikin-game-settings')){
   const settings=document.createElement('button');settings.id='kulikin-game-settings';settings.type='button';settings.className='outline-btn small';settings.textContent='⚙ Pengaturan';settings.setAttribute('aria-expanded','false');
   gameControls.append(settings);
   settings.addEventListener('click',()=>{
    const show=panel.classList.toggle('kulikin-show-extras');
    settings.textContent=show?'⚙ Tutup pengaturan':'⚙ Pengaturan';
    settings.setAttribute('aria-expanded',String(show));
    window.KULIKIN_PIANO_GAME?.resize?.();
   });
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();

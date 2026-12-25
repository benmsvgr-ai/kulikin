/* KULIKIN v2.9.12 — a single studio dock, non-modal drawers, and lightweight
 * ambient styling. Existing audio/MIDI/recording controls are MOVED, not copied.
 * No changes to audio scheduling or MIDI note handlers here. */
(()=>{'use strict';
 const $=(sel,root=document)=>root.querySelector(sel);
 const el=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text)n.textContent=text;return n;};
 function ready(){
  const dock=$('.piano-dock'),toolbar=$('.kulikin-stage-toolbar'),actions=$('.studio-piano-actions',toolbar||document),scene=$('.kulikin-stage-scene');
  if(!dock||!toolbar||!actions||!scene||$('#kulikin-dock-recorder'))return;
  dock.classList.add('kulikin-compact-studio');

  // The moving haze is decorative only. Hardware MIDI events never draw it.
  for(const side of ['left','right']){
   const haze=el('div','kulikin-stage-haze haze-'+side);
   haze.setAttribute('aria-hidden','true');scene.insertBefore(haze,scene.firstChild);
  }
  const keyElements=$$('#piano [data-midi]');
  for(const key of keyElements){const m=Number(key.dataset.midi);if(Number.isFinite(m))key.classList.add(m<60?'kulikin-key-left':'kulikin-key-right');}
  const fxBtn=$('#kulikin-fx-toggle');
  const syncFx=()=>dock.classList.toggle('kulikin-effects-off',fxBtn?.getAttribute('aria-pressed')==='false');
  if(fxBtn){syncFx();new MutationObserver(syncFx).observe(fxBtn,{attributes:true,attributeFilter:['aria-pressed']});}

  const left=el('div','kulikin-dock-section kulikin-dock-left');
  const middle=el('div','kulikin-dock-section kulikin-dock-center');
  const right=el('div','kulikin-dock-section kulikin-dock-right');
  const recordOpen=el('button','kulikin-dock-button kulikin-dock-record','● Rekam');
  recordOpen.type='button';recordOpen.id='kulikin-dock-recorder';recordOpen.setAttribute('aria-expanded','false');
  recordOpen.setAttribute('aria-controls','kulikin-recorder-drawer');
  const soundOpen=el('button','kulikin-dock-button kulikin-dock-sound','♫ Suara');
  soundOpen.type='button';soundOpen.id='kulikin-dock-sound';soundOpen.setAttribute('aria-expanded','false');soundOpen.setAttribute('aria-controls','kulikin-sound-popover');
  const liveStatus=el('span','kulikin-dock-mini-status','Grand Piano');liveStatus.title='Concert Grand Piano';
  const midiButton=$('#midi-connect'),testButton=$('#audio-test'),tempoButton=$('#kulikin-tempo-toggle'),metroButton=$('#kulikin-metro-toggle'),options=$('.studio-piano-options',actions),sidebar=$('#sidebar-toggle'),fullButton=$('#kulikin-studio-fullscreen'),pill=$('.audio-pill',actions);
  const append=(box,node)=>{if(node)box.append(node);};
  append(left,midiButton);left.append(recordOpen);append(left,testButton);
  append(middle,tempoButton);append(middle,metroButton);append(middle,fxBtn);
  right.append(soundOpen);append(right,options);append(right,fullButton);append(right,sidebar);
  if(pill){pill.classList.add('kulikin-hide-status');right.append(pill);}
  actions.replaceChildren(left,middle,right);
  if(options){const summary=$('summary',options);if(summary)summary.innerHTML='Tampilan <span aria-hidden="true">⌄</span>';}

  // Recorder is a floating drawer above the dock. Moving the original panel
  // preserves its event handlers, range inputs, preview and exported MIDI state.
  const drawer=el('section','kulikin-dock-drawer');drawer.id='kulikin-recorder-drawer';drawer.hidden=true;
  drawer.setAttribute('aria-label','Panel rekaman MIDI');
  const drawerHeader=el('div','kulikin-dock-drawer-head');
  drawerHeader.append(el('strong','', 'Rekaman MIDI'));
  const closeRec=el('button','kulikin-dock-icon','✕');closeRec.type='button';closeRec.setAttribute('aria-label','Tutup panel rekaman');drawerHeader.append(closeRec);
  const emptyHint=el('p','kulikin-dock-no-midi','Hubungkan keyboard MIDI dulu untuk mulai merekam.');
  drawer.append(drawerHeader,emptyHint);
  const livePanel=$('#midi-live-panel');if(livePanel)drawer.append(livePanel);
  dock.append(drawer);

  // Sound: show the ACTUAL device and volume controls, not fake copies.
  const sound=el('section','kulikin-sound-popover');sound.id='kulikin-sound-popover';sound.hidden=true;sound.setAttribute('aria-label','Pengaturan suara');
  const soundHead=el('div','kulikin-sound-popover-head');soundHead.append(el('strong','', 'Suara piano'));
  const closeSound=el('button','kulikin-dock-icon','✕');closeSound.type='button';closeSound.setAttribute('aria-label','Tutup pengaturan suara');soundHead.append(closeSound);
  sound.append(soundHead,el('p','kulikin-sound-detail','Concert Grand · velocity & sustain'));
  const device=$('.midi-live-device-label',livePanel||document),volume=$('.midi-live-volume',livePanel||document),status=$('.midi-live-status',livePanel||document);
  if(status)sound.append(status);if(device)sound.append(device);if(volume)sound.append(volume);
  toolbar.append(sound);

  const tempoPop=$('#kulikin-tempo-popover');
  const setExpanded=(button,on)=>button?.setAttribute('aria-expanded',String(on));
  function closeRecorder(){drawer.hidden=true;setExpanded(recordOpen,false);recordOpen.classList.remove('is-open');}
  function closeSoundPanel(){sound.hidden=true;setExpanded(soundOpen,false);soundOpen.classList.remove('is-open');}
  function closeTempo(){if(tempoPop){tempoPop.hidden=true;setExpanded(tempoButton,false);}}
  function closeOthers(except){if(except!=='recorder')closeRecorder();if(except!=='sound')closeSoundPanel();if(except!=='tempo')closeTempo();if(except!=='view'&&options)options.open=false;}
  recordOpen.addEventListener('click',()=>{
   const show=drawer.hidden;closeOthers(show?'recorder':null);drawer.hidden=!show;
   setExpanded(recordOpen,show);recordOpen.classList.toggle('is-open',show);
  });
  soundOpen.addEventListener('click',()=>{
   const show=sound.hidden;closeOthers(show?'sound':null);sound.hidden=!show;
   setExpanded(soundOpen,show);soundOpen.classList.toggle('is-open',show);
  });
  closeRec.addEventListener('click',closeRecorder);closeSound.addEventListener('click',closeSoundPanel);
  tempoButton?.addEventListener('click',()=>{closeRecorder();closeSoundPanel();if(options)options.open=false;});
  options?.addEventListener('toggle',()=>{if(options.open)closeOthers('view');});
  document.addEventListener('pointerdown',(event)=>{
   if(!drawer.hidden&&!drawer.contains(event.target)&&!recordOpen.contains(event.target))closeRecorder();
   if(!sound.hidden&&!sound.contains(event.target)&&!soundOpen.contains(event.target))closeSoundPanel();
  });
  document.addEventListener('keydown',(e)=>{if(e.key==='Escape'){closeRecorder();closeSoundPanel();}});
  document.addEventListener('fullscreenchange',()=>{closeRecorder();closeSoundPanel();closeTempo();});
  const updateRecordStatus=()=>{
   if(!livePanel)return;
   const connected=!livePanel.hidden;
   emptyHint.hidden=connected;
   const record=$('#midi-live-record');
   const running=!!record?.classList.contains('is-recording');
   recordOpen.classList.toggle('is-recording',running);
   recordOpen.textContent=running?'● Sedang merekam':'● Rekam';
  };
  updateRecordStatus();
  const recButton=$('#midi-live-record');if(recButton)new MutationObserver(updateRecordStatus).observe(recButton,{attributes:true,childList:true,characterData:true,subtree:true});
  if(livePanel)new MutationObserver(updateRecordStatus).observe(livePanel,{attributes:true,attributeFilter:['hidden']});
  // On small screens, popover always follows the dock; no permanently visible side panel.
 }
 function $$(sel,root=document){return [...root.querySelectorAll(sel)];}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();

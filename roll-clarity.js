/* KULIKIN: non-destructive piano roll hand separation & practice duration.
   All positions are in performance seconds. No tempo snapping or MIDI source rewriting. */
(function(root){
  'use strict';
  function handFor(n, sorted, idx){
    const explicit=String(n.hand||n.trackName||'').toLowerCase();
    if(/^(left|lh|kiri)$/.test(explicit)||/\b(left hand|lh|tangan kiri)\b/.test(explicit))return 'left';
    if(/^(right|rh|kanan)$/.test(explicit)||/\b(right hand|rh|tangan kanan)\b/.test(explicit))return 'right';
    const time=Number(n.start)||0;
    // A local register boundary, not one absolute C4 cut: adapt to the passage.
    const lo=Math.max(0,idx-65),hi=Math.min(sorted.length,idx+66);
    let lower=127,upper=0,weight=0,lowCount=0,highCount=0;
    for(let k=lo;k<hi;k++){
      const x=sorted[k];if(Math.abs(x.start-time)>2.5)continue;
      const m=Number(x.midi);if(!Number.isFinite(m))continue;
      lower=Math.min(lower,m);upper=Math.max(upper,m);weight++;if(m<60)lowCount++;else highCount++;
    }
    if(!weight)return n.midi<60?'left':'right';
    if(upper<=60)return 'left';
    if(lower>=61)return 'right';
    const boundary=Math.min(65,Math.max(55,Math.round((lower+upper)/2)));
    return n.midi<=boundary?'left':'right';
  }
  function prepareNotes(notes, {practice=true}={}){
    if(!Array.isArray(notes)||!notes.length)return [];
    const sorted=notes.map((n,i)=>({...n,sourceIndex:i,start:Number(n.start)||0,duration:Math.max(.02,Number(n.duration)||.2)}))
      .filter(n=>Number.isFinite(n.midi)&&Number.isFinite(n.start)&&Number.isFinite(n.duration))
      .sort((a,b)=>a.start-b.start||a.midi-b.midi);
    sorted.forEach((n,i)=>{n.hand=handFor(n,sorted,i);n.originalDuration=n.duration;});
    // Collect onset groups for each hand; near-simultaneous notes are one chord, not competing notes.
    const grouped={left:[],right:[]};
    for(const hand of ['left','right']){
      const handNotes=sorted.filter(n=>n.hand===hand);
      let group=null;
      for(const note of handNotes){
        if(!group || note.start-group.start>.09){group={start:note.start,notes:[]};grouped[hand].push(group);}
        group.notes.push(note);
      }
      // If the next group represents a new musical gesture, hide the old visual sustain
      // after that onset. This is a practice option; original MIDI values are untouched.
      for(let i=0;i<grouped[hand].length-1;i++){
        const current=grouped[hand][i],next=grouped[hand][i+1];
        const delta=next.start-current.start;
        if(delta<.11)continue;
        for(const n of current.notes){
          const limit=next.start-n.start-.018;
          if(practice&&n.duration>limit+.055){n.duration=Math.max(.085,limit);n.shortened=true;}
        }
      }
    }
    return sorted;
  }
  const api={prepareNotes};root.KulikinRollTools=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

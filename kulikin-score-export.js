/* KULIKIN v2.9.15 — Generate an editable, two-hand MusicXML draft from detected notes.
 * Source transcription is not modified. MusicXML notation is quantized independently.
 */
(function(global){
 'use strict';
 const DIV=480;
 const escapeXML=(s)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const pitchData=(m,fifths=0)=>{
  const sharps=[['C',0],['C',1],['D',0],['D',1],['E',0],['F',0],['F',1],['G',0],['G',1],['A',0],['A',1],['B',0]];
  const flats=[['C',0],['D',-1],['D',0],['E',-1],['E',0],['F',0],['G',-1],['G',0],['A',-1],['A',0],['B',-1],['B',0]];
  const [step,alter]=(fifths<0?flats:sharps)[(m+1200)%12];return {step,alter,octave:Math.floor(m/12)-1};
 };
 const durationPieces=(ticks)=>{const units=[1920,960,720,480,360,240,180,120],pieces=[];let left=ticks;
  for(const duration of units){while(left>=duration){pieces.push(duration);left-=duration;}}
  // Quantization ensures multiples of 120. Leave no silent gaps if an input is unusual.
  if(left>0)pieces.push(left);
  return pieces;
 };
 const typeInfo=(dur)=>{
  const values={1920:['whole',false],960:['half',false],720:['quarter',true],480:['quarter',false],360:['eighth',true],240:['eighth',false],180:['16th',true],120:['16th',false]};
  return values[dur]||['16th',false];
 };
 function makeXML(notes,opts={}){
  const title=String(opts.title||'Partitur KULIKIN').slice(0,90);
  const bpm=clamp(Math.round(Number(opts.bpm)||100),25,300);
  const meter=String(opts.meter||'4/4');const m=meter.match(/^(2|3|4|6)\/(4|8)$/);
  const beats=m?Number(m[1]):4,den=m?Number(m[2]):4,measureTicks=Math.round(beats*DIV*4/den);
  const quantUnit=Number(opts.grid)===8?240:120;
  const fifths=Number(opts.fifths)||0;
  const secondsPerQuarter=60/bpm;
  const maxMeasures=Math.min(900,Math.max(1,Number(opts.maxMeasures)||900));
  const byPart=[[],[]],latest=Math.max(1,Number(opts.length)||0);
  const sanitized=(notes||[]).filter(n=>Number.isInteger(n.midi)&&n.midi>=21&&n.midi<=108&&Number.isFinite(n.start)&&Number.isFinite(n.duration)&&n.duration>0&&n.start>=0).slice(0,30000);
  const seen=new Set();
  for(const n of sanitized){
   const from=Math.max(0,Math.round(n.start/secondsPerQuarter*DIV/quantUnit)*quantUnit),
    rawDur=Math.max(quantUnit,Math.round(n.duration/secondsPerQuarter*DIV/quantUnit)*quantUnit),to=from+rawDur;
   if(from>=maxMeasures*measureTicks)continue;
   const originalHand=String(n.hand||'').toUpperCase();
   const part=(originalHand==='L'||originalHand==='LEFT')?1:(originalHand==='R'||originalHand==='RIGHT')?0:(n.midi<60?1:0);
   const key=part+'|'+from+'|'+to+'|'+n.midi;
   if(seen.has(key))continue;seen.add(key);
   byPart[part].push({from,to,midi:n.midi});
  }
  const scoreEnd=Math.max(1,Math.min(maxMeasures,Math.ceil(Math.max(latest/secondsPerQuarter*DIV,...byPart.flat().map(e=>e.to),1)/measureTicks)));
  const voiceNotes=[];
  for(let part=0;part<2;part++){
   const ordered=byPart[part].sort((a,b)=>a.from-b.from||a.to-b.to||a.midi-b.midi);
   const grouped=[];
   for(const item of ordered){const last=grouped[grouped.length-1];
    if(last&&last.from===item.from&&last.to===item.to){if(!last.pitches.includes(item.midi))last.pitches.push(item.midi)}
    else grouped.push({from:item.from,to:item.to,pitches:[item.midi]});
   }
   const voices=[];
   for(const group of grouped){let v=voices.find(v=>v.ends<=group.from);
    if(!v){v={ends:0,events:[]};voices.push(v)}v.ends=group.to;v.events.push(group);
   }
   voiceNotes.push(voices);
  }
  function fragmentNote(pitches,dur,voice,tieStart,tieStop){
   const [type,dot]=typeInfo(dur);
   return pitches.map((m,i)=>{
    const p=pitchData(m,fifths);
    return '<note>'+(i?'<chord/>':'')+'<pitch><step>'+p.step+'</step>'+(p.alter?'<alter>'+p.alter+'</alter>':'')+'<octave>'+p.octave+'</octave></pitch>'+
     '<duration>'+dur+'</duration><voice>'+voice+'</voice><type>'+type+'</type>'+(dot?'<dot/>':'')+
     (tieStart?'<tie type="stop"/>':'')+(tieStop?'<tie type="start"/>':'')+
     ((tieStart||tieStop)?'<notations>'+(tieStart?'<tied type="stop"/>':'')+(tieStop?'<tied type="start"/>':'')+'</notations>':'')+'</note>';
   }).join('');
  }
  function rest(dur,voice){const [type,dot]=typeInfo(dur);return '<note><rest/><duration>'+dur+'</duration><voice>'+voice+'</voice><type>'+type+'</type>'+(dot?'<dot/>':'')+'</note>';}
  const parts=voiceNotes.map((voices,part)=>{
   const clef=part===0?'<sign>G</sign><line>2</line>':'<sign>F</sign><line>4</line>';
   let xml='<part id="P'+(part+1)+'">';
   for(let measure=0;measure<scoreEnd;measure++){
    const start=measure*measureTicks,end=start+measureTicks;
    xml+='<measure number="'+(measure+1)+'">';
    if(!measure){xml+='<attributes><divisions>'+DIV+'</divisions><key><fifths>'+fifths+'</fifths></key><time><beats>'+beats+'</beats><beat-type>'+den+'</beat-type></time><clef>'+clef+'</clef></attributes>';
     if(!part)xml+='<direction placement="above"><direction-type><metronome parentheses="no"><beat-unit>quarter</beat-unit><per-minute>'+bpm+'</per-minute></metronome></direction-type><sound tempo="'+bpm+'"/></direction>';
    }
    const actual=voices.length?voices:[{events:[]}];
    actual.forEach((voice,vIdx)=>{
     if(vIdx)xml+='<backup><duration>'+measureTicks+'</duration></backup>';
     let cursor=start;
     for(const event of voice.events){if(event.to<=start)continue;if(event.from>=end)break;
      const a=Math.max(start,event.from),b=Math.min(end,event.to);
      if(a>cursor){for(const dur of durationPieces(a-cursor))xml+=rest(dur,vIdx+1);cursor=a;}
      if(b<=cursor)continue;
      const segments=durationPieces(b-cursor);let pos=cursor;
      for(const [idx,dur] of segments.entries()){
       const tieStart=pos>event.from;
       const tieStop=pos+dur<event.to;
       xml+=fragmentNote(event.pitches,dur,vIdx+1,tieStart,tieStop);
       pos+=dur;
      }
      cursor=b;
     }
     if(cursor<end){for(const dur of durationPieces(end-cursor))xml+=rest(dur,vIdx+1)}
    });
    xml+='</measure>';
   }
   return xml+'</part>';
  });
  return '<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE score-partwise  PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="4.0"><work><work-title>'+escapeXML(title)+'</work-title></work><movement-title>'+escapeXML(title)+'</movement-title><identification><creator type="software">KULIKIN</creator></identification><defaults><scaling><millimeters>7</millimeters><tenths>40</tenths></scaling></defaults><part-list><score-part id="P1"><part-name>Piano · Kanan</part-name><part-abbreviation>RH</part-abbreviation><score-instrument id="Ib"><instrument-name>Piano</instrument-name></score-instrument></score-part><score-part id="P2"><part-name>Piano · Kiri</part-name><part-abbreviation>LH</part-abbreviation><score-instrument id="Ic"><instrument-name>Piano</instrument-name></score-instrument></score-part></part-list>'+parts.join('')+'</score-partwise>';
 }
 global.KULIKIN_SCORE={createMusicXML:makeXML};
})(typeof window==='undefined'?globalThis:window);

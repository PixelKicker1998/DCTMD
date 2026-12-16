// Portable timelines store complete case snapshots and dated events, never calculated scores.
const caseTimeline=(()=>{
  function validateEvents(events){
    if(!Array.isArray(events))throw Error('Ereignisse');
    return events.map(event=>{
      if(!event||typeof event.day!=='string'||caseAnalysis.date(event.day)==='–'||
         typeof event.label!=='string'||!event.label.trim()||event.label.length>100||
         typeof event.note!=='string'||event.note.length>1500)throw Error('Ereignis');
      return {day:event.day,label:event.label.trim(),note:event.note.trim()};
    }).sort((a,b)=>a.day.localeCompare(b.day));
  }
  function build(cases,events,parseCase){
    if(!Array.isArray(cases)||cases.length<2)throw new caseAnalysis.CaseError('Bitte mindestens zwei Falldateien auswählen.');
    const entries=cases.map(raw=>{
      const parsed=parseCase(raw);
      return {raw,visit:caseAnalysis.visit(parsed.values,!!parsed.drawing)};
    });
    const analysis=caseAnalysis.compare(entries.map(item=>item.visit));
    entries.sort((a,b)=>a.visit.day.localeCompare(b.visit.day));
    return {mode:'timeline',cases:entries.map(item=>item.raw),events:validateEvents(events),...analysis};
  }
  // Each pair of visits occupies one interval. Interpolate dates within that interval.
  // Reserve room on either side for events before or after the recorded visits.
  function scale(ordered,events){
    const dates=ordered.map(v=>Date.parse(v.day)),last=dates.length-1;
    const start=Date.parse(events[0]?.day),end=Date.parse(events.at(-1)?.day);
    const before=start<dates[0]?0.5:0,after=end>dates[last]?0.5:0;
    const visit=index=>(before+index)/(last+before+after);
    function event(day){
      const time=Date.parse(day);
      if(time<dates[0])return visit(0)*(time-start)/(dates[0]-start);
      if(time>dates[last])return visit(last)+(1-visit(last))*(time-dates[last])/(end-dates[last]);
      const next=dates.findIndex(d=>d>=time);
      if(dates[next]===time)return visit((next+dates.lastIndexOf(time))/2);
      return visit(next-1+(time-dates[next-1])/(dates[next]-dates[next-1]));
    }
    return {event,visit};
  }
  return {build,validateEvents,scale};
})();

function createTimelineEditor({dialog,output,current,openPasscode,t,esc,practice,refresh}){
  const eventDialog=document.querySelector('#eventDialog'),form=document.querySelector('#eventForm');
  const day=document.querySelector('#eventDate'),label=document.querySelector('#eventLabel'),note=document.querySelector('#eventNote');
  let editing=null,saving=null,url=null,downloaded=false,dirty=false;
  const active=()=>dialog.open&&practice()&&current()?.mode==='timeline';
  const date=caseAnalysis.date;
  function clearDownload(){
    if(!url)return;
    const previous=url;
    if(downloaded)setTimeout(()=>URL.revokeObjectURL(previous),60000);
    else URL.revokeObjectURL(previous);
    downloaded=false;url=null;
    const node=output.querySelector('#timelineExport');
    if(node)node.replaceChildren();
  }
  function reset(){
    clearDownload();
    editing=saving=null;
    dirty=false;
    if(eventDialog.open)eventDialog.close();
    form.reset?.();
  }
  function changed(){
    clearDownload();dirty=true;
    output.querySelector('#toolFeedback').textContent=t('Timeline geändert. Bitte erneut speichern.');
  }
  function canLeave(){
    return !dirty||confirm(t('Ungespeicherte Änderungen an der Timeline verwerfen?'));
  }
  window.addEventListener('beforeunload',event=>{
    if(dirty&&active()){event.preventDefault();event.returnValue=true;}
  });
  function actions(){
    return `<div class="timeline-actions">
      <label class="case-picker button">${t('Fälle hinzufügen')}<input type="file" id="timelineAdd" multiple accept=".dctmd,.json,application/vnd.dctmd+json,application/json"></label>
      <button type="button" class="button" data-tool="event-add">${t('Ereignis hinzufügen')}</button>
      <button type="button" class="button primary" data-tool="timeline-save">${t('Timeline speichern')}</button>
    </div><div id="timelineExport" role="status"></div>`;
  }
  function list(print=false){
    const entries=current().events;
    if(!entries.length)return '';
    return `<section class="event-history"><h3>${t('Ereignisse')} · ${entries.length}</h3><ol>${entries.map((e,i)=>
      `<li><b class="event-index">${i+1}</b><div><time datetime="${e.day}">${date(e.day)}</time>
      <strong><bdi>${esc(e.label)}</bdi></strong>${e.note?`<p dir="auto">${esc(e.note)}</p>`:''}</div>
      ${print?'':`<div class="event-options"><button type="button" data-tool="event-edit" data-index="${i}">${t('Bearbeiten')}</button>
        <button type="button" data-tool="event-remove" data-index="${i}">${t('Entfernen')}</button></div>`}</li>`).join('')}</ol></section>`;
  }
  function markers(scale,x,base){
    const groups=[];
    current().events.forEach((entry,index)=>{
      const pos=x(scale.event(entry.day));
      const last=groups.at(-1);
      const group=last&&pos-last.pos<35?last:{pos,items:[],start:index+1};
      if(group!==last)groups.push(group);
      group.items.push(entry);
    });
    return groups.map(({pos,items,start})=>{
      const text=items.length>1?start+'–'+(start+items.length-1):String(start);
      const width=Math.max(21,8+text.length*6);
      const title=items.map(e=>date(e.day)+' · '+esc(e.label)).join(' / ');
      return `<g><title>${title}</title><path d="M${pos} 24V${base}" stroke="#ac590b" stroke-dasharray="4 4" stroke-width="1.5"/>
      <rect x="${pos-width/2}" y="2" width="${width}" height="20" rx="8" fill="#984909"/>
      <text x="${pos}" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="600">${text}</text></g>`;
    }).join('');
  }
  function update(events){
    current().events=caseTimeline.validateEvents(events);
    changed();refresh();
  }
  function edit(index){
    const timeline=current(),item=timeline.events[index];
    editing={timeline,index};
    day.value=item?.day||timeline.ordered.at(-1).day;
    label.value=item?.label||'';note.value=item?.note||'';
    eventDialog.showModal();
    label.focus();
  }
  document.querySelector('#cancelEvent').addEventListener('click',()=>eventDialog.close());
  eventDialog.addEventListener('close',()=>{if(!eventDialog.open){editing=null;form.reset();}});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!active()||!eventDialog.open||editing?.timeline!==current()||!label.value.trim()||!form.reportValidity())return;
    const events=current().events.slice();
    events[editing.index]={day:day.value,label:label.value,note:note.value};
    update(events);
    eventDialog.close();
  });
  output.addEventListener('change',event=>{
    if(event.target.id!=='timelineAdd'||!active())return;
    const files=Array.from(event.target.files||[]);
    event.target.value='';
    if(!saving&&files.length)openPasscode('tools',{mode:'append',files,source:current()});
  });
  output.addEventListener('click',event=>{
    if(!active())return;
    if(event.target.id==='timelineDownload'){
      if(!url){event.preventDefault();return;}
      dirty=false;downloaded=true;
      output.querySelector('#toolFeedback').textContent=t('Download angefordert. Bitte prüfen Sie den Speicherort in den Downloads Ihres Browsers.');
      return;
    }
    const button=event.target.closest('button[data-tool]');
    if(!button||saving)return;
    const timeline=current(),index=Number(button.dataset.index);
    switch(button.dataset.tool){
      case 'timeline-save':openPasscode('tools',{mode:'saveTimeline',source:timeline});break;
      case 'event-add':edit(timeline.events.length);break;
      case 'event-edit':edit(index);break;
      case 'event-remove':
        if(confirm(t('Ereignis entfernen?')))update(timeline.events.filter((_,i)=>i!==index));
        break;
    }
  });
  async function save(source,code){
    if(!active()||source!==current()||saving)return;
    saving=source;
    clearDownload();
    const feedback=output.querySelector('#toolFeedback');
    feedback.textContent=t('Timeline wird verschlüsselt …');
    try{
      const data=await caseFileCrypto.sealTimeline(source,code);
      if(!active()||current()!==source||saving!==source)return;
      const name=caseFileCrypto.filename(source.ordered[0]).replace(/\.dctmd$/,'.dctimeline');
      url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/vnd.dctimeline+json'}));
      output.querySelector('#timelineExport').innerHTML=`<a class="button primary" href="${esc(url)}" id="timelineDownload" download="${esc(name)}">
        ${t('Timeline herunterladen')} · <bdi>${esc(name)}</bdi></a>`;
      feedback.textContent=t('Die neue Datei enthält alle Termine und Ereignisse.');
      output.querySelector('#timelineDownload').focus();
    }catch{
      if(current()===source)feedback.textContent=t('Die Falldatei konnte nicht erstellt werden. Bitte versuchen Sie es erneut.');
    }finally{if(saving===source)saving=null;}
  }
  return {actions,list,markers,changed,canLeave,reset,save};
}

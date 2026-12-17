// Separate modal, transient data only. Never assign an imported case to the live state.
function createCaseTools({practice,openPasscode,parseCase,currentValues,reportNotice,esc,brandImage,moduleNames,diagnosisLabels,dxTitles,language}){
  const dialog=document.querySelector('#caseTools'),picker=document.querySelector('#toolsPicker');
  const timelinePicker=document.querySelector('#timelinePicker');
  const status=document.querySelector('#toolsStatus'),output=document.querySelector('#toolsResult');
  const title=document.querySelector('#toolsTitle');
  const fields=['entryFile','letterFile','timelineFiles','scienceFiles','timelineImport'].map(id=>document.querySelector('#'+id));
  let csvUrl=null,downloaded=false;
  const {date,number}=caseAnalysis;
  const t=key=>i18n.text(key,language());
  const fmt=(n,sign=false)=>number(n,language(),sign);
  const warning='PHQ-9 · Frage 9 positiv beantwortet. Bitte sofort persönlich besprechen und Sicherheit abklären.';
  let job=null,result=null,frame=null;
  const editor=createTimelineEditor({dialog,output,current:()=>result,openPasscode,t,esc,practice,refresh:refreshEvents});
  function reset(){
    editor.reset();output.inert=false;
    job=result=null;
    frame?.remove();frame=null;
    clearCsv();
    for(const field of fields){field.disabled=false;field.value='';}
    status.textContent='';
    title.textContent=t('Werkzeuge');
    output.innerHTML='';
    output.hidden=true;picker.hidden=false;timelinePicker.hidden=true;
    dialog.classList.remove('tools-wide');
    dialog.scrollTop=0;
  }
  function close(){
    if(job?.ready)reportNotice.close();
    if(dialog.open)dialog.close();
    reset();
  }
  function open(){
    if(!practice())return;
    reset();
    i18n.localize(dialog,language());
    dialog.showModal();
  }
  dialog.addEventListener('cancel',event=>{if(!editor.canLeave())event.preventDefault();});
  dialog.addEventListener('close',()=>{if(!dialog.open)reset();});
  for(const field of fields)field.addEventListener('change',()=>{
    const files=Array.from(field.files||[]);
    field.value='';
    if(!files.length||!practice()||!dialog.open||job||result)return;
    const mode=field.dataset.mode;
    if(mode==='timeline'&&files.length<2){status.textContent=t('Bitte mindestens zwei Falldateien auswählen.');return;}
    status.textContent='';
    openPasscode('tools',{mode,files});
  });
  function loadTimeline(file,code){
    if(!practice()||dialog.open)return;
    open();
    return read({mode:'loadTimeline',files:[file]},code);
  }
  async function read(request,code){
    if(!request||job||!practice()||!dialog.open)return;
    const {files,mode,source}=request;
    if(mode==='saveTimeline')return editor.save(source,code);
    if(mode==='handouts'&&!result){
      job={ready:{...handouts.prepare(currentValues(),diagnosisLabels),logo:brandImage()}};
      reportNotice.showModal();reportNotice.scrollTop=0;
      return;
    }
    const append=mode==='append';
    if(append?(!result||source!==result):!!result)return;
    const feedback=append?output.querySelector('#toolFeedback'):status;
    const task=job={};
    const active=()=>task===job&&dialog.open&&practice();
    fields.forEach(field=>field.disabled=true);
    if(append){dialog.scrollTop=0;output.inert=true;}
    const visits=[],cases=[];
    let filename='';
    try{
      for(const [index,file] of files.entries()){
        filename=file.name;
        feedback.textContent=t('Falldatei wird geprüft …')+' '+(index+1)+' / '+files.length;
        const raw=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
        if(!active())return;
        if(mode==='loadTimeline'){
          const archive=await caseFileCrypto.openTimeline(raw,code);
          if(!active())return;
          task.ready=caseTimeline.build(archive.cases,archive.events,parseCase);
          break;
        }
        const data=await caseFileCrypto.open(raw,code);
        if(!active())return;
        if(mode==='timeline'||append){cases.push(data);continue;}
        const parsed=parseCase(data);
        const visit=caseAnalysis.visit(parsed.values,!!parsed.drawing);
        visits.push(mode==='science'?caseReports.record(parsed.values,visit,diagnosisLabels):visit);
      }
      if(append){
        // Commit all new visits together, only after validating identity and duplicates.
        task.ready=caseTimeline.build([...source.cases,...cases],source.events,parseCase);
        task.metric=source.rows[output.querySelector('#trendMetric')?.value]?.name;
        task.append=true;
      }else if(mode==='timeline')task.ready=caseTimeline.build(cases,[],parseCase);
      else if(mode==='science')task.ready={mode,science:caseReports.summary(visits)};
      else if(mode!=='loadTimeline')task.ready={mode,single:visits[0]};
      feedback.textContent='';
      reportNotice.showModal();reportNotice.scrollTop=0;
    }catch(error){
      if(!active())return;
      job=null;
      fields.forEach(field=>field.disabled=false);
      output.inert=false;
      const invalid=t('Die Datei ist ungültig oder wurde mit einem anderen Praxiscode gespeichert. Der aktuelle Fall bleibt erhalten.');
      feedback.textContent=error instanceof caseAnalysis.CaseError?t(error.message):[filename,invalid].filter(Boolean).join(' · ');
    }
  }
  const pending=()=>!!job?.ready&&dialog.open;
  const person=v=>`<strong><bdi>${esc([v.firstname,v.surname].filter(Boolean).join(' ')||t('Name nicht angegeben'))}</bdi></strong>
    <span>${t('Geboren')} <bdi>${date(v.birthdate)}</bdi></span>`;
  function accept(){
    if(!pending()||!practice())return;
    reportNotice.close();
    const {append,metric}=job;
    editor.reset();output.inert=false;
    result=job.ready;job=null;
    const {mode,single,ordered,science}=result;
    picker.hidden=true;timelinePicker.hidden=true;output.hidden=false;
    dialog.classList.add('tools-wide');
    title.textContent=t({entry:'Eintrag generieren',letter:'Arztbrief',timeline:'Verlaufskontrolle',handouts:'Handreichungen',science:'Scientific Summary'}[mode]);
    if(mode==='handouts'){
      handouts.show(output,result,t,person,esc);
      dialog.scrollTop=0;
      return;
    }
    const back=`<button type="button" class="button" data-tool="back">${t('Andere Dateien')}</button>`;
    const copyButton=single?`<button type="button" class="button ${mode==='entry'?'primary':''}" data-tool="copy">${t(mode==='entry'?'Eintrag kopieren':'Brief kopieren')}</button>`:'';
    const printButton=['letter','timeline'].includes(mode)?`<button type="button" class="button primary" data-tool="print">${t(mode==='letter'?'Arztbrief · PDF':'Verlaufsbericht · PDF')}</button>`:'';
    output.innerHTML=`<div class="tools-bar">${back}${copyButton}${printButton}</div><div id="toolFeedback" role="status"></div>`;
    if(science){
      showScience(science);
    }else{
      const range=single?date(single.day):date(ordered[0].day)+' – '+date(ordered.at(-1).day);
      output.insertAdjacentHTML('beforeend',`<div class="tools-person">${person(single||ordered[0])}<bdi>${range}</bdi></div>`);
      if(single){
        const letter=mode==='letter';
        output.insertAdjacentHTML('beforeend',`<label class="tools-label" for="entryText">${t(letter?'Arztbrief prüfen und bearbeiten':'Befundtext prüfen und bearbeiten')}</label>
          <textarea id="entryText" spellcheck="false" autocomplete="off"></textarea>`);
        const generate=letter?caseReports.letter:caseAnalysis.note;
        output.querySelector('textarea').value=generate(single,{t,lang:language(),diagnosisLabels,dxTitles,moduleNames});
      }else{
        output.insertAdjacentHTML('beforeend',timelineView());
        if(result.rows.length)choose(Math.max(0,result.rows.findIndex(row=>row.name===metric)));
        if(append)editor.changed();
      }
    }
    dialog.scrollTop=0;
    output.querySelector('[data-tool=back]').focus({preventScroll:true});
  }
  function showScience(science){
    const headers=['subject_id','visit_date','cpi','phq9','gad7','pss10','obc_total','jfls20','open_active_mm'];
    const preview=science.rows.slice(0,8).map(({data})=>`<tr>${headers.map(key=>`<td>${esc(typeof data[key]==='number'?fmt(data[key]):data[key]||'–')}</td>`).join('')}</tr>`).join('');
    output.insertAdjacentHTML('beforeend',`<div class="tools-person"><strong>${t('Falldateien')} · ${science.rows.length}</strong><span id="columnCount"></span><span>CSV · UTF-8</span></div>
      <p class="tool-hint">${t('Eine Zeile pro Datei. Die Kennungen gelten nur für diesen Export. Namen, Geburtsdaten, Freitexte und Bilder sind ausgeschlossen.')}</p>
      <p class="tool-alert">${t('Die CSV enthält unverschlüsselte Gesundheitsdaten und Besuchsdaten. Bitte vertraulich behandeln.')}</p>
      <div class="science-actions"><label><input id="includeItems" type="checkbox" ${science.extra.length?'':'disabled'}>${t('Kodierte Einzelantworten und Befunde ergänzen')}</label>
        <a id="scienceDownload" class="button primary" download="Scientific_Summary.csv">${t('CSV herunterladen')}</a></div>
      <h3>${t('Vorschau der ersten Zeilen und ausgewählter Spalten')}</h3>
      <div class="tools-table-wrap" dir="ltr"><table class="tools-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${preview}</tbody></table></div>`);
    updateCsv();
  }
  function clearCsv(){
    if(!csvUrl)return;
    const url=csvUrl;csvUrl=null;
    // Keep an activated link alive while the browser starts saving it.
    if(downloaded)setTimeout(()=>URL.revokeObjectURL(url),60000);
    else URL.revokeObjectURL(url);
    downloaded=false;
  }
  function updateCsv(){
    const science=result.science,include=output.querySelector('#includeItems').checked;
    clearCsv();
    output.querySelector('#columnCount').textContent=t('Spalten')+' · '+(science.headers.length+(include?science.extra.length:0));
    const blob=new Blob([caseReports.csv(science,include)],{type:'text/csv;charset=utf-8'});
    csvUrl=URL.createObjectURL(blob);
    output.querySelector('#scienceDownload').href=csvUrl;
  }
  async function copy(){
    const area=output.querySelector('textarea'),feedback=output.querySelector('#toolFeedback');
    if(!area.value.trim()){area.focus();return;}
    const current=result;
    try{
      await navigator.clipboard.writeText(area.value);
      if(result===current)feedback.textContent=t(result.mode==='letter'?'Brief kopiert.':'Eintrag kopiert.');
    }catch{
      if(result!==current)return;
      area.focus();area.select();area.setSelectionRange(0,area.value.length);
      feedback.textContent=t('Text markiert. Bitte über das Systemmenü kopieren.');
    }
  }
  const delta=r=>r.delta===null?'–':fmt(r.delta,true)+(r.unit?' '+r.unit:'');
  const percent=r=>r.percent===null?'':fmt(r.percent,true)+' %';
  const label=r=>esc(t(r.name))+(r.unit?' (mm)':r.max?' / '+r.max:'');
  function graph(row,mini=false,compact=false){
    const {values,min,peak,max}=row;
    const w=mini?118:compact?340:650,h=mini?36:206;
    const hasEvents=!mini&&result.events.length>0;
    const left=mini?5:compact?42:50,right=mini?5:compact?40:48,top=mini?5:hasEvents?48:24,bottom=mini?5:32;
    const low=Math.min(0,min),high=max||Math.max(1,Math.ceil(peak*1.1));
    const scale=hasEvents?caseTimeline.scale(result.ordered,result.events):null;
    const project=fraction=>left+(w-left-right)*fraction;
    const x=i=>project(scale?scale.visit(i):i/(values.length-1));
    const markers=scale?editor.markers(scale,project,h-bottom):'';
    const y=n=>top+(high-n)/(high-low)*(h-top-bottom);
    const point=i=>x(i)+' '+y(values[i]);
    let lines='',dots='',axis='';
    if(!mini)for(const tick of [low,(low+high)/2,high]){
      axis+=`<path d="M${left} ${y(tick)}H${w-right}" stroke="#dce4ef"/><text x="${left-12}" y="${y(tick)+5}" text-anchor="end">${fmt(tick)}</text>`;
    }
    const step=Math.ceil((values.length-1)/Math.max(1,Math.floor((x(values.length-1)-x(0))/94)));
    values.forEach((value,i)=>{
      const day=date(result.ordered[i].day);
      const showLabel=i===values.length-1||i%step===0&&i<=values.length-1-step;
      if(!mini&&showLabel)axis+=`<text x="${x(i)}" y="${h-5}" text-anchor="middle">${day}</text>`;
      if(value===null)return;
      if(i&&values[i-1]!==null)lines+=`M${point(i-1)}L${point(i)}`;
      dots+=`<circle cx="${x(i)}" cy="${y(value)}" r="${mini?2.7:5}" fill="#2157c8" stroke="white" stroke-width="${mini?1:2}"><title>${day} · ${fmt(value)}</title></circle>`;
      if(!mini&&values.length<=(compact?5:8))dots+=`<text class="graph-value" x="${x(i)}" y="${y(value)-10}" text-anchor="middle">${fmt(value)}</text>`;
    });
    return `<svg class="${mini?'mini-trend':compact?'main-trend compact':'main-trend'}" dir="ltr" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label(row)}">${axis}${markers}<path d="${lines}" stroke="#2157c8" stroke-width="${mini?2:3}" fill="none"/>${dots}</svg>`;
  }
  function generalNotes(){
    const {ordered,repeated,rows}=result;
    const flagged=ordered.filter(v=>v.warning).map(v=>date(v.day));
    return `${flagged.length?`<p class="tool-alert">${t(warning)} · ${flagged.join(', ')}</p>`:''}
      ${repeated?`<p class="tool-alert">${t('Am selben Tag gilt die Reihenfolge der Dateiauswahl.')}</p>`:''}
      ${rows.some(r=>r.n>1)?'':`<p class="tool-alert">${t('Keine Messgröße liegt an mindestens zwei Terminen vor.')}</p>`}
      <p class="tool-hint">${t('Gleiche Abstände je Termin. Änderungen beziehen sich auf den ersten und letzten verfügbaren Wert. Lücken zählen nicht als null.')}</p>`;
  }
  function summary(print=false){
    if(!result.rows.length)return '';
    const heads=['Messgröße','Verlauf','Erster Wert','Letzter Wert','Änderung','Mittelwert','Min. / Max.','n'];
    return `<div class="tools-table-wrap"><table class="tools-table tools-summary"><thead><tr>${heads.map(h=>`<th scope="col">${t(h)}</th>`).join('')}</tr></thead>
      <tbody>${result.rows.map((r,i)=>{
        const value=label(r);
        return `<tr data-row="${i}"><th scope="row">${print?value:`<button type="button" data-tool="select" data-row="${i}">${value}</button>`}</th>
          <td>${graph(r,true)}</td><td>${fmt(r.first)}</td><td>${r.n>1?fmt(r.last):'–'}</td>
          <td><bdi>${delta(r)}</bdi><small><bdi>${percent(r)}</bdi></small></td>
          <td>${fmt(r.mean)}</td><td>${fmt(r.min)} / ${fmt(r.peak)}</td><td>${r.n}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  }
  function visitsTable(row){
    const showGrade=result.ordered.some(v=>v.grade!==null);
    const showPain=result.ordered.some(v=>v.modules.includes('screen'));
    return `<div class="tools-table-wrap"><table class="tools-table"><thead><tr>
      <th>${t('Datum')}</th>${row?`<th>${t('Messwert')}</th><th>${t('Zum Vortermin')}</th>`:''}
      ${showGrade?`<th>GCPS · ${t('Grad')}</th>`:''}${showPain?`<th>${t('Einstiegsfrage · Schmerz')}</th>`:''}<th>${t('Fragebögen')}</th></tr></thead>
      <tbody>${result.ordered.map((v,i)=>{
        const val=row?.values[i],prev=row?.values[i-1];
        const diff=Number.isFinite(val)&&Number.isFinite(prev)?fmt(val-prev,true):'–';
        return `<tr><th scope="row">${date(v.day)}</th>
          ${row?`<td>${fmt(val)}</td><td><bdi>${diff}</bdi></td>`:''}
          ${showGrade?`<td>${v.grade??'–'}</td>`:''}
          ${showPain?`<td>${v.pain==='1'?t('Ja'):v.pain==='0'?t('Nein'):'–'}</td>`:''}
          <td>${v.modules.map(k=>t(moduleNames[k])).join(' · ')}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  }
  function timelineView(){
    const {rows,ordered}=result;
    return `${editor.actions()}${generalNotes()}
      ${rows.length?`<section class="trend-panel">
        <div class="trend-select"><label for="trendMetric">${t('Messgröße')}</label><select id="trendMetric">
          ${rows.map((r,i)=>`<option value="${i}">${label(r)}</option>`).join('')}</select></div>
        <div id="trendPlot"></div></section>`:''}
      <div id="timelineEvents">${editor.list()}</div>
      <details class="trend-details" ${rows.length?'':'open'}><summary>${t('Termine')} · ${ordered.length}</summary><div id="trendVisits">${visitsTable()}</div></details>
      ${rows.length?`<h3>${t('Alle Messgrößen')}</h3>${summary()}`:''}`;
  }
  function refreshEvents(){
    output.querySelector('#timelineEvents').innerHTML=editor.list();
    if(result.rows.length)choose(+output.querySelector('#trendMetric').value);
  }
  function statistics(row){
    const stats=[['Erster Wert',fmt(row.first),date(row.start)],['Letzter Wert',fmt(row.last),date(row.end)],
      ['Änderung',delta(row),percent(row)],['Mittelwert',fmt(row.mean),t('Messwerte')+' · '+row.n+' / '+row.values.length]];
    return `<dl>${stats.map(([k,v,detail])=>`<div><dt>${t(k)}</dt><dd><bdi>${v}</bdi><small><bdi>${detail}</bdi></small></dd></div>`).join('')}</dl>`;
  }
  function choose(index){
    const row=result.rows[index];
    output.querySelector('#trendMetric').value=String(index);
    output.querySelector('#trendPlot').innerHTML=`${statistics(row)}
      <div class="trend-chart">${graph(row)}${graph(row,false,true)}</div>`;
    output.querySelector('#trendVisits').innerHTML=visitsTable(row);
    output.querySelectorAll('button[data-row]').forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.row===index)));
  }
  function report(){
    const {rows,ordered}=result,chosen=rows[output.querySelector('#trendMetric')?.value];
    const compact=rows.length<=7&&ordered.length<=5;
    const heading=compact?'':`<div class="tools-person">${person(ordered[0])}<span>DC/TMD</span></div>`;
    const section=compact?'trend-inline':'trend-break';
    let detail='';
    // Fixed-width groups protect dates from being clipped even in long histories.
    for(let i=0;rows.length>1&&i<ordered.length;i+=5){
      const days=ordered.slice(i,i+5);
      detail+=`<section class="${section}">${heading}<h2>${t('Messwerte')} · ${date(days[0].day)} – ${date(days.at(-1).day)}</h2>
        <table class="tools-table"><thead><tr><th>${t('Messgröße')}</th>${days.map(v=>`<th>${date(v.day)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(r=>`<tr><th scope="row">${label(r)}</th>${r.values.slice(i,i+5).map(n=>`<td>${fmt(n)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`;
    }
    return `<header><div>DC/TMD<h1>${t('Verlaufskontrolle')}</h1></div>${brandImage()}</header>
      <div class="tools-person">${person(ordered[0])}<span>${t('Termine')} · ${ordered.length}</span></div>
      ${generalNotes()}${chosen?`<h2>${label(chosen)}</h2>${statistics(chosen)}${graph(chosen)}`:''}
      ${editor.list(true)}${visitsTable(chosen)}${rows.length?`<section class="${section}">${heading}<h2>${t('Alle Messgrößen')}</h2>${summary(true)}</section>`:''}
      ${detail}<p class="tool-hint">${t('Automatisch erstellt. Bitte alle Angaben vor Verwendung prüfen.')}</p>`;
  }
  async function print(){
    const current=result,feedback=output.querySelector('#toolFeedback');
    const letter=result.mode==='letter';
    const area=output.querySelector('textarea');
    if(letter&&!area.value.trim()){area.focus();return;}
    const leaflet=result.mode==='handouts';
    const contents=leaflet?handouts.print(output,result):letter?`<article class="letter-print">${brandImage()}<div>${esc(area.value)}</div></article>`:report();
    if(!contents)return;
    frame?.remove();
    const sheet=frame=document.createElement('iframe');
    sheet.title='Dossier-Druckansicht';
    sheet.style.cssText='position:fixed;left:-10000px;top:0;width:184mm;height:271mm;border:0;pointer-events:none';
    sheet.setAttribute('aria-hidden','true');
    try{
      const css=document.querySelector('link[href="case-tools.css"]').href;
      const loaded=new Promise(resolve=>sheet.addEventListener('load',resolve,{once:true}));
      sheet.srcdoc=`<!doctype html><html lang="${leaflet?'de':language()}" dir="${!leaflet&&language()==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8">
        <title>DC-TMD · ${t(leaflet?'Handreichungen':letter?'Arztbrief':'Verlaufskontrolle')}</title><link rel="stylesheet" href="${esc(css)}"></head>
        <body class="tools-print">${contents}</body></html>`;
      document.body.append(sheet);
      await loaded;
      const doc=sheet.contentDocument;
      if(!doc.querySelector('link').sheet)throw Error('Druckstil fehlt');
      await doc.fonts.ready;
      await Promise.all([...doc.images].map(img=>img.decode()));
      if(current!==result||frame!==sheet||!practice()||!dialog.open){sheet.remove();return;}
      sheet.contentWindow.addEventListener('afterprint',()=>sheet.remove(),{once:true});
      sheet.contentWindow.focus();sheet.contentWindow.print();
    }catch{
      sheet.remove();
      if(result===current)feedback.textContent=t('Druckansicht nicht verfügbar.');
    }
  }
  output.addEventListener('change',event=>{
    if(result?.mode==='handouts'&&practice()&&dialog.open)handouts.update(output,result);
    if(event.target.id==='includeItems'&&practice()&&dialog.open&&result?.science)updateCsv();
    if(event.target.id==='trendMetric'&&practice()&&dialog.open)choose(+event.target.value);
  });
  dialog.addEventListener('click',event=>{
    if(event.target.id==='scienceDownload'){
      if(!practice()||!dialog.open||!result?.science||!csvUrl)event.preventDefault();
      else downloaded=true;
      return;
    }
    const button=event.target.closest('button[data-tool]');
    if(!button||!dialog.open||!practice())return;
    switch(button.dataset.tool){
      case 'close':if(editor.canLeave())close();break;
      case 'back':
        if(editor.canLeave()){
          const origin=!timelinePicker.hidden||result?.mode==='timeline'?'timeline-menu':result?.mode==='handouts'?'handouts':'';
          reset();
          (origin?picker.querySelector(`[data-tool="${origin}"]`):fields[0]).focus({preventScroll:true});
        }
        break;
      case 'timeline-menu':
        if(job||result)return;
        status.textContent='';
        picker.hidden=true;timelinePicker.hidden=false;
        title.textContent=t('Verlaufskontrolle');
        timelinePicker.querySelector('button').focus();
        break;
      case 'handouts':
        if(job||result)return;
        status.textContent='';
        openPasscode('tools',{mode:'handouts'});
        break;
      case 'select':
        choose(+button.dataset.row);
        dialog.scrollTop=0;output.querySelector('select').focus({preventScroll:true});break;
      case 'copy':copy();break;
      case 'print':print();break;
    }
  });
  return {open,close,pending,read,accept,loadTimeline};
}

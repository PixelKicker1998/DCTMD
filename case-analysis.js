// Read-only projections of parsed cases. No dependency on the active patient or local storage.
const caseAnalysis=(()=>{
  class CaseError extends Error {}
  const measures=[['openPainFree','Schmerzfreie Öffnung'],['openActive','Max. aktive Öffnung'],['openPassive','Max. passive Öffnung'],['lateralR','Rechts lateral'],['lateralL','Links lateral'],['protrusion','Protrusion'],['overjet','Overjet'],['overbite','Overbite']];
  const clean=value=>typeof value==='string'?value.normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().replace(/\s+/g,' '):'';
  function validDate(value){
    return /^\d{4}-\d\d-\d\d$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
  }
  const date=value=>validDate(value)?value.split('-').reverse().join('.'):'–';
  function visit(values,marked=false){
    const {modules,firstname,surname,birthdate}=values;
    if(!modules.length)throw new CaseError('Keine Fragebögen ausgewählt.');
    const fua=modules.includes('fua');
    const day=fua&&values.examDate||values.date;
    const {gcps,phq,axis,drawing}=questionnaireSelection(values);
    const scores=evaluateCase(values),metrics=[];
    const add=(name,value,max=null,unit='')=>metrics.push({name,value,max,unit});
    if(gcps){
      add('Schmerzintensität · CPI',scores.cpi,100);
      add('GCPS · Beeinträchtigung',scores.disability,100);
      add('Beeinträchtigungspunkte',scores.points,6);
      if(/^\d+$/.test(values.gcpsDays6m)&&+values.gcpsDays6m<=184)add('Schmerztage in 6 Monaten',+values.gcpsDays6m,184);
      if(/^\d+$/.test(values.gcpsDisabilityDays)&&+values.gcpsDisabilityDays<=30)add('Ausfalltage (30 Tage)',+values.gcpsDisabilityDays,30);
    }
    if(phq)add('PHQ-4 · Belastung',scores.phq,12);
    for(const row of scores.profile)add(row.name,row.value,row.max);
    if(axis('jfls'))['Kauen','Mobilität','Kommunikation'].forEach((label,i)=>add('JFLS-20 · '+label,scores.domains[i],10));
    if(fua)for(const [key,name] of measures){
      const raw=values[key];
      if(key==='openPassive'&&values.openInterrupted==='1')continue;
      if(typeof raw!=='string'||!/^-?\d+(\.\d+)?$/.test(raw)||!Number.isFinite(+raw))continue;
      if(+raw<0&&!['protrusion','overjet','overbite'].includes(key))continue;
      add(name,+raw,null,'mm');
    }
    return {day,drawing:drawing?(marked?'Markiert':'Ohne Markierung'):null,firstname:clean(firstname),surname:clean(surname),birthdate,modules,metrics,
      grade:gcps?scores.grade:null,warning:axis('mood')&&Number(values.mood9)>0,
      pain:modules.includes('screen')?values.screenPain:null,
      symptoms:fua?[values.sq5,values.sq8,values.sq9,values.sq13]:[],
      diagnoses:fua?[values.diagnoses,values.diagnosisJointR,values.diagnosisJointL]:[],
      examiner:fua?clean(values.examiner):'',interrupted:fua&&values.openInterrupted==='1'};
  }
  function compare(visits){
    if(visits.length<2)throw new CaseError('Bitte mindestens zwei JSON-Dateien auswählen.');
    const people=new Set();
    for(const v of visits){
      if(!v.firstname||!v.surname||!validDate(v.birthdate))throw new CaseError('Für den Vergleich fehlen vollständige Stammdaten.');
      people.add(JSON.stringify([v.firstname.toLowerCase(),v.surname.toLowerCase(),v.birthdate]));
      if(!validDate(v.day)||v.day<v.birthdate)throw new CaseError('Das Untersuchungs- oder Aufnahmedatum fehlt oder ist ungültig.');
    }
    if(people.size!==1)throw new CaseError('Name oder Geburtsdatum stimmen nicht überein. Bitte nur Fälle derselben Person auswählen.');
    const ordered=visits.slice().sort((a,b)=>a.day.localeCompare(b.day));
    // Re-exporting the same measurements must not give them extra weight.
    const seen=new Set(),series=new Map();
    for(const [i,v] of ordered.entries()){
      const signature=JSON.stringify([v.day,v.metrics,v.grade,v.pain,v.symptoms,v.drawing,v.diagnoses,v.warning,v.interrupted]);
      if(seen.has(signature))throw new CaseError('Identische Befunde am selben Datum. Bitte doppelte Dateien entfernen.');
      seen.add(signature);
      for(const {name,max,unit,value} of v.metrics){
        if(!Number.isFinite(value))continue;
        if(!series.has(name))series.set(name,{name,max,unit,values:Array(ordered.length).fill(null)});
        series.get(name).values[i]=value;
      }
    }
    const rows=[...series.values()].map(row=>{
      const values=row.values.filter(Number.isFinite),n=values.length;
      const first=values[0],last=values.at(-1),delta=n>1?last-first:null;
      const mean=values.reduce((sum,value)=>sum+value,0)/n;
      const percent=delta!==null&&first>0&&last>=0?100*delta/first:null;
      const start=ordered[row.values.indexOf(first)].day,end=ordered[row.values.lastIndexOf(last)].day;
      return {...row,n,first,last,start,end,delta,percent,mean,min:Math.min(...values),peak:Math.max(...values)};
    });
    return {ordered,rows:rows.sort((a,b)=>Number(a.n===1)-Number(b.n===1)),repeated:ordered.some((v,i)=>i>0&&v.day===ordered[i-1].day)};
  }
  function number(value,lang='de',signed=false){
    if(!Number.isFinite(value))return '–';
    return value.toLocaleString(lang,{maximumFractionDigits:2,signDisplay:signed?'exceptZero':'auto'});
  }
  function note(v,{t,lang,diagnosisLabels,dxTitles,moduleNames}){
    const lines=['DC/TMD · '+date(v.day),v.modules.map(key=>t(moduleNames[key])).join(' · ')];
    if(v.examiner)lines.push(t('Untersucher/in')+' '+v.examiner);
    if(v.warning)lines.push('',t('PHQ-9 · Frage 9 positiv beantwortet. Bitte sofort persönlich besprechen und Sicherheit abklären.'));
    const answer=value=>t(value==='1'?'Ja':value==='0'?'Nein':'Offen');
    if(v.modules.includes('screen'))lines.push('',t('Einstiegsfrage · Schmerz')+' – '+answer(v.pain));
    if(v.drawing)lines.push(t('Schmerzzeichnung')+' – '+t(v.drawing));
    if(v.modules.includes('fua')){
      if(v.symptoms.some(x=>x==='0'||x==='1')){
        lines.push('',t('Schläfenkopfschmerz (SF 5)')+' – '+answer(v.symptoms[0]));
        lines.push(t('Geräusche / Klemme / Sperre')+' – '+v.symptoms.slice(1).map(answer).join(' / '));
      }
      lines.push('',t('Funktionsmaße'));
      const mm=v.metrics.filter(m=>m.unit);
      lines.push(mm.map(m=>t(m.name)+' '+number(m.value,lang)+' mm').join(', ')||t('Nicht angegeben'));
      if(v.interrupted)lines.push(t('Passive Öffnung unterbrochen.'));
      lines.push('',t('Diagnosen Achse I')+' · '+t('Vom Behandler gewählt'));
      v.diagnoses.forEach((ids,i)=>{
        const labels=(ids||[]).filter(key=>Object.hasOwn(diagnosisLabels,key)).map(key=>t(diagnosisLabels[key]));
        lines.push(t(dxTitles[i])+' – '+(labels.join(', ')||t('Offen')));
      });
    }
    const profile=v.metrics.filter(m=>!m.unit);
    if(profile.length){
      lines.push('',t('Auswertung'));
      if(v.grade!==null)lines.push('GCPS v2 · '+t('Grad')+' '+v.grade);
      for(const m of profile){
        if(m.value!==null)lines.push(t(m.name)+' '+number(m.value,lang)+'/'+m.max);
      }
      const missing=profile.filter(m=>m.value===null).map(m=>t(m.name));
      if(missing.length)lines.push(t('Angaben unvollständig')+' – '+missing.join(', '));
    }
    return lines.join('\n');
  }
  return {visit,compare,date,number,note,measures,CaseError};
})();

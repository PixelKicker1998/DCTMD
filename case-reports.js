// Document and research projections. File contents never become the active case.
const caseReports=(()=>{
  function letter(v,{t,lang,diagnosisLabels,dxTitles,moduleNames}){
    const fmt=n=>caseAnalysis.number(n,lang);
    const sentence=(key,...args)=>t(key).replace(/\{(\d+)\}/g,(_,i)=>args[i]);
    const list=parts=>new Intl.ListFormat(lang,{type:'conjunction'}).format(parts);
    const paragraphs=[];
    const name=[v.firstname,v.surname].filter(Boolean).join(' ')||t('Name nicht angegeben');
    paragraphs.push(t('Arztbrief')+' · DC/TMD\n'+name+' · '+t('Geboren')+' '+caseAnalysis.date(v.birthdate));
    paragraphs.push(t('Sehr geehrte Kolleginnen und Kollegen,'));
    const german=lang==='de';
    const moduleText={screen:'ein CMD-Screening',fua:'eine klinische Funktionsanalyse',axis:'eine Befragung zu Achse II'};
    const modules=list(v.modules.map(k=>german?moduleText[k]:t(moduleNames[k])));
    paragraphs.push(caseAnalysis.date(v.day)==='–'?modules:sentence('wir berichten über die Befunderhebung vom {0}. Sie umfasste {1}.',caseAnalysis.date(v.day),modules));
    if(v.modules.includes('screen')){
      paragraphs.push(t(v.pain==='1'?'Die Schmerzfrage im Screening wurde bejaht.':v.pain==='0'?'Die Schmerzfrage im Screening wurde verneint.':'Die Schmerzfrage im Screening blieb unbeantwortet.'));
    }
    const symptoms=['Schläfenkopfschmerz (SF 5)','Gelenkgeräusche (SF 8)','Kieferklemme (SF 9)','Kiefersperre (SF 13)'];
    for(const answer of ['1','0']){
      const findings=v.symptoms.flatMap((x,i)=>x===answer?[t(symptoms[i])]:[]);
      if(findings.length)paragraphs.push(sentence(answer==='1'?'Die Anamnese ergab Hinweise auf {0}.':'Die Angaben zu {0} waren negativ.',list(findings)));
    }
    const mm=v.metrics.filter(m=>m.unit);
    const exam=[];
    if(german){
      const terms=['Die schmerzfreie Mundöffnung','Die maximale aktive Mundöffnung','Die maximale passive Mundöffnung',
        'Die Laterotrusion nach rechts','Die Laterotrusion nach links','Die Protrusion','Der Overjet','Der Overbite'];
      const clauses=caseAnalysis.measures.map(([,name],i)=>{
        const m=mm.find(item=>item.name===name);
        return m?{term:terms[i],value:fmt(m.value)+' mm'}:null;
      });
      for(const group of [clauses.slice(0,3),clauses.slice(3,6),clauses.slice(6)]){
        const parts=group.filter(Boolean).map(({term,value},i)=>i?term[0].toLowerCase()+term.slice(1)+' '+value:term+' betrug '+value);
        if(parts.length)exam.push(list(parts)+'.');
      }
    }else if(mm.length)exam.push(sentence('Die Funktionsuntersuchung ergab {0}.',list(mm.map(m=>sentence('{0} mm für {1}',fmt(m.value),t(m.name))))));
    if(v.interrupted)exam.push(t('Die passive Öffnung wurde unterbrochen.'));
    if(exam.length)paragraphs.push(exam.join(' '));
    if(v.diagnoses.length){
      const recorded=[],open=[];
      v.diagnoses.forEach((ids,i)=>{
        const labels=(ids||[]).filter(key=>Object.hasOwn(diagnosisLabels,key)).map(key=>t(diagnosisLabels[key]));
        if(german){
          const area=['Schmerzdiagnosen','das rechte Kiefergelenk','das linke Kiefergelenk'][i];
          if(!labels.length)open.push(area);
          else if(ids.length===1&&ids[0]==='none')recorded.push(i?'Für '+area+' wurde keine Gelenkdiagnose dokumentiert.':'Es wurde keine Schmerzdiagnose dokumentiert.');
          else if(i)recorded.push('Für '+area+' wurde Folgendes dokumentiert – '+list(labels)+'.');
          else recorded.push('Als Schmerzdiagnose'+(labels.length===1?' wurde ':'n wurden ')+list(labels)+' dokumentiert.');
        }else if(labels.length)recorded.push(t(dxTitles[i])+' ('+labels.join(', ')+')');
        else open.push(t(dxTitles[i]));
      });
      if(recorded.length)paragraphs.push(german?recorded.join(' '):sentence('Für Achse I wurden die folgenden Befunde dokumentiert – {0}.',list(recorded)));
      if(open.length)paragraphs.push(german?'Die diagnostische Zuordnung für '+list(open)+' ist noch offen.':sentence('Noch offen ist die Beurteilung im Bereich „{0}“.',list(open)));
    }
    const measured=v.metrics.filter(m=>!m.unit&&m.value!==null);
    const missing=v.metrics.filter(m=>!m.unit&&m.value===null);
    const pain=[],scales=[],habits=[],jaw=[];
    if(v.grade!==null)pain.push(sentence('Die GCPS v2 ergab Grad {0}.',v.grade));
    for(const m of measured){
      if(m.name==='Schmerztage in 6 Monaten'||m.name==='Ausfalltage (30 Tage)'){
        if(german){
          const days=m.name==='Schmerztage in 6 Monaten';
          const unit=days?'Schmerztag':'Ausfalltag';
          pain.push('Für die letzten '+(days?'sechs Monate':'30 Tage')+(m.value===1?' wurde ein '+unit:' wurden '+fmt(m.value)+' '+unit+'e')+' angegeben.');
        }else pain.push(sentence('Dokumentiert sind {0} {1}.',fmt(m.value),t(m.name)));
        continue;
      }
      const label=t(m.name).replace(' · ',' – ');
      const points=sentence('{0} von {1} Punkten',fmt(m.value),m.max);
      if(/^(GCPS|Schmerzintensität|Beeinträchtigungspunkte)/.test(m.name)){
        const term={'Schmerzintensität · CPI':'Die charakteristische Schmerzintensität (CPI)','GCPS · Beeinträchtigung':'Die Beeinträchtigung','Beeinträchtigungspunkte':'Die Summe der Beeinträchtigungspunkte'};
        pain.push(german?term[m.name]+' lag bei '+points+'.':sentence('Der Wert für „{0}“ lag bei {1}.',label,points));
      }else if(/^(OBC|Schlafbruxismus|Wachbruxismus)/.test(m.name)){
        habits.push(german?points+' '+({'OBC · Gesamt':'insgesamt',Schlafbruxismus:'in der Teilsumme Schlafbruxismus',Wachbruxismus:'in der Teilsumme Wachbruxismus'})[m.name]:sentence('{0} für {1}',points,label.split(' – ').at(-1)));
      }else if(m.name.startsWith('JFLS')){
        jaw.push(german&&m.name.endsWith('Global')?points+' insgesamt':sentence('{0} für {1}',points,label.split(' – ').at(-1)));
      }else scales.push(sentence('{0} im {1}',points,label.split(' – ')[0]));
    }
    if(pain.length)paragraphs.push(pain.join(' '));
    if(scales.length)paragraphs.push(sentence('Die Fragebogenauswertung ergab {0}.',list(scales)));
    if(habits.length)paragraphs.push(sentence('In der Oral Behaviors Checklist (OBC) wurden {0} ermittelt.',list(habits)));
    if(jaw.length)paragraphs.push(sentence('Die Einschränkungen der Kieferfunktion wurden im JFLS-20 mit {0} bewertet.',list(jaw)));
    if(missing.length)paragraphs.push(sentence('Für {0} waren die Angaben unvollständig.',list(missing.map(m=>t(m.name)))));
    if(v.warning)paragraphs.push(t('PHQ-9 · Frage 9 positiv beantwortet. Bitte sofort persönlich besprechen und Sicherheit abklären.'));
    if(v.drawing)paragraphs.push(t(v.drawing==='Markiert'?'Die Schmerzzeichnung enthält Markierungen.':'Die Schmerzzeichnung enthält keine Markierungen.'));
    paragraphs.push(t('Mit freundlichen kollegialen Grüßen')+(v.examiner?'\n\n'+v.examiner:''));
    return paragraphs.join('\n\n');
  }

  // The same names and order in every language and for every combination of modules.
  const metrics={
    cpi:'Schmerzintensität · CPI',gcps_disability:'GCPS · Beeinträchtigung',gcps_points:'Beeinträchtigungspunkte',
    pain_days_6m:'Schmerztage in 6 Monaten',disability_days_30d:'Ausfalltage (30 Tage)',
    cmd_short:'CMD kurz',cmd_long:'CMD lang',phq4:'PHQ-4 · Belastung',phq9:'PHQ-9 · Depressivität',
    phq15:'PHQ-15 · Somatisierung',gad7:'GAD-7 · Ängstlichkeit',pss10:'PSS-10 · Stress',pcs:'PCS · Katastrophisierung',
    obc_total:'OBC · Gesamt',obc_sleep:'Schlafbruxismus',obc_awake:'Wachbruxismus',
    jfls20:'JFLS-20 · Global',jfls_chewing:'JFLS-20 · Kauen',jfls_mobility:'JFLS-20 · Mobilität',
    jfls_communication:'JFLS-20 · Kommunikation',ohip14:'OHIP-G 14 · Lebensqualität',
    open_pain_free_mm:'Schmerzfreie Öffnung',open_active_mm:'Max. aktive Öffnung',open_passive_mm:'Max. passive Öffnung',
    lateral_r_mm:'Rechts lateral',lateral_l_mm:'Links lateral',protrusion_mm:'Protrusion',overjet_mm:'Overjet',overbite_mm:'Overbite'
  };
  const forms={mood:'phq9',gad:'gad7',body:'phq15',pss:'pss10',obc:'obc',jfls:'jfls20',pcs:'pcs',ohip:'ohip14'};
  const codes=(values,allowed)=>Array.isArray(values)?values.filter(x=>allowed.includes(x)).join('|'):'';
  const numeric=value=>typeof value==='string'&&/^-?\d+(\.\d+)?$/.test(value)&&Number.isFinite(+value)?+value:null;
  const binary=value=>value==='0'||value==='1'?+value:null;

  // Only coded answers and numeric fields are eligible, never arbitrary file keys or free text.
  function answers(v,selection){
    const {axis,screening,gcps,phq,phqKeys}=selection,items={};
    const take=list=>list.split(' ').forEach(key=>{
      const value=numeric(v[key]);
      if(value!==null)items['item_'+key]=value;
    });
    function choice(key,allowed){
      const choices=allowed.split(' ');
      const value=Array.isArray(v[key])?codes(v[key],choices):choices.includes(v[key])?v[key]:'';
      if(value)items['item_'+key]=value;
    }
    for(const form of instruments){
      if(!axis(form.key))continue;
      form.items.forEach((_,i)=>{
        const value=numeric(v[form.key+(i+1)]);
        if(value!==null)items['item_'+forms[form.key]+'_'+String(i+1).padStart(2,'0')]=value;
      });
    }
    if(axis('mood'))take('moodDifficulty');
    if(phq)phqKeys.forEach((key,i)=>{
      if(numeric(v[key])!==null)items['item_phq4_0'+(i+1)]=numeric(v[key]);
    });
    if(gcps)take('gcpsCurrent gcpsAverage gcpsWorst gcpsDaily gcpsSocial gcpsWork');
    if(screening){
      take('cmdA cmdB cmdCa cmdCb cmdCc cmdCd education marital job health oralHealth care night day fatigue tinnitus bite rheum familyRheum swollen injury head6 migraine sleepPain sleep dentistCount');
      if(v.swollen==='1')take('chronic');
      if(v.injury==='1')take('priorPain');
      choice('specialists','hno neuro ortho other');
      choice('therapies','splint physio meds other');
      if(v.therapies?.includes('splint')){
        take('splintCount splintNow');
        if(v.splintNow==='1')take('splintDuration splintUnit');
      }
    }
    if(v.modules.includes('fua')){
      take('sf1 sq5 sq8 sq9 sq13 reference cheek tongue wear1okklusal wear2inzisal wear2palatinal wear3okklusal wear6okklusal wear5inzisal wear4okklusal');
      if(v.sf1==='1'){
        take('sf2y sf2m');choice('sf3','constant intermittent none');
        if(['constant','intermittent'].includes(v.sf3))take('sf4a sf4b sf4c sf4d');
      }
      if(v.sq5==='1')take('sq6y sq6m sq7a sq7b sq7c sq7d headacheExclusion');
      if(v.sq8==='1')choice('noiseSide','r l none');
      if(v.sq9==='1'){
        take('sq10 sq11');
        if(v.sq10==='1')choice('lockSide','r l');
        if(v.sq11==='1'){
          take('sq12');
          if(v.sq12==='0')choice('intermittentSide','r l');
        }
      }
      if(v.sq13==='1')take('sq14');
      choice('midlineSide','r l none');
      choice('openingPattern','straight deviation_r deviation_l deflection_r deflection_l');
      for(const side of ['R','L']){
        choice('examPain'+side,'none temporalis masseter joint other_muscle non_mastic');
        choice('headache'+side,'none temporal other');
        choice('directions'+side,'rl ll pr');
        for(let i=0;i<3;i++)choice('target'+side+i,'0 1 2 3 4');
        if(['temporalis','masseter'].some(k=>v['examPain'+side]?.includes(k)))take('palp5'+side);
      }
      for(const key of Object.keys(v)){
        if(/^(?:(?:open|passive|right|left|pro|palp|palpJoint|extra|sound|exc|block)[RL]|dyn|static)-[0-8]-(pain|familiar|headache|spread|referred|open|close|patient|examiner|lock)$/.test(key)&&binary(v[key])!==null){
          items['item_'+key.replaceAll('-','_')]=+v[key];
        }
      }
    }
    return items;
  }
  function record(values,visit,diagnosisLabels){
    const {day,firstname,surname,birthdate,modules}=visit;
    const valid=d=>caseAnalysis.date(d)!=='–';
    const identity=firstname&&surname&&valid(birthdate)?JSON.stringify([firstname.toLowerCase(),surname.toLowerCase(),birthdate]):null;
    const age=valid(day)&&valid(birthdate)&&day>=birthdate?+day.slice(0,4)- +birthdate.slice(0,4)-Number(day.slice(5)<birthdate.slice(5)):null;
    const sel=questionnaireSelection(values),score=evaluateCase(values),fua=modules.includes('fua');
    const data={visit_date:valid(day)?day:'',age_years:age,sex:['m','w','d'].includes(values.sex)?values.sex:'',
      screening:+modules.includes('screen'),fua:+fua,axis_ii:+modules.includes('axis'),
      screening_pain:binary(visit.pain),gcps_selected:+sel.gcps,phq4_selected:+sel.phq};
    for(const [key,name] of Object.entries(forms))data[name+'_selected']=+sel.axis(key);
    const byName=new Map(visit.metrics.map(m=>[m.name,m.value]));
    for(const [key,name] of Object.entries(metrics))data[key]=byName.get(name);
    Object.assign(data,{gcps_grade:visit.grade,gcps_day_points:score.dayPts,gcps_score_points:score.scorePts,
      pss_helplessness_raw:score.h,pss_self_efficacy_raw:score.s,
      phq9_item9_positive:sel.axis('mood')&&/^[0-3]$/.test(values.mood9)?+visit.warning:null,
      drawing_marked:sel.drawing?+(visit.drawing==='Markiert'):null,
      pain_regions:fua&&sel.drawing?numeric(values.painRegions):null,
      open_interrupted:fua?binary(values.openInterrupted):null,midline_mm:fua?numeric(values.midline):null});
    const paths=fua?diagnosticPaths(values):null;
    const keys=Object.keys(diagnosisLabels);
    for(const [id,key] of [['pain','diagnoses'],['joint_r','diagnosisJointR'],['joint_l','diagnosisJointL']]){
      data['dx_'+id]=fua?codes(values[key],keys):'';
      data['suggested_'+id]=fua?codes(paths.groups[key],keys):'';
    }
    data.suggested_side_unknown=paths?.unassigned||'';
    return {identity,data,items:answers(values,sel)};
  }
  function summary(records){
    const ids=new Map();
    const rows=records.map(({identity,data,items},i)=>{
      const key=identity??i;
      if(!ids.has(key))ids.set(key,'P'+String(ids.size+1).padStart(4,'0'));
      return {data:{subject_id:ids.get(key),source_index:i+1,...data},items};
    });
    const extra=[...new Set(rows.flatMap(r=>Object.keys(r.items)))].sort();
    const headers=Object.keys(rows[0].data);
    return {rows,extra,headers};
  }
  function csv({rows,headers,extra},includeItems=false){
    const columns=includeItems?headers.concat(extra):headers;
    const cell=value=>{
      if(typeof value==='number')return Number.isFinite(value)?String(value).replace('.',','):'';
      let text=String(value??'');
      if(/^[\s]*[=+@-]/.test(text))text="'"+text;
      return /[;"\r\n]/.test(text)?'"'+text.replaceAll('"','""')+'"':text;
    };
    const lines=rows.map(({data,items})=>columns.map(k=>cell(data[k]??items[k])).join(';'));
    return '\uFEFF'+[columns.join(';'),...lines].join('\r\n')+'\r\n';
  }
  return {letter,record,summary,csv,metrics};
})();

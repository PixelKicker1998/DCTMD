function caseModules(values){
  if(Array.isArray(values.modules))return values.modules;
  if(values.protocol==='screen')return ['screen'];
  return values.protocol==='full'?['fua','axis']:['screen','fua','axis'];
}
// Older cases without an explicit selection include the entire Axis II battery.
// The screening can supply the shared pages even if they are omitted from Axis II.
function questionnaireSelection(values){
  const modules=caseModules(values);
  const screening=modules.includes('screen')&&values.screenPain==='1';
  const axis=key=>modules.includes('axis')&&(!values.axisForms||values.axisForms.includes(key));
  const phqKeys=[
    ...(axis('mood')?['mood1','mood2']:['phq1','phq2']),
    ...(axis('gad')?['gad1','gad2']:['phq3','phq4'])
  ];
  return {axis,screening,phqKeys,phq:screening||axis('mood')&&axis('gad'),
    gcps:screening||axis('gcps'),drawing:screening||axis('drawing')};
}
// Nur vollständig und plausibel beantwortete Summenskalen auswerten.
// Die JFLS hat eigene Regeln für ausgelassene Aktivitäten (DC/TMD Scoring Manual).
function evaluateCase(values){
  const {axis,screening,phqKeys,phq:includePhq,gcps}=questionnaireSelection(values);
  function read(key,max,min=0){
    if(key.startsWith('gcps')&&!gcps&&values.modules)return null;
    const value=values[key];
    return /^\d+$/.test(value)&&+value>=min&&+value<=max?+value:null;
  }
  const total=items=>items.includes(null)?null:items.reduce((sum,n)=>sum+n,0);
  const items=(prefix,n,max,min=0)=>Array.from({length:n},(_,i)=>read(prefix+(i+1),max,min));
  const sum=(...args)=>total(items(...args));
  function normalized(keys){
    const s=total(keys.map(k=>read('gcps'+k,10)));
    return s===null?null:Math.round(s*10/3);
  }
  const cpi=normalized(['Current','Worst','Average']);
  const disability=normalized(['Daily','Social','Work']);
  const days=read('gcpsDisabilityDays',30),days6=read('gcpsDays6m',184);
  const dayPts=days===null?null:days<=1?0:days===2?1:days<=5?2:3;
  const scorePts=disability===null?null:disability<30?0:disability<50?1:disability<70?2:3;
  const points=total([dayPts,scorePts]);
  const grade=[points,cpi,days6].includes(null)?null:days6===0&&cpi===0&&disability===0&&days===0?'0':points>=5?'IV':points>=3?'III':cpi>=50?'II':'I';
  const short=total([read('cmdA',2),read('cmdB',1),read('cmdCa',1)]);
  const long=total([short,...['b','c','d'].map(c=>read('cmdC'+c,1))]);
  const phq=includePhq||!values.modules?total(phqKeys.map(key=>read(key,3))):null;
  const stress=axis('pss')?items('pss',10,5,1):Array(10).fill(null);
  const efficacy=[4,5,7,8];
  const h=total(stress.filter((_,i)=>!efficacy.includes(i+1)));
  const s=total(stress.filter((_,i)=>efficacy.includes(i+1)));
  // Antwortbogen 1–5, Profil 0–40. Positiv formulierte Items umpolen.
  const pss=h===null||s===null?null:h-6+20-s;
  const jaw=axis('jfls')?items('jfls',20,10):Array(20).fill(null);
  function mean(start,end,missing){
    const data=jaw.slice(start-1,end).filter(n=>n!==null);
    return data.length>=end-start+1-missing?total(data)/data.length:null;
  }
  const domains=[mean(1,6,2),mean(7,10,1),mean(13,20,2)];
  const jfls=domains.includes(null)?null:total(domains)/3;
  const obcItems=axis('obc')?items('obc',21,4):Array(21).fill(null);
  const obc=total(obcItems),obcSleep=total(obcItems.slice(0,2)),obcAwake=total(obcItems.slice(2));
  const profile=[];
  function row(name,value,max,limits=[],labels=[]){
    const level=limits.filter(n=>value>=n).length;
    profile.push({name,value,max,description:value===null?'Offen':labels[level]||''});
  }
  if(screening){
    row('CMD kurz',short,4,[2],['Unter Grenzwert','Ab Grenzwert 2']);
    row('CMD lang',long,7,[3],['Unter Grenzwert','Ab Grenzwert 3']);
  }
  if(axis('mood'))row('PHQ-9 · Depressivität',sum('mood',9,3),27,[5,10,15,20],['Normal','Mild','Moderat','Mittelgradig','Schwer']);
  if(axis('body'))row('PHQ-15 · Somatisierung',sum('body',15,2),30,[5,10,15],['Minimal','Mild','Moderat','Schwer']);
  if(axis('gad'))row('GAD-7 · Ängstlichkeit',sum('gad',7,3),21,[5,10,15],['Normal','Mild','Moderat','Schwer']);
  if(axis('pss'))row('PSS-10 · Stress',pss,40,[14,27],['Gering','Moderat','Schwer']);
  if(axis('pcs'))row('PCS · Katastrophisierung',sum('pcs',13,4),52,[30],['Normal','Klinisch relevant']);
  if(axis('obc')){
    row('OBC · Gesamt',obc,84,[],['Fragen 1–21']);
    row('Schlafbruxismus',obcSleep,8,[],['Fragen 1–2']);
    row('Wachbruxismus',obcAwake,76,[],['Fragen 3–21']);
  }
  if(axis('jfls')){
    row('JFLS-20 · Global',jfls,10,[],[jaw.filter(n=>n!==null).length+' von 20 Angaben']);
    profile.at(-1).showMean=true;
  }
  if(axis('ohip'))row('OHIP-G 14 · Lebensqualität',sum('ohip',14,4),56);
  return {cpi,disability,dayPts,scorePts,points,grade,short,long,phq,profile,h,s,domains,pss,jfls,obc,obcSleep,obcAwake};
}

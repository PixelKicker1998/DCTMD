// Nur vollständig und plausibel beantwortete Summenskalen auswerten.
// Die JFLS hat eigene Regeln für ausgelassene Aktivitäten (DC/TMD Scoring Manual).
function evaluateCase(values){
  function read(key,max,min=0){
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
  const full=values.protocol!=='screen';
  const phq=full?total([...items('mood',2,3),...items('gad',2,3)]):sum('phq',4,3);
  const stress=items('pss',10,5,1);
  const efficacy=[4,5,7,8];
  const h=total(stress.filter((_,i)=>!efficacy.includes(i+1)));
  const s=total(stress.filter((_,i)=>efficacy.includes(i+1)));
  // Antwortbogen 1–5, Profil 0–40. Positiv formulierte Items umpolen.
  const pss=h===null||s===null?null:h-6+20-s;
  const jaw=items('jfls',20,10);
  function mean(start,end,missing){
    const data=jaw.slice(start-1,end).filter(n=>n!==null);
    return data.length>=end-start+1-missing?total(data)/data.length:null;
  }
  const domains=[mean(1,6,2),mean(7,10,1),mean(13,20,2)];
  const jfls=domains.includes(null)?null:+(total(domains)/3).toFixed(2);
  const profile=[];
  function row(name,value,max,limits=[],labels=[]){
    const level=limits.filter(n=>value>=n).length;
    profile.push({name,value,max,description:value===null?'Offen':labels[level]||''});
  }
  if(values.protocol!=='full'&&values.screenPain==='1'){
    row('CMD kurz',short,4,[2],['Unter Grenzwert','Ab Grenzwert 2']);
    row('CMD lang',long,7,[3],['Unter Grenzwert','Ab Grenzwert 3']);
  }
  if(full){
    row('PHQ-9 · Depressivität',sum('mood',9,3),27,[5,10,15,20],['Normal','Mild','Moderat','Mittelgradig','Schwer']);
    row('PHQ-15 · Somatisierung',sum('body',15,2),30,[5,10,15],['Minimal','Mild','Moderat','Schwer']);
    row('GAD-7 · Ängstlichkeit',sum('gad',7,3),21,[5,10,15],['Normal','Mild','Moderat','Schwer']);
    row('PSS-10 · Stress',pss,40,[14,27],['Gering','Moderat','Schwer']);
    row('PCS · Katastrophisierung',sum('pcs',13,4),52,[30],['Normal','Klinisch relevant']);
    row('OBC · Orale Aktivitäten',sum('obc',21,4),84,[1,25],['Keine','Gering','Hoch']);
    row('JFLS-20 · Global',jfls,10,[],[jaw.filter(n=>n!==null).length+' von 20 Angaben']);
    row('OHIP-G 14 · Lebensqualität',sum('ohip',14,4),56);
  }
  return {cpi,disability,dayPts,scorePts,points,grade,short,long,phq,profile,h,s,domains,pss,jfls};
}

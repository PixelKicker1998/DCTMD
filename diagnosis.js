const flowCriteria={
  pain:'Regionaler, veränderbarer Schmerz · SF 3/4',
  site:'Schmerzort bestätigt · U1a',
  muscle:'Bekannter Muskelschmerz am bestätigten Ort · U4/9',
  five:'Bekannter Muskelschmerz bei 5 s Palpation · U9',
  referred:'Über die Muskelgrenze hinaus · U9',
  spread:'Über die palpierte Stelle hinaus · U9',
  lock:'Frühere Klemme mit Essbeeinträchtigung · SF 9/10',
  width:'Passive Öffnung inkl. Overbite ≥ 40 mm · U4c',
  noise:'Geräusch vom Patienten angegeben · SF 8 / U6/7',
  click:'Knacken in erforderlicher Kombination · U6/7',
  recurring:'Intermittierende Klemme · SF 11/12',
  noiseDJ:'Geräuschanamnese · SF 8 / U6/7',
  crepitus:'Reiben vom Untersucher festgestellt · U6/7',
  related:'Myalgie oder Arthralgie im Befund',
  head:'Veränderbarer Schläfenkopfschmerz · SF 5/7',
  temple:'Schläfenlokalisation bestätigt · U1b',
  typical:'Bekannter Kopfschmerz · U4/5/9',
  excluded:'Keine bessere Erklärung durch andere Diagnose',
  articular:'Bekannter Gelenkschmerz · U4/5/9',
  reduce:'Bei klinischer Klemme reponierbar? · U8'
};

// UKW-Flussdiagramme 12/2018. Die Auswertung liest nur Befunde, niemals die
// Auswahl des Behandlers. Ein offener Knoten hat keinen ausgehenden Pfad.
function diagnosticPaths(values){
  const read=k=>values[k]==='1'?true:values[k]==='0'?false:null;
  const any=(...xs)=>xs.includes(true)?true:xs.includes(null)?null:false;
  const all=(...xs)=>xs.includes(false)?false:xs.includes(null)?null:true;
  const not=x=>x===null?null:!x;
  const includes=(k,x)=>{
    const selected=values[k];
    if(!Array.isArray(selected)||!selected.length)return null;
    if(selected.includes('none')&&(k==='noiseSide'||selected.length>1))return null;
    return selected.includes(x);
  };
  const sides=['R','L'];
  const result={groups:{diagnoses:[],diagnosisJointR:[],diagnosisJointL:[]},sides:{},opening:null,unassigned:null};
  if(Array.isArray(values.modules)?!values.modules.includes('fua'):values.protocol==='screen')return result;
  const activities=k=>any(...[...'abcd'].map(c=>read(k+c)));
  const pain=read('sf1')===true?
    (values.sf3==='none'?false:['constant','intermittent'].includes(values.sf3)?activities('sf4'):null):read('sf1');
  const headache=read('sq5')===true?activities('sq7'):read('sq5');
  const lock=read('sq9')===true?read('sq10'):read('sq9');
  const intermittent=read('sq9')===true?(read('sq11')===true?not(read('sq12')):read('sq11')):read('sq9');
  const validMm=x=>/^-?\d+(\.\d+)?$/.test(x)&&Number.isFinite(+x);
  if(validMm(values.openPassive)&&+values.openPassive>=0&&validMm(values.overbite)&&read('openInterrupted')!==true){
    result.opening=+(+values.openPassive+ +values.overbite).toFixed(4);
  }
  const limited=result.opening===null?null:result.opening<40;
  const withoutReduction=limited?'dd_no_reduction_limited':'dd_no_reduction';
  const forSide=(condition,key,side)=>condition===true?includes(key,side.toLowerCase()):condition;
  if(lock===true&&limited!==null&&!values.lockSide?.length)result.unassigned=withoutReduction;
  const opening=['open','passive'],motions=[...opening,'right','left','pro'];
  for(const side of sides){
    const traces=[{},{}],painDx=[],jointDx=result.groups['diagnosisJoint'+side];
    const record=(i,id,value,label)=>{traces[i][id]={value,label};return value;};
    const symptom=(...args)=>record(0,...args);
    const joint=(...args)=>record(1,...args);
    const location=key=>includes('examPain'+side,key);
    const finding=(prefix,i,kind='familiar')=>{
      const key=prefix+side+'-'+i+'-';
      const flag=read(key+kind);
      // Ein ausdrücklich schmerzfreier Test kann keinen bekannten Schmerz auslösen.
      if(kind==='familiar'&&read(key+'pain')===false)return flag===true?null:false;
      return flag;
    };
    const muscle=any(location('temporalis'),location('masseter'));
    const articular=location('joint');
    let myalgia=pain,arthralgia=pain;
    symptom('pain',pain,flowCriteria.pain);
    if(pain===true){
      symptom('site',any(muscle,articular),flowCriteria.site);
      myalgia=muscle;
      if(muscle===true){
        const matched=[0,1].filter(i=>location(['temporalis','masseter'][i])===true);
        const palp=matched.flatMap(i=>[0,1,2].map(j=>i*3+j));
        const familiar=palp.filter(i=>finding('palp',i)===true);
        const provoked=any(...matched.flatMap(i=>opening.map(prefix=>finding(prefix,i))),
          ...palp.map(i=>finding('palp',i)));
        myalgia=symptom('muscle',provoked,flowCriteria.muscle);
        if(myalgia===true)painDx.push('myalgia');
        if(myalgia!==null){
          const withPalpation=read('palp5'+side)===true?any(...palp.map(i=>finding('palp',i))):null;
          symptom('five',withPalpation,flowCriteria.five);
          if(withPalpation===true){
            const referred=any(...familiar.map(i=>finding('palp',i,'referred')));
            symptom('referred',referred,flowCriteria.referred);
            if(referred===true)painDx.push('myofascial_referred');
            if(referred===false){
              const spread=any(...familiar.map(i=>finding('palp',i,'spread')));
              symptom('spread',spread,flowCriteria.spread);
              if(spread!==null)painDx.push(spread?'myofascial':'local_myalgia');
            }
          }
        }
      }
      arthralgia=articular;
      if(articular===true){
        arthralgia=symptom('articular',any(...motions.map(p=>finding(p,2)),finding('palpJoint',0),finding('palpJoint',1)),
          flowCriteria.articular);
        if(arthralgia===true)painDx.push('arthralgia_'+side.toLowerCase());
      }
    }
    const previous=forSide(lock,'lockSide',side);
    const reported=any(forSide(read('sq8'),'noiseSide',side),finding('sound',0,'patient'),
      finding('exc',0,'patient'),finding('exc',1,'patient'));
    joint('lock',previous,flowCriteria.lock);
    if(previous===true){
      joint('width',not(limited),flowCriteria.width);
      if(limited!==null)jointDx.push(withoutReduction);
    }
    if(previous===false){
      joint('noise',reported,flowCriteria.noise);
      if(reported===true){
        const op=finding('sound',0,'open'),cl=finding('sound',0,'close'),ex=finding('exc',0,'examiner');
        const click=any(all(op,cl),all(any(op,cl),ex));
        joint('click',click,flowCriteria.click);
        if(click===true){
          const recurring=forSide(intermittent,'intermittentSide',side);
          joint('recurring',recurring,flowCriteria.recurring);
          if(recurring===false)jointDx.push('dd_reduction');
          if(recurring===true){
            const detected=finding('block',0,'lock');
            const reduction=detected===false?true:detected===true?any(finding('block',0,'patient'),finding('block',0,'examiner')):null;
            joint('reduce',reduction,detected===false?'Klemme klinisch nicht feststellbar · U8':'Durch Manöver reponierbar · U8');
            if(reduction!==null)jointDx.push(reduction?'dd_reduction_lock':'dd_no_reduction_limited');
          }
        }
      }
    }
    joint('noiseDJ',reported,flowCriteria.noiseDJ);
    if(reported===true){
      const crepitus=any(finding('sound',1,'open'),finding('sound',1,'close'),finding('exc',1,'examiner'));
      joint('crepitus',crepitus,flowCriteria.crepitus);
      if(crepitus===true)jointDx.push('degenerative');
    }
    result.sides[side]={traces,painDx,jointDx,related:any(myalgia,arthralgia)};
  }
  const related=any(...sides.map(s=>result.sides[s].related));
  for(const side of sides){
    const {traces,painDx}=result.sides[side];
    function check(id,value,label){
      traces[0][id]={value,label};
      return value===true;
    }
    if(check('related',related,flowCriteria.related)&&
       check('head',headache,flowCriteria.head)&&
       check('temple',includes('headache'+side,'temporal'),flowCriteria.temple)&&
       check('typical',any(...[...motions.map(p=>p+side+'-0'),...[0,1,2].map(i=>'palp'+side+'-'+i)].map(k=>read(k+'-headache'))),flowCriteria.typical)&&
       check('excluded',read('headacheExclusion'),flowCriteria.excluded)){
      painDx.push('headache');
    }
    for(const dx of painDx)if(!result.groups.diagnoses.includes(dx))result.groups.diagnoses.push(dx);
  }
  return result;
}

// Koordinaten im Originalblatt (1307 × 1010). Knoten und Verbindungen
// verwenden dieselben IDs wie die Auswertung und die textliche Begründung.
const flowGeometry=[
  {
    pain:[301,223,351,77,'477,300 477,324','652,261 736,261 736,376 820,376'],
    site:[329,324,298,43,'477,367 477,389','627,345 724,345 724,376 820,376'],
    muscle:[203,397,244,126,'255,523 255,784','447,460 531,460 531,553'],
    five:[402,553,258,44,'531,597 531,612 604,612 604,627',''],
    referred:[501,627,205,56,'604,683 605,802','501,657 493,657 493,683'],
    spread:[402,683,183,55,'494,738 494,757','402,708 376,708 376,805'],
    articular:[713,410,163,225,'794,635 794,757','713,523 685,523 685,428 659,428'],
    related:[809,209,290,27,'955,236 955,257',''],
    head:[783,257,343,76,'955,333 955,360 1045,360 1045,387','783,295 758,295 758,376 820,376'],
    temple:[961,387,169,76,'1045,463 1045,490','961,426 924,426 924,406 888,406'],
    typical:[956,490,179,142,'1046,632 1046,662','956,561 888,561 888,406'],
    excluded:[956,662,180,76,'1046,738 1046,784','956,700 888,700 888,406']
  },{
    lock:[609,212,175,92,'696,304 696,421','609,258 579,258'],
    width:[629,421,135,59,'697,480 697,502 727,502 727,674','629,451 597,451 597,590'],
    noise:[324,212,255,92,'451,304 451,319','324,258 282,258 282,395'],
    click:[325,319,253,110,'451,429 451,442','325,374 282,374 282,395'],
    recurring:[351,442,201,77,'452,519 452,533','351,478 321,478 321,617'],
    reduce:[352,533,201,60,'452,593 452,665','553,562 597,562 597,590'],
    noiseDJ:[829,212,212,126,'935,338 935,374','1041,275 1076,275 1076,451'],
    crepitus:[832,374,205,60,'935,434 935,626','1037,403 1076,403 1076,451']
  }
];
const flowEndpoints={
  myalgia:[252,812,66,29],local_myalgia:[376,834,61,29],myofascial:[494,786,54,29],
  myofascial_referred:[605,831,89,29],arthralgia:[794,786,70,29],headache:[1046,819,86,35],
  dd_no_reduction_limited:[598,632,112,42],dd_no_reduction:[693,728,114,55],
  dd_reduction:[321,650,64,33],dd_reduction_lock:[452,711,100,46],degenerative:[935,668,73,42],
  other:[888,376,68,30],otherPain:[582,429,76,29],otherJoint:[282,434,50,39],otherDJ:[1076,490,50,39]
};
// Position der Antwort am jeweiligen Ja- bzw. Nein-Zweig des Originalbogens.
const flowAnswers={
  pain:[[450,312],[683,249]],site:[[477,383],[651,335]],muscle:[[234,536],[468,448]],
  five:[[550,609],[653,538]],referred:[[625,705],[467,657]],spread:[[470,749],[351,746]],
  articular:[[771,648],[687,499]],related:[[977,246],[1127,222]],head:[[934,346],[756,283]],
  temple:[[1024,476],[937,444]],typical:[[1024,646],[932,577]],excluded:[[1024,772],[932,686]],
  lock:[[718,316],[594,280]],width:[[715,493],[607,465]],noise:[[474,312],[302,272]],
  click:[[475,436],[303,386]],recurring:[[475,526],[301,493]],reduce:[[474,607],[575,549]],
  noiseDJ:[[957,352],[1067,289]],crepitus:[[957,450],[1065,415]]
};
const flowLabels={
  myalgia:['Myalgie'],local_myalgia:['Lokale','Myalgie'],myofascial:['Myofaszialer','Schmerz'],
  myofascial_referred:['Myofaszialer Schmerz','mit Übertragung'],arthralgia:['Arthralgie'],
  headache:['Auf CMD zurückgeführte','Kopfschmerzen'],
  dd_no_reduction_limited:['Diskusverlagerung','ohne Reposition, mit','Mundöffnungseinschränkung'],
  dd_no_reduction:['Diskusverlagerung','ohne Reposition, ohne','Mundöffnungseinschränkung'],
  dd_reduction:['Diskusverlagerung','mit Reposition'],
  dd_reduction_lock:['Diskusverlagerung','mit Reposition und','intermittierender Klemme'],
  degenerative:['Degenerative','Gelenkerkrankung'],
  other:['Weitere','Schmerzdiagnosen','untersuchen'],otherPain:['Weitere','Schmerzdiagnosen','untersuchen'],
  otherJoint:['Weitere','Diagnosen','untersuchen'],otherDJ:['Weitere','Diagnosen','untersuchen']
};
// The original raster contains German text. Other languages use the same
// decision nodes, coordinates, branch paths and trace, with scalable labels.
function translatedChart(index,trace,language){
  const t=source=>i18n.text(source,language);
  const direction=language==='ar'?'rtl':'ltr';
  const measure=document.createElement('canvas').getContext('2d');
  measure.font='600 16px Arial, sans-serif';
  function caption(source,x,y,w,h,limit=17){
    const words=t(source).split(' ');
    let size=limit,rows;
    for(;size>=7;size--){
      rows=[''];
      const fits=line=>measure.measureText(line).width*size/16<=w;
      for(const word of words){
        const line=(rows.at(-1)+' '+word).trim();
        if(rows.at(-1)&&!fits(line))rows.push(word);
        else rows[rows.length-1]=line;
      }
      if(rows.length*size*1.15<=h&&rows.every(fits))break;
    }
    return rows.map((row,i)=>`<text direction="${direction}" x="${x}" y="${y+(i-(rows.length-1)/2)*size*1.15+size*.34}" font-size="${size}">${row}</text>`).join('');
  }
  const ends=index?{
    dd_reduction:'Diskusverlagerung mit Reposition',dd_reduction_lock:'Diskusverlagerung mit Reposition und intermittierender Klemme',
    dd_no_reduction_limited:'Diskusverlagerung ohne Reposition mit Öffnungseinschränkung',
    dd_no_reduction:'Diskusverlagerung ohne Reposition ohne Öffnungseinschränkung',
    degenerative:'Degenerative Gelenkerkrankung',otherJoint:'Weitere Diagnosen prüfen',otherDJ:'Weitere Diagnosen prüfen'
  }:{
    myalgia:'Myalgie',local_myalgia:'Lokalisierte Myalgie',myofascial:'Myofaszialer Schmerz',myofascial_referred:'Myofaszialer Schmerz mit Übertragung',
    arthralgia:'Arthralgie',headache:'CMD-assoziierter Kopfschmerz',other:'Weitere Diagnosen prüfen',otherPain:'Weitere Diagnosen prüfen'
  };
  function endpoint(id){
    const [x,y,rx,ry]=flowEndpoints[id];
    return caption(ends[id],x,y,rx*1.72,ry*1.52,16);
  }
  const edges=[],nodes=[];
  const path=points=>{if(points)edges.push(`<polyline points="${points}"/>`);};
  for(const [id,[x,y,w,h,yes,no]] of Object.entries(flowGeometry[index])){
    path(yes);path(no);
    const label=trace[id]?.label||flowCriteria[id];
    nodes.push(`<g opacity="${trace[id]?1:.46}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="white" stroke="#68809b" stroke-width="2"/>
      ${caption(label,x+w/2,y+h/2,w-12,h-6)}</g>`);
    for(const [i,p] of [yes,no].entries()){
      if(!p)continue;
      const [x,y]=flowAnswers[id][i];
      nodes.push(`<g fill="#76889e">${caption(i?'Nein':'Ja',x,y,34,18,13)}</g>`);
    }
  }
  if(!index){
    for(const points of ['477,389 325,389 325,397','477,389 794,389 794,410','255,539 461,539 461,553','660,575 685,575 685,428 659,428'])path(points);
  }else{
    for(const points of ['321,683 321,809 500,809','452,757 452,809','693,783 693,809 500,809','598,674 550,704 550,809','935,710 935,809'])path(points);
    nodes.push(caption('MRT bei Indikation',500,832,410,32),caption('CT bei Indikation',935,832,270,32));
  }
  for(const id of Object.keys(ends)){
    const [x,y,rx,ry]=flowEndpoints[id];
    nodes.push(`<g opacity=".46"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#e1edfc" stroke="#68809b" stroke-width="2"/>${endpoint(id)}</g>`);
  }
  const base=`<g fill="none" stroke="#b1bfd0" stroke-width="3">${edges.join('')}</g>
    <g fill="#172c50" font-weight="600">${nodes.join('')}</g><text x="678" y="891" font-size="14" fill="#65748c">DC/TMD · UKW 12/18</text>`;
  return {base,endpoint,answer:(value,width)=>caption(value?'Ja':'Nein',0,0,width-4,20,16)};
}

function markedFlow(side,index,selected=[],language='de'){
  const trace=side.traces[index],marks=[],lines=[],badges=[],windows=[];
  const chart=language==='de'?null:translatedChart(index,trace,language);
  const ends=new Set(index?side.jointDx:side.painDx.map(k=>k.startsWith('arthralgia')?'arthralgia':k));
  const blue='#074cc4',green='#006852',ink='#172c50',amber='#a55300';
  function line(points){
    if(!points)return;
    lines.push(`<polyline points="${points}" stroke="white" stroke-width="10"/><polyline points="${points}" stroke="${blue}" stroke-width="6"/>`);
  }
  for(const [id,{value}] of Object.entries(trace)){
    const [x,y,w,h,yes,no]=flowGeometry[index][id];
    const color=value===null?amber:blue;
    windows.push(`M${x} ${y}h${w}v${h}h-${w}Z`);
    marks.push(`<rect data-node="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="${color}" stroke-width="5" ${value===null?'stroke-dasharray="11 7"':''}/>`);
    if(value===null)continue;
    const [bx,by]=flowAnswers[id][value?0:1];
    const tight=id==='lock'&&!value;
    const width=tight?32:value?34:48;
    badges.push(`<g data-answer="${id}" transform="translate(${bx} ${by})">
      <rect x="${-width/2}" y="-11" width="${width}" height="22" rx="6" fill="${blue}"/>
      ${chart?`<g fill="white" font-weight="700">${chart.answer(value,width)}</g>`:`<text y="${tight?5:6}" font-size="${tight?13:17}" font-weight="700" fill="white">${value?'Ja':'Nein'}</text>`}</g>`);
    line(value?yes:no);
    if(value===false){
      if(['pain','site','head','temple','typical','excluded'].includes(id))ends.add('other');
      if(['noise','click'].includes(id))ends.add('otherJoint');
      if(['noiseDJ','crepitus'].includes(id))ends.add('otherDJ');
      if(id==='articular')ends.add('otherPain');
    }
  }
  if(trace.muscle){
    line('477,389 325,389 325,397');
    if(trace.muscle.value===true)line('255,539 461,539 461,553');
    if(trace.five?.value===false){
      line('660,575 685,575 685,428 659,428');ends.add('otherPain');
    }
  }
  if(trace.articular)line('477,389 794,389 794,410');
  // Die manuelle Auswahl ergänzt nur den Endpunkt. Sie verändert keinen Befundweg.
  for(const key of new Set([...ends,...selected])){
    if(!Object.hasOwn(flowEndpoints,key))continue;
    const [cx,cy,rx,ry]=flowEndpoints[key],label=flowLabels[key];
    const color=key.startsWith('other')?blue:ends.has(key)?green:ink;
    const size=Math.min(17,...label.map(t=>Math.floor(3.2*rx/t.length)));
    const text=chart?chart.endpoint(key):label.map((t,i)=>`<text x="${cx}" y="${cy+(i-(label.length-1)/2)*(size+1)+size*.34}">${t}</text>`).join('');
    marks.push(`<g data-end="${key}" font-size="${size}" font-weight="600" fill="white">
      <ellipse cx="${cx}" cy="${cy}" rx="${rx+1}" ry="${ry+1}" stroke="white" stroke-width="2" fill="${color}"/>${text}</g>`);
    if(selected.includes(key)){
      badges.push(`<g data-selected="${key}" transform="translate(${cx+rx*.90} ${cy-ry*.94})">
        <circle r="16" stroke="white" stroke-width="3" fill="${ink}"/>
        <path d="M-8 0l6 6 11-13" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    }
  }
  // Ein einziges transparentes Weißfeld lässt die durchlaufenen Knoten frei.
  // Es funktioniert auch in der Druckansicht ohne externe SVG-Referenzen.
  const veil=`<path class="flow-muted" fill="white" fill-opacity=".64" fill-rule="evenodd" d="M${index?226:174} 203H1160V868H${index?226:174}Z${windows.join('')}"/>`;
  if(chart)return `<span class="flow-image" translate="no"><svg viewBox="155 125 1040 805" text-anchor="middle" font-family="Arial, sans-serif" role="img" aria-label="${i18n.text(index?'Gelenkdiagnosen':'Schmerzdiagnosen und Kopfschmerzen',language)}">
    ${chart.base}<g fill="none" stroke-linejoin="round" stroke-linecap="round">${lines.join('')}</g>${marks.join('')}${badges.join('')}</svg></span>`;
  return `<span class="flow-image"><img src="assets/flussdiagramm-${index+1}.png" alt="${index?'Gelenkdiagnosen':'Schmerzdiagnosen und Kopfschmerzen'} · UKW 12/18"><svg aria-hidden="true" viewBox="0 0 1307 1010" text-anchor="middle" font-family="Arial, sans-serif">
    ${veil}<g fill="none" stroke-linejoin="round" stroke-linecap="round">${lines.join('')}</g>${marks.join('')}${badges.join('')}</svg></span>`;
}

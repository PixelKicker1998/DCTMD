// German patient information for adults. Sources and limits of the defaults are in README.md.
// Keep these editorial choices separate from the diagnostic algorithms and from stored case data.
const handouts=(()=>{
  // Plain title, explanation, illustration, daily impact, discussion point, suggested topics.
  const muscle='rest exercise warmth relax follow';
  const joint='rest food physio follow';
  const disc='Eine kleine Scheibe liegt zwischen den Knochen im Kiefergelenk. Sie hilft dabei, den Druck zu verteilen.';
  const topics={
    myalgia:['Wenn die Kaumuskeln schmerzen','Zum Kauen brauchen Sie Muskeln an der Wange und an der Schläfe. Bei einer Myalgie kommt der bekannte Schmerz aus diesen Muskeln.','muscle','Beim Kauen oder Gähnen kann es ziehen. Manche Menschen spüren den Schmerz auch, wenn sie den Kiefer in Ruhe lassen.','Wann tut es weh? Achten Sie darauf, ob Sie beim Arbeiten oder bei Stress die Zähne aufeinanderpressen.',muscle],
    local_myalgia:['Schmerz an einer Muskelstelle','Ein Teil eines Kaumuskels tut weh. Bei der Untersuchung löst Druck auf diese Stelle den Schmerz aus, den Sie schon kennen.','local','Der Schmerz bleibt dort, wo auf den Muskel gedrückt wird. Festes Kauen kann die Stelle zusätzlich belasten.','Zeigen Sie bei Ihrem nächsten Termin, wo genau es weh tut und welche Bewegungen Ihnen schwerfallen.',muscle],
    myofascial:['Schmerz im Kaumuskel','Beim Druck auf eine empfindliche Stelle breitet sich der bekannte Schmerz aus. Er reicht über den Druckpunkt hinaus, bleibt aber im selben Muskel.','muscle','Ein größerer Teil der Wange oder der Schläfe kann wehtun. Das kann das Kauen oder Sprechen erschweren.','Beobachten Sie, wann Sie den Kiefer anspannen. Besprechen Sie mit uns, was die Muskeln entlasten kann.',muscle+' physio'],
    myofascial_referred:['Wenn der Schmerz ausstrahlt','Der Schmerz beginnt in einem Kaumuskel. Bei der Untersuchung ist er auch außerhalb dieses Muskels zu spüren. Das nennt man übertragenen Schmerz.','referred','Sie können den Schmerz zum Beispiel an einem Zahn spüren. Das Gehirn kann Signale aus nahe gelegenen Bereichen manchmal schwer zuordnen.','Lassen Sie neue Zahnschmerzen prüfen. Auch ein Zahn selbst kann die Ursache sein.',muscle+' physio'],
    arthralgia:['Schmerz im Kiefergelenk','Direkt vor jedem Ohr liegt ein Kiefergelenk. Bei einer Arthralgie geht der bekannte Schmerz vom Gelenk aus.','joint','Das Gelenk dreht sich und gleitet, wenn Sie den Mund öffnen. Kauen, Gähnen oder Druck vor dem Ohr können dann wehtun.','Sagen Sie uns, bei welchen Bewegungen der Schmerz auftritt und ob sich der Mund wie gewohnt öffnen lässt.',joint],
    headache:['Kopfschmerz an der Schläfe','Ein großer Kaumuskel reicht bis zur Schläfe. Bei dieser Form von Kopfschmerz verändert sich der Schmerz, wenn Sie den Kiefer bewegen oder anspannen.','temple','Kauen oder Pressen kann den Kopfschmerz verändern. Bei der Untersuchung lässt sich der bekannte Schmerz an der Schläfe wieder auslösen.','Besprechen Sie neue oder veränderte Kopfschmerzen ärztlich. Kopfschmerzen können auch andere Ursachen haben.',muscle],
    dd_reduction:['Warum der Kiefer knacken kann',disc+' Bei geschlossenem Mund liegt sie vermutlich etwas zu weit vorn.','disc','Beim Öffnen kann die Scheibe wieder zwischen die Knochen gleiten. Dabei ist manchmal ein Knacken zu hören.','Ein Knacken ohne Schmerzen oder Einschränkungen braucht meist keine Behandlung. Melden Sie sich, wenn Schmerzen oder Blockaden dazukommen.','observe'],
    dd_reduction_lock:['Wenn der Kiefer kurz hakt',disc+' Sie liegt vermutlich zeitweise zu weit vorn.','disc','Meist gleitet die Scheibe beim Öffnen wieder an ihren Platz. Manchmal klappt das erst später. Dann lässt sich der Mund kurz nicht ganz öffnen.','Öffnen Sie den Mund ohne Gewalt. Merken Sie sich, wie oft das passiert und wie lange der Kiefer hängen bleibt.','food follow'],
    dd_no_reduction_limited:['Wenn der Mund kaum aufgeht',disc+' Sie bleibt vermutlich beim Öffnen vor dem Gelenkkopf liegen.','disc','Der Gelenkkopf kann nur ein Stück nach vorn gleiten. Große Bissen oder die Zahnpflege können dadurch schwerfallen.','Lassen Sie eine eingeschränkte Öffnung zeitnah untersuchen. Versuchen Sie nicht, den Mund mit Kraft weiter zu öffnen.','food follow specialist'],
    dd_no_reduction:['Eine verschobene Gelenkscheibe',disc+' Vermutlich bleibt sie beim Öffnen vor dem Gelenkkopf.','disc','Trotz der Lage der Scheibe lässt sich der Mund bei der Untersuchung ausreichend weit öffnen. Die Beweglichkeit kann sich mit der Zeit ändern.','Für die Behandlung ist wichtig, ob Sie Schmerzen oder Probleme im Alltag haben. Erzählen Sie uns, was beim Essen oder Sprechen auffällt.','observe'],
    degenerative:['Veränderungen im Kiefergelenk','Im Kiefergelenk bewegen sich zwei Knochen gegeneinander. Es gibt Hinweise darauf, dass sich ihre Oberflächen verändert haben.','joint','Beim Bewegen kann ein Reiben oder Knirschen zu hören sein. Wie stark die Beschwerden sind, ist von Mensch zu Mensch verschieden.','Geräusche allein zeigen nicht, wie stark das Gelenk verändert ist. Besprechen Sie, ob weitere Untersuchungen sinnvoll sind.','observe follow'],
    subluxation:['Wenn der Mund offen bleibt','Beim Öffnen gleitet der Gelenkkopf nach vorn. Gleitet er zu weit, kann er vor einem kleinen Knochenvorsprung hängen bleiben.','joint','Nach weitem Gähnen oder einem großen Bissen lässt sich der Mund dann kurz nicht schließen. Bei einer Subluxation löst sich die Blockade wieder.','Sagen Sie uns vor einer Zahnbehandlung, wenn Ihnen das schon passiert ist. So können wir Pausen einplanen.','limit follow']
  };
  const therapies={
    observe:['Veränderungen beobachten','Achten Sie auf Schmerzen und darauf, wie gut sich der Mund öffnen lässt. Ein schmerzfreies Knacken allein muss meist nicht behandelt werden.'],
    rest:['Den Kiefer im Alltag entlasten','Lassen Sie den Unterkiefer locker. In Ruhe bleiben die Zähne ein wenig auseinander. Erinnern Sie sich zum Beispiel beim Blick aufs Handy daran.'],
    food:['Das Kauen erleichtern','Nehmen Sie bei Beschwerden vorübergehend kleine Bissen und weichere Speisen. Verzichten Sie auf Kaugummi. Kehren Sie schrittweise zum gewohnten Essen zurück, sobald es gut geht.'],
    limit:['Weites Öffnen vermeiden','Nehmen Sie kleine Bissen. Öffnen Sie beim Gähnen den Mund nur so weit, wie es ohne Hängenbleiben möglich ist. Versuchen Sie nie, den Kiefer selbst einzurenken.'],
    exercise:['Eigenübungen','Machen Sie nur die Übungen, die Ihnen gezeigt wurden. Bewegen Sie den Kiefer langsam und ohne Druck. Bei mehr Schmerz oder einer Blockade aufhören und Rücksprache halten.'],
    warmth:['Wärme oder Kälte','Probieren Sie, was angenehm ist. Wickeln Sie das warme oder kühle Kissen in ein Tuch. Schützen Sie die Haut vor Hitze und starker Kälte. Bei Unbehagen aufhören.'],
    physio:['Physiotherapie','In der Physiotherapie üben Sie, den Kiefer kontrolliert zu bewegen. Lassen Sie sich zeigen, welche Bewegungen für Sie geeignet sind und wie oft Sie zu Hause üben können.'],
    relax:['Entspannung und Pausen','Planen Sie kurze Pausen ein. Atmen Sie ruhig aus, lassen Sie die Schultern sinken und lockern Sie den Kiefer. Achten Sie darauf, wann Sie unbewusst die Zähne zusammenpressen.'],
    splint:['Aufbissschiene','Besprechen Sie, ob eine angepasste Schiene für Sie sinnvoll ist. Tragen Sie sie nur wie vereinbart. Lassen Sie den Sitz kontrollieren. Bei neuen Schmerzen absetzen und die Praxis anrufen.'],
    medicine:['Medikamente','Klären Sie vor der Einnahme, welches Mittel für Sie geeignet ist. Nennen Sie alle Medikamente und Vorerkrankungen. Halten Sie sich an die vereinbarte Menge und Dauer.'],
    coping:['Umgang mit länger anhaltenden Schmerzen','Eine psychologische Schmerztherapie kann helfen, mit Schmerzen im Alltag umzugehen. Dabei üben Sie zum Beispiel, Belastungen besser zu verteilen und Anspannung zu erkennen.'],
    follow:['Verlauf gemeinsam prüfen','Notieren Sie, was beim Essen, Sprechen und Gähnen leichter fällt und was noch stört. Bringen Sie Ihre Notizen zum vereinbarten Kontrolltermin mit.'],
    specialist:['Weitere Abklärung','Besprechen Sie zeitnah mit Ihrer Praxis, ob eine spezialisierte Sprechstunde sinnvoll ist. Nehmen Sie vorhandene Befunde und Ihre Fragen zum Termin mit.']
  };
  function adult(birth,date){
    const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
    return valid(birth)&&valid(date)&&Number(date.slice(0,4))-Number(birth.slice(0,4))-(date.slice(5)<birth.slice(5))>=18;
  }
  function prepare(v,labels){
    const diagnoses=new Map();
    const eligible=adult(v.birthdate,v.examDate||v.date);
    if(v.modules.includes('fua')){
      for(const [field,side] of [['diagnoses',''],['diagnosisJointR','rechts'],['diagnosisJointL','links']]){
        const ids=v[field]||[];
        if(ids.includes('none'))continue;
        for(const raw of ids){
          const id=/^arthralgia_[rl]$/.test(raw)?'arthralgia':raw;
          if(!Object.hasOwn(topics,id)||!Object.hasOwn(labels,raw))continue;
          if(Boolean(side)!==/^(dd_|degenerative$|subluxation$)/.test(id))continue;
          const name=id==='arthralgia'?'Arthralgie':labels[raw];
          if(!diagnoses.has(id))diagnoses.set(id,{id,name,sides:new Set()});
          const location=side||(raw==='arthralgia_r'?'rechts':raw==='arthralgia_l'?'links':'');
          if(location)diagnoses.get(id).sides.add(location);
        }
      }
    }
    const items=Array.from(diagnoses.values(),({id,name,sides})=>({
      id,label:[name,...sides].join(' · '),suspected:name.startsWith('V. a.')
    }));
    const defaults=new Set(eligible?items.flatMap(item=>topics[item.id][5].split(' ')):[]);
    if(diagnoses.has('subluxation')||diagnoses.has('dd_no_reduction_limited')||diagnoses.has('dd_reduction_lock'))defaults.delete('exercise');
    return {mode:'handouts',eligible,items,defaults,patient:{firstname:v.firstname,surname:v.surname,birthdate:v.birthdate}};
  }

  function diagram(kind){
    const joint=['joint','disc'].includes(kind);
    const highlight={joint:[151,95],disc:[151,95],temple:[112,56],local:[122,128],muscle:[122,128],referred:[122,128]}[kind];
    const label=joint?'Kiefergelenk':kind==='temple'?'Schläfenmuskel':'Kaumuskel';
    const face=`<path fill="#fff" d="M92 179l1-17-29 1q-14 0-13-13l3-12-5-7 6-7-5-6 2-9-13-3q-5-2 0-9l17-26C52 28 87 9 130 13c65 3 92 64 66 111l-17 26 3 29"/>
      <path d="M65 70q12-7 22-1M68 79l12 2M54 129h17M165 86c17-17 29 6 8 25q-6 5-9-2M170 100q10-14 2-11"/>
      <path fill="#deebff" d="M70 144l50-5 16-33q-1-18 17-17 11 5 0 17l-15 44q-3 7-14 8l-58-1z"/>
      <path fill="${kind==='temple'?'#ffbf95':'#c3eee8'}" d="M103 106Q94 76 81 53C98 27 144 25 165 56L123 105Z"/>
      <path fill="${!joint&&kind!=='temple'?'#ffbf95':'#c3eee8'}" d="M94 97l43-8-4 58-26 4z"/>
      <circle cx="${highlight[0]}" cy="${highlight[1]}" r="10" stroke="#af401a" fill="#ffdbbf"/><circle cx="${highlight[0]}" cy="${highlight[1]}" r="4" fill="#ad3b1a" stroke="none"/>
      <path stroke="#ad3b1a" d="M${highlight.join(' ')}l32 -29H215"/>
      <text x="223" y="${highlight[1]-24}" fill="#913916">${label}</text>`;
    const inset=joint?`<path d="M399 49q39 4 57 29c26 32 40-47 112-16l41 2V26H399Z" fill="#deebff"/>
      <path d="M475 163q12-21-3-39c-23-33 47-66 78-30 20 24-19 34-10 69" fill="#deebff"/>
      <path d="M459 87c8-16 20-6 34-14 27-16 38-17 59-10 16 6 10 20-3 17q-28-10-60 12c-19 12-36 8-30-5Z" fill="#56c6b8"/>
      <path d="M493 82l-38 24h-55M507 120v18h46"/>
      <text x="377" y="124">Scheibe</text><text x="548" y="156">Gelenkkopf</text>`:
      `<g transform="translate(442 9)">
        <path d="M8 16Q70 1 124 25L108 145Q42 159 14 138Z" fill="#c3eee8"/>
        <path d="M23 28l7 98M41 25l5 106M62 25l1 108M83 28l-3 106M104 32l-7 97" stroke="#459e99"/>
        <circle cx="64" cy="79" r="${kind==='local'?'14':'41'}" fill="#ffbc91" stroke="#aa3b19"/>
        <circle cx="64" cy="79" r="7" stroke="none" fill="#ae3e18"/>
        ${kind==='referred'?'<path d="M52 79H-26m12-9-12 9 12 9" stroke="#ab431a" stroke-dasharray="6 4"/><circle cx="-39" cy="79" r="7" fill="#f3a268"/>':''}
        <path d="M65 79l51-26h60" stroke="#ab431a"/><text x="122" y="43" fill="#933816">Schmerz</text></g>`;
    return `<svg class="leaf-figure" viewBox="0 0 676 195" role="img" aria-label="${label} und ${joint?'Aufbau des Gelenks':'Beispiel für den Schmerzbereich'}">
      <g fill="none" stroke="#345781" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${face}${inset}</g></svg>`;
  }
  const sources=[
    ['RCS England / GIRFT · TMD bei Erwachsenen, 2025','https://www.rcseng.ac.uk/-/media/FDS/Comprehensive-guideline-Management-of-painful-Temporomandibular-disorder-in-adults.pdf'],
    ['NIDCR · TMD','https://www.nidcr.nih.gov/health-info/tmd'],
    ['AWMF 083-051 · Okklusionsschienen, 2024','https://register.awmf.org/de/leitlinien/detail/083-051']
  ];
  function sheet(body,title,page,total,logo){
    return `<article class="leaf" lang="de" dir="ltr">
      <header><span>DC/TMD &nbsp; / &nbsp; ${title}</span>${logo}</header>
      ${body}
      <aside><b>Wann brauche ich schnell Hilfe?</b> Wenn der Kiefer plötzlich blockiert, der Mund offen bleibt oder Sie nicht essen oder trinken können, holen Sie sofort ärztliche Hilfe. Bewegen Sie den Kiefer nicht mit Gewalt.</aside>
      <footer><span>${sources.map(([name,url])=>`<a href="${url}">${name}</a>`).join(' · ')}</span><b>${page} / ${total}</b></footer>
    </article>`;
  }
  function diagnosis(item){
    const [title,intro,kind,effect,advice]=topics[item.id];
    const label=item.label.replace(/^V\. a\. /,'');
    return `<h1>${title}</h1>
      <div class="leaf-dx">${item.suspected?'Verdacht auf':'Befund'} · ${label}</div>
      <p class="leaf-lead">${item.suspected?'Die Untersuchung gibt erste Hinweise darauf. Der Befund ist noch nicht sicher. ':''}${intro}</p>
      <figure>${diagram(kind)}<figcaption>${['joint','disc'].includes(kind)?'Links sehen Sie die Lage vor dem Ohr. Rechts sehen Sie den Aufbau eines gesunden Gelenks.':'Die Markierung zeigt ein Beispiel. Die genaue Schmerzstelle kann bei Ihnen anders sein.'}</figcaption></figure>
      <h2>Was kann ich davon merken?</h2><p>${effect}</p>
      <h2>Worauf kann ich achten?</h2><p>${advice}</p>`;
  }
  function pages(result,type,selected,logo=''){
    if(!result.eligible||!result.items.length)return '';
    if(type==='diagnosis'){
      const items=result.items.filter(item=>selected.includes(item.id));
      return items.map((item,i)=>sheet(diagnosis(item),'Mein Kiefer',i+1,items.length,logo)).join('');
    }
    const ids=Object.keys(therapies).filter(id=>selected.includes(id));
    const total=Math.ceil(ids.length/5),size=Math.ceil(ids.length/total);
    return Array.from({length:total},(_,i)=>{
      const list=ids.slice(i*size,(i+1)*size).map((id,j)=>{
        const [title,copy]=therapies[id];
        return `<div class="leaf-step"><span>${i*size+j+1}</span><div><h2>${title}</h2><p>${copy}</p></div></div>`;
      }).join('');
      return sheet(`<h1>Mein Plan für den Kiefer</h1>
        <p class="leaf-lead">Hier finden Sie die Punkte für Ihren Alltag. Besprechen Sie mit Ihrer Praxis, was Sie wann ausprobieren und wann Sie wiederkommen.</p>
        ${list}<div class="leaf-notes">Meine Fragen und Termine</div>`,'Behandlung',i+1,total,logo);
    }).join('');
  }
  function show(root,result,t,person,esc){
    const {items,defaults,patient,eligible}=result;
    const start=`<div class="tools-bar"><button type="button" class="button" data-tool="back">${t('Zurück')}</button></div>
      <div class="tools-person">${person(patient)}</div>`;
    if(!items.length||!eligible){
      root.innerHTML=start+`<p class="tool-alert">${t(!items.length?'Bitte einen Fall mit FUA laden und unter „Diagnosen Achse I“ mindestens einen Befund auswählen.':'Handreichungen sind nur für Erwachsene mit gültigem Geburts- und Untersuchungsdatum verfügbar.')}</p>`;
      return;
    }
    const row=(id,checked,title,description)=>`<label class="leaf-choice"><input type="checkbox" value="${esc(id)}" ${checked?'checked':''}><span><strong>${esc(title)}</strong><small>${esc(description)}</small></span></label>`;
    root.innerHTML=start+`<p class="tool-hint">${t('Handreichungen auf Deutsch für Erwachsene. Bitte Befund und Auswahl vor der Ausgabe prüfen.')}</p>
      <div class="leaf-tabs">
        <label><input type="radio" name="leafType" value="diagnosis" checked>${t('Diagnose erklären')}</label>
        <label><input type="radio" name="leafType" value="therapy">${t('Therapie')}</label>
      </div>
      <div data-leaf="diagnosis">
        <p class="tool-hint">${t('Pro ausgewählter Diagnose wird eine Seite erstellt.')}</p>
        <div class="leaf-grid" lang="de" dir="ltr">${items.map(item=>row(item.id,true,topics[item.id][0],item.label)).join('')}</div>
      </div>
      <div data-leaf="therapy" hidden>
        <p lang="de" dir="ltr"><b>${items.map(item=>item.label).join(' · ')}</b></p>
        <p class="tool-hint">${t('Vorauswahl nach Befund. Schiene und Medikamente immer einzeln prüfen. Die Auswahl ist keine Verordnung.')}</p>
        <div class="leaf-grid" lang="de" dir="ltr">${Object.entries(therapies).map(([id,[title,copy]])=>row(id,defaults.has(id),title,copy)).join('')}</div>
      </div>
      <details class="leaf-preview"><summary>${t('Vorschau')}</summary><div></div></details>
      <div id="toolFeedback" role="status"></div>
      <div class="leaf-actions"><output aria-live="polite"></output><button type="button" class="button primary" data-tool="print">${t('Handreichung · PDF')}</button></div>`;
    const preview=root.querySelector('.leaf-preview');
    preview.addEventListener('toggle',()=>update(root,result));
    update(root,result);
  }
  function update(root,result){
    const type=root.querySelector('[name=leafType]:checked').value;
    root.querySelectorAll('[data-leaf]').forEach(panel=>panel.hidden=panel.dataset.leaf!==type);
    const selected=[...root.querySelectorAll('[data-leaf]:not([hidden]) input:checked')].map(e=>e.value);
    const total=root.querySelectorAll('[data-leaf]:not([hidden]) input').length;
    root.querySelector('output').textContent=selected.length+' / '+total;
    root.querySelector('[data-tool=print]').disabled=!selected.length;
    const preview=root.querySelector('.leaf-preview');
    preview.hidden=!selected.length;
    if(preview.open)preview.querySelector('div').innerHTML=pages(result,type,selected);
    return {type,selected};
  }
  function print(root,result,logo){
    const {type,selected}=update(root,result);
    return pages(result,type,selected,logo);
  }
  return {prepare,show,update,print,pages};
})();


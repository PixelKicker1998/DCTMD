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
  // Patient-facing text is kept with the available choices. No free text from the case enters a leaflet.
  const exercises={
    posture:['Ruheposition finden',[
      'Setzen Sie sich aufrecht hin und lassen Sie die Schultern sinken.',
      'Legen Sie die Zungenspitze locker hinter die oberen Schneidezähne an den Gaumen.',
      'Lassen Sie die Zähne leicht auseinander. Atmen Sie ruhig ein und aus.'
    ]],
    mirror:['Gerade öffnen vor dem Spiegel',[
      'Schauen Sie gerade in den Spiegel. Lassen Sie die Zunge leicht am Gaumen liegen.',
      'Öffnen Sie den Mund langsam ein kleines Stück. Das Kinn bleibt mittig.',
      'Schließen Sie den Mund wieder locker. Bleiben Sie im schmerzfreien Bereich.'
    ]],
    massage:['Den Kaumuskel sanft massieren',[
      'Lassen Sie den Unterkiefer locker und die Zähne leicht auseinander.',
      'Legen Sie zwei Finger auf die weiche Wange unter dem Jochbein, vor dem Ohr.',
      'Massieren Sie den Muskel mit kleinen Kreisen und wenig Druck. Sparen Sie das Gelenk aus.'
    ]],
    spatula:['Spatelübung zur Mundöffnung',[
      'Üben Sie erst nach Anleitung in der Praxis. Legen Sie die vereinbarte Zahl sauberer Holzspatel flach aufeinander.',
      'Öffnen Sie den Mund langsam. Halten Sie den Stapel fest und legen Sie ihn wie gezeigt zwischen die Zähne. Nichts erzwingen.',
      'Halten Sie die sanfte Dehnung nur so lange wie vereinbart. Nehmen Sie die Spatel heraus und entspannen Sie den Kiefer. Erhöhen Sie die Anzahl nur nach Rücksprache.'
    ]]
  };
  const defaultExercises=['posture','mirror','massage'];
  const nsaid='Kann Schmerzen und Entzündungen lindern. Bei Magengeschwüren, Nierenproblemen, Blutverdünnern oder Schwangerschaft vorher ärztlich Rücksprache halten. Nicht mit anderen entzündungshemmenden Schmerzmitteln kombinieren.';
  const antiInflammatories=['ibuprofen','naproxen','diclofenac'];
  const medicines={
    ibuprofen:['Ibuprofen',nsaid],
    naproxen:['Naproxen',nsaid],
    diclofenac:['Voltaren Schmerzgel (Diclofenac)','Am Kiefer nur nach ärztlicher Rücksprache anwenden. Nur auf gesunde, unverletzte Haut auftragen. Augen, Mund und Schleimhäute aussparen. Im letzten Schwangerschaftsdrittel nicht anwenden. Packungsbeilage beachten.'],
    paracetamol:['Paracetamol','Kann Schmerzen lindern. Nehmen Sie kein weiteres Mittel mit Paracetamol ein. Auch Erkältungsmittel können es enthalten. Bei Lebererkrankungen vorher ärztlich Rücksprache halten.']
  };
  // Inline vector drawings stay sharp on paper and are available without a network connection.
  function illustration(id){
    const white='#fff',mint='#99e1d7',blue='#c3dafa',peach='#ffce9e';
    const face=`<path fill="${white}" d="M22 30Q22 9 50 9T78 30L75 58Q72 74 55 82H45Q28 74 25 58Z"/>
      <path d="M30 33q5-4 11-1M59 32q6-3 11 1M32 40q4 3 8 0M60 40q4 3 8 0M50 41l-3 10h5"/>
      <path d="M22 38q-8-4-5 8t7 9M78 38q8-4 5 8t-7 9" fill="${white}"/>`;
    const profile=`<path fill="${white}" d="M69 88V71Q92 45 76 24Q61 5 33 16Q17 22 17 41L8 54L18 56L16 63L20 66L19 72Q18 79 30 79H42V88"/>
      <path d="M24 39h7M61 45q9-10 12 0t-9 13M18 64h12"/>`;
    const art={
      posture:`${profile}<path d="M24 60H50M24 69H48" stroke="#226baf"/>
        <path d="M30 61Q41 61 48 68H39Z" fill="${peach}" stroke="#ba5925"/>
        <path stroke="#14877d" d="M54 56l4-5 4 5m-4-5v21m-4-5 4 5 4-5"/>`,
      mirror:`${face}<ellipse cx="50" cy="63" rx="10" ry="5" fill="${peach}"/>
        <path d="M50 8V92" stroke="#14877d" stroke-dasharray="3 5"/>
        <path d="M83 61V84M77 77l6 7 6-7" stroke="#b25625"/>`,
      massage:`${profile}<circle cx="45" cy="59" r="13" fill="${peach}" stroke="none"/>
        <path d="M36 57a9 9 0 1 1 5 10M32 52l4 5 6-4" stroke="#a44a22"/>
        <path d="M76 90L47 68Q42 63 47 62L59 68L49 59Q47 54 52 54L77 72L87 87" fill="${white}"/>`,
      spatula:`<path fill="${white}" d="M73 87V76Q95 48 78 24Q63 5 35 15Q19 22 19 39L10 51L20 53L19 58H38Q47 64 37 71H20Q20 81 33 82H45V89"/>
        <path d="M26 38h7M65 45q9-10 12 0t-9 13M21 58h9v3h-9zM22 69h8v3h-8z"/>
        <rect x="3" y="61" width="38" height="8" rx="3" fill="${peach}" stroke-width="1.8"/>
        <path d="M4 65h36" stroke="#99643c" stroke-width="1.5"/>`,
      rest:`${face}<path d="M40 62Q50 65 60 62M42 67H58"/><path stroke="#16847b" d="M8 57q1 16 15 24m-8 0h8v-8M92 57q-1 16-15 24m8 0h-8v-8"/>`,
      limit:`${face}<ellipse cx="50" cy="64" rx="8" ry="4" fill="${peach}"/>
        <path stroke="#b85927" d="M34 88H66M34 93H66"/>`,
      relax:`${profile}<path d="M22 63q12-9 22-4t13-2M32 71q15-9 27-4t18-6M41 78q10-6 28-4" stroke="#15867d"/>`,
      food:`<ellipse cx="49" cy="74" rx="37" ry="9" fill="${blue}"/><path d="M15 45Q23 77 48 77T82 45Z" fill="${white}"/>
        <ellipse cx="48" cy="45" rx="34" ry="8" fill="${peach}"/><path d="M58 44L78 15Q86 7 87 16L66 46" fill="${mint}"/>
        <path d="M30 33q-6-4 0-10t0-9M46 30q-6-4 0-10t0-9" stroke="#198479"/>`,
      warmth:`<g transform="rotate(-18 50 50)"><rect x="22" y="26" width="56" height="60" rx="14" fill="${peach}"/>
        <path d="M40 26l-5-13h30l-5 13Z" fill="${white}"/><path d="M33 47q8-5 16 0t16 0M33 57q8-5 16 0t16 0M33 67q8-5 16 0t16 0" stroke="#a64b27"/></g>`,
      physio:`${face}<path d="M14 82L9 58Q8 51 14 53L20 66L28 73L23 61Q24 55 29 60L39 75L38 89M86 82L91 58Q92 51 86 53L80 66L72 73L77 61Q76 55 71 60L61 75L62 89" fill="${mint}"/><path d="M42 62h16"/>`,
      splint:`<path d="M13 57Q15 13 50 13T87 57Q90 82 73 83T63 58Q69 33 50 33T37 58Q44 83 27 83T13 57Z" fill="${mint}"/>
        <path d="M14 59L36 56M18 37L38 45M32 19L42 34M50 14V32M68 19L58 34M82 37L62 45M86 59L64 56M15 73L37 70M85 73L63 70" stroke="#34779b"/>`,
      medicine:`<g transform="rotate(39 41 45)"><rect x="25" y="9" width="30" height="69" rx="15" fill="${white}"/>
        <path d="M25 42H55V63a15 15 0 0 1-30 0Z" fill="${mint}"/></g><circle cx="70" cy="70" r="17" fill="${peach}"/><path d="M57 61l26 18"/>`,
      coping:`<path d="M57 39H83Q91 39 91 47V68Q91 76 83 76H79V88L62 76H47Q39 76 39 68V47Z" fill="${mint}"/>
        <path d="M12 25Q12 15 22 15H54Q64 15 64 25V48Q64 58 54 58H38L20 70V58Q12 58 12 48Z" fill="${white}"/>
        <path d="M24 31h28M24 42h17"/>`,
      follow:`<rect x="15" y="20" width="70" height="65" rx="9" fill="${white}"/><path d="M15 35h70M32 13v13M68 13v13"/>
        <circle cx="50" cy="59" r="17" fill="${mint}"/><path d="M41 59l7 7 12-14"/>`,
      observe:`<rect x="22" y="17" width="56" height="69" rx="7" fill="${white}"/><rect x="38" y="10" width="24" height="14" rx="4" fill="${mint}"/>
        <path d="M32 39h36M32 49h17M32 64h7l8-8 8 14 8-7h5" />`,
      specialist:`<circle cx="43" cy="41" r="28" fill="${white}"/><path d="M63 61L86 84" stroke-width="9"/>
        <path d="M43 28v26M30 41h26" stroke="#118377" stroke-width="7"/>`
    };
    return `<svg class="leaf-art" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#2b537f" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8">
      <circle cx="50" cy="50" r="49" fill="#eef5fc" stroke="none"/>${art[id]}</svg>`;
  }

  const therapies={
    observe:['Veränderungen beobachten','Achten Sie auf Schmerzen und darauf, wie gut sich der Mund öffnen lässt. Ein schmerzfreies Knacken allein muss meist nicht behandelt werden.'],
    rest:['Den Kiefer im Alltag entlasten','Lassen Sie den Unterkiefer locker. In Ruhe bleiben die Zähne ein wenig auseinander. Erinnern Sie sich zum Beispiel beim Blick aufs Handy daran.'],
    food:['Das Kauen erleichtern','Nehmen Sie bei Beschwerden vorübergehend kleine Bissen und weichere Speisen. Verzichten Sie auf Kaugummi. Kehren Sie schrittweise zum gewohnten Essen zurück, sobald es gut geht.'],
    limit:['Weites Öffnen vermeiden','Nehmen Sie kleine Bissen. Öffnen Sie beim Gähnen den Mund nur so weit, wie es ohne Hängenbleiben möglich ist. Versuchen Sie nie, den Kiefer selbst einzurenken.'],
    exercise:['Eigenübungen','Üben Sie nur wie gezeigt und so oft wie vereinbart. Bei Schmerzen oder einer Blockade sofort aufhören und Rücksprache halten.'],
    warmth:['Wärme oder Kälte','Probieren Sie, was angenehm ist. Wickeln Sie das warme oder kühle Kissen in ein Tuch. Schützen Sie die Haut vor Hitze und starker Kälte. Bei Unbehagen aufhören.'],
    physio:['Physiotherapie','In der Physiotherapie üben Sie, den Kiefer kontrolliert zu bewegen. Lassen Sie sich zeigen, welche Bewegungen für Sie geeignet sind und wie oft Sie zu Hause üben können.'],
    relax:['Entspannung und Pausen','Planen Sie kurze Pausen ein. Atmen Sie ruhig aus, lassen Sie die Schultern sinken und lockern Sie den Kiefer. Achten Sie darauf, wann Sie unbewusst die Zähne zusammenpressen.'],
    splint:['Aufbissschiene','Besprechen Sie, ob eine angepasste Schiene für Sie sinnvoll ist. Tragen Sie sie nur wie vereinbart. Lassen Sie den Sitz kontrollieren. Bei neuen Schmerzen absetzen und die Praxis anrufen.'],
    medicine:['Medikamente','Besprechen Sie Ihre Medikamente, Allergien und Vorerkrankungen mit der Praxis. Diese Übersicht ist keine Verordnung. Anwendung, Menge, Dauer und jede Kombination vorher ärztlich klären.'],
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
    const profile=`<path fill="#fff" d="M92 179l1-17-29 1q-14 0-13-13l3-12-5-7 6-7-5-6 2-9-13-3q-5-2 0-9l17-26C52 28 87 9 130 13c65 3 92 64 66 111l-17 26 3 29"/>
      <path d="M65 70q12-7 22-1M68 79l12 2M54 129h17M165 86c17-17 29 6 8 25q-6 5-9-2M170 100q10-14 2-11"/>
      <path fill="#deebff" d="M70 144l50-5 16-33q-1-18 17-17 11 5 0 17l-15 44q-3 7-14 8l-58-1z"/>
      <path fill="${kind==='temple'?'#ffbf95':'#c3eee8'}" d="M103 106Q94 76 81 53C98 27 144 25 165 56L123 105Z"/>
      <path fill="${!joint&&kind!=='temple'?'#ffbf95':'#c3eee8'}" d="M94 97l43-8-4 58-26 4z"/>
      <circle cx="${highlight[0]}" cy="${highlight[1]}" r="10" stroke="#af401a" fill="#ffdbbf"/><circle cx="${highlight[0]}" cy="${highlight[1]}" r="4" fill="#ad3b1a" stroke="none"/>`;
    const face=profile+`<path stroke="#ad3b1a" d="M${highlight.join(' ')}l32 -29H215"/>
      <text x="223" y="${highlight[1]-24}" fill="#913916">${label}</text>`;
    if(kind==='disc'){
      const model=(x,shifted)=>`<g transform="translate(${x},8)">
        <path d="M0 22Q27 22 48 53Q63 69 84 46Q118 2 173 24L196 25V0H0Z" fill="#deebff"/>
        <path d="M92 137q11-24-2-45c-18-29 32-64 70-41 24 20-9 36-4 86" fill="#deebff"/>
        ${shifted?'<path d="M39 98Q45 84 62 77Q76 70 78 54Q84 39 96 47Q102 57 87 69Q68 83 61 102Q47 116 39 98Z" fill="#ffb388"/><path d="M100 97H72m9-7-9 7 9 7" stroke="#98421e"/>':
          '<path d="M67 56Q72 44 87 40Q130 12 160 25Q174 36 160 43Q128 29 92 56Q65 78 67 56Z" fill="#56c6b8"/>'}
        <text x="97" y="164" text-anchor="middle">${shifted?'Scheibe weiter vorn':'Übliche Lage'}</text></g>`;
      return `<svg class="leaf-figure" viewBox="0 0 676 185" role="img" aria-label="Kiefergelenk und Lage der Gelenkscheibe bei geschlossenem Mund">
        <g fill="none" stroke="#345781" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <g transform="translate(5,2) scale(.8)">${profile}</g>
        <text x="100" y="172" text-anchor="middle">Kiefergelenk</text>${model(211,false)}${model(457,true)}</g></svg>`;
    }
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
    ['RCS / GIRFT 2025','https://www.rcseng.ac.uk/-/media/FDS/Comprehensive-guideline-Management-of-painful-Temporomandibular-disorder-in-adults.pdf'],
    ['NIDCR · TMD','https://www.nidcr.nih.gov/health-info/tmd'],
    ['AWMF 083-051','https://register.awmf.org/de/leitlinien/detail/083-051']
  ];
  function sheet(body,section,title,page,total,logo,refs=sources){
    return `<article class="leaf" lang="de" dir="ltr">
      <header><div><span>DC/TMD &nbsp; / &nbsp; ${section}</span><h1>${title}</h1></div>${logo}</header>
      ${body}
      <aside><b>Wann brauche ich schnell Hilfe?</b> Wenn der Kiefer plötzlich blockiert, der Mund offen bleibt oder Sie nicht essen oder trinken können, holen Sie sofort ärztliche Hilfe. Bewegen Sie den Kiefer nicht mit Gewalt.</aside>
      <footer><span>${refs.map(([name,url])=>`<a href="${url}">${name}</a>`).join(' · ')}</span><b>${page} / ${total}</b></footer>
    </article>`;
  }
  function diagnosis(item){
    const [,intro,kind,effect,advice]=topics[item.id];
    const label=item.label.replace(/^V\. a\. /,'');
    const joint=['joint','disc'].includes(kind);
    const detail=(art,title,body)=>`<div class="leaf-detail">${illustration(art)}<div><h2>${title}</h2><p>${body}</p></div></div>`;
    return `<div class="leaf-dx">${item.suspected?'Verdacht auf':'Befund'} · ${label}</div>
      <p class="leaf-lead">${item.suspected?'Die Untersuchung gibt erste Hinweise darauf. Der Befund ist noch nicht sicher. ':''}${intro}</p>
      <figure>${diagram(kind)}<figcaption>${kind==='disc'?'Bei geschlossenem Mund liegt die Scheibe normalerweise über dem Gelenkkopf (Mitte). Rechts sehen Sie, wie sie nach vorn rutschen kann.':joint?'Links sehen Sie die Lage vor dem Ohr. Rechts sehen Sie den Aufbau eines gesunden Gelenks.':'Die Markierung zeigt ein Beispiel. Die genaue Schmerzstelle kann bei Ihnen anders sein.'}</figcaption></figure>
      ${detail(joint?'limit':'rest','Was kann ich davon merken?',effect)}
      ${detail(item.id==='subluxation'?'coping':'observe','Worauf kann ich achten?',advice)}`;
  }
  function therapyBlock(id,index,choices){
    const [title,copy]=therapies[id];
    let detail='',weight=1,compact=false;
    if(id==='exercise'){
      const ids=Object.keys(exercises).filter(key=>(choices.exercise??defaultExercises).includes(key));
      if(!ids.length)return null;
      compact=ids.length===4;
      weight=compact?5:1+ids.length*1.1;
      detail=ids.map(key=>{
        const [name,steps]=exercises[key];
        return `<div class="leaf-drill">${illustration(key)}<div><h3>${name}</h3>
          <ol>${steps.map(step=>`<li>${step}</li>`).join('')}</ol></div></div>`;
      }).join('');
    }
    if(id==='medicine'){
      const ids=Object.keys(medicines).filter(key=>choices.medicine?.includes(key));
      if(ids.filter(key=>antiInflammatories.includes(key)).length>1)return null;
      weight+=ids.length*.85;
      detail=ids.map(key=>`<p class="leaf-drug"><b>${medicines[key][0]}</b> · ${medicines[key][1]}</p>`).join('');
    }
    const html=`<section class="leaf-step"${compact?' data-compact-drills':''}><div class="leaf-detail">${illustration(id==='exercise'?'physio':id)}
      <div><h2><span>${index+1}.</span> ${title}</h2><p>${copy}</p></div></div>${detail}</section>`;
    return {id,html,weight};
  }
  // Estimate space in standard therapy rows. Keep illustrated exercises and medicine warnings together.
  function paginate(blocks){
    const groups=[];
    const weight=rows=>rows.reduce((sum,row)=>sum+row.weight,0);
    for(const block of blocks){
      if(!groups.length||weight(groups.at(-1))+block.weight>5)groups.push([]);
      groups.at(-1).push(block);
    }
    for(let i=groups.length-1;i>0;i--){
      const prev=groups[i-1],next=groups[i];
      while(prev.length>1&&weight(prev)-weight(next)>prev.at(-1).weight){
        next.unshift(prev.pop());
      }
    }
    return groups;
  }
  function pages(result,type,selected,logo='',choices={}){
    if(!result.eligible||!result.items.length)return '';
    if(type==='diagnosis'){
      const items=result.items.filter(item=>selected.includes(item.id));
      return items.map((item,i)=>sheet(diagnosis(item),'Mein Kiefer',topics[item.id][0],i+1,items.length,logo)).join('');
    }
    // Put the exercise sequence after the everyday plan, so it can also be used as a separate practice sheet.
    const ids=Object.keys(therapies).filter(id=>id!=='exercise'&&selected.includes(id));
    if(selected.includes('exercise'))ids.push('exercise');
    const blocks=ids.map((id,i)=>therapyBlock(id,i,choices));
    if(blocks.includes(null))return '';
    const groups=paginate(blocks);
    return groups.map((group,i)=>{
      const refs=[...sources];
      const drills=group.some(block=>block.id==='exercise');
      if(drills){
        refs.push(['NHS Liverpool','https://www.uhliverpool.nhs.uk/patients-and-visitors/patient-leaflets/temporomandibular-joint-exercises-pif-370-v6pdf']);
        if(choices.exercise?.includes('spatula'))refs.push(['NHS Lincolnshire','https://www.ulh.nhs.uk/wp-content/uploads/2015/06/2495-How-to-Improve-Mouth-Opening-after-Infection-or-Surgery.pdf']);
      }
      if(group.some(block=>block.id==='medicine')){
        refs.push(['AAFP 2023','https://www.aafp.org/pubs/afp/issues/2023/0100/temporomandibular-disorders.html']);
        if(choices.medicine?.includes('diclofenac'))refs.push(['Voltaren · Beipackzettel','https://www.patienteninfo-service.de/a-z-liste/uv/voltaren-schmerzgel']);
      }
      const practiceSheet=group.length===1&&drills;
      const intro=practiceSheet?'Nehmen Sie sich einen ruhigen Moment und bewegen Sie den Kiefer ohne Kraft.':'Besprechen Sie mit Ihrer Praxis, welche Schritte für Sie passen und wann Sie wiederkommen.';
      return sheet(`<p class="leaf-lead">${intro}</p>
      ${group.map(block=>block.html).join('')}<div class="leaf-notes">Meine Fragen und Termine</div>`,
      'Behandlung',practiceSheet&&i>0?'Meine Kieferübungen':'Mein Plan für den Kiefer',i+1,groups.length,logo,refs);
    }).join('');
  }

  function therapyOptions(id,checked,row){
    const toggle=row(id,checked,...therapies[id]);
    if(!['exercise','medicine'].includes(id))return toggle;
    const exercise=id==='exercise',options=exercise?exercises:medicines;
    const note=exercise?'Bitte mindestens eine Übung auswählen oder Eigenübungen abwählen.':
      'Für dieses Blatt nur ein NSAR auswählen. Zum Wechseln zuerst die Auswahl aufheben. Die Anwendung von Diclofenac am Kiefer individuell prüfen.';
    return `<div class="leaf-config">${toggle}
      <fieldset data-options="${id}" ${checked?'':'hidden disabled'}>
        <legend>${exercise?'Übungen für zu Hause':'Wirkstoffe besprechen'}</legend>
        <p>${note}</p>
        <div>${Object.entries(options).map(([key,[name,text]])=>`<label>
          <input type="checkbox" value="${key}" ${exercise&&defaultExercises.includes(key)?'checked':''}>
          <span>${exercise?illustration(key):''}<b>${name}</b>
          <small>${exercise?text.join(' '):key==='paracetamol'?'Schmerzmittel':key==='diclofenac'?'Gel zur äußeren Anwendung (NSAR)':'Entzündungshemmendes Schmerzmittel (NSAR)'}</small></span>
        </label>`).join('')}</div>
      </fieldset></div>`;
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
        <div class="leaf-grid" lang="de" dir="ltr">${Object.keys(therapies).map(id=>therapyOptions(id,defaults.has(id),row)).join('')}</div>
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
    const fields=[...root.querySelectorAll('[data-leaf]:not([hidden]) .leaf-choice input')];
    const selected=fields.filter(e=>e.checked).map(e=>e.value);
    const choices={};
    for(const panel of root.querySelectorAll('[data-options]')){
      const id=panel.dataset.options;
      panel.hidden=panel.disabled=!selected.includes(id);
      if(panel.hidden)continue;
      choices[id]=[...panel.querySelectorAll('input:checked')].map(e=>e.value);
      if(id==='medicine'){
        const selectedNsaid=choices[id].find(key=>antiInflammatories.includes(key));
        for(const key of antiInflammatories){
          panel.querySelector(`[value="${key}"]`).disabled=!!selectedNsaid&&key!==selectedNsaid;
        }
      }
    }
    const empty=!selected.length||choices.exercise?.length===0;
    root.querySelector('output').textContent=selected.length+' / '+fields.length;
    root.querySelector('[data-tool=print]').disabled=empty;
    const preview=root.querySelector('.leaf-preview');
    preview.hidden=empty;
    if(preview.open)preview.querySelector('div').innerHTML=empty?'':pages(result,type,selected,result.logo,choices);
    return {type,selected,choices};
  }
  function print(root,result){
    const {type,selected,choices}=update(root,result);
    return pages(result,type,selected,result.logo,choices);
  }

  return {prepare,show,update,print,pages};
})();


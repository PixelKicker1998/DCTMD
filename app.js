(() => {
  'use strict';

  const STORAGE_KEY = 'dctmd-digital-v1';
  const app = document.querySelector('#app');
  const backBtn = document.querySelector('#backBtn');
  const nextBtn = document.querySelector('#nextBtn');
  const passcodeDialog = document.querySelector('#passcodeDialog');
  const reportNotice = document.querySelector('#reportNotice');
  reportNotice.addEventListener('cancel',event=>event.preventDefault());
  const drawer = document.querySelector('#workflow');
  const drawerToggle = document.querySelector('#workflowToggle');
  let drawerTimer;
  const caseMenu=document.querySelector('#caseMenu');
  const BRAND_KEY='dctmd-branding-v1';
  let branding;
  try { branding=JSON.parse(localStorage.getItem(BRAND_KEY)||'null'); } catch { branding=null; }
  if(branding?.logo && !/^data:image\/(png|jpeg|webp);base64,/.test(branding.logo)) branding=null;
  function openDrawer() { clearTimeout(drawerTimer); document.querySelectorAll('.nav-group[open]').forEach(group=>group.open=false); if(!drawer.open) drawer.showModal(); drawer.scrollTop=0; requestAnimationFrame(()=>drawer.classList.add('drawer-open')); drawerToggle.setAttribute('aria-expanded','true'); }
  function closeDrawer() { drawer.classList.remove('drawer-open'); drawerToggle.setAttribute('aria-expanded','false'); clearTimeout(drawerTimer); drawerTimer=setTimeout(()=>{drawer.close();drawerToggle.focus({preventScroll:true});},240); }
  function dismissDrawer(){
    clearTimeout(drawerTimer);
    drawer.classList.remove('drawer-open');
    drawerToggle.setAttribute('aria-expanded','false');
    drawer.close();
  }
  drawer.addEventListener('cancel',e=>{e.preventDefault();closeDrawer();});
  drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer();}});

  function v(key, fallback = '') { return state.values[key] ?? fallback; }
  function esc(value) { return String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
  function attr(key, value) { return v(key) === String(value) ? ' checked' : ''; }
  function yesNo(key, labels = ['Nein','Ja']) { return choices(key, labels.map((x,i) => [String(i),x])); }
  function choices(key, options, extraClass = '') {
    return `<div class="choice-grid ${extraClass}" ${key.startsWith("wear")?"data-rating":""}>${options.map(([value,label]) => `<div class="choice"><input type="radio" id="${key}-${value}" name="${key}" value="${value}" data-key="${key}"${attr(key,value)}><label for="${key}-${value}">${label}</label></div>`).join('')}</div>`;
  }
  function checks(key, options) {
    const vals = Array.isArray(v(key, [])) ? v(key, []) : [];
    return `<div class="choice-grid">${options.map(([value,label]) => `<div class="choice"><input type="checkbox" id="${key}-${value}" value="${value}" data-key="${key}"${vals.includes(value)?' checked':''}><label for="${key}-${value}">${label}</label></div>`).join('')}</div>`;
  }
  function scale(key, left, right) {
    return `<div class="scale">${Array.from({length:11},(_,i)=>`<div class="choice"><input type="radio" id="${key}-${i}" name="${key}" value="${i}" data-key="${key}"${attr(key,i)}><label for="${key}-${i}">${i}</label></div>`).join('')}</div><div class="scale-ends"><span>${left}</span><span>${right}</span></div>`;
  }
  function textField(key, label, type='text', attrs='') {
    const numeric=type==='number',decimal=attrs.includes('decimal');
    const mode=numeric?(decimal?'decimal':'numeric'):'text';
    const extra=numeric?`data-numeric="${decimal?'decimal':'integer'}" pattern="${decimal?'-?[0-9]+([.,][0-9]+)?':'[0-9]+'}"`:'';
    const signed=numeric&&['overjet','overbite','protrusion'].includes(key);
    const input=`<input id="${key}" type="${numeric?'text':type}" ${type==='date'?'':`inputmode="${mode}"`} ${extra} autocomplete="off" data-key="${key}" value="${esc(v(key))}" ${attrs.replace(/inputmode="[^"]*"/g,'')}>`;
    return `<div class="field"><label for="${key}">${label}</label>${signed?`<div class="numeric-entry">${input}<button type="button" class="sign-toggle" data-action="toggle-sign" data-field="${key}" aria-label="Vorzeichen für ${esc(label)} wechseln">±</button></div>`:input}</div>`;
  }

  const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
  const fresh=()=>({version:3,patientLanguage:'de',values:{date:today(),modules:[]},drawing:'',stage:'intake',page:0});
  let state=fresh(), unlocked=false;
  const moduleNames={screen:'Screening',fua:'FUA',axis:'Achse II'};
  const has=key=>state.values.modules.includes(key);
  const moduleLabel=()=>state.values.modules.map(key=>moduleNames[key]).join(' · ');
  const selection=()=>questionnaireSelection(state.values);
  const screeningActive=()=>selection().screening;
  const axisOptions=[
    ...instruments.map(({key,name,title})=>({key,name,title})),
    {key:'gcps',name:'GCPS v2',title:'Schmerz und Alltag'},
    {key:'drawing',name:'Schmerzzeichnung',title:'Wo fühlen Sie Schmerzen?'}
  ];
  const axisKeys=axisOptions.map(form=>form.key);
  function axisSummary(){
    const {axis}=selection();
    return axisOptions.filter(form=>axis(form.key)).map(form=>form.name).join(' · ');
  }
  const backLabel=()=>has('fua')?'Zur Untersuchung':'Zur Auswertung';
  const card=(body,title='')=>`<div class="card">${title?`<h2>${title}</h2>`:''}${body}</div>`;
  const grid=(...children)=>`<div class="grid-2">${children.join('')}</div>`;
  const options=(labels,start=0)=>labels.map((label,i)=>[String(start+i),label]);
  const question=(label,body)=>`<div class="question" role="group" aria-label="${esc(label)}"><p class="question-title">${esc(label)}</p>${body}</div>`;
  const yn=(key,label)=>question(label,yesNo(key));
  const select=(key,label,labels)=>question(label,choices(key,options(labels)));
  const count=(key,label,max='',min=0)=>textField(key,label,'number',`min="${min}" ${max!==''?`max="${max}"`:''}`);
  const mm=(key,label)=>textField(key,label+' (mm)','number','inputmode="decimal"'+(['overjet','overbite','protrusion'].includes(key)?'':' min="0"'));
  const page=(title,intro,render,kicker='')=>({title,intro,render,kicker});
  const matches=(key,values)=>values.split('|').some(x=>Array.isArray(v(key))?v(key).includes(x):v(key)===x);
  function when(key,body,values='1'){
    return `<div data-when="${key}" data-values="${values}" class="conditional ${matches(key,values)?'':'hidden'}">${body}</div>`;
  }
  function intake(){
    const notice=state.started?card('<p>Änderungen behalten die bisherigen Antworten und Befunde. Für eine andere Person bitte im Fallmanagement einen neuen Fall beginnen.</p>','Laufender Fall'):'';
    const picker=card(`<div class="module-picker" role="group" aria-label="Fragebögen">
      ${checks('modules',Object.entries(moduleNames))}</div>
      <div id="axisSummary" ${has('axis')?'':'hidden'}>
        <span>${axisSummary()}</span>
        <button type="button" data-action="edit-axis" aria-haspopup="dialog">Auswahl ändern</button>
      </div>
      <p class="subtle">Mehrfachauswahl möglich. Gemeinsame Fragen erscheinen nur einmal.</p>`,'Fragebögen auswählen');
    return notice+picker+card(grid(textField('surname','Nachname','text','required maxlength="100"'),textField('firstname','Vorname','text','required maxlength="100"'),
      textField('birthdate','Geburtsdatum','date',`required max="${today()}"`),textField('date','Datum der Aufnahme','date','required'),
      textField('birthplace','Geburtsort (optional)'),question('Geschlecht (optional)',choices('sex',[['m','Männlich'],['w','Weiblich'],['d','Divers']]))),'Stammdaten');
  }
  const person=()=>esc([v('firstname'),v('surname')].join(' '));
  const dateDE=key=>esc(v(key).split('-').reverse().join('.'));
  function handover(){
    return card(`<h2 translate="no">${person()}</h2><p>Geboren am ${dateDE('birthdate')} · Aufnahme am ${dateDE('date')}</p><p>${moduleLabel()}</p>${has('axis')?`<p class="subtle">${axisSummary()}</p>`:''}<p><span>Patientensprache</span> · <bdi translate="no">${i18n.names[state.patientLanguage]}</bdi></p>`)+
      card(`<p>Mit „An Patient übergeben“ wird der Praxisbereich gesperrt. Geben Sie das Gerät erst danach weiter.</p>`,'Gerät übergeben');
  }
  const activityLabels=[
    'Kauen harter oder zäher Nahrung',
    'Öffnen des Mundes oder Bewegung des Kiefers nach vorn oder zur Seite',
    'Zähne aufeinanderhalten, Pressen, Knirschen oder Kaugummikauen',
    'Andere Aktivitäten wie Reden, Küssen oder Gähnen'
  ];
  const activities=(prefix,title)=>card(activityLabels.map((s,i)=>yn(prefix+'abcd'[i],s)).join(''),title);
  function screener(){
    return card(select('cmdA','A. Wie lange hat der Schmerz im Kiefer oder in den Schläfen innerhalb der letzten 30 Tage gedauert?',
      ['Kein Schmerz','Von sehr kurz bis länger als eine Woche, aber er hört auf','Anhaltend'])+
      yn('cmdB','B. Haben Sie innerhalb der letzten 30 Tage Schmerz oder Verspannung im Kiefer beim Erwachen verspürt?'))+
      activities('cmdC','C. Haben diese Aktivitäten innerhalb der letzten 30 Tage den Schmerz im Kiefer oder in den Schläfen beeinflusst?');
  }
  function general(){
    const health=['Ausgezeichnet','Sehr gut','Gut','Mäßig','Schlecht'];
    return card(count('education','1. Ausbildungsdauer in Jahren (Schule, Berufsausbildung und Studium, 4–20)',20,4)+
      select('marital','2. Welchen Familienstand haben Sie?',['Verheiratet, zusammenlebend','Verheiratet, getrennt lebend','Verwitwet','Geschieden','Nicht verheiratet, mit Partner zusammenlebend','Nicht verheiratet, alleinlebend'])+
      select('job','3. Wie ist Ihre jetzige Beschäftigungsart am besten zu beschreiben?',['Außer Haus, Vollzeit','Außer Haus, Teilzeit','Hausfrau / Hausmann','Berentet','Nicht beschäftigt','Anderes'])+
      when('job',textField('jobOther','Andere Beschäftigung'),'5')+
      select('health','4. Wie würden Sie Ihren allgemeinen Gesundheitszustand einschätzen?',health)+
      select('oralHealth','5. Wie würden Sie Ihren Mundgesundheitszustand einschätzen?',health)+
      select('care','6. Sind Sie aufgrund von Gesichtsschmerzen zu einem Arzt, Zahnarzt oder zu Angehörigen anderer Heilberufe gegangen?',['Nein','Ja, innerhalb der letzten 6 Monate','Ja, vor mehr als 6 Monaten']));
  }
  function generalMore(){
    return card(yn('night','7. Wurde Ihnen gesagt oder haben Sie selbst bemerkt, dass Sie im Schlaf mit den Zähnen pressen oder knirschen?')+
      when('night',textField('nightSource','Im Schlaf · Gesagt hat es mir (falls zutreffend)'))+
      yn('day','8. Haben Sie selbst gemerkt oder wurde Ihnen gesagt, dass Sie bei Stress, Konzentration oder schwerem Tragen die Kiefer aufeinanderpressen oder mit den Zähnen knirschen?')+
      when('day',textField('daySource','Tagsüber · Gesagt hat es mir (falls zutreffend)'))+
      yn('fatigue','9. Spüren Sie Müdigkeit oder Steifheit im Kieferbereich oder Kopfschmerzen an den Schläfen beim Bewegen des Unterkiefers oder beim morgendlichen Erwachen?')+
      yn('tinnitus','10. Haben Sie Ohrgeräusche oder Ohrklingen?')+
      yn('bite','11. Fühlt sich der Zusammenbiss Ihrer Zähne ungewöhnlich oder unbequem an?'));
  }
  function historyMore(){
    return card(yn('rheum','12. Haben Sie rheumatoide Arthritis, Lupus erythematodes oder eine andere rheumatische Gelenkerkrankung des Körpers?')+
      yn('familyRheum','13. Hat jemand in Ihrer Familie eine dieser Erkrankungen?')+
      yn('swollen','14. Hatten oder haben Sie geschwollene oder schmerzhafte Gelenke (Kiefergelenk ausgenommen)?')+
      when('swollen',yn('chronic','15. Ist das ein anhaltender, chronischer Schmerz, den Sie schon länger als ein Jahr haben?'))+
      yn('injury','16. Hatten Sie in letzter Zeit eine Verletzung, einen Unfall oder eine Operation im Bereich des Kiefers oder Gesichts?')+
      when('injury',yn('priorPain','17. Hatten Sie Ihren Gesichtsschmerz schon vor diesem Ereignis?'))+
      yn('head6','18. Hatten Sie in den vergangenen 6 Monaten Probleme mit Kopfschmerzen (Migräne ausgeschlossen)?')+
      yn('migraine','19. Hatten Sie in den vergangenen 6 Monaten Probleme mit Migräne?')+
      yn('sleepPain','20. Wird Ihr Schlaf durch Ihre Gesichtsschmerzen verkürzt oder unterbrochen?')+
      yn('sleep','21. Leiden Sie unter Schlafstörungen (z. B. Schnarchen oder Atemaussetzer)?'));
  }
  function onset(prefix,label){
    return question(label,grid(count(prefix+'y',label.slice(0,2)+' Jahre'),count(prefix+'m',label.slice(0,2)+' Monate',11)));
  }
  function symptoms(){
    return card(yn('sf1','1. Hatten Sie jemals auf einer oder beiden Seiten Schmerzen im Kiefer, im Schläfenbereich, im Ohr oder vor dem Ohr?')+
      when('sf1',onset('sf2','2. Vor wie vielen Jahren oder Monaten hat dieser Schmerz erstmals begonnen?')+
      question('3. Welche Antwort beschreibt diese Schmerzen in den letzten 30 Tagen am besten?',choices('sf3',[['none','Keine Schmerzen'],['intermittent','Schmerzen kommen und gehen'],['constant','Schmerzen sind immer vorhanden']]))))+
      when('sf1',when('sf3',activities('sf4','4. Haben diese Aktivitäten in den letzten 30 Tagen den Schmerz auf einer oder beiden Seiten verbessert oder verschlechtert?'),'intermittent|constant'))+
      card(yn('sq5','5. Hatten Sie in den letzten 30 Tagen Kopfschmerzen im Schläfenbereich?')+
      when('sq5',onset('sq6','6. Vor wie vielen Jahren oder Monaten trat Ihr Schläfenkopfschmerz erstmals auf?')))+
      when('sq5',activities('sq7','7. Haben diese Aktivitäten in den letzten 30 Tagen einen Schläfenkopfschmerz auf einer oder beiden Seiten verbessert oder verschlechtert?'));
  }
  function locking(){
    return card(yn('sq8','8. Hatten Sie in den letzten 30 Tagen Gelenkgeräusche, wenn Sie Ihren Kiefer bewegt oder benutzt haben?')+
      yn('sq9','9. War Ihre Mundöffnung jemals, auch nur für einen Moment, blockiert, sodass sich der Mund nicht vollständig öffnen ließ?')+
      when('sq9',yn('sq10','10. War die Blockade so stark, dass sie Ihre Mundöffnung einschränkte und Ihre Fähigkeit zu essen beeinträchtigte?')+
      yn('sq11','11. Hatten Sie in den letzten 30 Tagen eine Kieferklemme, sodass Sie den Mund kurzzeitig nicht vollständig öffnen konnten, die sich anschließend wieder vollständig löste?')+
      when('sq11',yn('sq12','12. Ist Ihr Kiefer gegenwärtig blockiert oder eingeschränkt, sodass Sie den Mund nicht vollständig öffnen können?')))+
      yn('sq13','13. Ist Ihr Kiefer in den letzten 30 Tagen bei weiter Mundöffnung auch nur kurz hängen geblieben, sodass Sie den Mund nicht mehr schließen konnten?')+
      when('sq13',yn('sq14','14. Mussten Sie dann etwas unternehmen, um ihn schließen zu können, z. B. entspannen, bewegen, drücken oder umlenken?')));
  }
  function renderHistory(){
    return card(question('9. Bei welchen Fachärzten waren Sie in den letzten 6 Monaten?',checks('specialists',[['hno','Hals-Nasen-Ohrenarzt'],['neuro','Neurologie'],['ortho','Orthopädie'],['other','Sonstige']]))+
      when('specialists',textField('specialistsOther','Sonstige Fachrichtung'),'other')+
      textField('priorDoctors','10. Bei welchen Fachärzten waren Sie zuvor wegen Ihrer Gesichtsschmerzen?')+
      question('11. Welche Therapien wurden wegen Ihrer Beschwerden bereits durchgeführt?',checks('therapies',[['splint','Schienentherapie'],['physio','Krankengymnastik / manuelle Therapie'],['meds','Medikamente'],['other','Sonstige']]))+
      when('therapies',count('splintCount','Anzahl bisher getragener Schienen')+yn('splintNow','Tragen Sie derzeit eine Schiene?')+
      when('splintNow',grid(count('splintDuration','Aktuelle Schiene seit'),select('splintUnit','Zeiteinheit',['Monaten','Jahren']))),'splint')+
      when('therapies',grid(textField('medsRegular','Regelmäßige Medikamente'),textField('medsPrn','Medikamente bei Bedarf')),'meds')+
      when('therapies',textField('therapyOther','Sonstige Therapien'),'other')+
      select('dentistCount','12. Bei wie vielen Zahnärzten waren Sie zuvor wegen dieser Beschwerden?',['Noch bei keinem','Bei einem','Bei zwei','Bei drei','Bei mehr als drei']));
  }
  function instrumentForm(form,keys=null){
    const rows=form.items.map((label,i)=>{
      const n=i+1,key=form.key+n,heading=form.headings?.[n];
      if(keys&&!keys.includes(key))return '';
      const answers=form.night&&n<3?form.night:form.answers;
      const choicesHtml=answers?choices(key,answers.map((answer,j)=>[String(form.reverse?4-j:j+(form.start||0)),answer]),'frequency'):
        scale(key,'Keine Einschränkung','Starke Einschränkung');
      return (heading?`<h2>${heading}</h2>`:'')+question(n+'. '+label,choicesHtml);
    }).join('');
    return card(rows+(form.key==='mood'?select('moodDifficulty','Falls Probleme vorliegen, wie sehr erschwerten diese Ihre Arbeit, den Haushalt oder den Umgang mit anderen Menschen?',['Überhaupt nicht','Etwas','Relativ stark','Sehr stark']):''));
  }
  const brief={key:'phq',items:[...instruments[0].items.slice(0,2),...instruments[1].items.slice(0,2)],answers:frequency};
  const entry=page('Ihre Beschwerden','Bitte beantworten Sie die folgende Frage. Ihre Angaben bleiben auf diesem Gerät.',()=>card(yn('screenPain','Hatten Sie im vergangenen Monat Schmerzen im Gesicht, im Kiefer, vor dem oder im Ohr?')),'CMD-Screening');
  const shortPages=[page('Schmerzen im Kiefer','Bitte denken Sie an die letzten 30 Tage.',screener,'CMD-Screening'),
    page('Bisherige Behandlung','Mehrere Antworten sind möglich.',renderHistory,'CMD-Screening'),
    page('Wohlbefinden',twoWeeks,()=>instrumentForm(brief,selection().phqKeys),'PHQ-4')];
  const generalPages=[
    page('Allgemeine Angaben','Bitte wählen Sie jeweils die passende Antwort.',general),
    page('Kiefer und Zähne','Es geht um Ihre eigenen Beobachtungen und die anderer Personen.',generalMore),
    page('Gelenke, Kopf und Schlaf','Bitte beachten Sie die Zeiträume in den einzelnen Fragen.',historyMore)];
  const symptomPages=[
    page('Schmerz und Kopfschmerz','Bitte berücksichtigen Sie beide Seiten.',symptoms,'DC/TMD · SF 1–7'),
    page('Geräusche und Blockaden','Bitte unterscheiden Sie Schwierigkeiten beim Öffnen und beim Schließen.',locking,'DC/TMD · SF 8–14')];
  const axisPages=instruments.map(form=>({...page(form.title,form.intro,()=>instrumentForm(form),form.name),instrument:form.key}));
  const commonPages=[
    page('Schmerz und Alltag','Bitte bewerten Sie Ihre Gesichtsschmerzen und deren Auswirkungen.',renderGcps,'GCPS v2'),
    page('Wo fühlen Sie Schmerzen?','Markieren Sie alle Stellen, an denen Sie in den letzten 30 Tagen Schmerzen hatten. Sie können mit dem Finger, einem Stift oder der Maus zeichnen.',renderDrawing,'Schmerzzeichnung')];
  function patientPages(){
    const {screening:active,axis,gcps,drawing,phqKeys}=selection();
    return [
      ...(has('screen')?[entry]:[]),
      ...(active?[shortPages[0],...generalPages]:[]),
      ...(has('fua')?symptomPages:[]),
      ...axisPages.filter(p=>axis(p.instrument)),
      ...(gcps?[commonPages[0]]:[]),
      ...(active?[shortPages[1]]:[]),
      ...(active&&phqKeys.some(key=>key.startsWith('phq'))?[shortPages[2]]:[]),
      ...(drawing?[commonPages[1]]:[])
    ];
  }
  function renderGcps() {
    const qs = [
      ['gcpsCurrent','2. Wie stark sind Ihre Schmerzen zum jetzigen Zeitpunkt?','kein Schmerz','stärkster vorstellbarer Schmerz'],
      ['gcpsWorst','3. Wie stark war Ihr stärkster Gesichtsschmerz innerhalb der letzten 30 Tage?','kein Schmerz','stärkster vorstellbarer Schmerz'],
      ['gcpsAverage','4. Wie stark war Ihr durchschnittlicher Gesichtsschmerz innerhalb der letzten 30 Tage?','kein Schmerz','stärkster vorstellbarer Schmerz'],
      ['gcpsDaily','6. Wie stark waren Ihre täglichen Aktivitäten innerhalb der letzten 30 Tage eingeschränkt?','keine Einschränkung','keine Tätigkeit möglich'],
      ['gcpsSocial','7. Wie stark waren Erholung, gesellschaftliche oder familiäre Aktivitäten eingeschränkt?','keine Einschränkung','keine Tätigkeit möglich'],
      ['gcpsWork','8. Wie stark war Ihre Fähigkeit zu arbeiten, einschließlich Hausarbeit, eingeschränkt?','keine Einschränkung','keine Tätigkeit möglich']
    ];
    const scales=items=>items.map(([key,label,low,high])=>question(label,scale(key,low,high))).join('');
    return card(count('gcpsDays6m','1. Tage mit Gesichtsschmerz in den letzten 6 Monaten',184)+scales(qs.slice(0,3)))+
      card(count('gcpsDisabilityDays','5. An wie vielen Tagen haben Ihre Gesichtsschmerzen Sie in den letzten 30 Tagen von üblichen Aktivitäten wie Arbeit, Schule oder Hausarbeit abgehalten?',30)+scales(qs.slice(3)),'Beeinträchtigung in den letzten 30 Tagen');
  }
  function mapLabels(){
    return `<svg class="map-labels" aria-hidden="true" viewBox="0 0 720 772" text-anchor="middle" font-size="16" font-family="Arial, sans-serif" font-weight="bold">
      <g fill="white"><rect x="34" y="382" width="207" height="27"/><rect x="2" y="613" width="118" height="42"/><rect x="604" y="614" width="116" height="41"/></g>
      <text x="137" y="402">Mund und Zähne</text>
      <text x="60" y="640" textLength="106" lengthAdjust="spacingAndGlyphs">Rechte Gesichtshälfte</text>
      <text x="662" y="640" textLength="106" lengthAdjust="spacingAndGlyphs">Linke Gesichtshälfte</text>
    </svg>`;
  }
  function renderDrawing() {
    return `<div class="card"><div class="canvas-tools"><button type="button" class="tool-button active" data-draw-tool="pen"><span class="color-dot"></span>Zeichnen</button><button type="button" class="tool-button" data-draw-tool="eraser">Radieren</button><button type="button" class="tool-button" data-action="undo-drawing">Rückgängig</button><button type="button" class="tool-button" data-action="clear-drawing">Alles löschen</button></div><p class="subtle">Punkte markieren lokale Schmerzen. Linien oder Pfeile können Ausstrahlungen zeigen.</p><div id="painCanvasWrap" class="pain-canvas-wrap"><img id="painMap" src="assets/schmerzzeichnung.jpg" alt="Körper-, Mund- und Gesichtsabbildung zur Schmerzmarkierung">${mapLabels()}<canvas id="painCanvas" aria-label="Zeichenfläche für Schmerzlokalisation"></canvas></div></div>`;
  }
  const diagnosisLabels = {headache:'CMD-assoziierter Kopfschmerz',none:'Keine',myalgia:'Myalgie',local_myalgia:'Lokalisierte Myalgie',myofascial:'Myofaszialer Schmerz',myofascial_referred:'Myofaszialer Schmerz mit Übertragung',arthralgia_r:'Arthralgie rechts',arthralgia_l:'Arthralgie links',dd_reduction:'V. a. Diskusverlagerung mit Reposition',dd_reduction_lock:'V. a. Diskusverlagerung mit Reposition und intermittierender Klemme',dd_no_reduction_limited:'V. a. Diskusverlagerung ohne Reposition mit Öffnungseinschränkung',dd_no_reduction:'V. a. Diskusverlagerung ohne Reposition ohne Öffnungseinschränkung',degenerative:'V. a. degenerative Gelenkerkrankung',subluxation:'Subluxation'};
  function renderExamBasics() {
    const painOpts = [['none','Keine'],['temporalis','Temporalis'],['masseter','Masseter'],['joint','Kiefergelenk'],['other_muscle','Andere Kaumuskeln'],['non_mastic','Nicht-mastikatorische Strukturen']];
    return card(grid(textField('examiner','Untersucher/in'),textField('examDate','Untersuchungsdatum','date'))+
      (v('sq8')==='1'?question('SF 8 · Seite der Gelenkgeräusche',checks('noiseSide',[['r','Rechts'],['l','Links'],['none','Unbekannt']])):'')+
      sides((s,name)=>question('1a. Schmerzlokalisation '+name+' · letzte 30 Tage',checks('examPain'+s,painOpts))+
        question('1b. Kopfschmerzlokalisation '+name+' · letzte 30 Tage',checks('headache'+s,[['none','Keine'],['temporal','Temporal'],['other','Andere']]))))+
      card(select('reference','Referenzzahn',['FDI 11','FDI 21','Anderer'])+when('reference',textField('otherTooth','Anderer Referenzzahn'),'2')+
        grid(mm('overjet','Overjet'),mm('overbite','Overbite'))+
        grid(mm('midline','Mittellinienabweichung'),question('Richtung',choices('midlineSide',[['r','Rechts'],['l','Links'],['none','Keine']]))),'2. Schneidekantenbeziehungen')+
      card(choices('openingPattern',[['straight','Gerade'],['deviation_r','Deviation rechts (korr.)'],['deviation_l','Deviation links (korr.)'],['deflection_r','Deflexion rechts'],['deflection_l','Deflexion links']]),'3. Öffnungs- und Schließmuster');
  }
  const sides=fn=>fn('R','rechts')+fn('L','links');
  const regions=['Temporalis','Masseter','Kiefergelenk','Andere Kaumuskeln','Nicht-mastikatorische Strukturen'];
  const painColumns={pain:'Schmerz',familiar:'Bekannter Schmerz',headache:'Bekannter Kopfschmerz'};
  function matrix(title,prefix,rows,columns,allowed=()=>true){
    const headers=Object.entries(columns);
    const cells=rows.map((row,i)=>`<tr><th scope="row">${row}</th>${headers.map(([code,label])=>{
      if(!allowed(i,code))return '<td class="na">–</td>';
      const key=`${prefix}-${i}-${code}`;
      const aria=esc([title,row,label].join(' · '));
      const control=code==='site'?`<input type="text" inputmode="text" autocomplete="off" data-key="${key}" value="${esc(v(key))}" aria-label="${aria}">`:
        ['0','1'].map(val=>`<button type="button" data-key="${key}" data-finding="${val}" aria-pressed="${v(key)===val}" aria-label="${aria} · ${val==='1'?'Ja':'Nein'}">${val==='1'?'J':'N'}</button>`).join('');
      return `<td data-label="${label}"><div>${control}</div></td>`;
    }).join('')}</tr>`).join('');
    return `<div class="finding-block"><h3>${title}</h3><div class="findings"><table><thead><tr><th>Befund</th>${headers.map(([,label])=>`<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${cells}</tbody></table></div></div>`;
  }
  function movement(key,title,prefix){
    return card(mm(key,title)+sides((s,name)=>matrix(title+' · '+name,prefix+s,regions,painColumns,(i,c)=>i===0||c!=='headache')));
  }
  function joints(){
    return sides((s,name)=>card(
      matrix('6. Öffnen und Schließen · '+name,'sound'+s,['Knacken','Reiben'],
        {open:'Untersucher Öffnen',close:'Untersucher Schließen',patient:'Patient',pain:'Schmerz bei Knacken',familiar:'Bekannter Schmerz'},
        (i,c)=>!i||['open','close'].includes(c))+
      matrix('7. Laterale Bewegungen und Protrusion · '+name,'exc'+s,['Knacken','Reiben'],
        {examiner:'Untersucher',patient:'Patient',pain:'Schmerz bei Knacken',familiar:'Bekannter Schmerz'},(i,c)=>!i||['examiner','patient'].includes(c))+
      question('7. Bewegungsrichtung · '+name,checks('directions'+s,[['rl','Rechts lateral'],['ll','Links lateral'],['pr','Protrusion']]))+
      matrix('8. Kieferklemme / -sperre · '+name,'block'+s,['Öffnungsbewegung','Weite Kieferöffnung'],
        {lock:'Klemme / Sperre',patient:'Reposition Patient',examiner:'Reposition Untersucher'}),'Kiefergelenk '+name));
  }
  function palpation(){
    const columns={pain:'Schmerz',familiar:'Typischer Schmerz',referred:'Übertragener Schmerz'};
    return sides((s,name)=>card(
      matrix('9. Muskulatur · 1 kg · '+name,'palp'+s,['Temporalis posterior','Temporalis medial','Temporalis anterior','Masseterursprung','Masseterkörper','Masseteransatz'],
        {...painColumns,spread:'Sich ausbreitender Schmerz',referred:'Übertragener Schmerz'},(i,c)=>c!=='headache'||i<3)+
      matrix('9. Kiefergelenk · '+name,'palpJoint'+s,['Lateraler Pol (0,5 kg)','Um den lateralen Pol (1 kg)'],columns)+
      `<details><summary>Übertragungsorte · ${name}</summary>${regions.slice(0,3).map((region,i)=>question('Übertragung aus '+region+' · '+name,checks('target'+s+i,options(regions).filter(([,label])=>label!==region)))).join('')}</details>`+
      matrix('10. Weitere Muskeln · 0,5 kg · '+name,'extra'+s,['Retromandibulär','Submandibulär'],columns),'Palpation '+name));
  }
  function tests(){
    const rows=['Öffnen','Schließen','Protrusion','Medio. rechts','Medio. links'];
    const columns={pain:'Schmerz',site:'Lokalisation',familiar:'Typischer Schmerz',headache:'Typischer Kopfschmerz'};
    return card(matrix('11. Dynamische Tests (± 5 N)','dyn',rows,columns)+
      matrix('12. Statische Tests','static',[...rows,'Kompression rechts','Kompression links','Distraktion rechts','Distraktion links'],columns));
  }
  function wear(){
    return card(`<details><summary>Graduierung nach TWES 2.0</summary>
      <p>0 kein sichtbarer Verschleiß · 1 Verschleiß im Schmelz</p>
      <p>Okklusal / inzisal<br>2 Dentinexposition und Verlust unter ⅓ der Kronenhöhe · 3 Verlust ab ⅓ · 4 Verlust ab ⅔</p>
      <p>Palatinal<br>2 Dentinexposition unter 50 % der Fläche · 3 ab 50 % · 4 vollständiger Schmelzverlust oder Pulpaexposition</p></details>`+
      ['1 okklusal','2 inzisal','2 palatinal','3 okklusal','6 okklusal','5 inzisal','4 okklusal'].map(label=>
        select('wear'+label.split(' ').join(''),'Sextant '+label,['0','1','2','3','4'])).join('')+
      yn('cheek','Wangenimpressionen')+yn('tongue','Zungenimpressionen'));
  }
  const dxGroups=['diagnoses','diagnosisJointR','diagnosisJointL'];
  const dxTitles=['Schmerzdiagnosen','Kiefergelenk rechts','Kiefergelenk links'];
  const dxNames=ids=>ids.map(id=>esc(diagnosisLabels[id]||id)).join(', ');
  const flowTitles=['Schmerzbezogene CMD-Diagnosen und Kopfschmerzen','Intraartikuläre und degenerative Dysfunktionen'];
  const sideName=s=>s==='R'?'Rechts':'Links';
  function flowLegend(){
    return '<div class="flow-legend"><span>Entscheidungsweg</span><span>Angabe offen</span><span>Vorschlag</span><span>Vom Behandler gewählt</span></div>';
  }
  function sideChart(result,index,side){
    const arthralgia='arthralgia_'+side.toLowerCase();
    // Schmerzdiagnosen ohne Seitenangabe nur an einem passenden Vorschlag markieren.
    const selected=index?v('diagnosisJoint'+side,[]).filter(k=>k.startsWith('dd_')||k==='degenerative'):
      v('diagnoses',[]).filter(k=>k===arthralgia||result.painDx.includes(k)).map(k=>k===arthralgia?'arthralgia':k);
    return markedFlow(result,index,selected,systemLanguage);
  }
  function diagramContent(paths,index){
    return ['R','L'].map(side=>{
      const result=paths.sides[side],trace=result.traces[index];
      const steps=Object.values(trace).map(({value,label})=>reportRow(label,value===null?'Offen':value?'Ja':'Nein')).join('');
      return `<div data-trace="${side}" ${side==='L'?'hidden':''}>
        <p><strong>${sideName(side)}</strong> · ${dxNames(index?result.jointDx:result.painDx)||'Kein eindeutiger Vorschlag'}</p>
        <div class="flow-scroll"><button type="button" data-action="zoom" aria-label="Ansicht vergrößern oder verkleinern">${sideChart(result,index,side)}</button></div>
        <div class="reasoning">${steps}</div></div>`;
    }).join('');
  }
  function diagrams(paths){
    return flowTitles.map((title,i)=>`<details class="diagram"><summary>${title}</summary>
      <div class="flow-tabs">${['R','L'].map(side=>`<button type="button" data-action="trace" data-side="${side}" aria-pressed="${side==='R'}">${sideName(side)}</button>`).join('')}</div>
      ${flowLegend()}<div data-chart="${i}">${diagramContent(paths,i)}</div></details>`).join('');
  }
  function printFlows(paths){
    const charts=flowTitles.map((title,i)=>`<h3>${title}</h3>
      <div class="trace-pair">${['R','L'].map(side=>{
        const result=paths.sides[side];
        const names=dxNames(i?result.jointDx:result.painDx);
        return `<figure><figcaption><strong>${sideName(side)}</strong> · ${names?'Vorschlag · '+names:'Kein eindeutiger Vorschlag'}</figcaption>
          ${sideChart(result,i,side)}</figure>`;
      }).join('')}</div>`).join('');
    return flowLegend()+charts+'<p class="dossier-note">Die Wege folgen den Befunden. Häkchen zeigen die zuordenbare Behandlerauswahl. Alle gewählten Diagnosen stehen auf Seite 1.</p>';
  }
  function displayMean(value){
    if(value===null)return '–';
    const recurring=Math.abs(value-Number(value.toFixed(6)))>1e-10;
    const decimal=recurring?Math.trunc(value*1e4)/1e4:value;
    const raw=decimal.toLocaleString('de-DE',{minimumFractionDigits:recurring?4:0,maximumFractionDigits:6});
    return `${Math.round(value)} (${raw}${recurring?'…':''})`;
  }
  function subscaleNotes(s){
    const {axis}=selection();
    const notes=[
      axis('jfls')&&`JFLS-20 · Kauen ${displayMean(s.domains[0])}, Mobilität ${displayMean(s.domains[1])}, Kommunikation ${displayMean(s.domains[2])}. Mittelwerte in Klammern.`,
      axis('pss')&&`PSS-10 · Hilflosigkeit ${s.h??'–'}, Selbstwirksamkeit ${s.s??'–'} (Rohwerte).`,
      axis('mood')&&axis('gad')&&'PHQ-4 aus PHQ-9 und GAD-7.',
      axis('obc')&&'OBC · Die Teilsummen umfassen auch die Schlafposition und weitere Gewohnheiten im Wachzustand. Sie sind keine Bruxismusdiagnosen.'
    ];
    return notes.filter(Boolean).map(note=>`<p class="dossier-note">${note}</p>`).join('');
  }
  function reportOverview(s,paths,status,withRadar,drawing){
    const fua=has('fua');
    if(!fua&&!withRadar)return '';
    const radar=s.grade!==null&&s.phq!==null?[s.cpi/100,s.disability/100,s.phq/12,Math.max(num('gcpsDaily'),num('gcpsSocial'),num('gcpsWork'))/10,Math.min(1,num('gcpsDays6m')/180)]:[null,null,null,null,null];
    const profile=withRadar?`<div class="dossier-profile">${radarSvg(radar)}<div>
      <h3>Radarprofil</h3><p class="dossier-note">${radar.includes(null)?'Für das Profil fehlen Angaben zu GCPS oder PHQ-4.':'Achsen auf 0–100 % normiert.'}</p>
      ${has('screen')?reportRow('Einstiegsfrage · Schmerz',displayYes('screenPain')):''}
      ${fua?reportRow('Geräusche / Klemme / Sperre',['sq8','sq9','sq13'].map(symptomValue).join(' / ')):''}
      ${subscaleNotes(s)}</div></div>`:'';
    const title=fua?(withRadar?'Radarprofil und Entscheidungswege':'Entscheidungswege'):drawing?'Radarprofil und Schmerzzeichnung':'Radarprofil';
    return `<div class="overview-print-frame"><section class="dossier-sheet overview-sheet">
      ${reportHeader(title,status)}
      ${profile}${fua?printFlows(paths):drawing}</section></div>`;
  }
  function suggestion(paths,key){
    const labels=paths.groups[key];
    const accepted=labels.length&&labels.every(id=>v(key,[]).includes(id));
    const status=accepted?'Übernommen':labels.length?'Übernehmen':'';
    return `<div class="dx-hint"><div><strong>Vorschlag</strong><p>${dxNames(labels)||'Kein eindeutiger Vorschlag'}</p></div>
      ${status?`<button type="button" class="button" data-action="accept-dx" data-group="${key}" ${accepted?'disabled':''}>${status}</button>`:''}</div>`;
  }
  function extraCriteria(){
    const laterality=(key,label)=>question(label,checks(key,[['r','Rechts'],['l','Links']]));
    return (v('sq9')==='1'&&v('sq10')==='1'?laterality('lockSide','Auf welcher Seite bestand die Kieferklemme mit Essbeeinträchtigung (SF 9/10)?'):'')+
      (v('sq9')==='1'&&v('sq11')==='1'&&v('sq12')==='0'?laterality('intermittentSide','Auf welcher Seite bestand die intermittierende Kieferklemme (SF 11/12)?'):'')+
      (v('sq5')==='1'?yn('headacheExclusion','Wurde eine bessere Erklärung für den Schläfenkopfschmerz durch eine andere Diagnose ausgeschlossen?'):'')+
      sides((s,name)=>['temporalis','masseter'].some(m=>v('examPain'+s,[]).includes(m))?
        yn('palp5'+s,'Wurden die Muskelbefunde '+name+' bei 5 Sekunden Palpation erhoben (U9)?'):'');
  }
  function refreshSuggestions(){
    const paths=diagnosticPaths(state.values);
    app.querySelectorAll('[data-suggest]').forEach(node=>node.innerHTML=suggestion(paths,node.dataset.suggest));
    app.querySelectorAll('[data-chart]').forEach(node=>{
      const active=node.querySelector('[data-trace]:not([hidden])')?.dataset.trace;
      node.innerHTML=diagramContent(paths,Number(node.dataset.chart));
      if(active==='L')node.querySelectorAll('[data-trace]').forEach(panel=>panel.hidden=panel.dataset.trace!=='L');
    });
    const hint=app.querySelector('#unassigned');
    if(hint)hint.textContent=paths.unassigned?'Seite offen · '+diagnosisLabels[paths.unassigned]:'';
  }
  function diagnoses(){
    const opts=keys=>keys.map(k=>[k,diagnosisLabels[k]]);
    const pain=opts(['none','myalgia','local_myalgia','myofascial','myofascial_referred','arthralgia_r','arthralgia_l','headache']);
    const joint=opts(['none','dd_reduction','dd_reduction_lock','dd_no_reduction_limited','dd_no_reduction','degenerative','subluxation']);
    const paths=diagnosticPaths(state.values);
    const opening=paths.opening===null?'Offen':paths.opening.toLocaleString('de-DE')+' mm';
    const summary=[['sf3','Regionaler Schmerz (SF 3)'],['sf4','Durch Kieferaktivitäten verändert (SF 4)'],['sq5','Schläfenkopfschmerz (SF 5)'],['sq7','Durch Kieferaktivitäten verändert (SF 7)'],['sq8','Gelenkgeräusche (SF 8)'],['sq9','Kieferklemme (SF 9)'],['sq10','Essen eingeschränkt (SF 10)'],['sq11','Intermittierende Klemme (SF 11)'],['sq12','Aktuell blockiert (SF 12)']].map(([key,label])=>reportRow(label,symptomValue(key))).join('');
    return card(reportRow('Max. passive Öffnung inkl. Overbite',opening)+
      '<details><summary>Symptome im Überblick</summary>'+summary+'</details>'+extraCriteria()+
      `<p id="unassigned" class="subtle">${paths.unassigned?'Seite offen · '+diagnosisLabels[paths.unassigned]:''}</p>`+diagrams(paths),'Entscheidungswege')+
      dxGroups.map((key,i)=>card(`<div data-suggest="${key}" aria-live="polite">${suggestion(paths,key)}</div>`+checks(key,i?joint:pain),dxTitles[i])).join('')+
      (selection().drawing?card(drawingPreview()+grid(count('painRegions','Anzahl der Schmerzregionen'),textField('painSpread','Schmerzausbreitung')),'Schmerzzeichnung'):'');
  }

  const findingHint='N für Nein, J für Ja. Erneutes Antippen lässt den Befund offen.';
  const clinic=[
    page('Basisbefunde','Lokalisation und Schneidekantenbeziehungen dokumentieren.',renderExamBasics,'FUA 1–3'),
    page('Kieferöffnung',findingHint,()=>card(mm('openPainFree','4a. Schmerzfreie Kieferöffnung'))+movement('openActive','4b. Maximale aktive Öffnung','open')+movement('openPassive','4c. Maximale passive Öffnung','passive')+card(yn('openInterrupted','4d. Passive Öffnung unterbrochen?')),'FUA 4'),
    page('Exkursionen',findingHint,()=>movement('lateralR','5a. Rechts lateral','right')+movement('lateralL','5b. Links lateral','left')+movement('protrusion','5c. Protrusion','pro'),'FUA 5'),
    page('Gelenkgeräusche und Blockaden',findingHint,joints,'FUA 6–8'),
    page('Palpation',findingHint,palpation,'FUA 9–10'),
    page('Dynamische und statische Tests',findingHint,tests,'FUA 11–12'),
    page('Zahnverschleiß','Tragen Sie für jeden Sextanten den höchsten Wert ein.',wear,'TWES 2.0'),
    page('Diagnosen Achse I','Prüfen Sie die markierten Wege. Vorschläge können Sie übernehmen und einzeln ändern. Ihre Auswahl bleibt bei Befundänderungen erhalten.',diagnoses),
    page('Auswertung','Übersicht, Skalen und vollständiges Antwortprotokoll.',renderDossier)
  ];
  function num(key) { const n = Number(v(key)); return Number.isFinite(n) ? n : 0; }
  function radarSvg(values) {
    const labels=['Schmerzintensität','Beeinträchtigung','PHQ-4','Funktionsschmerz','Chronifizierung'];
    const cx=180,cy=180,r=105,n=labels.length;
    const point=(i,scale)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*r*scale,cy+Math.sin(a)*r*scale]};
    const rings=[.25,.5,.75,1].map(s=>`<polygon class="radar-grid" points="${labels.map((_,i)=>point(i,s).join(',')).join(' ')}"/>`).join('');
    const axes=labels.map((_,i)=>{const p=point(i,1);return `<line class="radar-axis" x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}"/>`}).join('');
    const shape=values.includes(null)?'':`<polygon class="radar-shape" points="${values.map((x,i)=>point(i,Math.max(0,Math.min(1,x))).join(',')).join(' ')}"/>`;
    const labelPositions=[[180,54],[302,119],[268,291],[87,291],[58,119]];
    const labs=labels.map((l,i)=>{const p=labelPositions[i];return `<text class="radar-label" x="${p[0]}" y="${p[1]}" text-anchor="middle">${l}</text>`}).join('');
    return `<svg class="radar" viewBox="-22 32 404 276" role="img" aria-label="Radarprofil der Scorebereiche">${rings}${axes}${shape}${labs}</svg>`;
  }
  function brandImage() { return branding?.logo ? `<img class="practice-logo" src="${esc(branding.logo)}" alt="Praxislogo">` : ''; }
  function reportHeader(title,status){
    const date=has('fua')?'Untersuchung: '+(dateDE('examDate')||dateDE('date')||'–'):'Aufnahme: '+(dateDE('date')||'–');
    return `<header class="dossier-header"><div><p class="report-type">CMD-Auswertung</p><h2>${title}</h2></div>${brandImage()}</header>
      ${status}<div class="patient-line"><strong${v('firstname')||v('surname')?' translate="no"':''}>${esc([v('firstname'),v('surname')].filter(Boolean).join(' ')||'Name nicht angegeben')}</strong><span>Geboren: ${dateDE('birthdate')||'–'} · ${date}</span></div>`;
  }
  function reportStatus(){
    const counts=new Map(state.values.modules.map(key=>[key,{filled:0,total:0}]));
    const forms=new Set();
    const {axis,drawing}=selection();
    if(drawing&&state.drawing){
      forms.add('Schmerzzeichnung');
      if(axis('drawing')){
        const count=counts.get('axis');
        count.filled++;count.total++;
      }
    }
    function collect(page,groups){
      if(page===intakePage)return;
      const shared=commonPages.includes(page);
      const keys=shared?[...(screeningActive()?['screen']:[]),...(axis('gcps')?['axis']:[])]:
        axisPages.includes(page)?['axis']:symptomPages.includes(page)||clinic.includes(page)?['fua']:['screen'];
      let filled=0,total=0;
      for(const [key,fields] of groups){
        if(fields[0].closest('.hidden')||['examDate','examiner'].includes(key))continue;
        const value=v(key);
        const answered=Array.isArray(value)?value.length>0:String(value).trim()!=='';
        if(!answered&&['nightSource','daySource','moodDifficulty','painSpread','painRegions'].includes(key))continue;
        total++;
        if(answered)filled++;
      }
      for(const key of keys){
        const count=counts.get(key);
        count.filled+=filled;count.total+=total;
      }
      if(filled&&page.kicker&&!clinic.includes(page))forms.add(symptomPages.includes(page)?'SF 1–14':page.kicker);
    }
    function html(){
      const labels=[...counts].map(([key,{filled,total}])=>{
        const status=!filled?'offen':filled===total?'ausgefüllt':'teilweise';
        return `<span><b>${moduleNames[key]}</b> · ${status}</span>`;
      }).join('');
      return `<div class="report-modules"><div>${labels}</div>${forms.size?`<small>Angaben in ${esc([...forms].join(' · '))}</small>`:''}</div>`;
    }
    return {collect,html};
  }
  function reportRow(label,value) { return `<div class="result-row"><span>${esc(label)}</span><strong${label==='Ausbreitung'?' translate="no"':''}>${esc(value)}</strong></div>`; }
  function segmentedScore(value,max,withNumber=true,segments=10){
    const number=Number(value);if(value===''||!Number.isFinite(number))return '';
    const fraction=Math.max(0,Math.min(1,number/max));
    return `<span class="segmented-score" role="meter" aria-label="Skalenwert" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${number}"><span class="score-segments" style="--score-segment-count:${segments}" aria-hidden="true">${Array.from({length:segments},(_,i)=>`<span><i style="width:${Math.max(0,Math.min(1,fraction*segments-i))*100}%"></i></span>`).join('')}</span>${withNumber?`<strong>${esc(value)}<small> / ${max}</small></strong>`:''}</span>`;
  }
  function displayValue(key,unit='') { return v(key)===''?'Nicht angegeben':`${v(key)}${unit}`; }
  function displayYes(key) { return v(key)===''?'Nicht beantwortet':v(key)==='1'?'Ja':'Nein'; }

  function symptomValue(key){
    if(!has('fua'))return 'Nicht erhoben';
    if(['sf4','sq7'].includes(key)){
      if(key==='sf4'&&(v('sf1')!=='1'||!['constant','intermittent'].includes(v('sf3'))))return v('sf1')==='0'||v('sf3')==='none'?'Entfällt':'Offen';
      if(key==='sq7'&&v('sq5')!=='1')return v('sq5')==='0'?'Entfällt':'Offen';
      const answers=[...'abcd'].map(c=>v(key+c));
      return answers.includes('1')?'Ja':answers.includes('')?'Offen':'Nein';
    }
    if(key==='sf3')return v('sf1')==='0'?'Entfällt':v('sf1')!=='1'?'Offen':({constant:'Immer',intermittent:'Zeitweise',none:'Keine Schmerzen'})[v(key)]||'Offen';
    if(['sq10','sq11','sq12'].includes(key)&&v('sq9')!=='1')return v('sq9')==='0'?'Entfällt':'Offen';
    if(key==='sq12'&&v('sq11')!=='1')return v('sq11')==='0'?'Entfällt':'Offen';
    return displayYes(key);
  }
  function drawingPreview(){
    return `<div class="dossier-drawing"><div><img src="assets/schmerzzeichnung.jpg" alt="Schmerzlokalisation">${mapLabels()}${state.drawing?`<img class="drawing-overlay" src="${esc(state.drawing)}" alt="Markierungen">`:''}</div></div>${!state.drawing?'<p class="dossier-note">Keine Markierungen gespeichert.</p>':''}`;
  }
  function attention(){
    return selection().axis('mood')&&num('mood9')>0?'<p class="attention" role="alert">PHQ-9 · Frage 9 positiv beantwortet. Bitte sofort persönlich besprechen und Sicherheit abklären.</p>':'';
  }
  function profileRow({name,value,max,description,showMean}){
    const missing=value===null;
    const bar=missing?'':`<span class="meter" role="meter" aria-label="${esc(name)}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${max}"><i style="width:${100*value/max}%"></i></span>`;
    const subscore=['Schlafbruxismus','Wachbruxismus'].includes(name);
    return `<div class="profile-row${subscore?' obc-subscore':''}"><span>${esc(name)}</span><div>${bar}</div>
      <strong>${missing?'Offen':(showMean?displayMean(value):value.toLocaleString('de-DE'))+` <small>/ ${max}</small>`}</strong>
      <span>${missing?'':esc(description)}</span></div>`;
  }
  function keyScore(name,value,max,note){
    return `<div><span>${name}</span><strong>${value??'–'}<small> / ${max}</small></strong>
      ${segmentedScore(value??'',max,false,max<=12?max:10)}<small>${note}</small></div>`;
  }
  function screeningDetails(){
    if(!screeningActive()||has('fua')||has('axis'))return '';
    const yesRows=items=>items.map(([key,label])=>v(key)===''?'':reportRow(label,displayYes(key))).join('');
    const pain=(v('cmdA')===''?'':reportRow('Dauer des Schmerzes',['Kein Schmerz','Vorübergehend','Anhaltend'][v('cmdA')]))+
      yesRows([['cmdB','Schmerz oder Verspannung beim Erwachen']]);
    const triggers=yesRows([['cmdCa','Kauen'],['cmdCb','Öffnen oder Vorschub'],['cmdCc','Pressen, Knirschen oder Kaugummi'],['cmdCd','Reden, Küssen oder Gähnen']]);
    const history=yesRows([['night','Pressen oder Knirschen im Schlaf'],['day','Pressen oder Knirschen am Tag'],['tinnitus','Ohrgeräusche'],
      ['bite','Veränderter oder unbequemer Biss'],['head6','Kopfschmerzen ohne Migräne'],['migraine','Migräne'],
      ['sleepPain','Schlaf durch Gesichtsschmerzen gestört'],['sleep','Schlafstörungen']]);
    return [pain||triggers?`<div><h3>Kiefer- und Schläfenschmerzen</h3>${pain}${triggers?'<h3>Einfluss auf den Schmerz</h3>'+triggers:''}</div>`:'',
      history?`<div><h3>Begleitbeschwerden und Gewohnheiten</h3>${history}</div>`:''].join('');
  }
  function renderDossier(){
    const fua=has('fua'),s=evaluateCase(state.values),paths=diagnosticPaths(state.values);
    const answers=reportStatus();
    const ledger=renderAnswerLedger(null,answers.collect);
    const status=answers.html();
    const dx=fua?dxGroups.map((key,i)=>{
      const selected=v(key,[]),proposed=paths.groups[key];
      const showProposal=!Object.hasOwn(state.values,key)&&proposed.length;
      return `<div><h4>${dxTitles[i]}</h4><p>${showProposal?'<b>Vorschlag · </b>'+dxNames(proposed):dxNames(selected)||'Offen'}</p></div>`;
    }).join(''):'';
    const {measures}=caseAnalysis;
    const {axis,gcps,phq,drawing:includeDrawing}=selection();
    const withRadar=gcps&&phq;
    const rows=[...s.profile];
    if(gcps)rows.unshift({name:'GCPS · Beeinträchtigung',value:s.disability,max:100,description:''});
    const profile=rows.map(profileRow).join('');
    const phqText=s.phq===null?'Angaben unvollständig':s.phq>=9?'Rote Fahne':s.phq>=6?'Gelbe Fahne':'Normalbereich';
    const keyScores=(gcps?keyScore('Schmerzintensität · CPI',s.cpi,100,(esc(v('gcpsDays6m'))||'–')+' Schmerztage in 6 Monaten')+
      keyScore('GCPS v2 · '+(s.grade===null?'Grad offen':'Grad '+s.grade),s.points,6,'Beeinträchtigungspunkte · '+(esc(v('gcpsDisabilityDays'))||'–')+' Ausfalltage'):'')+
      (phq?keyScore('PHQ-4 · Belastung',s.phq,12,phqText):'');
    const findings=fua?`<h3>Diagnosen Achse I</h3><div class="diagnosis-summary">${dx}</div>
      ${paths.unassigned?`<p class="dossier-note">Vorschlag ohne Seitenzuordnung · ${dxNames([paths.unassigned])}</p>`:''}`:'';
    const scores=(keyScores?`<div class="dossier-scores">${keyScores}</div>`:'')+
      (profile?`<h3>${has('axis')?(screeningActive()?'Screening und Achse II':'Profil Achse II'):'Screeningergebnisse'}</h3><div class="profile-bars">${profile}</div>`:'');
    const location=fua&&includeDrawing?reportRow('Schmerzregionen',v('painRegions')||'–')+reportRow('Ausbreitung',v('painSpread')||'–'):'';
    const measuresBlock=fua?`<div><h3>Funktionsmaße</h3>${measures.map(([key,label])=>reportRow(label,v(key)===''?'–':displayValue(key,' mm'))).join('')}${location}</div>`:'';
    const drawing=includeDrawing?`<div class="${fua?'summary-drawing':'profile-drawing'}"><h3>Schmerzzeichnung</h3>${drawingPreview()}</div>`:'';
    const footer=[fua?'Untersucher/in · '+(v('examiner')?`<span translate="no">${esc(v('examiner'))}</span>`:'Nicht angegeben')+' · Vorschläge sind unbestätigt.':'',
      scores?'Balken relativ zum Skalenmaximum.':'',
      axis('jfls')?'JFLS-20 · Mittelwert in Klammern.':'',
      axis('obc')?'OBC · Praxisinterne Teilsummen ohne Grenzwerte.':''].filter(Boolean).join(' · ');
    const overview=reportOverview(s,paths,status,withRadar,drawing);
    return `<div class="dossier-actions">
      <button class="button primary" type="button" data-action="print" data-report="short">CMD-Kurzbericht · PDF</button>
      <button class="button" type="button" data-action="print" data-report="full">Ausführlicher Bericht · PDF</button>
      <button class="button" type="button" data-action="export-json">Fall speichern · DCTMD</button></div>
      <div class="abstract-print-frame"><section class="dossier-sheet summary-sheet abstract-sheet">${reportHeader('Untersuchungsergebnisse',status)}
      ${attention()}${has('screen')&&!screeningActive()?reportRow('Screening · Einstiegsfrage zu Schmerzen',displayYes('screenPain')):''}
      ${findings}${scores}${withRadar?'':subscaleNotes(s)}
      <div class="abstract-details">${measuresBlock}${fua?drawing:''}${screeningDetails()}</div>
      ${!fua&&!withRadar?drawing:''}
      ${footer?`<footer class="sheet-footer">${footer}</footer>`:''}</section></div>
      ${overview}
      <section class="explicit-answers">${reportHeader('Antwortprotokoll',status)}
      ${ledger}</section>`;
  }
  function renderAnswerLedger(only,collect) {
    const patients=patientPages();
    const blocks=(only?[only]:[intakePage,...patients,...(has('fua')?clinic.slice(0,-1):[])]).filter(page=>page.render!==renderDrawing).map(page=>{
      const doc=new DOMParser().parseFromString(page.render(),'text/html');
      const groups=new Map();
      const clinicalGroups=new Map();
      doc.querySelectorAll('[data-key]').forEach(field=>{const key=field.dataset.key;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(field);});
      collect?.(page,groups);
      const rows=[...groups].map(([key,fields])=>{
        const field=fields[0];
        const labelOf=f=>doc.querySelector(`label[for="${f.id}"]`)?.textContent.trim()||'';
        let label=field.closest('.field')?.querySelector('label')?.textContent.trim()||field.closest('.question')?.querySelector('.question-title')?.textContent.trim()||key;
        const section=field.closest('.card')?.querySelector('h2')?.textContent.trim();
        let value;
        const table=field.closest('table');
        if(table){const cell=field.closest('td'),row=field.closest('tr');label=`${table.parentElement.previousElementSibling?.textContent||''} · ${row.cells[0].textContent} · ${table.rows[0].cells[cell.cellIndex].textContent}`;}
        else if(['diagnoses','diagnosisJointR','diagnosisJointL','openingPattern','modules'].includes(key))label=section;
        else if(['sf4','sq7','cmdC'].includes(key.slice(0,-1)))label=section+' · '+label;
        if(!Object.hasOwn(state.values,key)||v(key)==='')value='Nicht beantwortet';
        else if(Array.isArray(v(key)))value=fields.filter(f=>v(key).includes(f.value)).map(labelOf).join('; ')||'Keine Auswahl';
        else if(field.hasAttribute('data-finding'))value=displayYes(key);
        else if(field.type==='radio')value=fields.find(f=>f.value===String(v(key)))?labelOf(fields.find(f=>f.value===String(v(key)))):String(v(key));
        else value=String(v(key));
        if(field.closest('.scale') && value!=='Nicht beantwortet')value+=' / 10';
        const hidden=field.closest('.hidden')?' · derzeit ausgeblendete Folgefrage':'';
        const missing=value==='Nicht beantwortet';
        const tone=missing?'missing':value==='Ja'?'positive':value==='Nein'?'negative':'answered';
        if(table){
          const groupKey=key.split('-').slice(0,2).join('-');
          const parts=label.split(' · '),finding=parts.pop();
          if(!clinicalGroups.has(groupKey))clinicalGroups.set(groupKey,{label:parts.join(' · '),findings:[]});
          clinicalGroups.get(groupKey).findings.push({label:finding,value,tone,free:field.type==='text'&&!missing});
          return '';
        }
        const scoreMax=field.closest('.scale')?10:field.closest('.frequency')?Math.max(...fields.map(f=>Number(f.value))):null;
        if(!missing&&field.closest('.frequency'))value+=' ('+v(key)+')';
        const score=scoreMax&&!missing?segmentedScore(v(key),scoreMax,!field.closest('.frequency')):'';
        return `<div class="answer-item ${tone}"><dt>${esc(label)}${hidden?`<small>${esc(hidden)}</small>`:''}</dt><dd>${score+(score&&field.closest('.scale')?'':`<span class="answer-value"${field.type==='text'&&!missing?' translate="no"':''}>${esc(value)}</span>`)}</dd></div>`;
      }).join('');
      const clinicalRows=renderClinicalCrossTables(clinicalGroups);
      return `<section class="answer-group"><header class="answer-group-heading"><span>${patients.includes(page)?'Patiententeil':page===intakePage?'Aufnahme':'Untersucherbogen'}</span><h3>${esc([page.kicker,page.title].filter(Boolean).join(" · "))}</h3><p>${groups.size} dokumentierte Felder</p></header>${rows?`<dl class="answer-list">${rows}</dl>`:''}${clinicalRows}</section>`;
    });
    const legacy={sf8:'Kiefersperre jemals (alt)',sf9:'Kiefersperre in den letzten 30 Tagen (alt)',phqDifficulty:'Erschwernis durch Belastung (PHQ-4, alt)',phqHelp:'Hilfe bei Belastung gewünscht (alt)'};
    const remaining=only?[]:Object.keys(legacy).filter(key=>Object.hasOwn(state.values,key)
      &&(key.startsWith('sf')?has('fua'):screeningActive()));
    function extraValue(key){
      const value=v(key);
      if(['sf8','sf9','phqHelp'].includes(key))return displayYes(key);
      if(key==='phqDifficulty')return ['Überhaupt nicht','Etwas','Relativ stark','Sehr stark'][value]||'Offen';
      return Array.isArray(value)?value.join(', '):value;
    }
    if(remaining.length)blocks.push(`<section class="answer-group"><h3>Weitere gespeicherte Angaben · Altversion</h3><dl class="answer-list">${remaining.map(key=>`<div class="answer-item"><dt>${esc(legacy[key]||key)}</dt><dd><span class="answer-value">${esc(extraValue(key))}</span></dd></div>`).join('')}</dl></section>`);
    return blocks.join('');
  }
  function renderClinicalCrossTables(groups){
    const tables=new Map();
    for(const group of groups.values()){
      const parts=group.label.split(' · '),region=parts.pop(),title=parts.join(' · ')||'Untersuchungsbefunde';
      if(!tables.has(title))tables.set(title,{columns:[],rows:[]});
      const table=tables.get(title);
      for(const finding of group.findings)if(!table.columns.includes(finding.label))table.columns.push(finding.label);
      table.rows.push({region,findings:group.findings});
    }
    return [...tables].map(([title,table])=>`<div class="cross-table-wrap"><table class="clinical-cross-table"><caption>${esc(title)}</caption><thead><tr><th scope="col">Region / Befund</th>${table.columns.map(column=>`<th scope="col">${esc(column)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row=>`<tr><th scope="row">${esc(row.region)}</th>${table.columns.map(column=>{const finding=row.findings.find(item=>item.label===column);return `<td><span class="cross-value ${finding?.tone||'missing'}"${finding?.free?' translate="no"':''}>${esc(!finding?'–':finding.tone==='missing'?'Offen':finding.value)}</span></td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
  }

  const intakePage=page('Patient anlegen','Bitte füllen Sie die Stammdaten vor der Übergabe aus.',intake);
  const checkPage=page('Angaben prüfen','Bitte gleichen Sie die Angaben mit der Person ab, die das Gerät erhält.',handover);
  const returnPage=page('Vielen Dank','Bitte geben Sie das Gerät jetzt an das Praxisteam zurück.',()=>card('<p>Ihre Antworten sind gespeichert. Das Praxisteam übernimmt die nächsten Schritte.</p>'));
  const startPage=page('Praxisbereich','Das Praxisteam legt den Patienten an und gibt anschließend den Fragebogen frei.',()=>card('<p>Bitte geben Sie den Praxiscode ein, um einen Fall anzulegen oder fortzusetzen.</p>','Aufnahme und Untersuchung'));
  const reviewPage=page('Antworten prüfen','Sie können einzelne Abschnitte noch einmal öffnen. Mit „Abgeben“ schließen Sie den Fragebogen ab.',()=>{
    return card(patientPages().map((p,i)=>{
      const doc=new DOMParser().parseFromString(p.render(),'text/html');
      const keys=new Set([...doc.querySelectorAll('[data-key]')].filter(f=>!f.closest('.hidden')).map(f=>f.dataset.key));
      const count=[...keys].filter(k=>v(k)===''||v(k).length===0).length;
      const status=p.render===renderDrawing?(state.drawing?'Markiert':'Ohne Markierung'):count?count+' offen':'Vollständig';
      return `<button type="button" class="menu-action" data-goto="${i}">${p.title}<span>${status} ›</span></button>`;
    }).join('')+'<p class="subtle">Auch optionale Angaben zählen als offen.</p>');
  });
  const practice=()=>unlocked&&['intake','check','clinic','review'].includes(state.stage);
  const noScreen=()=>has('screen')&&state.values.modules.length===1&&v('screenPain')==='0';
  function flow(){
    if(!unlocked&&state.stage!=='patient')return [state.stage==='returned'?returnPage:startPage];
    if(state.stage==='patient'){
      if(has('screen')&&!v('screenPain'))return [entry];
      return noScreen()?[entry]:[...patientPages(),reviewPage];
    }
    if(state.stage==='clinic')return has('fua')?clinic:[clinic.at(-1)];
    if(state.stage==='review')return patientPages();
    return [intakePage,checkPage];
  }
  function parseCase(data){
    if(!data||typeof data.values!=='object'||!data.values||Array.isArray(data.values)||(data.version!==undefined&&![1,2,3].includes(data.version)))throw Error('Fallformat');
    const values={...data.values};
    if(!Object.keys(values).length)throw Error('Leere Falldatei');
    for(const [key,value] of Object.entries(values)){
      if(!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(key))throw Error('Feldname');
      if(Array.isArray(value)){
        if(!value.every(x=>typeof x==='string'))throw Error('Auswahl');
      }else if(typeof value==='boolean')values[key]=value?'1':'0';
      else if(typeof value==='number')values[key]=String(value);
      else if(typeof value!=='string')throw Error('Feld');
    }
    for(const k of ['diagnoses','diagnosisJointR','diagnosisJointL'])if(Object.hasOwn(values,k)&&!Array.isArray(values[k]))throw Error('Diagnose');
    for(const k of ['surname','firstname','birthdate','date','protocol','examDate'])if(Array.isArray(values[k]))throw Error('Stammdaten');
    if(data.version===3){
      if(!Array.isArray(values.modules)||values.modules.some(k=>!Object.hasOwn(moduleNames,k)))throw Error('Fragebögen');
      values.modules=Object.keys(moduleNames).filter(k=>values.modules.includes(k));
    }else{
      delete values.modules;
      values.modules=caseModules(values);
      // Ältere Screeningfälle konnten auch Untersucherbefunde enthalten.
      if(values.protocol==='screen'&&['clinic','review'].includes(data.stage))values.modules.push('fua');
    }
    delete values.protocol;
    if(Object.hasOwn(values,'axisForms')){
      const selected=values.axisForms;
      if(!Array.isArray(selected)||!selected.length||selected.some(key=>!axisKeys.includes(key)))throw Error('Achse II');
      values.axisForms=axisKeys.filter(key=>selected.includes(key));
    }
    if(![2,3].includes(data.version)){
      // Die alte Nummerierung ab SF 5 hat heute eine andere Bedeutung.
      for(const [oldKey,key] of [['sf5','sq8'],['sf6','sq9'],['sf7','sq10'],['sf5side','noiseSide']]){
        if(Object.hasOwn(values,oldKey)){values[key]=values[oldKey];delete values[oldKey];}
      }
      if(values.splintDuration){values.splintNow='1';values.splintUnit='0';}
    }
    if(data.drawing&&!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(data.drawing))throw Error('Zeichnung');
    const stage=values.modules.length&&data.version>=2&&['patient','returned','clinic','review','check'].includes(data.stage)?data.stage:'intake';
    return {...fresh(),patientLanguage:i18n.valid(data.patientLanguage),reviewed:data.reviewed===true,values,drawing:data.drawing||'',stage,page:Number.isInteger(data.page)&&(data.version===3||!['review','patient'].includes(stage))?data.page:0,started:!!data.started||![2,3].includes(data.version),examPage:Number.isInteger(data.examPage)?data.examPage:0};
  }
  let readError=false;
  function load(){
    unlocked=false;
    try{
      const data=localStorage.getItem(STORAGE_KEY);
      state=data?parseCase(JSON.parse(data)):fresh();
      readError=false;
    }catch{readError=true;state=fresh();}
  }
  function saveState(){
    if(readError)return false;
    try{
      state.updated=new Date().toISOString();
      localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
      return true;
    }catch{toast('Speichern fehlgeschlagen. Bitte Speicherplatz prüfen.');return false;}
  }
  function move(stage,index){
    const previous={...state};
    if(['review','patient'].includes(stage)&&state.stage==='clinic')state.examPage=state.page;
    if(stage==='clinic'&&index===undefined&&['review','returned'].includes(state.stage))index=state.examPage||0;
    index??=0;
    if(stage==='patient'&&previous.stage==='check')state.examPage=0;
    state.stage=stage;state.page=index;
    if(stage==='patient'){
      if(index===patientPages().length)state.reviewed=true;
      if(!state.values.modules.length||!(previous.stage==='patient'||unlocked&&(previous.stage==='check'||previous.started&&['clinic','review'].includes(previous.stage)))||!v('surname').trim()||!v('firstname').trim()||!v('birthdate')||!v('date')){
        state=previous;toast('Bitte zuerst die Stammdaten ergänzen.');return;
      }
      state.started=true;
    }
    if(!saveState()){state=previous;return;}
    if(['patient','returned'].includes(stage)){unlocked=false;}
    if(drawer.open)closeDrawer();
    render();
    return true;
  }
  function valid(){
    if(state.stage==='intake'&&!state.values.modules.length){
      if(drawer.open)dismissDrawer();
      toast('Bitte mindestens einen Fragebogen auswählen.');
      document.querySelector('#modules-screen').focus();
      return false;
    }
    for(const field of app.querySelectorAll('input')){
      if(field.closest('.hidden'))continue;
      if(field.dataset.numeric)validateNumber(field);
      if(field.required&&field.type==='text')field.setCustomValidity(field.value.trim()?'':i18n.text('Bitte ausfüllen.'));
      if(!field.checkValidity()){
        if(drawer.open)dismissDrawer();
        field.closest('details')?.setAttribute('open','');
        field.focus();field.reportValidity();return false;
      }
    }
    if(state.stage==='intake'&&v('birthdate')>v('date')){
      toast('Das Geburtsdatum liegt nach der Aufnahme.');document.querySelector('#birthdate').focus();return false;
    }
    return true;
  }
  const reportIndex=()=>has('fua')?clinic.length-1:0;
  let reportAnchor='';
  function enterClinical(index=0,anchor=''){
    if(!state.started||!state.values.modules.length||!Number.isInteger(index)||index<0||index>reportIndex())return;
    if(drawer.open)dismissDrawer();
    const report=index===reportIndex();
    if(practice()&&state.stage==='clinic'&&(state.page===reportIndex())===report){
      if(report&&anchor)return scrollReport(anchor);
      return move('clinic',index);
    }
    openPasscode('clinical',{index,anchor});
  }
  function scrollReport(anchor){
    const target={answers:'.explicit-answers',overview:'.overview-sheet',summary:'.abstract-sheet'}[anchor];
    if(target)requestAnimationFrame(()=>app.querySelector(target)?.scrollIntoView({block:'start'}));
  }
  function navigation(pages,index,patient,staff,exam,review,report){
    const group=(name,active,locked,content)=>`<details class="nav-group" name="workflow-sections" ${active?'data-active':''}>
      <summary><span>${name}</span>${locked?'<svg role="img" aria-label="Praxiscode erforderlich" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>':''}</summary>
      <div class="step-list">${content}</div></details>`;
    const steps=(list,action,current)=>list.map((q,i)=>`<button type="button" class="step ${i===current?'current':''}" data-action="${action}" data-index="${i}" ${i===current?'aria-current="step"':''}><span class="step-index">${i+1}</span><span>${q.title}</span></button>`).join('');
    const ready=!!state.started&&state.values.modules.length>0;
    const forms=patient?steps(pages,'patient-page',index):
      (staff?menuButton('intake','Stammdaten und Übergabe')+
        (exam||review?menuButton('resume-patient','Patienteneingabe freigeben'):'')+
        (state.stage==='check'?menuButton('next','An Patient übergeben'):ready?'':menuButton('next','Patient anlegen'))+
        (ready?steps(patientPages(),'review',review?index:-1):''):menuButton('unlock-intake','Praxisbereich öffnen'));
    const link=(anchor,title)=>`<button type="button" class="menu-action" data-action="results" data-anchor="${anchor}">${title}<span aria-hidden="true">›</span></button>`;
    const {gcps,phq}=selection();
    const results=link('summary','Untersuchungsergebnisse')+
      (has('fua')||gcps&&phq?link('overview',has('fua')?'Entscheidungswege':'Radarprofil'):'')+link('answers','Antwortprotokoll');
    const before='<small>Bitte zuerst den Patienten anlegen.</small>';
    return `<nav class="section-nav" aria-label="Abschnitte">
      ${group('Fragebogen',patient||staff&&!exam,!patient&&!staff,forms)}
      ${group('Untersuchung',exam&&!report,!exam||report,!ready?before:has('fua')?steps(clinic.slice(0,-1),'exam-page',exam&&!report?index:-1):'<small>FUA ist nicht ausgewählt.</small>')}
      ${group('Auswertung',report,!report,ready?results:before)}</nav>`;
  }
  function go(delta){
    if(!practice()&&state.stage!=='patient'){openPasscode();return;}
    if(!valid())return;
    if(state.stage==='intake'){
      if(delta<0&&state.started)return enterClinical();
      if(delta>0)return move('check',1);
      return;
    }
    if(state.stage==='check'){
      if(delta<0)return move('intake');
      return move('patient');
    }
    if(state.stage==='patient'&&state.page===0&&has('screen')&&delta>0&&!v('screenPain')){
      toast('Bitte wählen Sie Ja oder Nein.');return;
    }
    const pages=flow();
    if(delta>0&&state.page===pages.length-1){
      if(state.stage==='patient')return move('returned');
      if(state.stage==='review')return enterClinical(has('fua')?state.examPage||0:0);
    }
    if(state.stage==='clinic'&&pages[state.page+delta])return enterClinical(state.page+delta);
    if(pages[state.page+delta])move(state.stage,state.page+delta);
  }
  function menuButton(action,title){
    return `<button type="button" class="menu-action" data-action="${action}">${title}<span aria-hidden="true">›</span></button>`;
  }
  const languageDialog=document.querySelector('#languageDialog');
  const axisDialog=document.querySelector('#axisDialog');
  const axisList=document.querySelector('#axisOptions');
  function selectedForms(){
    return [...axisList.querySelectorAll('input:checked')].map(field=>field.value);
  }
  function showAxisCount(){
    const count=selectedForms().length;
    document.querySelector('#axisCount').textContent=count+' / '+axisKeys.length;
    document.querySelector('#axisApply').disabled=!count;
    document.querySelector('#axisEmpty').hidden=!!count;
  }
  function editAxis(){
    if(!practice()||state.stage!=='intake')return;
    const current=v('axisForms',axisKeys);
    axisList.innerHTML=axisOptions.map(({key,name,title})=>
      `<label><input type="checkbox" value="${key}" ${current.includes(key)?'checked':''}>
       <span><strong>${name}</strong><small>${title}</small></span></label>`).join('');
    document.querySelector('#axisShared').hidden=!has('screen');
    showAxisCount();
    i18n.localize(axisDialog,systemLanguage);
    axisDialog.showModal();
    axisDialog.scrollTop=0;
  }
  axisList.addEventListener('change',showAxisCount);
  axisDialog.addEventListener('close',()=>{
    if(axisDialog.open)return;
    const field=app.querySelector('#modules-axis');
    if(field)field.checked=has('axis');
  });
  document.querySelector('#axisForm').addEventListener('submit',event=>{
    event.preventDefault();
    if(!axisDialog.open||!practice()||state.stage!=='intake')return;
    const forms=selectedForms();
    if(!forms.length)return;
    const previous=state.values;
    state.values={...previous,axisForms:forms,modules:Object.keys(moduleNames).filter(key=>key==='axis'||has(key))};
    if(!saveState()){state.values=previous;return;}
    axisDialog.close();
    render();
    app.querySelector('[data-action="edit-axis"]').focus({preventScroll:true});
  });
  const handoverDialog=document.querySelector('#handoverDialog');
  const systemSelect=document.querySelector('#systemLanguage');
  const patientSelect=document.querySelector('#patientLanguage');
  const languageKey='dctmd-system-language-v1';
  let systemLanguage='de',editingLanguages=false;
  try{systemLanguage=i18n.valid(localStorage.getItem(languageKey));}catch{}
  function editLanguages(){
    for(const select of [systemSelect,patientSelect]){
      select.innerHTML=Object.entries(i18n.names).map(([id,name])=>`<option value="${id}" lang="${id}">${name}</option>`).join('');
    }
    systemSelect.value=systemLanguage;
    patientSelect.value=state.patientLanguage;
    editingLanguages=true;
    languageDialog.showModal();
  }
  handoverDialog.addEventListener('close',()=>document.querySelector('#handoverName').textContent='');
  languageDialog.addEventListener('close',()=>editingLanguages=false);
  document.querySelector('#languageForm').addEventListener('submit',e=>{
    e.preventDefault();
    if(!editingLanguages||!languageDialog.open)return;
    const previous=state.patientLanguage,system=i18n.valid(systemSelect.value);
    try{localStorage.setItem(languageKey,system);}catch{toast('Lokaler Speicher ist nicht verfügbar.');return;}
    state.patientLanguage=i18n.valid(patientSelect.value);
    if(!saveState()){
      state.patientLanguage=previous;
      try{localStorage.setItem(languageKey,systemLanguage);}catch{}
      return;
    }
    systemLanguage=system;
    languageDialog.close();
    render();
  });
  function render({reportAccepted=false}={}){
    if(versionCheck.locked)return;
    document.querySelectorAll('iframe[title="Dossier-Druckansicht"]').forEach(frame=>frame.remove());
    const pages=flow(),total=pages.length;
    const index=Math.max(0,Math.min(state.page,total-1)),p=pages[index];
    const patient=state.stage==='patient',staff=practice(),exam=staff&&state.stage==='clinic',review=staff&&state.stage==='review';
    const locked=!patient&&!staff;
    if(!locked)state.page=index;
    const role=patient?'Patientenfragebogen':exam?(p.render===renderDossier?'Auswertung':'Untersuchung'):review?'Patienteneingaben · Leseansicht':p===returnPage?'Abgeschlossen':'Praxispersonal';
    const report=p.render===renderDossier;
    // Zustimmung gilt nur für diesen Aufruf. Auch die Druckansicht erhält vorher keine Ergebnisse.
    const pending=report&&!reportAccepted;
    if(!pending&&reportNotice.open)reportNotice.close();
    if(pending&&drawer.open)dismissDrawer();
    const body=pending?'':review?(p.render===renderDrawing?card(drawingPreview()):card(renderAnswerLedger(p))):p.render();
    app.innerHTML=`${branding?.logo?'<div class="app-branding">'+brandImage()+'</div>':''}
      <section class="page ${exam?'clinical-page':''}"><div class="page-head"><div class="page-context">${p.kicker||'DC/TMD'}<span>${exam||review?'Klinische Dokumentation':patient?'Ihre Angaben':''}</span></div>
      <h1>${p===intakePage&&state.started?'Stammdaten prüfen':p.title}</h1><p class="page-intro">${review?'Die Antworten sind hier schreibgeschützt.':p.intro}</p></div>
      ${exam||review?`<div class="provider-banner"><div><strong translate="no">${person()}</strong><span>Geboren am ${dateDE('birthdate')}</span></div>${review?menuButton('clinic',backLabel()):menuButton('review','Antworten ansehen')}${menuButton('resume-patient','Patienteneingabe freigeben')}</div>`:''}
      ${patient&&state.reviewed&&p!==reviewPage&&pages.at(-1)===reviewPage?`<button class="return-review" type="button" data-goto="${total-1}">Zur Übersicht</button>`:''}
      ${staff&&!report?attention():''}
      ${readError?'<p role="alert" class="attention">Der lokale Fall konnte nicht gelesen werden. Die Daten bleiben unverändert.</p>':''}
      <div class="form-content">${body}</div></section>`;
    document.body.classList.toggle('is-provider',exam);
    document.body.classList.toggle('has-dossier',report&&!pending);
    document.querySelector('#workflowContent').innerHTML=`<div class="workflow-top"><span class="workflow-label">${role}</span></div>
      ${navigation(pages,index,patient,staff,exam,review,report)}
      ${staff?`<div class="practice-actions">
        ${menuButton('open-case-menu','Fallmanagement')}
        ${menuButton('tools','Werkzeuge')}
      </div>`:''}
      <div class="settings-actions">
        ${menuButton('languages','Sprachen') }
        <small translate="no">${i18n.names[systemLanguage]} · ${i18n.names[state.patientLanguage]}</small>
        ${patient?menuButton('interrupt','Für Praxisteam unterbrechen'):staff?menuButton('lock','Praxisbereich sperren'):''}
      </div>
      <div class="drawer-actions">${brandImage()}<h2 class="app-identity"><img width="32" height="32" src="assets/icon-192.png?v=15" alt="">DCTMD</h2><p id="offlineStatus" role="status">${esc(window.DCTMDOfflineStatus||'Offline-Verfügbarkeit wird geprüft …')}</p>${patient?'':menuButton('install-app','App installieren')}</div>`;
    document.querySelector('#sectionLabel').textContent=role;
    document.querySelector('#progressText').textContent=locked||p===entry&&!v('screenPain')?'':`${index+1} / ${total}`;
    document.querySelector('#progressBar').style.width=p===entry&&!v('screenPain')?'0%':`${100*(index+1)/total}%`;
    document.querySelector('#nextHint').textContent=pages[index+1]?'Danach · '+pages[index+1].title:'';
    backBtn.disabled=index===0&&!(staff&&state.stage==='intake'&&state.started);
    backBtn.classList.toggle('hidden',locked);
    backBtn.textContent=staff&&state.stage==='intake'&&state.started?backLabel():'Zurück';
    nextBtn.textContent=locked?(p===returnPage?(has('fua')?'Untersuchung öffnen':'Auswertung öffnen'):'Praxisbereich öffnen'):
      p===intakePage?(state.started?'Angaben prüfen':'Patient anlegen'):p===checkPage?'An Patient übergeben':
      p===reviewPage||patient&&noScreen()?'Abgeben':review&&index===total-1?backLabel():'Weiter';
    nextBtn.classList.toggle('hidden',report);
    nextBtn.disabled=readError;
    app.querySelectorAll('.card').forEach(c=>c.classList.add('m-nolift'));
    document.querySelectorAll('.button,.nav-button,.tool-button').forEach(b=>b.classList.add('btn'));
    i18n.render(patient||state.stage==='returned'?state.patientLanguage:systemLanguage,systemLanguage);
    versionCheck.updateFooter();
    if(pending){
      if(!reportNotice.open)reportNotice.showModal();
      reportNotice.scrollTop=0;
    }else app.focus({preventScroll:true});
    window.scrollTo(0,0);
    requestAnimationFrame(()=>window.scrollTo(0,0));
    if(patient&&p.render===renderDrawing)setupCanvas();
  }
  const CODE_KEY='dctmd-practice-code-v1';
  const codeInput=document.querySelector('#passcode');
  const codeConfirm=document.querySelector('#passcodeConfirm');
  const oldCode=document.querySelector('#oldPasscode');
  const codeError=document.querySelector('#passcodeError');
  const codeSubmit=document.querySelector('#codeSubmit');
  let codeRequest=null;
  const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  async function codeVerifier(code,salt=hex(crypto.getRandomValues(new Uint8Array(16)))){
    const encode=text=>new TextEncoder().encode(text);
    const key=await crypto.subtle.importKey('raw',encode(code),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:encode(salt)},key,256);
    return salt+'.'+hex(new Uint8Array(bits));
  }
  async function matchesCode(code,record){
    return /^[0-9]{4}$/.test(code)&&/^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(record)
      &&await codeVerifier(code,record.split('.')[0])===record;
  }
  const latinDigits=value=>value.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  for(const field of [codeInput,codeConfirm,oldCode]){
    field.addEventListener('input',()=>{field.value=latinDigits(field.value);});
  }
  function clearCodes(){
    codeInput.value=codeConfirm.value=oldCode.value='';
    codeRequest=null;
  }
  function openPasscode(action='provider',file=null){
    clearCodes();
    let record,existingCase;
    try{
      record=localStorage.getItem(CODE_KEY);
      existingCase=localStorage.getItem(STORAGE_KEY)!==null;
    }catch{toast('Lokaler Speicher ist nicht verfügbar.');return;}
    const setup=record===null,legacy=setup&&existingCase;
    codeRequest={record,legacy,action,file};
    document.querySelector('#codeTitle').textContent=setup?'Praxiscode festlegen':(action==='tools'&&file.mode==='loadTimeline')||(action==='launch'&&/\.dctimeline$/i.test(file.name))?'Timeline laden':action==='tools'?'Werkzeuge':action==='languages'?'Sprachen':action==='export'?'Fall speichern':['import','launch'].includes(action)?'Fall laden':action==='reset'?'Neuen Fall beginnen':'Praxisbereich öffnen';
    document.querySelector('#codeHint').textContent=setup?'Wählen Sie vier Ziffern für den Praxisbereich. Der Code gilt auf diesem Gerät für alle Fälle.':'Bitte geben Sie Ihren vierstelligen Praxiscode ein.';
    document.querySelector('#previousCode').hidden=oldCode.disabled=!legacy;
    document.querySelector('#repeatCode').hidden=codeConfirm.disabled=!setup;
    document.querySelector('#codeLabel').textContent=setup?'Neuer Praxiscode':'Praxiscode';
    codeSubmit.textContent=setup?'Praxiscode speichern':'Entsperren';
    codeSubmit.disabled=false;codeError.textContent='';
    i18n.localize(passcodeDialog,systemLanguage);
    passcodeDialog.showModal();(legacy?oldCode:codeInput).focus();
  }
  async function unlock(){
    const request=codeRequest;
    if(!request||codeSubmit.disabled||!passcodeDialog.open)return;
    const {record,legacy,action}=request,code=codeInput.value,setup=record===null;
    const current=()=>codeRequest===request&&passcodeDialog.open;
    const fail=(field,msg)=>{if(current()){codeError.textContent=msg;field.select();}};
    if(!/^[0-9]{4}$/.test(code))return fail(codeInput,'Bitte genau vier Ziffern eingeben.');
    if(setup&&code!==codeConfirm.value)return fail(codeConfirm,'Die beiden Codes stimmen nicht überein.');
    codeSubmit.disabled=true;
    codeError.textContent='';
    try{
      if(!globalThis.crypto?.subtle)return fail(codeInput,'Die Codeprüfung ist hier nicht verfügbar. Bitte die App über HTTPS öffnen.');
      if(setup){
        // Nur beim Umstieg mit einem bereits lokal gespeicherten Fall den früheren Code prüfen.
        const previous='d74b642bc6e16fa0b8980260ec836b5c.732f3576d4ec2984f50d56fdb59ea57eee14071a1e22bfb8f5c86398c3e82cbc';
        if(legacy&&!await matchesCode(oldCode.value,previous))return fail(oldCode,'Der bisherige Praxiscode ist nicht korrekt.');
        const verifier=await codeVerifier(code);
        if(!current())return;
        if(localStorage.getItem(CODE_KEY)!==null||legacy!==(localStorage.getItem(STORAGE_KEY)!==null)){
          return fail(codeInput,'Die lokalen Daten wurden geändert. Bitte die App neu öffnen.');
        }
        localStorage.setItem(CODE_KEY,verifier);
      }else{
        if(!await matchesCode(code,record))return fail(codeInput,'Der Code ist nicht korrekt. Bitte erneut eingeben.');
        if(!current()||localStorage.getItem(CODE_KEY)!==record)return;
      }
    }catch{
      return fail(codeInput,'Der Praxiscode konnte nicht gespeichert oder geprüft werden. Bitte den lokalen Speicher prüfen.');
    }finally{if(current())codeSubmit.disabled=false;}
    clearCodes();passcodeDialog.close();
    if(action==='unlock-intake'){
      unlocked=true;
      if(!move('intake'))unlocked=false;
      return;
    }
    if(action==='clinical'){
      const {index,anchor}=request.file;
      reportAnchor=anchor;
      const previousAccess=unlocked;
      unlocked=true;
      state.values.examDate ||= today();
      if(!move('clinic',index)){unlocked=previousAccess;reportAnchor='';}
      return;
    }
    if(action==='languages')return editLanguages();
    if(action==='export')return exportJson(code);
    if(action==='import')return importJson(request.file,code);
    if(action==='launch'){
      if(versionCheck.locked||['patient','returned'].includes(state.stage))return;
      if(/\.dctimeline$/i.test(request.file.name)){
        // A cold launch must not render or unlock a different patient's report behind the timeline.
        if(!practice()){
          unlocked=true;
          document.querySelector('#caseTools').addEventListener('close',()=>{unlocked=false;},{once:true});
        }
        return tools.loadTimeline(request.file,code);
      }
      if(!practice()){unlocked=true;render();}
      if(reportNotice.open){launchFiles.unshift(request.file);return;}
      caseMenu.showModal();
      return importJson(request.file,code);
    }
    if(action==='tools')return tools.read(request.file,code);
    if(action==='reset'){reset();return;}
    unlocked=true;
    if(state.stage==='returned'){
      state.values.examDate ||= today();
      move('clinic');
    }else if(state.stage==='patient')move('intake');
    else render();
    if(setup&&!branding?.logo&&state.stage==='intake')showBranding();
  }
  const tools=createCaseTools({
    practice,openPasscode,parseCase,reportNotice,esc,brandImage,moduleNames,diagnosisLabels,dxTitles,
    currentValues:()=>state.values,language:()=>systemLanguage
  });
  function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}
  function fitReportPages(printDoc){
    return ['abstract','overview'].map(name=>fitSheet(printDoc,name)).filter(Boolean);
  }
  function fitSheet(printDoc,name){
    const sheet=printDoc.querySelector(`.${name}-sheet`),area=printDoc.querySelector(`.${name}-print-frame`);
    if(!sheet||!area)return;
    printDoc.documentElement.style.setProperty(`--${name}-scale`,'1');
    printDoc.documentElement.style.setProperty(`--${name}-height`,'260mm');
    const bounds=area.getBoundingClientRect();
    const fit=Math.min(1,(bounds.height-4)/sheet.scrollHeight,(bounds.width-2)/sheet.scrollWidth);
    if(!Number.isFinite(fit)||fit<=0)throw new Error('Druckbereich konnte nicht berechnet werden');
    printDoc.documentElement.style.setProperty(`--${name}-scale`,String(fit));
    printDoc.documentElement.style.setProperty(`--${name}-height`,`${Math.ceil(sheet.getBoundingClientRect().height)+2}px`);
    return {sheet,area};
  }
  window.addEventListener('beforeprint',()=>{if(document.body.classList.contains('has-dossier'))fitReportPages(document);});
  function reportContent(short){
    const root=app.querySelector('.form-content');
    const pages=[root.querySelector('.abstract-print-frame'),root.querySelector('.overview-print-frame')];
    if(!short)pages.push(root.querySelector('.explicit-answers'));
    return pages.filter(Boolean).map(page=>page.outerHTML).join('');
  }
  async function printDossier(short){
    const title=i18n.text(short?'CMD-Kurzbericht':'CMD · Ausführlicher Bericht',systemLanguage);
    let frame;
    try{
      // Lokale Stylesheets dürfen in WebKit nicht immer über cssRules gelesen werden.
      const styles=[...document.querySelectorAll('link[rel="stylesheet"]')]
        .map(link=>`<link rel="stylesheet" href="${esc(link.href)}">`).join('');
      const content=reportContent(short);
      frame=document.createElement('iframe');frame.title='Dossier-Druckansicht';frame.setAttribute('aria-hidden','true');
      frame.style.cssText='position:fixed;left:-10000px;top:0;width:184mm;height:271mm;border:0;pointer-events:none;';
      const loaded=new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
      frame.srcdoc=`<!doctype html><html lang="${systemLanguage}" dir="${systemLanguage==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><base href="${esc(document.baseURI)}"><title>${title}</title>${styles}</head><body class="has-dossier"><main class="app"><section class="page clinical-page"><div class="form-content">${content}</div></section></main></body></html>`;
      document.body.append(frame);await loaded;
      const printDoc=frame.contentDocument;
      printDoc.querySelectorAll('.report-type').forEach(el=>el.textContent=title);
      await printDoc.fonts?.ready;
      await Promise.all([...printDoc.images].map(image=>image.decode()));
      if(!practice()||!document.body.classList.contains('has-dossier')){frame.remove();return;}
      if(getComputedStyle(printDoc.querySelector('.abstract-sheet')).position!=='absolute')throw Error('Druckstil fehlt');
      for(const {sheet,area} of fitReportPages(printDoc)){
        const actual=sheet.getBoundingClientRect(),bounds=area.getBoundingClientRect();
        if(actual.bottom>bounds.bottom+1||actual.right>bounds.right+1)throw new Error('Druckseite zu groß');
      }
      frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});
      frame.contentWindow.focus();frame.contentWindow.print();
    }catch(error){
      frame?.remove();
      console.warn('Separate Druckansicht nicht verfügbar',error);
      if(document.body.classList.contains('has-dossier')&&practice()){
        document.body.classList.toggle('print-short',short);
        window.addEventListener('afterprint',()=>document.body.classList.remove('print-short'),{once:true});
        window.print();
      }
    }
  }
  function setupCanvas(){
    const img=document.querySelector('#painMap'), canvas=document.querySelector('#painCanvas'), wrap=document.querySelector('#painCanvasWrap'), ctx=canvas.getContext('2d'); let drawing=false,tool='pen',history=[];
    function size(){const rect=wrap.getBoundingClientRect(),ratio=devicePixelRatio||1;const old=state.drawing;canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap='round';ctx.lineJoin='round';if(old){const im=new Image();im.onload=()=>ctx.drawImage(im,0,0,rect.width,rect.height);im.src=old;}}
    if(img.complete)size();else img.onload=size;
    function pos(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
    canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);history.push(canvas.toDataURL());if(history.length>12)history.shift();drawing=true;const [x,y]=pos(e);ctx.beginPath();ctx.moveTo(x,y);ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';ctx.strokeStyle='#c84d52';ctx.lineWidth=tool==='eraser'?24:4;ctx.lineTo(x+.01,y);ctx.stroke()});
    canvas.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const[x,y]=pos(e);ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';ctx.strokeStyle='#c84d52';ctx.lineWidth=tool==='eraser'?24:4;ctx.lineTo(x,y);ctx.stroke()});
    const end=()=>{if(!drawing||!canvas.isConnected)return;drawing=false;ctx.closePath();state.drawing=canvas.toDataURL('image/png');saveState()};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    app.querySelectorAll('[data-draw-tool]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.drawTool;app.querySelectorAll('[data-draw-tool]').forEach(x=>x.classList.toggle('active',x===b))}));
    app.querySelector('[data-action="undo-drawing"]').addEventListener('click',()=>{if(!history.length)return;const prev=history.pop();ctx.clearRect(0,0,canvas.width,canvas.height);if(prev){const im=new Image();im.onload=()=>{ctx.drawImage(im,0,0,canvas.clientWidth,canvas.clientHeight);state.drawing=canvas.toDataURL();saveState()};im.src=prev}else{state.drawing='';saveState()}});
    app.querySelector('[data-action="clear-drawing"]').addEventListener('click',()=>{history.push(canvas.toDataURL());ctx.clearRect(0,0,canvas.width,canvas.height);state.drawing='';saveState()});
  }
  // Die Dateiaktion benötigt nach der asynchronen Codeprüfung einen echten Klick.
  const importFile=document.querySelector('#importFile');
  // Keep the handle only. File contents are read after the practice code is verified.
  const launchFiles=[];
  function offerLaunchFile(){
    if(!launchFiles.length||versionCheck.locked||['patient','returned'].includes(state.stage)
      ||document.querySelectorAll('dialog[open]').length)return;
    openPasscode('launch',launchFiles.shift());
  }
  if(window.launchQueue?.setConsumer){
    document.addEventListener('close',offerLaunchFile,true);
    window.launchQueue.setConsumer(({files})=>{
      if(versionCheck.locked)return;
      for(const handle of files||[]){
        if(handle.kind==='file'&&/\.(?:dctmd|dctimeline)$/i.test(handle.name)){
          launchFiles.push({name:handle.name,text:async()=> (await handle.getFile()).text()});
        }
      }
      offerLaunchFile();
    });
  }
  const fileDialog=document.querySelector('#caseFileDialog');
  const fileMessage=document.querySelector('#caseFileMessage');
  const fileName=document.querySelector('#caseFileName');
  const fileCancel=document.querySelector('#caseFileCancel');
  const fileDownload=document.querySelector('#caseDownload');
  const replaceButton=document.querySelector('[data-action="replace-case"]');
  let transfer=null;
  function clearTransfer(){
    if(!transfer)return;
    const {url,downloaded}=transfer;
    transfer=null;
    fileDownload.removeAttribute('href');
    fileDownload.removeAttribute('download');
    fileName.textContent=fileMessage.textContent='';
    if(url){
      // Safari kann die Blob-URL noch nach dem Schließen des Dialogs benötigen.
      if(downloaded)setTimeout(()=>URL.revokeObjectURL(url),60000);
      else URL.revokeObjectURL(url);
    }
  }
  function closeFile(){
    fileDialog.close();
    clearTransfer();
  }
  fileDialog.addEventListener('close',()=>{if(!fileDialog.open)clearTransfer();});
  function beginTransfer(title,name,message){
    clearTransfer();
    transfer={source:state};
    document.querySelector('#caseFileTitle').textContent=title;
    fileName.textContent=name;
    fileMessage.textContent=message;
    fileCancel.textContent='Abbrechen';
    fileDownload.hidden=replaceButton.hidden=true;
    fileDialog.showModal();
    return transfer;
  }
  async function exportJson(code){
    if(!practice())return;
    const name=caseFileCrypto.filename(state.values);
    const job=beginTransfer('Fall speichern',name,'Stammdaten werden verschlüsselt …');
    try{
      const data=JSON.stringify(await caseFileCrypto.seal(state,code),null,2);
      if(transfer!==job||!fileDialog.open||state!==job.source||!practice())return;
      fileMessage.textContent='Name und Geburtsdatum sind mit dem Praxiscode verschlüsselt. Alle weiteren Angaben sind lesbar. Bitte den Code für den Import aufbewahren.';
      job.url=URL.createObjectURL(new Blob([data],{type:'application/vnd.dctmd+json'}));
      fileDownload.href=job.url;
      fileDownload.download=name;
      fileDownload.hidden=false;
      fileDownload.focus();
    }catch{if(transfer===job)fileMessage.textContent='Die Falldatei konnte nicht erstellt werden. Bitte versuchen Sie es erneut.';}
  }
  fileDownload.addEventListener('click',event=>{
    if(!practice()||!fileDialog.open||transfer?.source!==state||!transfer.url){
      event.preventDefault();return;
    }
    transfer.downloaded=true;
    fileMessage.textContent='Download angefordert. Bitte prüfen Sie den Speicherort in den Downloads Ihres Browsers.';
    fileCancel.textContent='Schließen';
  });
  // Der native Dateidialog öffnet sich direkt beim Antippen von „Fall laden“.
  // Nur die ausgewählte Datei wird anschließend mit dem Praxiscode freigegeben.
  importFile.addEventListener('change',()=>{
    const file=importFile.files?.[0];
    importFile.value='';
    if(file&&practice()&&caseMenu.open)openPasscode('import',file);
  });
  async function importJson(file,code){
    if(!file||!practice()||!caseMenu.open)return;
    const job=beginTransfer('Fall laden',file.name,'Falldatei wird geprüft …');
    const active=()=>transfer===job&&fileDialog.open&&practice()&&state===job.source;
    try{
      const text=await file.text();
      if(!active())return;
      const raw=JSON.parse(text.replace(/^\uFEFF/,''));
      const data=parseCase(await caseFileCrypto.open(raw,code));
      if(!active())return;
      if(data.drawing){
        const preview=new Image();
        preview.src=data.drawing;
        await preview.decode();
        if(!active())return;
      }
      const {firstname,surname,birthdate}=data.values;
      const person=[firstname,surname].filter(Boolean).join(' ')||i18n.text('Name nicht angegeben');
      fileName.textContent=person+(birthdate?' · '+birthdate.split('-').reverse().join('.'):'');
      fileMessage.textContent='Beim Übernehmen wird der aktuelle Fall auf diesem Gerät ersetzt. Die gespeicherte Datei bleibt unverändert.';
      job.data={...data,stage:'intake',page:0};
      replaceButton.hidden=false;
      fileCancel.focus();
    }catch{
      if(!active())return;
      fileMessage.textContent='Die Datei ist ungültig oder wurde mit einem anderen Praxiscode gespeichert. Der aktuelle Fall bleibt erhalten.';
      fileCancel.textContent='Zurück';
    }
  }
  function replaceCase(){
    if(!practice()||!fileDialog.open||!transfer?.data||state!==transfer.source)return;
    const {source,data}=transfer;
    state=data;
    if(!saveState()){
      state=source;
      fileMessage.textContent='Speichern fehlgeschlagen. Der aktuelle Fall bleibt erhalten. Bitte prüfen Sie den lokalen Speicher.';
      return;
    }
    closeFile();caseMenu.close();closeDrawer();render();
    toast('Fall geladen. Bitte Stammdaten prüfen.');
  }

  function reset(){
    if(!confirm(i18n.text('Alle Eingaben dieses Falls auf diesem Gerät löschen und einen neuen Patienten anlegen?')))return;
    localStorage.removeItem(STORAGE_KEY);
    state=fresh();caseMenu.close();closeDrawer();render();showSplash();
  }
  function validateNumber(field){
    const value=field.value,n=Number(value),min=field.getAttribute('min'),max=field.getAttribute('max');
    const invalid=!Number.isFinite(n)||(min!==null&&n<+min)||(max!==null&&n>+max);
    field.setCustomValidity(value!==''&&invalid?i18n.text(max!==null?`Bitte einen Wert von ${min} bis ${max} eingeben.`:'Bitte eine gültige Zahl eingeben.'): '');
  }
  // Beim Klick hat der Browser das Radio bereits aktiviert. Im Datensatz
  // steht noch die vorige Wahl, auch bei Tastatur- und Label-Aktivierung.
  app.addEventListener('click',e=>{
    const f=e.target;
    if(f.type!=='radio'||!f.dataset.key||!f.closest('.scale,.frequency,[data-rating]'))return;
    if(v(f.dataset.key)===f.value){
      f.checked=false;
      f.dispatchEvent(new Event('input',{bubbles:true}));
    }
  });
  app.addEventListener('input',e=>{
    const f=e.target,key=f.dataset.key;
    if(!key||(!practice()&&state.stage!=='patient'))return;
    // Commit the new module only when its selection has been confirmed.
    if(key==='modules'&&f.value==='axis'&&f.checked){editAxis();return;}
    if(f.dataset.numeric){
      f.value=latinDigits(f.value).replace(/[,٫]/,'.');
      validateNumber(f);
    }else f.setCustomValidity('');
    if(f.type==='checkbox'){
      const fields=[...app.querySelectorAll(`input[data-key="${key}"]`)];
      if(f.checked)for(const other of fields){
        if(other===f)continue;
        if(f.value==='none'||other.value==='none'||(f.value.startsWith('dd_')&&other.value.startsWith('dd_')))other.checked=false;
      }
      state.values[key]=fields.filter(field=>field.checked).map(field=>field.value);
    }else if(f.type==='radio'&&!f.checked)delete state.values[key];
    else state.values[key]=f.value;
    if(state.stage==='clinic'&&(dxGroups.includes(key)||['lockSide','intermittentSide','headacheExclusion','palp5R','palp5L'].includes(key)))refreshSuggestions();
    for(const node of app.querySelectorAll('[data-when]')){
      node.classList.toggle('hidden',!matches(node.dataset.when,node.dataset.values));
    }
    saveState();
    if(key==='modules')document.querySelector('#axisSummary').hidden=!has('axis');
    if(key==='modules'){
      if(state.started)backBtn.textContent=backLabel();
      const nav=document.querySelector('#workflowContent .section-nav');
      if(nav){nav.outerHTML=navigation(flow(),state.page,false,true,false,false,false);i18n.localize(document.querySelector('#workflowContent'),systemLanguage);}
    }
    if(key==='screenPain'){render();document.getElementById(f.id)?.focus({preventScroll:true});}
  });
  document.addEventListener('click',e=>{
    if(versionCheck.locked)return;
    const button=e.target.closest('button');if(!button)return;
    const action=button.dataset.action;
    if(axisDialog.open){
      if(action==='cancel-axis')axisDialog.close();
      if(action==='axis-all'||action==='axis-none'){
        axisList.querySelectorAll('input').forEach(field=>field.checked=action==='axis-all');
        showAxisCount();
      }
      return;
    }
    if(reportNotice.open){
      if(tools.pending()&&action==='accept-report-notice'&&practice()){tools.accept();return;}
      if(action==='accept-report-notice'&&practice()&&state.stage==='clinic'){
        render({reportAccepted:true});scrollReport(reportAnchor);reportAnchor='';
      }
      return;
    }
    if(action==='unlock-intake'){
      dismissDrawer();openPasscode(action);return;
    }
    if(action==='results'||action==='exam-page'||action==='clinic'){
      if(!valid()||action==='exam-page'&&!has('fua'))return;
      const index=action==='results'?reportIndex():action==='exam-page'?Number(button.dataset.index):has('fua')&&state.stage==='review'?state.examPage||0:0;
      enterClinical(index,button.dataset.anchor||'');return;
    }
    if(action==='patient-page'||button.dataset.goto!==undefined){
      const index=Number(button.dataset.goto??button.dataset.index);
      if((state.stage==='patient'||practice()&&state.stage==='review')&&flow()[index]&&valid())move(state.stage,index);
      return;
    }
    if(action==='close-passcode'){passcodeDialog.close();return;}
    if(action==='open-menu'){openDrawer();return;}
    if(action==='close-menu'){closeDrawer();return;}
    if(action==='languages'){
      if(drawer.open)dismissDrawer();
      openPasscode('languages');
      return;
    }
    if(action==='close-languages'){languageDialog.close();return;}
    if(action==='next'){go(1);return;}
    if(action==='back'){go(-1);return;}
    if(action==='finish-branding'){document.querySelector('#brandingDialog').close();render();showSplash();return;}
    if(state.stage==='patient'&&action==='interrupt'){closeDrawer();openPasscode();return;}
    if(!practice())return;
    if(action==='edit-axis'){editAxis();return;}
    if(action==='resume-patient'&&['clinic','review'].includes(state.stage)&&valid()){
      if(drawer.open)dismissDrawer();
      document.querySelector('#handoverName').textContent=[v('firstname'),v('surname'), '·', i18n.names[state.patientLanguage]].join(' ');
      handoverDialog.showModal();return;
    }
    if(action==='cancel-handover'){handoverDialog.close();return;}
    if(action==='confirm-handover'&&handoverDialog.open){
      handoverDialog.close();
      move('patient',noScreen()||has('screen')&&!v('screenPain')?0:patientPages().length);return;
    }
    if(action==='lock'){
      unlocked=false;closeDrawer();render();return;
    }
    if(['intake','review'].includes(action)){
      if(valid()&&(action==='intake'||state.started))move(action,Number(button.dataset.index||0));
      return;
    }
    if(action==='tools'){dismissDrawer();tools.open();return;}
    if(action==='open-case-menu'){caseMenu.showModal();return;}
    if(action==='close-case-menu'){caseMenu.close();return;}
    if(action==='export-json')openPasscode('export');
    if(action==='close-file'){closeFile();return;}
    if(action==='replace-case'){replaceCase();return;}
    if(action==='reset')openPasscode('reset');
    if(action==='print'&&state.stage==='clinic')printDossier(button.dataset.report==='short');
    if(action==='trace'){
      const chart=button.closest('.diagram');
      chart.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      chart.querySelectorAll('[data-trace]').forEach(panel=>panel.hidden=panel.dataset.trace!==button.dataset.side);
    }
    if(action==='accept-dx'&&state.stage==='clinic'){
      const key=button.dataset.group;
      if(!dxGroups.includes(key))return;
      const proposed=diagnosticPaths(state.values).groups[key];
      if(!proposed.length)return;
      const kept=v(key,[]).filter(id=>id!=='none'&&!(id.startsWith('dd_')&&proposed.some(x=>x.startsWith('dd_'))));
      state.values[key]=[...new Set([...kept,...proposed])];
      app.querySelectorAll(`input[data-key="${key}"]`).forEach(f=>f.checked=v(key).includes(f.value));
      saveState();refreshSuggestions();
    }
    if(action==='zoom')button.classList.toggle('large');
    if(action==='toggle-sign'){
      const input=document.getElementById(button.dataset.field);
      input.value=input.value.startsWith('-')?input.value.slice(1):'-'+input.value;
      input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
    }
    if(button.hasAttribute('data-finding')){
      const {key,finding}=button.dataset;
      if(v(key)===finding)delete state.values[key];else state.values[key]=finding;
      for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(v(key)===b.dataset.finding));
      saveState();
    }
  });
  document.querySelector('#passcodeForm').addEventListener('submit',e=>{e.preventDefault();unlock();});
  passcodeDialog.addEventListener('close',()=>{if(!passcodeDialog.open)clearCodes();});
  window.addEventListener('storage',e=>{
    if(e.key!==STORAGE_KEY&&e.key!==CODE_KEY&&e.key!==null)return;
    tools.close();axisDialog.close();
    closeFile();caseMenu.close();drawer.close();passcodeDialog.close();
    load();render();
  });
  window.addEventListener('pageshow',event=>{
    if(event.persisted){tools.close();axisDialog.close();closeFile();caseMenu.close();drawer.close();passcodeDialog.close();load();render();}
  });
  function showBranding(){if(branding?.logo)return;const preview=document.querySelector('#brandingPreview');preview.hidden=true;document.querySelector('#brandingError').textContent='';document.querySelector('#brandingDialog').showModal();}
  let splashTimer;
  function showSplash(){
    if(!branding?.logo)return;
    const splash=document.querySelector('#splashScreen');document.querySelector('#splashLogo').src=branding.logo;
    clearTimeout(splashTimer);splash.classList.remove('leaving');if(!splash.open)splash.showModal();
    splashTimer=setTimeout(()=>{splash.classList.add('leaving');splashTimer=setTimeout(()=>splash.close(),320);},850);
  }
  document.querySelector('#brandingFile').addEventListener('change',async event=>{
    if(branding?.logo){event.target.value='';return;}
    const file=event.target.files?.[0];if(!file)return;
    const error=document.querySelector('#brandingError');error.textContent='';
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){error.textContent='Bitte PNG, JPEG oder WebP mit höchstens 5 MB wählen.';event.target.value='';return;}
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();image.src=url;await image.decode();
      const ratio=Math.min(1,1200/image.naturalWidth,600/image.naturalHeight);
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      const next={logo:canvas.toDataURL('image/png')};localStorage.setItem(BRAND_KEY,JSON.stringify(next));branding=next;
      const preview=document.querySelector('#brandingPreview');preview.src=branding.logo;preview.hidden=false;
    }catch{error.textContent='Diese Datei konnte nicht als Logo gespeichert werden. Bitte eine andere oder kleinere Bilddatei wählen.';}
    finally{URL.revokeObjectURL(url);event.target.value='';}
  });
  function start(){
    load();render();
    if(!['patient','returned'].includes(state.stage)){
      try{
        if(localStorage.getItem(CODE_KEY)===null)return openPasscode();
      }catch{toast('Lokaler Speicher ist nicht verfügbar.');return;}
      if(!branding?.logo)return showBranding();
    }
    showSplash();
  }
  function suspend(){
    launchFiles.length=0;
    tools.close();
    unlocked=false;
    editingLanguages=false;
    clearCodes();
    clearTransfer();
    clearTimeout(splashTimer);
    dismissDrawer();
    document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
    document.querySelectorAll('iframe[title="Dossier-Druckansicht"]').forEach(frame=>frame.remove());
    document.querySelector('#workflowContent').replaceChildren();
    app.replaceChildren();
    document.body.classList.remove('has-dossier','is-provider');
  }
  versionCheck.start(start,suspend);
})();

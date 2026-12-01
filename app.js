(() => {
  'use strict';

  const STORAGE_KEY = 'dctmd-digital-v1';
  const emptyState = { values: {}, drawing: '', page: 0, patientComplete: false, providerUnlocked: false, updated: null };
  let state = loadState();
  const app = document.querySelector('#app');
  const backBtn = document.querySelector('#backBtn');
  const nextBtn = document.querySelector('#nextBtn');
  const passcodeDialog = document.querySelector('#passcodeDialog');
  const drawer = document.querySelector('#workflow');
  const drawerToggle = document.querySelector('#workflowToggle');
  let pendingAction = 'provider';
  let importAuthorized = false;
  let drawerTimer;
  let patientNavigationOpen=false;
  const caseMenu=document.querySelector('#caseMenu');
  const BRAND_KEY='dctmd-branding-v1';
  let branding;
  try { branding=JSON.parse(localStorage.getItem(BRAND_KEY)||'null'); } catch { branding=null; }
  if(branding?.logo && !/^data:image\/(png|jpeg|webp);base64,/.test(branding.logo)) branding=null;
  function openDrawer() { clearTimeout(drawerTimer); if(!drawer.open) drawer.showModal(); requestAnimationFrame(()=>drawer.classList.add('drawer-open')); drawerToggle.setAttribute('aria-expanded','true'); }
  function closeDrawer() { drawer.classList.remove('drawer-open'); drawerToggle.setAttribute('aria-expanded','false'); clearTimeout(drawerTimer); drawerTimer=setTimeout(()=>{drawer.close();drawerToggle.focus({preventScroll:true});},240); }
  drawer.addEventListener('cancel',e=>{e.preventDefault();closeDrawer();});
  drawer.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer();}});

  const patientPages = [
    { title: 'Willkommen', kicker: 'Patientenangaben', intro: 'Bitte beantworten Sie die folgenden Fragen möglichst vollständig. Ihre Eingaben werden während der Bearbeitung nur lokal auf diesem Gerät gespeichert.', render: renderStart },
    { title: 'Schmerz & Beeinträchtigung', kicker: 'GCPS v2', intro: 'Die folgenden Angaben beziehen sich auf Gesichtsschmerzen in den genannten Zeiträumen.', render: renderGcps },
    { title: 'Bisherige Behandlung', kicker: 'Anamnese', intro: 'Diese Angaben helfen uns, Ihre bisherige Versorgung einzuordnen.', render: renderHistory },
    { title: 'Wohlbefinden', kicker: 'PHQ-4', intro: 'Wie oft fühlten Sie sich im Verlauf der letzten zwei Wochen durch die folgenden Beschwerden beeinträchtigt?', render: renderPhq },
    { title: 'Wo fühlen Sie Schmerzen?', kicker: 'Schmerzzeichnung', intro: 'Markieren Sie alle Stellen mit Schmerzen direkt in der Abbildung. Zeichnen funktioniert mit Finger, Apple Pencil oder Maus.', render: renderDrawing },
    { title: 'Schmerzen im Kieferbereich', kicker: 'DC/TMD Beschwerden', intro: 'Kiefer, Schläfe sowie der Bereich im oder vor dem Ohr sind gemeint.', render: renderSymptomsPain },
    { title: 'Gelenkgeräusche', kicker: 'DC/TMD Beschwerden', intro: 'Bitte beziehen Sie Ihre Antwort auf die letzten 30 Tage.', render: renderSymptomsNoise },
    { title: 'Kieferklemme & Kiefersperre', kicker: 'DC/TMD Beschwerden', intro: 'Bitte beantworten Sie die Fragen zu Blockierungen beim Öffnen und Schließen.', render: renderSymptomsLock },
    { title: 'Patiententeil abgeschlossen', kicker: 'Übergabe', intro: 'Vielen Dank. Bitte übergeben Sie das Gerät jetzt an das Praxisteam.', render: renderPatientDone }
  ];

  const providerPages = [
    { title: 'Untersuchungsdaten', kicker: 'Behandler · 1/4', intro: 'Patientenangaben prüfen und klinische Basisbefunde dokumentieren.', render: renderExamBasics },
    { title: 'Bewegungsuntersuchung', kicker: 'Behandler · 2/4', intro: 'Öffnung, Exkursionen und dabei ausgelöste Beschwerden erfassen.', render: renderMovement },
    { title: 'Geräusche & Palpation', kicker: 'Behandler · 3/4', intro: 'Seitengleich aufgebaut für eine zügige Assistenzdokumentation.', render: renderPalpation },
    { title: 'Diagnosen Achse I', kicker: 'Behandler · 4/4', intro: 'Klinische Verdachtsdiagnosen und Funktionsstörungen auswählen.', render: renderDiagnoses },
    { title: 'Auswertung', kicker: 'Automatischer Report', intro: 'Scores, Profil und klinische Angaben in einer kompakten Übersicht.', render: renderReport }
  ];
  const pages = [...patientPages, ...providerPages];
  const providerStart = patientPages.length;

  function v(key, fallback = '') { return state.values[key] ?? fallback; }
  function esc(value) { return String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
  function attr(key, value) { return v(key) === String(value) ? ' checked' : ''; }
  function selected(key, value) { return v(key) === String(value) ? ' selected' : ''; }
  function yesNo(key, labels = ['Nein','Ja']) { return choices(key, labels.map((x,i) => [String(i),x])); }
  function choices(key, options, extraClass = '') {
    return `<div class="choice-grid ${extraClass}">${options.map(([value,label]) => `<div class="choice"><input type="radio" id="${key}-${value}" name="${key}" value="${value}" data-key="${key}"${attr(key,value)}><label for="${key}-${value}">${label}</label></div>`).join('')}</div>`;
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
  function pageShell(page, body) { return `<section class="page ${state.page>=providerStart?'clinical-page':''}"><div class="page-head"><div class="page-context">${state.page>=providerStart?'Klinische Dokumentation':'Patientenfragebogen'}<span>DC/TMD · Achse I & II</span></div><h1>${state.page===0?'Ihre Angaben zur Untersuchung':page.title}</h1><p class="page-intro">${page.intro}</p></div>${providerHeader()}<div class="form-content">${body}</div></section>`; }
  function providerHeader() {
    if (state.page < providerStart) return '';
    const active = state.page - providerStart;
    return `<div class="provider-banner"><div class="provider-badge">✦</div><div><strong>Behandlerbereich entsperrt</strong><span>Klinische Dokumentation · Änderungen werden lokal gespeichert</span></div></div><div class="tabs">${providerPages.map((p,i)=>`<button type="button" class="tab ${active===i?'active':''}" data-goto="${providerStart+i}">${i===providerPages.length-1?'Report':`${i+1}. ${p.title}`}</button>`).join('')}</div>`;
  }

  function renderStart() {
    return `<div class="card notice"><h2>Hinweis</h2><p>Wenn Sie im vergangenen Monat keine Schmerzen im Gesicht, Kiefer, vor oder im Ohr hatten, beantworten Sie bitte dennoch die Basisfragen. Nicht relevante Folgefragen werden automatisch ausgeblendet.</p></div>
      <div class="card"><h2>Persönliche Angaben</h2><div class="grid-2">${textField('surname','Name')}${textField('firstname','Vorname')}${textField('birthdate','Geburtsdatum','date')}${textField('date','Datum','date')}</div></div>
      <div class="card"><div class="question"><p class="question-title"><span class="q-number">1.</span>Hatten Sie im vergangenen Monat Schmerzen im Gesicht, im Kiefer, vor dem oder im Ohr?</p>${yesNo('screenPain')}</div></div>`;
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
    return `<div class="card"><div class="grid-2">${textField('gcpsDays6m','1. Tage mit Gesichtsschmerz in den letzten 6 Monaten','number','min="0" max="184" inputmode="numeric"')}${textField('gcpsDisabilityDays','5. Tage ohne gewohnte Aktivitäten in den letzten 30 Tagen','number','min="0" max="30" inputmode="numeric"')}</div></div><div class="card">${qs.map(q=>`<div class="question"><p class="question-title">${q[1]}</p>${scale(q[0],q[2],q[3])}</div>`).join('')}</div>`;
  }
  function renderHistory() {
    return `<div class="card"><div class="question"><p class="question-title">9. Bei welchen Fachärzten waren Sie in den letzten sechs Monaten?</p>${checks('specialists',[['hno','Hals-Nasen-Ohrenarzt'],['neuro','Neurologie'],['ortho','Orthopädie'],['other','Sonstige']])}${textField('specialistsOther','Sonstige Fachrichtung')}</div>
      <div class="question"><p class="question-title">10. Bei welchen Fachärzten waren Sie wegen Ihrer Gesichtsschmerzen, bevor Sie zu uns kamen?</p><div class="field"><textarea data-key="priorDoctors" inputmode="text" autocomplete="off">${esc(v('priorDoctors'))}</textarea></div></div>
      <div class="question"><p class="question-title">11. Welche Therapien wurden bereits durchgeführt?</p>${checks('therapies',[['splint','Schienentherapie'],['physio','Physiotherapie / manuelle Therapie'],['meds','Medikamentöse Therapie'],['other','Sonstige']])}<div class="grid-2">${textField('splintCount','Anzahl bisheriger Schienen','number','min="0" inputmode="numeric"')}${textField('splintDuration','Aktuelle Schiene seit (Monate) einschließlich 0','number','min="0" inputmode="numeric"')}${textField('medsRegular','Regelmäßige Medikamente')}${textField('medsPrn','Medikamente bei Bedarf')}</div>${textField('therapyOther','Sonstige Therapie')}</div>
      <div class="question"><p class="question-title">12. Bei wie vielen Zahnärzten waren Sie wegen dieser Beschwerden?</p>${choices('dentistCount',[['0','Noch bei keinem'],['1','Bei einem'],['2','Bei zwei'],['3','Bei drei'],['4','Bei mehr als drei']])}</div></div>`;
  }
  function renderPhq() {
    const rows = [['phq1','Wenig Interesse oder Freude an Ihren Tätigkeiten'],['phq2','Niedergeschlagenheit, Schwermut oder Hoffnungslosigkeit'],['phq3','Nervosität, Ängstlichkeit oder Anspannung'],['phq4','Nicht in der Lage sein, Sorgen zu stoppen oder zu kontrollieren']];
    const opts = [['0','Überhaupt nicht'],['1','An einzelnen Tagen'],['2','An mehr als der Hälfte der Tage'],['3','Beinahe jeden Tag']];
    return `<div class="card">${rows.map((r,i)=>`<div class="question"><p class="question-title"><span class="q-number">${i+1}.</span>${r[1]}</p>${choices(r[0],opts)}</div>`).join('')}</div><div class="card"><div class="question"><p class="question-title">Wie sehr haben diese Probleme Arbeit, Haushalt oder den Umgang mit anderen Menschen erschwert?</p>${choices('phqDifficulty',[['0','Überhaupt nicht'],['1','Etwas'],['2','Relativ stark'],['3','Sehr stark']])}</div><div class="question"><p class="question-title">Möchten Sie hierfür Hilfe in Anspruch nehmen?</p>${yesNo('phqHelp')}</div></div>`;
  }
  function renderDrawing() {
    return `<div class="card"><div class="canvas-tools"><button type="button" class="tool-button active" data-draw-tool="pen"><span class="color-dot"></span>Zeichnen</button><button type="button" class="tool-button" data-draw-tool="eraser">Radieren</button><button type="button" class="tool-button" data-action="undo-drawing">Rückgängig</button><button type="button" class="tool-button" data-action="clear-drawing">Alles löschen</button></div><p class="subtle">Punkte markieren lokale Schmerzen. Linien oder Pfeile können Ausstrahlungen zeigen.</p><div id="painCanvasWrap" class="pain-canvas-wrap"><img id="painMap" src="assets/schmerzzeichnung.jpg" alt="Körper-, Mund- und Gesichtsabbildung zur Schmerzmarkierung"><canvas id="painCanvas" aria-label="Zeichenfläche für Schmerzlokalisation"></canvas></div></div>`;
  }
  function renderSymptomsPain() {
    const pain = v('sf1') === '1';
    const active = v('sf3') && v('sf3') !== 'none';
    return `<div class="card"><div class="question"><p class="question-title">1. Haben Sie jemals Schmerzen im Kiefer, in der Schläfe beziehungsweise im oder vor dem Ohr rechts oder links verspürt?</p>${yesNo('sf1')}</div>
      <div class="conditional ${pain?'':'hidden'}"><div class="question"><p class="question-title">2. Vor wie vielen Jahren oder Monaten traten die Schmerzen erstmals auf?</p><div class="grid-2">${textField('sf2y','Jahre','number','min="0" inputmode="numeric"')}${textField('sf2m','Monate','number','min="0" max="11" inputmode="numeric"')}</div></div>
      <div class="question"><p class="question-title">3. Welche Aussage beschreibt Ihre Schmerzen innerhalb der letzten 30 Tage am besten?</p>${choices('sf3',[['none','Kein Schmerz'],['intermittent','Der Schmerz kommt und geht'],['constant','Der Schmerz ist immer da']])}</div>
      <div class="question conditional ${active?'':'hidden'}"><p class="question-title">4. Haben diese Aktivitäten den Schmerz in den letzten 30 Tagen beeinflusst?</p>${yesNo('sf4a',['Nein · harte/zähe Nahrung','Ja · harte/zähe Nahrung'])}${yesNo('sf4b',['Nein · Kiefer bewegen','Ja · Kiefer bewegen'])}${yesNo('sf4c',['Nein · Pressen/Knirschen/Kaugummi','Ja · Pressen/Knirschen/Kaugummi'])}${yesNo('sf4d',['Nein · Sprechen/Küssen/Gähnen','Ja · Sprechen/Küssen/Gähnen'])}</div></div></div>`;
  }
  function renderSymptomsNoise() {
    return `<div class="card"><div class="question"><p class="question-title">5. Hatten Sie innerhalb der letzten 30 Tage Gelenkgeräusche, wenn Sie Ihren Kiefer bewegten?</p>${yesNo('sf5')}</div><div class="question conditional ${v('sf5')==='1'?'':'hidden'}"><p class="question-title">Auf welcher Seite haben Sie das Geräusch wahrgenommen?</p>${checks('sf5side',[['r','Rechts'],['l','Links']])}</div></div>`;
  }
  function renderSymptomsLock() {
    const locked = v('sf6') === '1'; const open = v('sf8') === '1';
    return `<div class="card"><h2>Kieferklemme</h2><div class="question"><p class="question-title">6. Hat Ihr Kiefer beim Öffnen des Mundes jemals geklemmt oder sich verhakt, sodass Sie den Kiefer nicht vollständig öffnen konnten?</p>${yesNo('sf6')}</div><div class="question conditional ${locked?'':'hidden'}"><p class="question-title">7. War die Kieferklemme so stark, dass Mundöffnung und Essen eingeschränkt waren?</p>${yesNo('sf7')}</div></div>
      <div class="card"><h2>Kiefersperre</h2><div class="question"><p class="question-title">8. Hat sich der Kiefer bei weit geöffnetem Mund jemals ausgehakt, sodass Sie ihn nicht mehr schließen konnten?</p>${yesNo('sf8')}</div><div class="question conditional ${open?'':'hidden'}"><p class="question-title">9. Ist dies innerhalb der letzten 30 Tage aufgetreten?</p>${yesNo('sf9')}</div></div>`;
  }
  function renderPatientDone() {
    const name = [v('firstname'),v('surname')].filter(Boolean).join(' ');
    return `<div class="card report-hero"><p class="eyebrow" style="color:#aee4df">Erfassung gespeichert</p><h2>${name ? `Vielen Dank, ${esc(name)}.` : 'Vielen Dank.'}</h2><p class="page-intro">Der Patiententeil ist vollständig übergeben. Mit „Behandlerbereich öffnen“ erscheint die geschützte klinische Dokumentation.</p><div class="report-actions"><button type="button" class="button light" data-action="unlock">Behandlerbereich öffnen</button></div></div><div class="card warning"><h2>Für das Praxisteam</h2><p>Der folgende Bereich ist mit dem Praxiskode geschützt. Bitte lassen Sie Patientinnen und Patienten nicht unbeaufsichtigt im Behandlerbereich.</p></div>`;
  }

  function renderExamBasics() {
    const painOpts = [['none','Keine'],['temporalis','Temporalis'],['masseter','Masseter'],['joint','Kiefergelenk'],['other_muscle','Andere Kaumuskeln'],['non_mastic','Nicht-mastikatorische Strukturen']];
    return `<div class="card"><div class="grid-2">${textField('examiner','Untersucher/in')}${textField('examDate','Untersuchungsdatum','date')}</div><h2>1a. Schmerzlokalisation (letzte 30 Tage)</h2><div class="grid-2"><div><h3>Rechts</h3>${checks('examPainR',painOpts)}</div><div><h3>Links</h3>${checks('examPainL',painOpts)}</div></div><h2 style="margin-top:24px">1b. Kopfschmerzlokalisation</h2><div class="grid-2"><div><h3>Rechts</h3>${checks('headacheR',[['none','Keine'],['temporal','Temporal'],['other','Andere']])}</div><div><h3>Links</h3>${checks('headacheL',[['none','Keine'],['temporal','Temporal'],['other','Andere']])}</div></div></div>
      <div class="card"><h2>2. Schneidekantenbeziehungen</h2><div class="grid-3">${textField('overjet','Overjet (mm)','number','step="0.1" inputmode="decimal"')}${textField('overbite','Overbite (mm)','number','step="0.1" inputmode="decimal"')}${textField('midline','Mittellinienabweichung (mm)','number','step="0.1" inputmode="decimal"')}</div>${choices('midlineSide',[['r','Rechts'],['l','Links'],['none','Keine']])}</div>
      <div class="card"><h2>3. Öffnungs- und Schließmuster</h2>${choices('openingPattern',[['straight','Gerade'],['deviation_r','Deviation rechts (korr.)'],['deviation_l','Deviation links (korr.)'],['deflection_r','Deflexion rechts'],['deflection_l','Deflexion links']])}</div>`;
  }
  function symptomChecks(prefix) {
    return `<div class="exam-row heading"><span>Region</span><span>Schmerz</span><span>bekannt</span><span>Kopfschmerz</span><span></span></div>${['Temporalis','Masseter','Kiefergelenk','Andere Kaumuskeln','Nicht-mastik. Str.'].map((x,i)=>`<div class="exam-row"><span>${x}</span><input type="checkbox" data-key="${prefix}-${i}-pain"${v(`${prefix}-${i}-pain`)?' checked':''}><input type="checkbox" data-key="${prefix}-${i}-familiar"${v(`${prefix}-${i}-familiar`)?' checked':''}><input type="checkbox" data-key="${prefix}-${i}-headache"${v(`${prefix}-${i}-headache`)?' checked':''}><span></span></div>`).join('')}`;
  }
  function renderMovement() {
    return `<div class="card"><h2>4. Öffnungsbewegungen</h2><div class="grid-3">${textField('openPainFree','Schmerzfreie Öffnung (mm)','number','step="0.1" inputmode="decimal"')}${textField('openActive','Max. aktive Öffnung (mm)','number','step="0.1" inputmode="decimal"')}${textField('openPassive','Max. passive Öffnung (mm)','number','step="0.1" inputmode="decimal"')}</div><div class="grid-2"><div><p class="side-title">Rechte Seite · aktive Öffnung</p>${symptomChecks('openR')}</div><div><p class="side-title">Linke Seite · aktive Öffnung</p>${symptomChecks('openL')}</div></div><div class="question"><p class="question-title">Passive Öffnung unterbrochen?</p>${yesNo('openInterrupted')}</div></div>
      <div class="card"><h2>5. Laterale und protrusive Bewegungen</h2><div class="grid-3">${textField('lateralR','Rechts lateral (mm)','number','step="0.1" inputmode="decimal"')}${textField('lateralL','Links lateral (mm)','number','step="0.1" inputmode="decimal"')}${textField('protrusion','Protrusion (mm)','number','step="0.1" inputmode="decimal"')}</div><p class="subtle">Ausgelöste Beschwerden</p><div class="grid-2"><div><p class="side-title">Rechte Seite</p>${symptomChecks('moveR')}</div><div><p class="side-title">Linke Seite</p>${symptomChecks('moveL')}</div></div></div>`;
  }
  function compactMatrix(title,prefix,rows) {
    return `<h3 class="side-title">${title}</h3><div class="table-wrap"><table class="matrix"><thead><tr><th>Befund</th><th>Patient</th><th>Untersucher</th><th>Schmerz</th><th>bekannt</th><th>übertragen</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${r}</td>${['patient','examiner','pain','familiar','referred'].map(c=>`<td><input type="checkbox" data-key="${prefix}-${i}-${c}"${v(`${prefix}-${i}-${c}`)?' checked':''}></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function renderPalpation() {
    const muscle = ['Temporalis posterior','Temporalis medial','Temporalis anterior','Masseterursprung','Masseterkörper','Masseteransatz'];
    return `<div class="card"><h2>6–8. Kiefergelenk</h2>${compactMatrix('Rechtes Kiefergelenk','jointR',['Knacken beim Öffnen','Knacken beim Schließen','Reiben','Geräusch bei Exkursion','Kieferklemme/-sperre'])}${compactMatrix('Linkes Kiefergelenk','jointL',['Knacken beim Öffnen','Knacken beim Schließen','Reiben','Geräusch bei Exkursion','Kieferklemme/-sperre'])}</div>
      <div class="card"><h2>9. Muskel- und Kiefergelenkschmerz bei Palpation</h2>${compactMatrix('Rechte Seite · 1 kg','palpR',muscle)}${compactMatrix('Rechtes Kiefergelenk','palpJointR',['Lateraler Pol (0,5 kg)','Um den lateralen Pol (1 kg)'])}${compactMatrix('Linke Seite · 1 kg','palpL',muscle)}${compactMatrix('Linkes Kiefergelenk','palpJointL',['Lateraler Pol (0,5 kg)','Um den lateralen Pol (1 kg)'])}</div>`;
  }
  function renderDiagnoses() {
    const d = [['none','Keine'],['myalgia','Myalgie'],['local_myalgia','Lokalisierte Myalgie'],['myofascial','Myofaszialer Schmerz'],['myofascial_referred','Myofaszialer Schmerz mit Übertragung'],['arthralgia_r','Arthralgie rechts'],['arthralgia_l','Arthralgie links']];
    const joint = [['none','Keine'],['dd_reduction','Diskusverlagerung mit Reposition'],['dd_reduction_lock','… mit Reposition und intermittierender Klemme'],['dd_no_reduction_limited','… ohne Reposition mit Öffnungseinschränkung'],['dd_no_reduction','… ohne Reposition ohne Öffnungseinschränkung'],['degenerative','Degenerative Gelenkerkrankung'],['subluxation','(Sub-)Luxation']];
    return `<div class="card"><h2>Schmerzbezogene Diagnosen</h2>${checks('diagnoses',d)}</div><div class="grid-2"><div class="card"><h2>Rechtes Kiefergelenk</h2>${checks('diagnosisJointR',joint)}</div><div class="card"><h2>Linkes Kiefergelenk</h2>${checks('diagnosisJointL',joint)}</div></div><div class="card warning"><h2>Klinischer Hinweis</h2><p>Die Auswahl dokumentiert den klinischen Befund. Sie ersetzt nicht die vollständige Anwendung der DC/TMD-Diagnosealgorithmen und eine fachliche Plausibilitätsprüfung.</p></div>`;
  }

  function num(key) { const n = Number(v(key)); return Number.isFinite(n) ? n : 0; }
  function scores() {
    const cpi = Math.round(((num('gcpsCurrent')+num('gcpsWorst')+num('gcpsAverage'))/3)*10);
    const disability = Math.round(((num('gcpsDaily')+num('gcpsSocial')+num('gcpsWork'))/3)*10);
    const days = num('gcpsDisabilityDays');
    const dayPts = days<=1?0:days===2?1:days<=5?2:3;
    const scorePts = disability<30?0:disability<50?1:disability<70?2:3;
    const points = dayPts+scorePts;
    let grade = num('gcpsDays6m')===0 && cpi===0 ? '0' : points>=5?'IV':points>=3?'III':cpi>=50?'II':'I';
    const phq = ['phq1','phq2','phq3','phq4'].reduce((s,k)=>s+num(k),0);
    const phqFlag = phq>=9?['Rote Fahne','red']:phq>=6?['Gelbe Fahne','yellow']:['Normalbereich','green'];
    return {cpi,disability,dayPts,scorePts,points,grade,phq,phqFlag};
  }
  const diagnosisLabels = {none:'Keine',myalgia:'Myalgie',local_myalgia:'Lokalisierte Myalgie',myofascial:'Myofaszialer Schmerz',myofascial_referred:'Myofaszialer Schmerz mit Übertragung',arthralgia_r:'Arthralgie rechts',arthralgia_l:'Arthralgie links',dd_reduction:'Diskusverlagerung mit Reposition',dd_reduction_lock:'Diskusverlagerung mit Reposition und intermittierender Klemme',dd_no_reduction_limited:'Diskusverlagerung ohne Reposition mit Öffnungseinschränkung',dd_no_reduction:'Diskusverlagerung ohne Reposition ohne Öffnungseinschränkung',degenerative:'Degenerative Gelenkerkrankung',subluxation:'(Sub-)Luxation'};
  function radarSvg(values) {
    const labels=['Schmerzintensität','Beeinträchtigung','PHQ-4','Funktionsschmerz','Chronifizierung'];
    const cx=180,cy=180,r=128,n=labels.length;
    const point=(i,scale)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*r*scale,cy+Math.sin(a)*r*scale]};
    const rings=[.25,.5,.75,1].map(s=>`<polygon class="radar-grid" points="${labels.map((_,i)=>point(i,s).join(',')).join(' ')}"/>`).join('');
    const axes=labels.map((_,i)=>{const p=point(i,1);return `<line class="radar-axis" x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}"/>`}).join('');
    const shape=`<polygon class="radar-shape" points="${values.map((x,i)=>point(i,Math.max(.02,Math.min(1,x))).join(',')).join(' ')}"/>`;
    const labs=labels.map((l,i)=>{const p=point(i,1.2);return `<text class="radar-label" x="${p[0]}" y="${p[1]}" text-anchor="middle">${l}</text>`}).join('');
    return `<svg class="radar" viewBox="0 0 360 360" role="img" aria-label="Radarprofil der Scorebereiche">${rings}${axes}${shape}${labs}</svg>`;
  }
  function renderReport() {
    return renderDossier();
  }

  function brandImage() { return branding?.logo ? `<img class="practice-logo" src="${esc(branding.logo)}" alt="Praxislogo">` : ''; }
  function reportHeader(title, page) { return `<header class="dossier-header"><div><p>Untersuchungsdossier · ${page}</p><h2>${title}</h2></div>${brandImage()}</header><div class="patient-line"><strong>${esc([v('firstname'),v('surname')].filter(Boolean).join(' ')||'Name nicht angegeben')}</strong><span>Geboren: ${esc(v('birthdate')||'–')} · Untersuchung: ${esc(v('examDate')||v('date')||'–')}</span></div>`; }
  function reportRow(label,value) { return `<div class="result-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`; }
  function segmentedScore(value,max,withNumber=true,segments=10){
    const number=Number(value);if(value===''||!Number.isFinite(number))return '';
    const fraction=Math.max(0,Math.min(1,number/max));
    return `<span class="segmented-score" role="meter" aria-label="Skalenwert" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${number}"><span class="score-segments" style="--score-segment-count:${segments}" aria-hidden="true">${Array.from({length:segments},(_,i)=>`<span><i style="width:${Math.max(0,Math.min(1,fraction*segments-i))*100}%"></i></span>`).join('')}</span>${withNumber?`<strong>${esc(value)}<small> / ${max}</small></strong>`:''}</span>`;
  }
  function displayValue(key,unit='') { return v(key)===''?'Nicht angegeben':`${v(key)}${unit}`; }
  function displayYes(key) { return v(key)===''?'Nicht beantwortet':v(key)==='1'?'Ja':'Nein'; }
  function renderDossier() {
    const s=scores();
    const complete=keys=>keys.every(key=>Object.hasOwn(state.values,key)&&v(key)!=='');
    const cpiOK=complete(['gcpsCurrent','gcpsWorst','gcpsAverage']);
    const disabilityOK=complete(['gcpsDaily','gcpsSocial','gcpsWork','gcpsDisabilityDays']);
    const phqOK=complete(['phq1','phq2','phq3','phq4']);
    const gradeOK=cpiOK&&disabilityOK&&complete(['gcpsDays6m']);
    const dx=['diagnoses','diagnosisJointR','diagnosisJointL'].map((key,i)=>`<div><h4>${['Schmerzdiagnosen','Rechtes Kiefergelenk','Linkes Kiefergelenk'][i]}</h4><p>${esc((v(key,[])||[]).map(x=>diagnosisLabels[x]||x).join('; ')||'Nicht dokumentiert')}</p></div>`).join('');
    const measures=[['openPainFree','Schmerzfreie Öffnung'],['openActive','Max. aktive Öffnung'],['openPassive','Max. passive Öffnung'],['lateralR','Rechts lateral'],['lateralL','Links lateral'],['protrusion','Protrusion'],['overjet','Overjet'],['overbite','Overbite']];
    return `<div class="dossier-actions"><button class="button primary" type="button" data-action="print">Dossier als PDF / drucken</button><button class="button" type="button" data-action="export-json">Fall speichern</button></div>
      <div class="abstract-print-frame"><section class="dossier-sheet summary-sheet abstract-sheet">${reportHeader('Abstract · Untersuchungsergebnisse','Zusammenfassung')}
      <div class="dossier-scores"><div><span>Schmerzintensität · CPI</span><strong>${cpiOK?s.cpi:'–'}<small> / 100</small></strong>${segmentedScore(cpiOK?s.cpi:'',100,false)}</div><div><span>GCPS v2</span><strong>${gradeOK?'Grad '+s.grade:'Offen'}</strong><small>${disabilityOK?s.points+' / 6 Beeinträchtigungspunkte':'Angaben unvollständig'}</small>${segmentedScore(disabilityOK?s.points:'',6,false)}</div><div><span>PHQ-4</span><strong>${phqOK?s.phq:'–'}<small> / 12</small></strong><small>${phqOK?s.phqFlag[0]:'Angaben unvollständig'}</small>${segmentedScore(phqOK?s.phq:'',12,false,12)}</div></div>
      <div class="abstract-visuals"><div><h3>Profil Achse II</h3>${radarSvg([cpiOK?s.cpi/100:0,disabilityOK?s.disability/100:0,phqOK?s.phq/12:0,complete(['gcpsDaily','gcpsSocial','gcpsWork'])?Math.max(num('gcpsDaily'),num('gcpsSocial'),num('gcpsWork'))/10:0,Math.min(1,num('gcpsDays6m')/180)])}</div><div><h3>Schmerzzeichnung</h3><div class="dossier-drawing"><div><img src="assets/schmerzzeichnung.jpg" alt="Originalabbildung der Schmerzlokalisation">${state.drawing?`<img class="drawing-overlay" src="${esc(state.drawing)}" alt="Eingezeichnete Schmerzlokalisation">`:''}</div></div>${!state.drawing?'<p class="dossier-note">Keine Markierungen gespeichert.</p>':''}</div></div>
      <div class="abstract-details"><div><h3>Schmerz & Belastung</h3>${reportRow('Beeinträchtigungsscore',disabilityOK?s.disability+'/100':'Unvollständig')}${reportRow('Schmerztage / 6 Monate',displayValue('gcpsDays6m'))}${reportRow('Ausfalltage / 30 Tage',displayValue('gcpsDisabilityDays'))}${reportRow('Aktuell / stärkster / Ø Schmerz',['gcpsCurrent','gcpsWorst','gcpsAverage'].map(key=>v(key)===''?'–':v(key)).join(' / ')+' (0–10)')}${reportRow('Gelenkgeräusche / Kieferklemme',displayYes('sf5')+' / '+displayYes('sf6'))}${reportRow('Kiefersperre jemals / 30 Tage',displayYes('sf8')+' / '+displayYes('sf9'))}${reportRow('Hilfe bei Belastung gewünscht',displayYes('phqHelp'))}</div><div><h3>Funktionsmaße</h3>${measures.map(([key,label])=>reportRow(label,displayValue(key,' mm'))).join('')}</div></div>
      <h3>Diagnosen Achse I</h3><div class="diagnosis-summary">${dx}</div>
      <p class="dossier-note">Radarachsen auf 0–100 % normiert; Orientierung, kein eigenständiger Gesamtscore. Fehlende Angaben sind keine unauffälligen Befunde.</p>
      <footer class="sheet-footer">Untersucher/in: ${esc(v('examiner')||'Nicht angegeben')} · Diagnosen und Therapieentscheidungen sind fachlich zu prüfen. Vollständige Einzelangaben folgen im Antwortprotokoll.</footer></section></div>
      <section class="explicit-answers"><header class="appendix-heading">${brandImage()}<h2>Explizite Antworten</h2><p>Vollständiges Antwortprotokoll · Patiententeil und Untersucherbogen. Nicht beantwortete Felder sind ausgewiesen; gespeicherte Angaben in derzeit ausgeblendeten Folgefragen bleiben nachvollziehbar.</p></header>${renderAnswerLedger()}</section>`;
  }
  function renderAnswerLedger() {
    const covered=new Set();
    const blocks=pages.slice(0,-1).filter(page=>![renderPatientDone,renderDrawing].includes(page.render)).map((page,index)=>{
      const doc=new DOMParser().parseFromString(page.render(),'text/html');
      const groups=new Map();
      const clinicalGroups=new Map();
      doc.querySelectorAll('[data-key]').forEach(field=>{const key=field.dataset.key;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(field);});
      const rows=[...groups].map(([key,fields])=>{
        covered.add(key);const field=fields[0];
        const labelOf=f=>doc.querySelector(`label[for="${f.id}"]`)?.textContent.trim()||'';
        let label=field.closest('.field')?.querySelector('label')?.textContent.trim()||field.closest('.question')?.querySelector('.question-title')?.textContent.trim()||labelOf(field)||key;
        const section=field.closest('.card')?.querySelector('h2')?.textContent.trim();
        let value;
        const table=field.closest('table');
        if(table){const cell=field.closest('td'),row=field.closest('tr');label=`${table.parentElement.previousElementSibling?.textContent||''} · ${row.cells[0].textContent} · ${table.rows[0].cells[cell.cellIndex].textContent}`;}
        else if(field.closest('.exam-row')){
          const prefixes={openR:'Aktive Öffnung rechts',openL:'Aktive Öffnung links',moveR:'Exkursionen rechts',moveL:'Exkursionen links'};
          const parts=key.split('-');const columns={pain:'Schmerz',familiar:'Bekannter Schmerz',headache:'Bekannter Kopfschmerz'};
          label=`${prefixes[parts[0]]||parts[0]} · ${field.closest('.exam-row').firstElementChild.textContent} · ${columns[parts[2]]||parts[2]}`;
        }else if(['examPainR','examPainL','headacheR','headacheL','diagnosisJointR','diagnosisJointL'].includes(key)){label=({examPainR:'Schmerzlokalisation rechts',examPainL:'Schmerzlokalisation links',headacheR:'Kopfschmerzlokalisation rechts',headacheL:'Kopfschmerzlokalisation links',diagnosisJointR:'Diagnosen rechts',diagnosisJointL:'Diagnosen links'})[key];}
        else if(section && label===key)label=section;
        if(!Object.hasOwn(state.values,key)||v(key)==='')value='Nicht beantwortet';
        else if(Array.isArray(v(key)))value=fields.filter(f=>v(key).includes(f.value)).map(labelOf).join('; ')||'Keine Auswahl';
        else if(typeof v(key)==='boolean')value=v(key)?'Ja':'Nein';
        else if(field.type==='radio')value=fields.find(f=>f.value===String(v(key)))?labelOf(fields.find(f=>f.value===String(v(key)))):String(v(key));
        else value=String(v(key));
        if(field.closest('.scale') && value!=='Nicht beantwortet')value+=' / 10';
        const hidden=field.closest('.hidden')?' · derzeit ausgeblendete Folgefrage':'';
        const missing=value==='Nicht beantwortet';
        const tone=missing?'missing':value==='Ja'?'positive':value==='Nein'?'negative':'answered';
        if(table||field.closest('.exam-row')){
          const groupKey=key.split('-').slice(0,2).join('-');
          const parts=label.split(' · '),finding=parts.pop();
          if(!clinicalGroups.has(groupKey))clinicalGroups.set(groupKey,{label:parts.join(' · '),findings:[]});
          clinicalGroups.get(groupKey).findings.push({label:finding,value,tone});
          return '';
        }
        const scoreMax=field.closest('.scale')?10:/^phq[1-4]$/.test(key)?3:null;
        const score=scoreMax&&!missing?segmentedScore(v(key),scoreMax):'';
        return `<div class="answer-item ${tone}"><dt>${esc(label)}${hidden?`<small>${esc(hidden)}</small>`:''}</dt><dd>${score||`<span class="answer-value">${esc(value)}</span>`}</dd></div>`;
      }).join('');
      const clinicalRows=renderClinicalCrossTables(clinicalGroups);
      return `<section class="answer-group"><header class="answer-group-heading"><span>${patientPages.includes(page)?'Patiententeil':'Untersucherbogen'}</span><h3>${esc(page.title)}</h3><p>${groups.size} dokumentierte Felder</p></header>${rows?`<dl class="answer-list">${rows}</dl>`:''}${clinicalRows}</section>`;
    });
    const remaining=Object.keys(state.values).filter(key=>!covered.has(key));
    if(remaining.length)blocks.push(`<section class="answer-group"><h3>Weitere gespeicherte Angaben</h3><dl class="answer-list">${remaining.map(key=>`<div class="answer-item"><dt>${esc(key)}</dt><dd><span class="answer-value">${esc(JSON.stringify(v(key)))}</span></dd></div>`).join('')}</dl></section>`);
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
    return [...tables].map(([title,table])=>`<div class="cross-table-wrap"><table class="clinical-cross-table"><caption>${esc(title)}</caption><thead><tr><th scope="col">Region / Befund</th>${table.columns.map(column=>`<th scope="col">${esc(column)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row=>`<tr><th scope="row">${esc(row.region)}</th>${table.columns.map(column=>{const finding=row.findings.find(item=>item.label===column);return `<td><span class="cross-value ${finding?.tone||'missing'}">${esc(!finding||finding.tone==='missing'?'Offen':finding.value)}</span></td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
  }
  function loadState() { try { return {...emptyState,...JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')}; } catch { return {...emptyState}; } }
  function saveState() {
    state.updated = new Date().toISOString(); localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
  }
  function render() {
    state.page=Math.max(0,Math.min(pages.length-1,state.page));
    if(state.page>=providerStart && !state.providerUnlocked) state.page=patientPages.length-1;
    const p=pages[state.page]; app.innerHTML=pageShell(p,p.render());
    const isProvider=state.page>=providerStart; const localIndex=isProvider?state.page-providerStart:state.page; const total=isProvider?providerPages.length:patientPages.length;
    const stepNames = isProvider ? ['Basisbefunde','Bewegungen','Geräusche & Palpation','Diagnosen','Auswertung'] : ['Persönliche Angaben','Schmerz & Alltag','Bisherige Behandlung','Wohlbefinden','Schmerzzeichnung','Kieferschmerzen','Gelenkgeräusche','Klemme & Sperre','Übergabe'];
    document.body.classList.toggle('is-provider',isProvider);
    const navigationNames=state.providerUnlocked?['Basisbefunde','Bewegungen','Geräusche & Palpation','Diagnosen','Auswertung']:stepNames;
    const navigationIndex=state.providerUnlocked?state.page-providerStart:localIndex;
    document.querySelector('#workflowContent').innerHTML=`<div class="workflow-top"><span class="workflow-label">${state.providerUnlocked?'Untersuchung':'Ihre Untersuchung'}</span><p>${state.providerUnlocked?'Befunde erfassen.<br>Ergebnisse überblicken.':'Schritt für Schritt<br>zu Ihren Angaben.'}</p></div><nav class="step-list" aria-label="${state.providerUnlocked?'Untersuchungsablauf':'Fragebogenabschnitte'}">${navigationNames.map((name,i)=>`<button type="button" class="step ${i===navigationIndex?'current':''} ${i<navigationIndex?'visited':''}" data-goto="${(state.providerUnlocked?providerStart:0)+i}" ${i===navigationIndex?'aria-current="step"':''}><span class="step-index">${i<navigationIndex?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4L19 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>':String(i+1).padStart(2,'0')}</span><span>${name}</span></button>`).join('')}</nav><div class="workflow-note"><strong>${state.providerUnlocked?'Behandlerbereich':'In Ihrem Tempo'}</strong><p>${state.providerUnlocked?'Patientenangaben und Befunde bleiben bei Seitenwechseln erhalten.':'Sie können jederzeit zurückblättern und Ihre Antworten ändern.'}</p></div>`;
    const actions = document.createElement('div');
    actions.className='drawer-actions';
    actions.innerHTML='<button class="menu-action" type="button" data-action="open-case-menu" aria-haspopup="dialog" aria-controls="caseMenu">Fallmanagement <span aria-hidden="true">→</span></button>';
    document.querySelector('#workflowContent').append(actions);
    if(state.providerUnlocked){
      const navigation=document.createElement('div');navigation.className='drawer-patient-navigation';
      navigation.innerHTML=`<button class="menu-action" type="button" data-action="toggle-patient-navigation" aria-expanded="${patientNavigationOpen}" aria-controls="patientNavigation">Patienteneingaben <span aria-hidden="true">${patientNavigationOpen?'−':'+'}</span></button><nav id="patientNavigation" ${patientNavigationOpen?'':'hidden'} aria-label="Patienteneingaben">${patientPages.slice(0,-1).map((page,i)=>`<button type="button" class="step ${state.page===i?'current':''}" data-goto="${i}">${esc(i===0?'Persönliche Angaben':page.title)}</button>`).join('')}</nav><button class="menu-action" type="button" data-goto="${providerStart}">Zur Untersuchung <span aria-hidden="true">→</span></button>`;
      document.querySelector('#workflowContent').insertBefore(navigation,actions);
    }
    const settings=document.createElement('div');settings.className='drawer-actions';settings.innerHTML=`${brandImage()}<h2>App</h2><p id="offlineStatus" class="subtle" role="status">${esc(window.DCTMDOfflineStatus||'Offline-Verfügbarkeit wird geprüft …')}</p><button class="menu-action" type="button" data-action="install-app">App installieren</button>`;document.querySelector('#workflowContent').append(settings);
    document.querySelector('#nextHint').textContent=localIndex+1<total?`Danach: ${stepNames[localIndex+1]}`:'';
    document.querySelector('#sectionLabel').textContent=isProvider?'Behandlerteil':'Patiententeil'; document.querySelector('#progressText').textContent=`${localIndex+1} / ${total}`; document.querySelector('#progressBar').style.width=`${((localIndex+1)/total)*100}%`;
    backBtn.disabled=state.page===0; nextBtn.textContent=state.page===patientPages.length-1?'Behandlerbereich öffnen':state.page===pages.length-1?'Report aktualisieren':'Weiter';
    if(state.page===pages.length-1) nextBtn.classList.add('hidden'); else nextBtn.classList.remove('hidden');
    document.querySelectorAll('.button,.nav-button,.tool-button').forEach(button=>button.classList.add('btn'));
    app.querySelectorAll('.card').forEach(card=>card.classList.add('m-nolift'));
    document.body.classList.toggle('has-dossier',p.render===renderReport);
    if(branding?.logo){const logo=document.createElement('div');logo.className='app-branding';logo.innerHTML=brandImage();app.prepend(logo);}
    app.querySelectorAll('.matrix input').forEach(input=>{const cell=input.closest('td');const row=cell.closest('tr');const table=cell.closest('table');input.setAttribute('aria-label',`${table.previousElementSibling?.textContent||'Befund'} · ${row.cells[0].textContent} · ${table.rows[0].cells[cell.cellIndex].textContent}`);});
    window.scrollTo({top:0,behavior:'instant'}); app.focus({preventScroll:true});
    if(p.render===renderDrawing) setupCanvas();
  }
  function go(delta) {
    if(delta>0&&state.page===patientPages.length-1&&state.providerUnlocked){state.page=providerStart;saveState();render();return;}
    if(delta>0 && state.page===patientPages.length-1){openPasscode();return;}
    state.page+=delta; saveState(); render();
  }
  function openPasscode(action='provider'){
    pendingAction=action;
    document.querySelector('#passcodeDialog h2').textContent=action==='export'?'Fall speichern':action==='import'?'Fall laden':action==='reset'?'Neuen Fall beginnen':'Behandlerbereich öffnen';
    document.querySelector('#passcode').value=''; document.querySelector('#passcodeError').textContent='';
    passcodeDialog.showModal(); document.querySelector('#passcode').focus();
  }
  function unlock(code){
    if(code!=='1402'){document.querySelector('#passcodeError').textContent='Der Code ist nicht korrekt. Bitte erneut eingeben.';document.querySelector('#passcode').select();return;}
    const action=pendingAction; pendingAction='provider'; passcodeDialog.close();
    if(action==='export'){exportJson();return;}
    if(action==='import'){importAuthorized=true;document.querySelector('#importFile').click();return;}
    if(action==='reset'){reset();return;}
    state.patientComplete=true;state.providerUnlocked=true;state.page=providerStart;saveState();render();toast('Behandlerbereich entsperrt');
  }
  function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}
  function fitAbstract(printDoc){
    const sheet=printDoc.querySelector('.abstract-sheet'),area=printDoc.querySelector('.abstract-print-frame');
    if(!sheet||!area)return;
    printDoc.documentElement.style.setProperty('--abstract-scale','1');
    printDoc.documentElement.style.setProperty('--abstract-height','260mm');
    const bounds=area.getBoundingClientRect();
    const fit=Math.min(1,(bounds.height-4)/sheet.scrollHeight,(bounds.width-2)/sheet.scrollWidth);
    if(!Number.isFinite(fit)||fit<=0)throw new Error('Druckbereich konnte nicht berechnet werden');
    printDoc.documentElement.style.setProperty('--abstract-scale',String(fit));
    printDoc.documentElement.style.setProperty('--abstract-height',`${Math.ceil(sheet.getBoundingClientRect().height)+2}px`);
    return {sheet,area};
  }
  window.addEventListener('beforeprint',()=>{if(document.body.classList.contains('has-dossier'))fitAbstract(document);});
  async function printDossier(){
    let frame;
    try{
      const allRules=[...document.styleSheets].flatMap(sheet=>[...sheet.cssRules]);
      const css=allRules.map(rule=>rule.cssText).join('\n');
      const printRules=allRules.filter(rule=>rule.type===4&&/(^|,)\s*print\b/.test(rule.media.mediaText)).flatMap(rule=>[...rule.cssRules].map(child=>child.cssText)).join('\n');
      const content=app.querySelector('.form-content').innerHTML;
      frame=document.createElement('iframe');frame.title='Dossier-Druckansicht';frame.setAttribute('aria-hidden','true');
      frame.style.cssText='position:fixed;left:-10000px;top:0;width:184mm;height:271mm;border:0;pointer-events:none;';
      const loaded=new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}));
      frame.srcdoc=`<!doctype html><html lang="de"><head><meta charset="utf-8"><base href="${esc(document.baseURI)}"><title>DCTMD · Dossier</title><style>${css}\n${printRules}</style></head><body class="has-dossier"><main class="app"><section class="page clinical-page"><div class="form-content">${content}</div></section></main></body></html>`;
      document.body.append(frame);await loaded;
      const printDoc=frame.contentDocument;await printDoc.fonts?.ready;
      await Promise.all([...printDoc.images].map(image=>image.decode()));
      const {sheet,area}=fitAbstract(printDoc);
      const actual=sheet.getBoundingClientRect(),bounds=area.getBoundingClientRect();
      if(actual.bottom>bounds.bottom+1||actual.right>bounds.right+1)throw new Error('Abstract passt nicht auf Seite 1');
      frame.contentWindow.addEventListener('afterprint',()=>frame.remove(),{once:true});
      frame.contentWindow.focus();frame.contentWindow.print();
    }catch(error){frame?.remove();toast('PDF-Vorbereitung fehlgeschlagen. Bitte die App über ihre HTTPS-Adresse öffnen und erneut versuchen.');console.error(error);}
  }
  function setupCanvas(){
    const img=document.querySelector('#painMap'), canvas=document.querySelector('#painCanvas'), wrap=document.querySelector('#painCanvasWrap'), ctx=canvas.getContext('2d'); let drawing=false,tool='pen',history=[];
    function size(){const rect=wrap.getBoundingClientRect(),ratio=devicePixelRatio||1;const old=state.drawing;canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap='round';ctx.lineJoin='round';if(old){const im=new Image();im.onload=()=>ctx.drawImage(im,0,0,rect.width,rect.height);im.src=old;}}
    if(img.complete)size();else img.onload=size;
    function pos(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
    canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);history.push(canvas.toDataURL());if(history.length>12)history.shift();drawing=true;const [x,y]=pos(e);ctx.beginPath();ctx.moveTo(x,y)});
    canvas.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const[x,y]=pos(e);ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';ctx.strokeStyle='#c84d52';ctx.lineWidth=tool==='eraser'?24:4;ctx.lineTo(x,y);ctx.stroke()});
    const end=()=>{if(!drawing)return;drawing=false;ctx.closePath();state.drawing=canvas.toDataURL('image/png');saveState()};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    app.querySelectorAll('[data-draw-tool]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.drawTool;app.querySelectorAll('[data-draw-tool]').forEach(x=>x.classList.toggle('active',x===b))}));
    app.querySelector('[data-action="undo-drawing"]').addEventListener('click',()=>{const prev=history.pop();ctx.clearRect(0,0,canvas.width,canvas.height);if(prev){const im=new Image();im.onload=()=>{ctx.drawImage(im,0,0,canvas.clientWidth,canvas.clientHeight);state.drawing=canvas.toDataURL();saveState()};im.src=prev}else{state.drawing='';saveState()}});
    app.querySelector('[data-action="clear-drawing"]').addEventListener('click',()=>{history.push(canvas.toDataURL());ctx.clearRect(0,0,canvas.width,canvas.height);state.drawing='';saveState()});
  }
  function exportJson(){const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`dctmd-${v('surname','fall')}-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);toast('Datensatz exportiert');}
  function reset(){if(!confirm('Alle Eingaben dieses Falls auf diesem Gerät löschen?'))return;localStorage.removeItem(STORAGE_KEY);state={...emptyState,values:{}};patientNavigationOpen=false;caseMenu.close();if(drawer.open)closeDrawer();render();showSplash();}

  document.addEventListener('input',e=>{
    const key=e.target.dataset.key;if(!key)return;
    if(e.target.dataset.numeric){
      const decimal=e.target.dataset.numeric==='decimal';
      let clean=e.target.value.replace(decimal?/[^0-9.,-]/g:/[^0-9]/g,'');
      const negative=decimal&&clean.startsWith('-');clean=clean.replace(/-/g,'');
      const parts=clean.split(/[.,]/);clean=decimal?parts[0]+(parts.length>1?'.'+parts.slice(1).join(''):''):clean;
      clean=(negative?'-':'')+clean;e.target.value=clean;
      const number=Number(clean),min=e.target.getAttribute('min'),max=e.target.getAttribute('max');
      e.target.setCustomValidity(clean!==''&&((min!==null&&number<Number(min))||(max!==null&&number>Number(max)))?'Bitte einen Wert innerhalb des angegebenen Bereichs eintragen.':'');
    }
    if(e.target.type==='checkbox'){
      if(e.target.closest('table')||key.includes('-')) state.values[key]=e.target.checked;
      else {const set=new Set(Array.isArray(v(key,[]))?v(key,[]):[]);e.target.checked?set.add(e.target.value):set.delete(e.target.value);state.values[key]=[...set];}
    } else state.values[key]=e.target.value;
    saveState();
  });
  document.addEventListener('change',e=>{if(e.target.matches('input[type=radio][data-key]')){state.values[e.target.dataset.key]=e.target.value;saveState();if(['sf1','sf3','sf5','sf6','sf8'].includes(e.target.dataset.key))render();}});
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-action],[data-goto]');if(!button)return;const action=button.dataset.action;
    if(button.dataset.goto){const destination=Number(button.dataset.goto);if(destination>=providerStart&&!state.providerUnlocked){openPasscode();return;}state.page=destination;saveState();render();if(drawer.open)closeDrawer();return;}
    if(action==='close-passcode'){passcodeDialog.close();return;}
    if(action==='open-case-menu'){caseMenu.showModal();return;}
    if(action==='close-case-menu'){caseMenu.close();return;}
    if(action==='toggle-patient-navigation'){patientNavigationOpen=!patientNavigationOpen;const position=drawer.scrollTop;render();drawer.scrollTop=position;document.querySelector('[data-action="toggle-patient-navigation"]')?.focus();return;}
    if(action==='toggle-sign'){const input=document.getElementById(button.dataset.field);input.value=input.value.startsWith('-')?input.value.slice(1):'-'+input.value;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();return;}
    if(action==='finish-branding'){try{branding=branding||{logo:''};localStorage.setItem(BRAND_KEY,JSON.stringify(branding));document.querySelector('#brandingDialog').close();render();showSplash();}catch{document.querySelector('#brandingError').textContent='Das Logo konnte nicht gespeichert werden. Bitte eine kleinere Datei wählen.';}return;}
    if(action==='back')go(-1);if(action==='next')go(1);if(action==='home'){state.page=0;saveState();render();}if(action==='unlock')openPasscode();if(action==='open-menu')openDrawer();if(action==='close-menu')closeDrawer();if(action==='export-json')openPasscode('export');if(action==='import-json')openPasscode('import');if(action==='reset')openPasscode('reset');if(action==='print')printDossier();
  });
  document.querySelector('#passcodeForm').addEventListener('submit',e=>{e.preventDefault();unlock(document.querySelector('#passcode').value)});
  document.querySelector('#importFile').addEventListener('cancel',()=>{importAuthorized=false;});
  document.querySelector('#importFile').addEventListener('change',async e=>{if(!importAuthorized){e.target.value='';return;}importAuthorized=false;if(!e.target.files?.length)return;try{const imported=JSON.parse(await e.target.files[0].text());state={...emptyState,...imported,values:imported.values||{},providerUnlocked:false};saveState();render();caseMenu.close();if(drawer.open)closeDrawer();toast('Datensatz geladen');}catch{toast('Datei konnte nicht geladen werden');}e.target.value='';});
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
  render();
  if(!branding?.logo)showBranding();
  if(branding?.logo)showSplash();
})();

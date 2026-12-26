// Public verification data only. This block is also embedded in the offline issuer.
const licenseFormat=(()=>{
  const issuer='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEX2OTMbMXX1LF83wDqL6pHX16YdSwk/dMNYYm4UlLV+YX3/FMpiEYK9cKuQA98je3c1xLBypE7FrHmXiWaN7PPg==';
  const algorithm={name:'ECDSA',namedCurve:'P-256'};
  const signatureAlgorithm={name:'ECDSA',hash:'SHA-256'};
  const installation='https://pixelkicker1998.github.io/DCTMD/';
  const prefix='data:image/png;base64,';
  const maxBytes=2*1024*1024;
  const encode=text=>new TextEncoder().encode(text);
  const bytes=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  const hex=data=>Array.from(new Uint8Array(data),n=>n.toString(16).padStart(2,'0')).join('');
  const hash=async data=>hex(await crypto.subtle.digest('SHA-256',data));
  function date(value){
    if(typeof value!=='string'||!/^[1-9]\d{3}-\d\d-\d\d$/.test(value))throw Error('Datum');
    const d=new Date(value+'T00:00:00Z');
    if(d.toISOString().slice(0,10)!==value)throw Error('Datum');
    return value;
  }
  function bounds({validFrom,validUntil}){
    if(date(validFrom)>date(validUntil))throw Error('Zeitraum');
    // Signed calendar dates are inclusive. Local midnights account for DST changes.
    const from=new Date(validFrom+'T00:00:00').getTime();
    const end=new Date(validUntil+'T00:00:00');
    end.setDate(end.getDate()+1);
    return {from,until:end.getTime()};
  }
  async function codes({logo,validFrom,validUntil}){
    if(typeof logo!=='string'||!logo.startsWith(prefix)||logo.length>maxBytes)throw Error('Logo');
    const encoded=logo.slice(prefix.length),png=bytes(encoded);
    if(!encoded.startsWith('iVBORw0KGgo')||btoa(atob(encoded))!==encoded)throw Error('PNG');
    return {logoCode:await hash(png),periodCode:await hash(encode(validFrom+'/'+validUntil))};
  }
  // Keep the original signed bytes for existing v1 licenses. A v2 signature also binds the site.
  function message(l){
    const data=['DCTMD-License',l.version,l.id,l.logoCode,l.validFrom,l.validUntil,l.periodCode];
    if(l.version===2)data.push(l.installation);
    return encode(JSON.stringify(data));
  }
  async function verify(raw){
    if(typeof raw!=='string'||raw.length>maxBytes)throw Error('Dateigröße');
    const l=JSON.parse(raw);
    const fields=['version','id','logo','logoCode','validFrom','validUntil','periodCode','signature'];
    if(l?.version===2){
      fields.push('installation');
      if(l.installation!==installation)throw Error('Installationsadresse');
    }
    if(![1,2].includes(l?.version)||Object.keys(l).length!==fields.length||
       fields.slice(1).some(f=>typeof l[f]!=='string')||!/^[a-f0-9]{32}$/.test(l.id)||
       l.signature.length!==88||btoa(atob(l.signature))!==l.signature)throw Error('Format');
    const range=bounds(l);
    const {logoCode,periodCode}=await codes(l);
    if(l.logoCode!==logoCode||l.periodCode!==periodCode)throw Error('Prüfcodes');
    const key=await crypto.subtle.importKey('spki',bytes(issuer),algorithm,false,['verify']);
    if(!await crypto.subtle.verify(signatureAlgorithm,key,bytes(l.signature),message(l)))throw Error('Signatur');
    return {...range,logo:l.logo,validFrom:l.validFrom,validUntil:l.validUntil,id:l.id,installation:l.version===2?l.installation:installation};
  }
  return {verify,algorithm,signatureAlgorithm,bounds,hex,codes,message,maxBytes,installation};
})();

// The independent 30-day contact check owns the outer gate. Only a verified
// license within its validity interval may start or resume the case application.
const licenseGate=(()=>{
  const key='dctmd-license-v1';
  const display=iso=>iso.split('-').reverse().join('.');
  let enabled=false,running=false,license=null,stored,revision=0,timer,boot,suspend;
  const $=selector=>document.querySelector(selector);
  function matchesSite(site){
    const page=new URL(window.location.href);
    page.search='';page.hash='';
    return page.href===site||page.href===site+'index.html';
  }
  const authorized=()=>enabled&&!versionCheck.locked&&license&&matchesSite(license.installation)&&Date.now()>=license.from&&Date.now()<license.until;
  function block(){
    document.documentElement.setAttribute('data-license-required','');
    if(running){running=false;suspend();}
  }
  function status(text){
    $('#licenseMessage').textContent=text;
    $('#renewMessage').textContent=text;
  }
  function busy(value){
    $('#licenseFile').disabled=$('#renewLicense').disabled=value;
  }
  function schedule(){
    clearTimeout(timer);
    if(!enabled)return;
    const now=Date.now();
    const boundary=license&&(now<license.from?license.from:license.until);
    const delay=boundary>now?Math.min(boundary-now,60000):60000;
    timer=setTimeout(refresh,delay);
  }
  function reconcile(){
    if(!enabled)return;
    if(authorized()){
      if(!running){
        running=true;
        $('#licenseUntil').textContent=display(license.validUntil);
        document.documentElement.removeAttribute('data-license-required');
        boot(license.logo);
      }
    }else{
      block();
      if(license){
        status(Date.now()<license.from
          ?'Diese Lizenz gilt ab dem '+display(license.validFrom)+'.'
          :'Die Lizenz ist am '+display(license.validUntil)+' abgelaufen. Bitte wählen Sie eine neue Lizenzdatei.');
      }
    }
    schedule();
  }
  async function validate(raw){
    const checked=await licenseFormat.verify(raw);
    if(!matchesSite(checked.installation))throw Error('Installationsadresse');
    const image=new Image();
    image.src=checked.logo;
    await image.decode();
    if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth>800||image.naturalHeight>400)throw Error('Logo');
    return checked;
  }
  async function refresh(){
    if(!enabled)return;
    let raw;
    try{raw=localStorage.getItem(key);}catch{
      revision++;stored=undefined;license=null;block();busy(false);
      status('Der lokale Speicher ist gesperrt. Bitte erlauben Sie das Speichern von Websitedaten.');schedule();return;
    }
    if(raw===stored){reconcile();return;}
    const task=++revision;
    stored=raw;license=null;block();busy(false);
    if(!globalThis.crypto?.subtle){
      status('Lizenzprüfung nicht verfügbar. Bitte öffnen Sie die App in einem aktuellen Browser über HTTPS.');busy(true);return;
    }
    if(raw===null){status('');schedule();return;}
    status('Gespeicherte Lizenz wird geprüft …');busy(true);
    let checked;
    try{checked=await validate(raw);}catch{}
    if(task!==revision)return;
    busy(false);
    license=checked||null;
    status(checked?'':'Die gespeicherte Lizenz ist ungültig. Bitte wählen Sie eine gültige Datei.');
    reconcile();
  }
  async function importFile(event){
    const input=event.currentTarget,file=input.files?.[0];
    input.value='';
    if(!enabled||!file||input.disabled||versionCheck.locked)return;
    if(!/\.dctmdlicense$/i.test(file.name)||file.size>licenseFormat.maxBytes){
      status('Bitte wählen Sie eine .dctmdlicense-Datei mit höchstens 2 MB.');return;
    }
    const task=++revision;
    busy(true);status('Lizenz wird geprüft …');
    try{
      const raw=await file.text();
      const checked=await validate(raw);
      if(task!==revision)return;
      if(Date.now()>=checked.until){status('Diese Lizenz ist bereits abgelaufen.');return;}
      if(Date.now()<checked.from&&license&&Date.now()<license.until){
        status('Diese Lizenz gilt erst ab dem '+display(checked.validFrom)+'. Die hinterlegte Lizenz bleibt erhalten.');return;
      }
      try{localStorage.setItem(key,raw);}catch{
        status('Lizenz konnte nicht gespeichert werden. Bitte prüfen Sie den lokalen Speicher.');return;
      }
      // Never replace a working license until verification and persistent storage succeeded.
      block();stored=raw;license=checked;status('');
    }catch{
      if(task===revision)status('Die Lizenz ist ungültig. Bitte prüfen Sie die Datei oder fordern Sie eine neue Lizenz an.');
    }finally{
      if(task===revision)busy(false);
    }
    if(task===revision)reconcile();
  }
  function pause(){
    enabled=false;revision++;clearTimeout(timer);
    license=null;stored=undefined;block();
  }
  function connect(start,stop){
    if(!matchesSite(licenseFormat.installation)){
      document.documentElement.setAttribute('data-installation-blocked','');
      return;
    }
    boot=start;suspend=stop;
    for(const id of ['#licenseFile','#renewLicense'])$(id).addEventListener('change',importFile);
    window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh();});
    window.addEventListener('focus',refresh);
    window.addEventListener('pageshow',refresh);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
    // A throttled background tab must not accept actions past midnight.
    for(const type of ['click','submit','input','change','keydown'])document.addEventListener(type,event=>{
      if(running&&!authorized())reconcile();
      if(!running&&!event.target.closest?.('#licenseScreen')){
        event.preventDefault();event.stopImmediatePropagation();
      }
    },true);
    versionCheck.start(()=>{enabled=true;refresh();},pause);
  }
  return {connect,get locked(){return !running||!authorized();}};
})();


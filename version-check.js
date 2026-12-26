// Only a live response from the installation page counts as contact.
// No case information, identifiers, credentials or referring URL are sent.
const versionCheck=(()=>{
  const source='https://pixelkicker1998.github.io/DCTMD/';
  const key='dctmd-version-contact-v1';
  const lifetime=30*24*60*60*1000;
  let record=null,timer,checking=false,locked=false,running=false;
  let startApp,suspendApp,wrongSite=false;

  // An answer from the original site does not authorize the site making the request.
  function checkAddress(){
    if(wrongSite)return false;
    const here=window.location.origin+window.location.pathname;
    if((here===source||here===source+'index.html')&&new URL('./',document.baseURI).href===source)return true;
    blockInstallation();
    return false;
  }
  function blockInstallation(){
    wrongSite=locked=true;
    clearTimeout(timer);
    document.documentElement.setAttribute('data-installation-blocked','');
    if(running){running=false;suspendApp();}
  }

  function read(){
    try{
      const data=localStorage.getItem(key);
      if(data===null)return null;
      const parsed=JSON.parse(data);
      if(Number.isSafeInteger(parsed.since)&&parsed.since>0&&parsed.since<=8640000000000000&&typeof parsed.confirmed==='boolean')return parsed;
    }catch{}
    // An unreadable record needs a fresh connection, not a new offline period.
    return {since:0,confirmed:false};
  }
  function save(since,confirmed){
    record={since,confirmed};
    try{localStorage.setItem(key,JSON.stringify(record));}
    catch{if(!confirmed)record.since=0;}
  }
  function updateFooter(){
    const node=document.querySelector('#versionContact');
    if(!node)return;
    node.hidden=!record;
    if(!record)return;
    const time=node.querySelector('time');
    if(!record.confirmed){
      time.removeAttribute('datetime');
      time.textContent='–';
      return;
    }
    const contact=new Date(record.since);
    time.dateTime=contact.toISOString();
    time.textContent=contact.toLocaleString(document.documentElement.lang,{
      year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
    });
  }
  function reconcile(){
    if(!checkAddress())return;
    clearTimeout(timer);
    const age=Date.now()-record.since;
    const expired=!record.since||age<0||age>=lifetime;
    if(expired&&!locked){
      locked=true;
      document.documentElement.setAttribute('data-update-required','');
      if(running){running=false;suspendApp();}
      const note=document.querySelector('#updateNotice');
      let lang='de';
      try{lang=i18n.valid(localStorage.getItem('dctmd-system-language-v1'));}catch{}
      note.lang=lang;
      note.dir=lang==='ar'?'rtl':'ltr';
      note.textContent=i18n.text('Es wird ein Update benötigt.',lang);
      note.focus();
    }else if(!expired&&!running){
      locked=false;
      document.documentElement.removeAttribute('data-update-required');
      running=true;
      startApp();
    }
    updateFooter();
    // Bound timers even when the app is left open longer than 30 days.
    timer=setTimeout(check,expired?60000:Math.min(lifetime-age,12*60*60*1000));
  }
  async function check(){
    reconcile();
    if(wrongSite||checking||document.hidden)return;
    checking=true;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetch(source,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
        redirect:'error',signal:controller.signal});
      if(response.status!==200||response.url!==source||response.redirected)return;
      const html=await response.text();
      if(!/<title>\s*DCTMD\s*<\/title>/i.test(html)||!html.includes('manifest.webmanifest'))return;
      if(checkAddress())save(Date.now(),true);
    }catch{
      // Offline, timeout or redirected request. Preserve the previous time.
    }finally{
      checking=false;
      clearTimeout(timeout);
      reconcile();
    }
  }
  function start(boot,suspend){
    if(!checkAddress())return;
    startApp=boot;suspendApp=suspend;
    record=read();
    if(!record)save(Date.now(),false);
    window.addEventListener('online',check);
    window.addEventListener('focus',check);
    window.addEventListener('popstate',checkAddress);
    window.addEventListener('pageshow',event=>{if(event.persisted)check();});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
    window.addEventListener('storage',event=>{
      if(event.key!==key&&event.key!==null)return;
      record=read()||{since:0,confirmed:false};
      reconcile();
    });
    check();
  }
  return {start,updateFooter,blockInstallation,get locked(){return !checkAddress()||locked;}};
})();

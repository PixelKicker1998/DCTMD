(() => {
  const root='https://pixelkicker1998.github.io/DCTMD/';
  const page=location.origin+location.pathname;
  if(window.top!==window||![root,root+'index.html'].includes(page)||
     document.querySelector('link[rel="manifest"]')?.href!==root+'manifest.webmanifest'){
    versionCheck.blockInstallation();
    window.addEventListener('beforeinstallprompt',event=>event.preventDefault());
    return;
  }
  function status(text){window.DCTMDOfflineStatus=text;const label=document.querySelector('#offlineStatus');if(label)label.textContent=text;}
  function checkOffline(worker){
    if(!worker){status('Offline noch nicht einsatzbereit');return;}
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();status('Offline-Verfügbarkeit noch nicht bestätigt');},5000);
    channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();status(event.data.ready?'Offline einsatzbereit':'Offline-Dateien noch nicht vollständig geladen');};
    worker.postMessage({type:'CHECK_OFFLINE'},[channel.port2]);
  }
  status('Offline-Verfügbarkeit wird geprüft …');
  if('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register(root+'sw.js',{scope:root,updateViaCache:'none'}).then(async()=>{
      const registration=await navigator.serviceWorker.ready;
      const worker=registration.active;
      if(registration.scope!==root||worker?.scriptURL!==root+'sw.js'){
        versionCheck.blockInstallation();
        return;
      }
      checkOffline(worker);
    }).catch(() => {
      status('Offline-Einrichtung fehlgeschlagen');
      const toast=document.querySelector('#toast');toast.textContent='Offline-Bereitstellung fehlgeschlagen. Bitte die App erneut öffnen.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),6000);
    });
    navigator.serviceWorker.addEventListener('controllerchange',()=>checkOffline(navigator.serviceWorker.controller));
    window.addEventListener('offline',()=>checkOffline(navigator.serviceWorker.controller));
    window.addEventListener('online',()=>checkOffline(navigator.serviceWorker.controller));
  }else status('Offline-Installation benötigt HTTPS und Service Worker');
  let installPrompt;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
  document.addEventListener('click',async event=>{
    if(!event.target.closest('[data-action="install-app"]'))return;
    if(installPrompt){await installPrompt.prompt();installPrompt=null;return;}
    const toast=document.querySelector('#toast');
    toast.textContent=location.protocol!=='https:'?'Für die Installation bitte die HTTPS-Adresse der App auf GitHub Pages öffnen.':'Im Browsermenü „App installieren“ oder in Safari „Teilen → Zum Home-Bildschirm“ wählen.';
    toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),6000);
  });
})();

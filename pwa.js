(() => {
  if('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register(new URL('./sw.js',document.baseURI),{scope:'./',updateViaCache:'none'}).catch(() => {
      const toast=document.querySelector('#toast');toast.textContent='Offline-Bereitstellung fehlgeschlagen. Bitte die App erneut öffnen.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),6000);
    });
  }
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

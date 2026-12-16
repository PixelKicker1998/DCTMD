// German remains the source language for form definitions, scoring and storage.
// Only translate presentation text, never field values or user-supplied content.
const i18n=(()=>{
  const names={de:'Deutsch',en:'English',es:'Español',fr:'Français',uk:'Українська',ar:'العربية'};
  const valid=id=>typeof id==='string'&&Object.hasOwn(names,id)?id:'de';
  const columns=Object.keys(names).slice(1);
  const originals=new WeakMap();
  let active='de';
  function text(input,language=active){
    if(language==='de'||!input)return input;
    const column=columns.indexOf(language);
    const lookup=s=>Object.hasOwn(translations,s)?translations[s][column]:null;
    function phrase(s){
      if(!s)return '';
      const direct=lookup(s);
      if(direct)return direct;
      const clean=s.trim();
      if(clean!==s)return clean?s.replace(clean,()=>phrase(clean)):s;
      if(s.includes('·'))return s.split('·').map(phrase).join('·');
      const prefix=s.match(/^((?:\d+[a-d]?|[A-C])\.\s+)(.+)$/);
      if(prefix)return prefix[1]+phrase(prefix[2]);
      const range=s.match(/^Bitte einen Wert von (.+) bis (.+) eingeben\.$/);
      if(range)return lookup('Bitte einen Wert von {0} bis {1} eingeben.').replace('{0}',range[1]).replace('{1}',range[2]);
      const sign=s.match(/^Vorzeichen für (.+) wechseln$/);
      if(sign)return lookup('Vorzeichen für {0} wechseln').replace('{0}',phrase(sign[1]));
      const subscale=s.match(/^Kauen (.+), Mobilität (.+), Kommunikation (.+)\. Mittelwerte in Klammern\.$/)||
        s.match(/^Hilflosigkeit (.+), Selbstwirksamkeit (.+) \(Rohwerte\)\. PHQ-4 aus PHQ-9 und GAD-7\.$/);
      if(subscale){
        const template=subscale.length===4?'Kauen {0}, Mobilität {1}, Kommunikation {2}. Mittelwerte in Klammern.':
          'Hilflosigkeit {0}, Selbstwirksamkeit {1} (Rohwerte). PHQ-4 aus PHQ-9 und GAD-7.';
        return lookup(template).replace(/\{(\d)\}/g,(_,n)=>subscale[1+Number(n)]);
      }
      const header=s.match(/^(Geboren am|Aufnahme am|Geboren|Untersuchung|Aufnahme|Angaben in|Grad)(:?\s+)(.+)$/);
      if(header)return phrase(header[1])+header[2]+phrase(header[3]);
      const suffix=s.match(/^(.+?)(\s+›|\s+\(\d+\))$/);
      if(suffix)return phrase(suffix[1])+suffix[2];
      const count=s.match(/^(\d+\s+)(.+)$/);
      if(count)return count[1]+phrase(count[2]);
      for(const sep of ['; ', ', ',' / ','. ']){
        if(!s.includes(sep))continue;
        const items=s.split(sep);
        if(sep==='. ')return items.map((item,i)=>phrase(item+(i<items.length-1?'.':''))).join(' ');
        return items.map(phrase).join(sep);
      }
      return s;
    }
    return phrase(input);
  }
  function localize(root,language=active){
    if(!root?.nodeType)return;
    function update(node){
      const current=node.nodeValue,prior=originals.get(node);
      const source=prior?.display===current?prior.source:current;
      if(!source?.trim())return;
      const display=text(source,language);
      if(current!==display)node.nodeValue=display;
      if(display!==source)originals.set(node,{source,display});
      else originals.delete(node);
    }
    function visit(node){
      if(node.nodeType===3){update(node);return;}
      if(node.nodeType!==1||node.matches('script,style,option,[translate="no"]'))return;
      for(const name of ['aria-label','alt','data-label']){
        const attr=node.getAttributeNode(name);
        if(attr)update(attr);
      }
      for(const child of node.childNodes)visit(child);
    }
    visit(root);
  }
  function render(language,system){
    active=valid(language);
    if(!document.documentElement)return;
    const setLanguage=(el,id)=>{el.lang=id;el.dir=id==='ar'?'rtl':'ltr';};
    setLanguage(document.documentElement,active);
    for(const node of document.body.children){
      const id=node.matches('dialog:not(#workflow)')?system:active;
      if(node.matches('dialog'))setLanguage(node,id);
      localize(node,id);
    }
  }
  // Errors, download status, live suggestions and connectivity change between renders.
  if(typeof MutationObserver!=='undefined'){
    const observer=new MutationObserver(records=>{
      for(const {target,addedNodes} of records){
        if(target.closest('[translate="no"]'))continue;
        const lang=target.closest('dialog')?.lang||active;
        if(lang!=='de')for(const node of addedNodes)localize(node,lang);
      }
    });
    for(const node of document.querySelectorAll('dialog,#toast,#app,.bottom-nav')){
      observer.observe(node,{childList:true,subtree:true});
    }
  }
  return {names,valid,text,render,localize};
})();

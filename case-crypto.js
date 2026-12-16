// Das portable Dateiformat verwendet den eingegebenen Code und einen eigenen
// Salt je Export. Der lokale Prüfwert ist kein Entschlüsselungsschlüssel.
const caseFileCrypto=(()=>{
  const fields=['firstname','surname','birthdate'];
  const encode=text=>new TextEncoder().encode(text);
  const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
  const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
  function unhex(text,size){
    if(typeof text!=='string'||text.length!==size*2||!/^[a-f0-9]+$/.test(text))throw Error('Dateiformat');
    return Uint8Array.from(text.match(/../g),v=>parseInt(v,16));
  }
  async function key(code,salt){
    const material=await crypto.subtle.importKey('raw',encode(code),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,hash:'SHA-256',iterations:600000},material,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  // Bindet die Identität an Antworten, Zeichnung und Fallstatus. Die Reihenfolge
  // von JSON-Objektschlüsseln und die Einrückung dürfen sich ändern.
  function params(iv,data){
    const sorted=JSON.stringify(data,(_,value)=>value&&typeof value==='object'&&!Array.isArray(value)
      ?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value);
    return {name:'AES-GCM',iv,additionalData:encode(sorted),tagLength:128};
  }
  async function seal(state,code){
    const values={...state.values},identity={};
    for(const field of fields){
      if(Object.hasOwn(values,field))identity[field]=values[field];
      delete values[field];
    }
    const data={...state,values,version:4,exportedAt:new Date().toISOString()};
    const salt=bytes(16),iv=bytes(12);
    const encrypted=await crypto.subtle.encrypt(params(iv,data),await key(code,salt),encode(JSON.stringify(identity)));
    return {...data,identity:{salt:hex(salt),iv:hex(iv),ciphertext:hex(encrypted)}};
  }
  async function open(file,code){
    if(file?.version!==4){
      if(file&&Object.hasOwn(file,'identity'))throw Error('Dateiformat');
      return file;
    }
    const {identity,...data}=file;
    if(!identity||fields.some(field=>Object.hasOwn(data.values,field)))throw Error('Dateiformat');
    const {salt,iv,ciphertext}=identity;
    const decrypted=await crypto.subtle.decrypt(params(unhex(iv,12),data),await key(code,unhex(salt,16)),
      unhex(ciphertext,ciphertext.length/2));
    const personal=JSON.parse(new TextDecoder().decode(decrypted));
    if(Object.keys(personal).some(k=>!fields.includes(k)||typeof personal[k]!=='string'))throw Error('Stammdaten');
    return {...data,version:3,values:{...data.values,...personal}};
  }
  function filename({firstname='',surname=''}){
    const initial=name=>name.normalize('NFC').match(/\p{L}\p{M}*/u)?.[0]||'';
    const initials=(initial(firstname)+initial(surname)).toUpperCase();
    return (initials||'Fall')+'.dctmd';
  }
  // Timelines contain free-text events and may include legacy plaintext cases.
  // Encrypt the complete payload, authenticating the format identifier and version.
  const timelineHeader={type:'dctimeline',version:1};
  function base64(buffer){
    const data=new Uint8Array(buffer),parts=[];
    for(let i=0;i<data.length;i+=24576)parts.push(btoa(String.fromCharCode(...data.subarray(i,i+24576))));
    return parts.join('');
  }
  async function sealTimeline({cases,events},code){
    const salt=bytes(16),iv=bytes(12);
    const payload=encode(JSON.stringify({cases,events}));
    const ciphertext=await crypto.subtle.encrypt(params(iv,timelineHeader),await key(code,salt),payload);
    return {...timelineHeader,salt:hex(salt),iv:hex(iv),ciphertext:base64(ciphertext)};
  }
  async function openTimeline(file,code){
    if(file?.type!==timelineHeader.type||file.version!==timelineHeader.version||
      typeof file.ciphertext!=='string')throw Error('Timeline');
    const iv=unhex(file.iv,12),salt=unhex(file.salt,16);
    const binary=atob(file.ciphertext),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const plain=await crypto.subtle.decrypt(params(iv,timelineHeader),await key(code,salt),bytes);
    return JSON.parse(new TextDecoder().decode(plain));
  }
  return {seal,open,filename,sealTimeline,openTimeline};
})();

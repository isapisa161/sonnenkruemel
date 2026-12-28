// Speicher auf diesem Gerät. Bietet der App dieselben Funktionen wie der Online-Speicher, legt aber alles in IndexedDB ab.
self.STIRNBAND=true;
(()=>{
const oeffnen=new Promise((ok,no)=>{const r=indexedDB.open("sonnenkruemel",1);r.onupgradeneeded=()=>{r.result.createObjectStore("daten");r.result.createObjectStore("bilder")};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tu=async(laden,art,f)=>{const db=await oeffnen;return new Promise((ok,no)=>{const t=db.transaction(laden,art),r=f(t.objectStore(laden));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})};
const alles=async laden=>{const db=await oeffnen;return new Promise((ok,no)=>{const m=new Map,r=db.transaction(laden).objectStore(laden).openCursor();r.onsuccess=()=>{const c=r.result;if(c){m.set(c.key,c.value);c.continue()}else ok(m)};r.onerror=()=>no(r.error)})};
const D=new Map,url=new Map,hoerer=[];
const fertig=(async()=>{for(const[k,v]of await alles("daten"))D.set(k,v);for(const[k,v]of await alles("bilder"))url.set(k,URL.createObjectURL(new Blob([v.b],{type:v.t})));navigator.storage?.persist?.().catch(()=>{})})();
const neu=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const melden=p=>hoerer.forEach(h=>h.p===p&&h.f(bild(h)));
function bild({p,o,ab,n}){
  let d=[...D].filter(([k])=>k.startsWith(p+"/")&&!k.slice(p.length+1).includes("/")).map(([k,v])=>({id:k.slice(p.length+1),exists:true,data:()=>({...v})}));
  if(o)d.sort((a,b)=>{const x=String(a.data()[o]??""),y=String(b.data()[o]??"");return(x<y?-1:x>y?1:0)*(ab?-1:1)});
  return{docs:n?d.slice(0,n):d,metadata:{fromCache:false}};
}
const sammlung=(p,q={})=>({
  orderBy:(o,r)=>sammlung(p,{...q,o,ab:r==="desc"}),limit:n=>sammlung(p,{...q,n}),
  onSnapshot(f,fehler){const h={p,f,...q};fertig.then(()=>{hoerer.push(h);f(bild(h))}).catch(e=>fehler?.(e));return()=>hoerer.splice(hoerer.indexOf(h),1)},
  doc:i=>({async set(v){await fertig;await tu("daten","readwrite",s=>s.put(v,p+"/"+i));D.set(p+"/"+i,v);melden(p)},async delete(){await fertig;await tu("daten","readwrite",s=>s.delete(p+"/"+i));D.delete(p+"/"+i);melden(p)}}),
  async add(v){const id=neu();await this.doc(id).set(v);return{id}}
});
async function bildLegen(id,b){await fertig;const v={b:await b.arrayBuffer(),t:b.type};await tu("bilder","readwrite",s=>s.put(v,id));if(url.has(id))URL.revokeObjectURL(url.get(id));url.set(id,URL.createObjectURL(b))}
self.geraet={bild:a=>url.get(a)||"",bildLegen};
async function save({filename,data}){
  const f=new File([data],filename,{type:data.type});
  if(matchMedia("(pointer:coarse)").matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return{status:"saved"}}catch(e){if(e.name==="AbortError")throw e}}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:"saved"};
}
// Ansagen mit der Stimme des Geräts
const S=self.speechSynthesis,stimme=S&&{
  speak:(t,o={})=>new Promise((ok,no)=>{S.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="de-DE";u.rate=o.rate||1;const v=S.getVoices().find(v=>v.lang.startsWith("de"));if(v)u.voice=v;u.onend=ok;u.onerror=()=>no({code:"stopped"});S.speak(u)}),
  stop:async()=>S.cancel(),pause:async()=>S.pause(),resume:async()=>S.resume()};
const kann={db:{collection:sammlung},user:{id:async()=>"ich"},downloads:{save},tts:stimme,
  assets:{async upload(b){const id=neu();await bildLegen(id,b);return{id}},async delete(id){await tu("bilder","readwrite",s=>s.delete(id));URL.revokeObjectURL(url.get(id));url.delete(id)}}};
self.claude={use:async n=>kann[n]||null};
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
// Im Browser geöffnet: erst installieren, denn die App auf dem Home-Bildschirm hat einen eigenen Speicher
const drin=navigator.standalone||matchMedia("(display-mode:standalone)").matches;
let frage;addEventListener("beforeinstallprompt",e=>{e.preventDefault();frage=e;const b=document.getElementById("holen");if(b)b.hidden=false});
if(!drin)addEventListener("DOMContentLoaded",()=>{
  const apfel=/iPhone|iPad|Mac/.test(navigator.userAgent),d=document.createElement("dialog");d.id="einzug";
  d.innerHTML=`<div><img src="symbole/192.png" width="96" height="96" alt=""><h2>Hol mich auf deinen Home-Bildschirm</h2><ol>${apfel?"<li>Öffne diese Seite in Safari.</li><li>Tippe auf Teilen, das Quadrat mit dem Pfeil nach oben. Es kann hinter den drei Punkten stecken.</li><li>Wähle „Zum Home-Bildschirm“ und lass „Als Web-App öffnen“ an.</li><li>Tippe auf „Hinzufügen“ und öffne ab dann nur noch das Symbol.</li>":"<li>Tippe im Browser oben auf die drei Punkte.</li><li>Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.</li><li>Öffne ab dann nur noch das Symbol.</li>"}</ol><p class="note">Schreib am besten erst dort los. Was du hier im Browser einträgst, landet eventuell nicht in der App.</p><div class="acts"><button class="pill main" id="holen" hidden>Jetzt installieren</button><button class="pill" id="umsehen">Nur umsehen</button></div></div>`;
  document.body.append(d);document.getElementById("holen").hidden=!frage;document.getElementById("holen").onclick=()=>{frage?.prompt();d.close()};document.getElementById("umsehen").onclick=()=>d.close();d.showModal();
});
})();

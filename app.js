{
const $=i=>document.getElementById(i);
const pad=n=>String(n).padStart(2,"0");
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const toDate=k=>{const[y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
const tagNr=k=>{const[y,m,d]=k.split("-").map(Number);return Date.UTC(y,m-1,d)/864e5};
const lang=(k,o={weekday:"long",day:"numeric",month:"long"})=>toDate(k).toLocaleDateString("de-DE",o);
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const frage=k=>FESTTAGE[k.slice(5)]||FRAGEN[tagNr(k)%FRAGEN.length];

let heute=key(new Date()),view="heute",filter="alle",tiefe=0;
let E={},herzen=new Set,bilder=[],bereit=false,herzBereit=false;
let cYoga;
let gedanken=[],cGed,cKoffer,meinSatz="";
let cWeg,weg=new Set(ls.get("weg")||[]);
let zettel=[],glasDa=false,cGlas;
let col,cHerz,cBild,assets,downloads;
let ed,stage,offen;

/* ---------- Navigation ---------- */
const VIEWS={heute:["Heute",'<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>'],sprueche:["Sprüche",'<path fill="currentColor" d="M12 20C-2 11 5 1 12 8c7-7 14 3 0 12Z"/>'],glas:["Glücksglas",'<path d="M7 7q0 2-1.500 3.500T4 14v4q0 3 3 3h10q3 0 3-3v-4q0-2-1.500-3.500T17 7M6 4h12"/><path fill="currentColor" stroke="none" d="M12 18c-6-4-3-7 0-4 3-3 6 0 0 4Z"/>'],garten:["Garten",'<path d="M12 21v-8"/><g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="3"/><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="9.500" cy="12" r="3"/><circle cx="14.500" cy="12" r="3"/></g>']};
$("nav").innerHTML=Object.entries(VIEWS).map(([k,[n,i]])=>`<button data-v="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">${i}</svg>${n}</button>`).join("");
function show(v){
  view=VIEWS[v]?v:"heute";
  for(const k in VIEWS)$(k).hidden=k!==view;
  document.querySelectorAll("#nav button").forEach(b=>b.dataset.v===view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  $("main").scrollTop=0;
  if(view==="sprueche")wand();if(view==="garten")garten();if(view==="glas")glasMalen();
}
const go=v=>{show(v);try{history.replaceState(null,"","#"+v)}catch{}};
$("nav").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.v==="heute"&&view==="heute"&&ed.d!==heute)tag(heute);go(b.dataset.v)};
addEventListener("hashchange",()=>show(location.hash.slice(1)));

$("d1").innerHTML=RANKE;$("d2").innerHTML=`<g transform="rotate(180 55 45)">${RANKE}</g>`;$("d3").innerHTML=TIERBILD.igel;
/* ---------- Spruchbilder. Schlüssel: n<Nummer> oder b<Dokument> ---------- */
const bildUrl=a=>window.geraet?.bild(a)??"/_blob/"+encodeURIComponent(a);
const eigen=k=>bilder.find(b=>"b"+b.id===k);
const text=k=>k[0]==="n"?KARTEN[+k.slice(1)]:"Dein eigenes Spruchbild";
function malen(el,k,faul){
  const d=document.createElement("div"),i=new Image,b=eigen(k);
  d.className="pic";i.alt=text(k);if(faul)i.loading="lazy";
  // Auf der Startseite passt sich der Rahmen der Form des Bildes an
  if(el.id==="daypic"){el.style.aspectRatio=k[0]==="n"?.8:"";i.onload=()=>{if(k===stage)el.style.aspectRatio=Math.max(.66,Math.min(1.3,i.naturalWidth/i.naturalHeight))}}
  if(k[0]==="n")i.src=`karten/n${+k.slice(1)}.jpg`;else if(b)i.src=bildUrl(b.a);
  d.append(i);el.replaceChildren(d);
}
const karten=()=>KARTEN.map((_,i)=>"n"+i).filter(k=>!weg.has(k));
let nurMeine=!!ls.get("nur-meine");
const gemalt=()=>nurMeine&&bilder.length?[]:karten();
// Zwei von drei Tagen zeigt die Startseite ein eigenes Bild
const tagesbild=k=>{const n=tagNr(k),g=gemalt(),r=n/3|0,x=n%3;if(!g.length&&!bilder.length)return "";return bilder.length&&(!g.length||x)?"b"+bilder[(g.length?r*2+x-1:n)%bilder.length].id:g[(bilder.length?r:n)%g.length]};
let selbstGewaehlt=false;
function buehne(k){stage=k;$("next").hidden=$("love").hidden=!k;
  if(!k){const p=document.createElement("p");p.className="leer";p.textContent="Hier ist Platz für dein Lieblingsbild. Füge unter „Sprüche“ eines hinzu.";$("daypic").style.aspectRatio=1.3;$("daypic").replaceChildren(p)}else malen($("daypic"),k);herzKnopf()}
function herzKnopf(){const v=herzen.has(stage);$("love").innerHTML=HERZ(v);$("love").setAttribute("aria-label",v?"Aus Lieblingen entfernen":"Zu Lieblingen");if(offen)$("dlove").textContent=herzen.has(offen)?"Kein Liebling mehr":"Zu Lieblingen"}
$("next").onclick=()=>{const alle=gemalt().concat(bilder.map(b=>"b"+b.id)).filter(k=>k!==stage);if(!alle.length)return;selbstGewaehlt=true;buehne(alle[Math.random()*alle.length|0])};
async function lieben(k){
  if(!cHerz)return melde("Lieblinge können hier gerade nicht gespeichert werden.");
  const an=!herzen.has(k);an?herzen.add(k):herzen.delete(k);herzKnopf();if(view==="sprueche")wand();
  try{an?await cHerz.doc(k).set({at:new Date().toISOString()}):await cHerz.doc(k).delete()}
  catch{an?herzen.delete(k):herzen.add(k);herzKnopf();if(view==="sprueche")wand();melde("Das Herzchen konnte nicht gespeichert werden. Versuch es gleich nochmal.")}
}
$("love").onclick=()=>lieben(stage);
function melde(t){const el=view==="sprueche"?$("upstate"):$("state");el.hidden=false;el.textContent=t}

function wand(){
  document.querySelectorAll("#filter [data-f]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.f===filter));
  let ks=bilder.map(b=>"b"+b.id).reverse();
  if(filter!=="eigen")ks=ks.concat(filter==="herz"?karten():gemalt());
  if(filter==="herz")ks=ks.filter(k=>herzen.has(k));
  const w=$("wall");$("holen").hidden=!weg.size||filter!=="alle"||nurMeine;$("holen").textContent=weg.size===1?"Eine gelöschte Karte zurückholen":`${weg.size} gelöschte Karten zurückholen`;
  if(!ks.length){w.innerHTML=`<div class="empty"><p>${filter==="herz"?"Noch keine Lieblinge. Tippe bei einem Bild auf das Herz, dann wohnt es ab jetzt hier.":"Hier ist Platz für deine Pinterest-Funde. Speichere ein Bild auf dem Handy und füge es über „Bild hinzufügen“ ein. Es taucht dann auch auf deiner Startseite auf."}</p></div>`;return}
  w.replaceChildren(...ks.map(k=>{const b=document.createElement("button");b.setAttribute("aria-label",text(k));malen(b,k,true);if(herzen.has(k))b.insertAdjacentHTML("beforeend",`<span class="h">${HERZ(1)}</span>`);b.onclick=()=>gross(k);return b}));
}
$("nur").checked=nurMeine;
$("nur").onchange=()=>{nurMeine=$("nur").checked;ls.set("nur-meine",nurMeine);wand();const k=tagesbild(ed.d);if(k!==stage){selbstGewaehlt=false;buehne(k)}};
$("filter").onclick=e=>{const f=e.target.dataset.f;if(f){filter=f;wand()}};
function gross(k){offen=k;malen($("big"),k);$("ddel").textContent="Bild löschen";herzKnopf();$("dlg").showModal()}
$("dlove").onclick=()=>lieben(offen);
$("dclose").onclick=()=>$("dlg").close();
$("dlg").onclose=()=>offen=null;
$("dlg").onclick=e=>{if(e.target===$("dlg"))$("dlg").close()};
$("ddel").onclick=async()=>{
  if($("ddel").textContent!=="Wirklich löschen?"){$("ddel").textContent="Wirklich löschen?";return}
  if(offen[0]==="n"){const k=offen;$("dlg").close();
    if(!cWeg)return melde("Löschen geht erst, wenn die App fertig geladen hat.");
    try{await cWeg.doc(k).set({at:new Date().toISOString()});melde("Die Karte ist gelöscht.")}catch{melde("Das Löschen hat nicht geklappt. Versuch es gleich nochmal.")}
    return}
  const b=eigen(offen),k=offen;if(!b)return;$("dlg").close();
  try{await cBild.doc(b.id).delete();if(herzen.has(k))await cHerz.doc(k).delete();await assets?.delete(b.a)}catch{melde("Das Löschen hat nicht ganz geklappt. Versuch es gleich nochmal.")}
};
$("holen").onclick=async()=>{
  $("holen").disabled=true;
  try{for(const k of[...weg])await cWeg.doc(k).delete();melde("Alle Karten sind wieder da.")}catch{melde("Das Zurückholen hat nicht ganz geklappt. Versuch es gleich nochmal.")}
  $("holen").disabled=false;
};
$("add").onclick=()=>assets&&cBild?$("file").click():melde("Bilder hinzufügen geht nur, wenn du in Claude angemeldet bist und die App fertig geladen hat.");
async function kleiner(f){
  if(f.type==="image/gif")return f;
  const u=URL.createObjectURL(f);
  try{const i=new Image;i.src=u;await i.decode();const s=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");
    c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
    return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error()),"image/jpeg",.88));
  }finally{URL.revokeObjectURL(u)}
}
$("file").onchange=async e=>{
  const fs=[...e.target.files];e.target.value="";let gut=0;
  for(const f of fs){melde(`Bild ${gut+1} von ${fs.length} zieht ein …`);
    try{const r=await assets.upload(await kleiner(f));await cBild.add({a:r.id,at:new Date().toISOString()});gut++}
    catch(x){melde(x?.code==="quota_or_state"?"Der Bilderspeicher ist voll. Lösche ein paar alte Bilder.":"Ein Bild konnte nicht hinzugefügt werden. Nimm am besten ein JPG oder PNG.");return}}
  if(gut){filter="eigen";melde(gut===1?"Dein Bild ist eingezogen.":`${gut} Bilder sind eingezogen.`);wand()}
};

/* ---------- Tagebuch ---------- */
$("moods").insertAdjacentHTML("beforeend",Object.entries(STIMMUNG).map(([k,n])=>`<button type="button" data-m="${k}">${blume(k)}${n}</button>`).join(""));
function tag(k){
  const e=ls.get("entwurf-"+k)||E[k];
  ed={d:k,q:e?.q||frage(k),t:e?.t||"",m:e?.m||null,neu:!!ls.get("entwurf-"+k)};
  $("text").value=ed.t;zeigen();
  $("state").textContent=ed.t&&!ed.neu?"Gespeichert in deinem Garten.":"";
  $("back").hidden=k===heute;
  const h=new Date().getHours();
  $("greet").textContent=k!==heute?"Damals":h<5?"Noch wach?":h<11?"Guten Morgen":h<18?"Hallo du":"Guten Abend";
  $("date").textContent=lang(k);
  selbstGewaehlt=false;buehne(tagesbild(k));
}
function zeigen(){
  $("ask").textContent=ed.q;const satz=SAETZE.includes(ed.q);$("other").hidden=$("satz").hidden=!!ed.t.trim();
  $("other").textContent=satz?"Doch lieber eine Frage":"Lieber eine andere Frage";$("satz").textContent=satz?"Anderer Satzanfang":"Heute nur ein Satz";
  $("text").placeholder=satz?"Beende einfach den Satz. Mehr braucht es heute nicht.":"Schreib einfach drauflos …";
  document.querySelectorAll("#moods button").forEach(b=>b.setAttribute("aria-pressed",gefuehle(ed.m).includes(b.dataset.m)));
}
let timer,laeuft=false;const warte=new Map;
function geaendert(sofort){
  ed.neu=true;const x={d:ed.d,q:ed.q,t:ed.t,m:ed.m,at:new Date().toISOString()};
  ls.set("entwurf-"+ed.d,x);warte.set(ed.d,x);zeigen();
  $("state").textContent="Wird gespeichert …";clearTimeout(timer);timer=setTimeout(sichern,sofort?0:900);
}
async function sichern(){
  clearTimeout(timer);
  if(laeuft||!warte.size)return;
  if(!col||!bereit){$("state").textContent=keinSpeicher||"Noch nicht verbunden. Dein Text wartet solange hier.";return}
  laeuft=true;
  while(warte.size){
    const[k,x]=warte.entries().next().value;warte.delete(k);
    try{
      if(!x.t.trim()&&!x.m){if(E[k])await col.doc(k).delete()}else await col.doc(k).set(x);
      if(!warte.has(k)){ls.del("entwurf-"+k);if(ed.d===k){ed.neu=false;$("state").textContent=x.t.trim()||x.m?"Gespeichert in deinem Garten.":""}}
    }catch(e){
      if(!warte.has(k))warte.set(k,x);
      $("state").textContent=e?.code==="quota_exceeded"?"Der Speicher ist voll. Sichere dein Tagebuch als Textdatei.":"Noch nicht gespeichert. Ich versuche es gleich nochmal.";
      timer=setTimeout(sichern,15000);break;
    }
  }
  laeuft=false;
}
$("text").oninput=()=>{ed.t=$("text").value;geaendert()};
$("text").onblur=()=>sichern();
$("moods").onclick=e=>{const b=e.target.closest("button");if(!b)return;const g=gefuehle(ed.m),k=b.dataset.m,i=g.indexOf(k);
  if(i<0&&g.length===3){$("state").textContent="Drei Blumen passen in deinen Strauß. Tippe eine an, um sie herauszunehmen.";return}
  i<0?g.push(k):g.splice(i,1);ed.m=g.join(",")||null;const s=b.firstElementChild;s.classList.remove("pop");void s.getBoundingClientRect();s.classList.add("pop");geaendert(true)};
const neueFrage=l=>{let q;do q=l[Math.random()*l.length|0];while(q===ed.q);ed.q=q;ed.m?geaendert(true):zeigen()};
$("other").onclick=()=>neueFrage(FRAGEN);$("satz").onclick=()=>{neueFrage(SAETZE);$("text").focus({preventScroll:true})};
$("back").onclick=()=>tag(heute);
addEventListener("online",sichern);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){pause(true);return sichern()}
  const n=key(new Date);if(n!==heute){const war=ed.d===heute;heute=n;if(war)tag(heute);else $("back").hidden=false;parkenMalen();}
  if(view==="garten")garten();
});

/* ---------- Garten ---------- */
// Tiere laufen hinter den Blumen hin und her: [Zeichnung, Sekunden je Runde, Breite]
const TIERE=[["schnecke",96,40],["igel",44,46],["schnecke2",118,36],["igel2",52,42],["schnecke",104,32]];
const GRAS=[[6,48,83],[20,62,91],[34,74,3]];
// Der Startpunkt hängt an der Uhrzeit, damit beim Neuzeichnen niemand springt
const laeufer=(k,s,w,n=1)=>`<div class="lauf ${k.startsWith("igel")?"igel":""}" style="--s:${s}s;--w:${w*(n>1?2.1:1)}px;--p:${(s*7)%60}%;animation-delay:-${(Date.now()/1000+s*3)%s}s"><div style="animation-delay:-${(Date.now()/1000+s*3)%s}s">${n>1?`<i style="width:24%">${tierBild("igel2")}</i><i style="width:26%">${tierBild(k)}</i>`:""}<i style="width:${n>1?48:100}%">${tierBild(k)}</i></div></div>`;
const jahreszeit=m=>["winter","winter","fruehling","fruehling","fruehling","sommer","sommer","sommer","herbst","herbst","herbst","winter"][m-1];
const HELL={winter:[8,17],fruehling:[6,20],sommer:[5,22],herbst:[7,19]};
const monatPlus=(k,n)=>{const[y,m]=k.split("-").map(Number);return key(new Date(y,m-1+n,1)).slice(0,7)};
// Der Garten wächst immer weiter: neuester Monat oben, alle älteren bleiben darunter stehen
let bild="";
function garten(){
  const jetzt=heute.slice(0,7),z=jahreszeit(+jetzt.slice(5)),h=new Date().getHours(),nacht=h<HELL[z][0]||h>=HELL[z][1];
  if(bild!==z+nacht){bild=z+nacht;$("kulisse").innerHTML=kulisse(z,nacht);$("luft").innerHTML=luftig(z,nacht);$("plot").classList.toggle("nacht",nacht)}
  const alle=Object.keys(E).sort(),n=alle.length;let erst=n?alle[0].slice(0,7):jetzt;if(erst>jetzt)erst=jetzt;
  const zeige=[];for(let m=jetzt;m>=erst&&zeige.length<12;m=monatPlus(m,-1))zeige.push(m);
  for(let i=0;i<tiefe;i++)zeige.push(monatPlus(zeige[zeige.length-1],-1));
  let boden=wieseFarbe(z,nacht),reihe=0,html="";
  for(const mon of zeige){
    const[y,m]=mon.split("-").map(Number),tage=new Date(y,m,0).getDate(),vor=(new Date(y,m-1,1).getDay()+6)%7,mz=jahreszeit(m),fs=ZEITEN[mz][nacht?"nacht":"tag"],c=[];
    for(let i=0;i<vor;i++)c.push("<span></span>");
    for(let d=1;d<=tage;d++){const k=`${mon}-${pad(d)}`,e=E[k],alt=Math.min(1,Math.max(0,tagNr(heute)-tagNr(k))/7);
      c.push(`<button data-d="${k}" class="${k===heute?"t":""}" ${k>heute?"disabled":""} aria-label="${lang(k)}${e?", Eintrag öffnen":""}${bewegt[k]?`, ${bewegt[k]} Minuten bewegt`:""}">${e?blume(e.m).replace("<svg",`<svg style="transform:scale(${(.66+.34*alt).toFixed(2)})"`):""}${bewegt[k]?FALTER:""}<span>${d}</span></button>`)}
    while(c.length%7)c.push("<span></span>");
    html+=`<section class="monat ${mz}" style="contain-intrinsic-size:auto ${70+c.length/7*84}px"><h2 style="background:${boden}"><span>${new Date(y,m-1,1).toLocaleDateString("de-DE",{month:"long",year:"numeric"})}</span></h2>`;
    for(let i=0;i<c.length;i+=7,reihe++){const f=fs[(i/7)%fs.length];
      html+=`<div class="bed" style="--c:${f};--v:${boden}">${GRAS[reihe%3].map(gras).join("")}${laeufer(...TIERE[reihe%5])}${c.slice(i,i+7).join("")}</div>`;boden=f}
    html+="</section>";
  }
  $("beds").innerHTML=html;
  $("vorn").style.background=boden;$("vorn").innerHTML=vorgarten(nacht?"#5c2c4c":"#e8787a")+laeufer("igel",60,56,3);
  $("count").textContent=n?`${n} ${n===1?"Pflanze ist":"Pflanzen sind"} hier schon gewachsen`:"Noch ganz frische Erde. Tippe auf einen Tag und pflanz etwas.";
  liste();
}
$("frueher").onclick=()=>{tiefe++;garten()};
function liste(){
  const s=$("find").value.trim().toLowerCase(),alle=Object.keys(E).sort().reverse(),ks=alle.filter(k=>!s||(E[k].q+" "+E[k].t+" "+gefuehlText(E[k].m)+" "+lang(k)).toLowerCase().includes(s));
  $("export").hidden=!alle.length||!downloads;$("kiste").hidden=!downloads;$("auspacken").hidden=!window.geraet;
  if(!ks.length){const p=document.createElement("p");p.textContent=alle.length?"Dazu habe ich nichts gefunden.":"Sobald du deine erste Frage beantwortest, steht sie hier.";$("list").replaceChildren(p);return}
  $("list").replaceChildren(...ks.map(k=>{
    const e=E[k],b=document.createElement("button"),r=document.createElement("div"),t=document.createElement("b"),d=document.createElement("span"),p=document.createElement("p");
    b.dataset.d=k;b.innerHTML=blume(e.m);d.className="note";d.textContent=lang(k,{day:"numeric",month:"long",year:"numeric"});t.textContent=e.q;p.textContent=e.t;
    r.append(d,t);if(e.t)r.append(p);b.append(r);return b}));
}
$("beds").onclick=$("list").onclick=e=>{const b=e.target.closest("[data-d]");if(b&&!b.disabled){tag(b.dataset.d);go("heute")}};
$("find").oninput=liste;
$("export").onclick=async()=>{
  const t=Object.keys(E).sort().map(k=>`${lang(k,{weekday:"long",day:"numeric",month:"long",year:"numeric"})}${E[k].m?" ("+gefuehlText(E[k].m)+")":""}\n${E[k].q}\n\n${E[k].t}\n`).join("\n----------\n\n")+(zettel.length?"\n==========\nMein Glücksglas\n\n"+zettel.map(z=>`${lang(z.d,{day:"numeric",month:"long",year:"numeric"})}: ${z.t}`).join("\n"):"");
  try{await downloads.save({filename:"sonnenkruemel-tagebuch.txt",data:new Blob([t],{type:"text/plain"})});$("exstate").textContent="Dein Tagebuch ist gesichert."}catch{$("exstate").textContent="Es wurde nichts gesichert."}
};

/* ---------- Glücksglas ---------- */
KNOPFBILD.yoga=`<svg viewBox="110 18 180 240" aria-hidden="true">${maennchen(flach(UEBUNGEN.baum.f[0]),1)}</svg>`;
const FALTER='<svg class="falter" viewBox="0 0 30 24" aria-hidden="true"><g><path d="M15 12Q3-3 2 7t13 6Q4 13 6 20t9-6" fill="#ff8f3c"/><path d="M15 12Q27-3 28 7t-13 6q11 0 9 7t-9-6" fill="#ffc05c"/></g><path d="M15 6v13M15 7l-3-4M15 7l3-4" stroke="#5a1f33" stroke-width="1.800" stroke-linecap="round" fill="none"/></svg>';
$("tiles").innerHTML=[["glas","Glücksmoment ziehen"],["atem","Atempause machen"],["abenteuer","Mini-Abenteuer"],["parken","Gedanken parken"],["koffer","Notfallkoffer"],["yoga","Yoga mit Knubbel"]].map(([k,n])=>`<button data-k="${k}">${KNOPFBILD[k]}${n}</button>`).join("");
$("tiles").onclick=e=>{const k=e.target.closest("button")?.dataset.k;if(k==="glas")ziehen();if(k==="atem")atemAuf();if(k==="abenteuer")abenteuerAuf();if(k==="parken")parkenAuf();if(k==="koffer")kofferAuf();if(k==="yoga")yogaAuf()};
const datum=k=>/^\d{4}-\d\d-\d\d$/.test(k);
let gesehen=new Set,zoffen=null,aendern=null,legtAb=false;
function glasMalen(){
  $("jar").innerHTML=glasBild(zettel.length);
  $("jarcount").textContent=!cGlas||glasDa?(zettel.length?`${zettel.length} ${zettel.length===1?"Glücksmoment wohnt":"Glücksmomente wohnen"} hier`:"Noch leer, aber schon ganz gespannt"):"Deine Zettel werden geholt …";
  $("pull").hidden=!zettel.length;$("alle").hidden=!zettel.length;
  $("notes").replaceChildren(...[...zettel].reverse().map(z=>{const b=document.createElement("button"),d=document.createElement("span"),t=document.createElement("span");d.className="note";d.textContent=lang(z.d,{day:"numeric",month:"long",year:"numeric"});t.className="x";t.textContent=z.t;b.append(d,t);b.onclick=()=>zettelZeigen(z);return b}));
}
function ziehen(){
  if(!zettel.length){zoffen=null;$("zhead").textContent="Dein Glas ist noch leer";$("ztext").textContent=cGlas&&!glasDa?"Deine Zettel werden noch geholt. Versuch es gleich nochmal.":"Halte einen kleinen schönen Moment fest. Dann kannst du ihn hier irgendwann wiederfinden.";zKnoepfe();return}
  let rest=zettel.filter(z=>!gesehen.has(z.id));
  if(!rest.length){gesehen.clear();rest=zettel.filter(z=>z.id!==zoffen?.id);if(!rest.length)rest=zettel}
  zettelZeigen(rest[Math.random()*rest.length|0]);
}
function zettelZeigen(z){zoffen=z;gesehen.add(z.id);$("zhead").textContent=lang(z.d,{weekday:"long",day:"numeric",month:"long",year:"numeric"});$("ztext").textContent=z.t;zKnoepfe()}
const ruhig=matchMedia("(prefers-reduced-motion:reduce)");
function zKnoepfe(){
  $("zmore").hidden=zettel.length<2;$("zedit").hidden=$("zdel").hidden=!zoffen;$("zdel").textContent="Löschen";
  if(!$("zdlg").open)$("zdlg").showModal();
  if(!ruhig.matches)$("ztext").animate([{transform:"scaleY(.08)",opacity:.6},{transform:"none",opacity:1}],{duration:550,easing:"cubic-bezier(.3,1.3,.5,1)"});
}
$("jar").onclick=$("pull").onclick=$("zmore").onclick=ziehen;
$("zclose").onclick=()=>$("zdlg").close();
$("znew").onclick=()=>{$("zdlg").close();go("glas");$("paper").focus()};
$("zedit").onclick=()=>{aendern=zoffen;$("zdlg").close();go("glas");$("paper").value=zoffen.t;glasKnopf();$("paper").focus()};
$("undo").onclick=()=>{aendern=null;$("paper").value="";ls.del("glas-text");glasKnopf()};
$("zdel").onclick=async()=>{
  if($("zdel").textContent==="Löschen"){$("zdel").textContent="Wirklich löschen?";return}
  const z=zoffen;$("zdlg").close();if(aendern?.id===z.id)$("undo").onclick();
  try{await cGlas.doc(z.id).delete()}catch{toast("Der Zettel konnte nicht gelöscht werden.")}
};
const glasKnopf=()=>{$("undo").hidden=!aendern;$("rollin").textContent=aendern?"Geändert zurück ins Glas":"Einrollen und ins Glas"};
$("paper").oninput=()=>{if(!aendern)ls.set("glas-text",$("paper").value);$("jarstate").textContent=""};
$("rollin").onclick=async()=>{
  const t=$("paper").value.trim();
  if(!t){$("jarstate").textContent="Schreib erst einen kleinen Moment auf den Zettel.";$("paper").focus();return}
  if(!cGlas){$("jarstate").textContent=keinSpeicher||"Noch nicht verbunden. Dein Zettel bleibt solange hier liegen.";return}
  if(legtAb)return;legtAb=true;$("rollin").disabled=true;
  const jetzt=new Date,alt=aendern,von=$("paper").getBoundingClientRect();
  try{
    await(alt?cGlas.doc(alt.id).set({t,d:alt.d,at:alt.at}):cGlas.add({t,d:key(jetzt),at:jetzt.toISOString()}));
    if($("paper").value.trim()===t){$("paper").value="";ls.del("glas-text")}
    aendern=null;glasKnopf();$("jarstate").textContent="Gut verwahrt.";
    if(!ruhig.matches)einrollen(von);
  }catch(e){$("jarstate").textContent=e?.code==="quota_exceeded"?"Der Speicher ist voll.":"Das hat nicht geklappt. Dein Zettel liegt noch hier, versuch es gleich nochmal."}
  legtAb=false;$("rollin").disabled=false;
};
function einrollen(v){
  $("main").scrollTo({top:0,behavior:"smooth"});
  const r=document.createElement("div");r.className="roll";document.body.append(r);
  const m=$("main").getBoundingClientRect(),g=$("jar").getBoundingClientRect(),top=g.top+$("main").scrollTop,x=g.left+g.width/2-34;
  const f=(l,t,w,h,o)=>({left:l+"px",top:t+"px",width:w+"px",height:h+"px",...o});
  r.animate([f(v.left,v.top,v.width,v.height,{offset:0}),f(v.left,v.top+20,v.width,24,{offset:.3}),f(x,v.top-30,68,24,{offset:.45,transform:"rotate(0)"}),f(x,Math.max(m.top,top-10),68,24,{offset:.72,transform:"rotate(-200deg)"}),f(x+8,top+g.height*.62,50,18,{offset:1,transform:"rotate(-372deg)"})],{duration:1700,easing:"ease-in-out"}).onfinish=()=>r.remove();
}

/* ---------- Mini-Abenteuer ---------- */
let amin=ls.get("abenteuer-min")||3,abenteuer=null;
function abenteuerNeu(){
  const a=ABENTEUER.filter(x=>x[0]===amin&&x!==abenteuer);abenteuer=a[Math.random()*a.length|0];
  $("atext").textContent=abenteuer[1];
  document.querySelectorAll("#amin button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===amin));
}
function abenteuerAuf(){abenteuerNeu();$("adlg").showModal()}
$("amin").onclick=e=>{const n=+e.target.dataset.n;if(n){amin=n;ls.set("abenteuer-min",n);abenteuerNeu()}};
$("amore").onclick=abenteuerNeu;$("aclose").onclick=()=>$("adlg").close();
$("adone").onclick=()=>{$("adlg").close();toast("Schön, dass du dir das gegönnt hast.");};
/* ---------- Atempause ---------- */
const ATEM={lang:["Lange ausatmen",[4,0,6,0]],kasten:["Im Quadrat",[4,4,4,4]],sanft:["Sanfte Welle",[5,0,5,0]]};
const PHASEN=["Einatmen","Halten","Ausatmen","Halten"];
let aart=ATEM[ls.get("atem-art")]?ls.get("atem-art"):"lang",adauer=ls.get("atem-min")||1,lauf=0,wach=null;
$("bart").innerHTML=Object.entries(ATEM).map(([k,[n]])=>`<button class="pill" data-k="${k}">${n}</button>`).join("");
$("cloud").innerHTML=`<svg viewBox="0 0 400 320" aria-hidden="true"><g id="cg"><circle cx="200" cy="160" r="150" fill="#fff3ea" opacity=".3"/><circle cx="200" cy="160" r="122" fill="#fff3ea" opacity=".4"/>${wolke(203,158,1.45,"#fff8f2")}${gesicht(199,164,1.6,"#5a1f33",1)}</g></svg>`;
const wolkeGross=s=>$("cg").style.transform=`scale(${ruhig.matches?.85:s})`;
function atemWahl(){
  document.querySelectorAll("#bart button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===aart));
  document.querySelectorAll("#bmin button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===adauer));
  phase("Atme mit der Wolke",ATEM[aart][1].map((n,i)=>n?`${PHASEN[i].toLowerCase()} ${n}`:"").filter(Boolean).join(", "));
}
let ptext="",koffer=false,kofferFertig=false;
function phase(a,b){if(ptext===a+b)return;ptext=a+b;const s=document.createElement("small");s.textContent=b;$("phase").replaceChildren(a,s)}
function atemStopp(){cancelAnimationFrame(lauf);lauf=0;$("bset").style.visibility="";$("bgo").textContent="Los geht’s";wach?.release?.().catch(()=>{});wach=null;wolkeGross(.62)}
function atemAuf(){koffer=false;$("bhead").textContent="Atempause";$("bclose").textContent="Schließen";atemStopp();atemWahl();$("atem").showModal()}
$("bart").onclick=e=>{const k=e.target.dataset.k;if(k){aart=k;ls.set("atem-art",k);atemWahl()}};
$("bmin").onclick=e=>{const n=+e.target.dataset.n;if(n){adauer=n;ls.set("atem-min",n);atemWahl()}};
$("bgo").onclick=()=>{
  if(koffer&&(lauf||kofferFertig)){koffer=false;$("atem").close();return}
  if(lauf){atemStopp();atemWahl();return}
  $("bset").style.visibility="hidden";$("bgo").textContent=koffer?"Abbrechen":"Aufhören";
  navigator.wakeLock?.request("screen").then(w=>lauf?wach=w:w.release()).catch(()=>{});
  const p=ATEM[koffer?"lang":aart][1],zyklus=p.reduce((a,b)=>a+b),ende=Math.ceil((koffer?1:adauer)*60/zyklus)*zyklus,t0=performance.now();
  const bild=()=>{
    const s=(performance.now()-t0)/1000;
    if(s>=ende){atemStopp();phase("Schön gemacht","Nimm die Ruhe ein Stück mit.");if(koffer){kofferFertig=true;$("bset").style.visibility="hidden";$("bgo").textContent="Abbrechen"}else $("bgo").textContent="Noch eine Runde";return}
    let r=Math.max(0,s)%zyklus,i=0;while(r>=p[i]){r-=p[i];i++}
    const w=(1-Math.cos(Math.PI*r/p[i]))/2,v=[w,1,1-w,0][i];
    wolkeGross(.62+.38*v);phase(PHASEN[i],String(Math.ceil(p[i]-r)));lauf=requestAnimationFrame(bild);
  };
  lauf=requestAnimationFrame(bild);
};
$("bclose").onclick=()=>{const weiter=koffer;$("atem").close();if(weiter)kofferSchritt(2)};$("atem").onclose=atemStopp;

/* ---------- Notfallkoffer: atmen, Glücksmoment, lieber Satz ---------- */
let kschritt=0;
function kofferAuf(){atemAuf();koffer=true;kofferFertig=false;$("bhead").textContent="Erst mal atmen";$("bclose").textContent="Weiter";$("bgo").click()}
function kofferSchritt(n){
  kschritt=n;$("ksatz").hidden=true;$("ktext").hidden=false;
  if(n===2){const z=zettel.length?zettel[Math.random()*zettel.length|0]:null;
    $("khead").textContent=z?"Das war mal schön":"Komm kurz hier an";$("ktext").textContent=z?z.t:ANKER;$("kmehr").hidden=zettel.length<2;$("kmehr").textContent="Noch einen ziehen"}
  else{$("khead").textContent="Und jetzt etwas Liebes";$("ktext").textContent=meinSatz||LIEB[Math.random()*LIEB.length|0];$("kmehr").hidden=!cKoffer;$("kmehr").textContent=meinSatz?"Meinen Satz ändern":"Eigenen Satz schreiben"}
  $("khilfe").hidden=n!==3;$("kweiter").textContent=n===2?"Weiter":"Mir geht es etwas besser";
  if(!$("kdlg").open)$("kdlg").showModal();
}
$("kmehr").onclick=()=>{if(kschritt===2)return kofferSchritt(2);$("khead").textContent="Was würdest du dir gern sagen?";$("ktext").hidden=true;$("ksatz").hidden=false;$("ksatz").value=meinSatz;$("kmehr").hidden=true;$("kweiter").textContent="Satz in den Koffer legen";$("ksatz").focus()};
$("kweiter").onclick=async()=>{
  if(kschritt===2)return kofferSchritt(3);
  if($("ksatz").hidden)return $("kdlg").close();
  const t=$("ksatz").value.trim();
  try{t?await cKoffer.doc("satz").set({t}):await cKoffer.doc("satz").delete();meinSatz=t;kofferSchritt(3)}catch{$("kstate").textContent="Das konnte nicht gespeichert werden. Versuch es gleich nochmal."}
};
$("kzu").onclick=()=>$("kdlg").close();$("kdlg").addEventListener("close",()=>$("kstate").textContent="");

/* ---------- Yoga ---------- */
let ymin=ls.get("yoga-min")||10,yfok=FOKUS[ls.get("yoga-fokus")]?ls.get("yoga-fokus"):"alles",yliste=[],ylauf=null,yraf=0,ton=ls.get("yoga-ton")!==false,stimme=null,plattform=false,audio=null,bewegt={};
const mmss=s=>`${Math.floor(s/60)}:${pad(Math.floor(s%60))}`;
$("ymin").innerHTML=[5,10,15,20,30].map(n=>`<button class="pill" data-n="${n}">${n} Min.</button>`).join("");
$("yfok").innerHTML=Object.entries(FOKUS).map(([k,n])=>`<button class="pill" data-k="${k}">${n}</button>`).join("");
const buehneY=(z,i)=>`<svg viewBox="20 14 360 276" aria-hidden="true">${i||""}${TEPPICH}<g>${z}</g></svg>`;
function yogaTeil(k){for(const x of["yplan","yplay","yfertig"])$(x).hidden=x!==k;$("yoga").scrollTop=0}
function yogaAuf(){yliste=mischeRoutine(ymin,yfok);yogaTeil("yplan");yogaMalen();$("yoga").showModal()}
function yogaMalen(){
  document.querySelectorAll("#ymin button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===ymin));
  document.querySelectorAll("#yfok button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===yfok));
  const zeit={};ablauf(yliste,ymin).forEach(x=>{if(!x.vor)zeit[x.k]=x.sek});
  $("yliste").innerHTML=yliste.map((k,i)=>{const e=UEBUNGEN[k],[s,z]=[flach(e.f[e.f.length-1]),e.f[e.f.length-1].z];
    return `<li><svg viewBox="60 14 280 246" aria-hidden="true">${maennchen(s,z)}</svg><span><b>${e.n}</b><span class="note">${e.s?"je Seite ":""}${Math.round(zeit[k])} Sekunden</span></span>${k==="ruhe"?"":`<button class="link" data-i="${i}" aria-label="${e.n} tauschen">Tauschen</button>`}</li>`}).join("");
}
$("ymin").onclick=e=>{const n=+e.target.dataset.n;if(n){ymin=n;ls.set("yoga-min",n);yliste=mischeRoutine(ymin,yfok);yogaMalen()}};
$("yfok").onclick=e=>{const k=e.target.dataset.k;if(k){yfok=k;ls.set("yoga-fokus",k);yliste=mischeRoutine(ymin,yfok);yogaMalen()}};
$("yneu").onclick=()=>{yliste=mischeRoutine(ymin,yfok);yogaMalen()};
$("yliste").onclick=e=>{
  const b=e.target.closest("button");if(!b)return;const alt=yliste[b.dataset.i],o=UEBUNGEN[alt].o;
  let frei=Object.keys(UEBUNGEN).filter(k=>!yliste.includes(k)&&passt(k,yfok)>0);
  if(!frei.length)return toast("Es sind schon alle Übungen dabei.");
  const nah=frei.filter(k=>Math.abs(UEBUNGEN[k].o-o)<16);if(nah.length)frei=nah;
  yliste[b.dataset.i]=frei[Math.random()*frei.length|0];yliste.sort((a,c)=>UEBUNGEN[a].o-UEBUNGEN[c].o);yogaMalen();
};
function gong(hz=528){
  if(!audio||!ton)return;
  try{const t=audio.currentTime;for(const[f,l]of[[hz,.16],[hz*1.5,.07],[hz*2.01,.04]]){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(l,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+2.3)}}catch{}
}
function sag(t){if(!stimme||(!ton&&!plattform))return;stimme.speak(t,{language:"de",rate:.92}).catch(e=>{if(e?.code==="not_granted")stimme=null})}
function tonMalen(){$("yton").hidden=false;$("yton").textContent=ton?"Ton an":"Ton aus";$("yton").setAttribute("aria-pressed",ton)}
$("yton").onclick=()=>{ton=!ton;ls.set("yoga-ton",ton);tonMalen();if(ton)gong();else stimme?.stop().catch(()=>{})};
$("ystart").onclick=()=>{
  try{audio??=new(window.AudioContext||window.webkitAudioContext);audio.resume()}catch{}
  const plan=ablauf(yliste,ymin);ylauf={plan,i:-1,rest:0,t:0,aktiv:0,letzt:performance.now(),pause:false,von:null,stand:flach(F()),zu:0,misch:1,min:ymin};
  yogaTeil("yplay");tonMalen();$("yplatz").hidden=!stimme?.soundButton;
  stimme?.soundButton?.($("yplatz")).then(p=>{plattform=p;$("yplatz").hidden=!p}).catch(()=>{});navigator.wakeLock?.request("screen").then(w=>ylauf?wach=w:w.release()).catch(()=>{});
  schritt(0);yraf=requestAnimationFrame(yogaBild);
};
function schritt(i){
  const L=ylauf,p=L.plan;if(i>=p.length)return yogaEnde(true);
  const alt=p[L.i],x=p[i],e=UEBUNGEN[x.k];L.i=i;L.rest=x.sek;
  if(!alt||alt.k!==x.k||!alt.seite!==!x.seite){L.von=L.stand;L.misch=0;L.t=0;L.dreh=!!alt&&!alt.seite!==!x.seite&&alt.k===x.k}
  $("yname").textContent=e.n;$("ycue").textContent=e.w;$("yleicht").textContent="Leichter: "+e.e;
  $("yphase").textContent=x.vor?(x.seite?"Seite wechseln":"Mach dich bereit"):e.s?(x.seite?"Zweite Seite":"Erste Seite"):"Und los";
  const n=p.slice(i+1).find(y=>y.k!==x.k);$("ynaechst").textContent=n?"Danach: "+UEBUNGEN[n.k].n:"Danach: ganz viel Stolz";
  if(x.vor)sag(x.seite?"Und jetzt die andere Seite.":`${e.n}. ${e.w}`);else gong(x.k==="ruhe"?396:528);
}
function yogaBild(jetzt){
  const L=ylauf;if(!L)return;const dt=Math.max(0,Math.min(.25,(jetzt-L.letzt)/1000));L.letzt=jetzt;
  if(!L.pause){L.rest-=dt;L.t+=dt;L.misch=Math.min(1,L.misch+dt/1.3);if(!L.plan[L.i].vor)L.aktiv+=dt;
    if(L.rest<=0){schritt(L.i+1);if(!ylauf)return}}
  const x=L.plan[L.i],e=UEBUNGEN[x.k];let[h,z]=haltung(ruhig.matches?{...e,f:[e.f[e.f.length-1]]}:e,L.t);
  if(L.misch<1&&!ruhig.matches&&!L.dreh)h=misch(L.von,h,(1-Math.cos(Math.PI*L.misch))/2);
  L.stand=h;$("yfigur").innerHTML=maennchen(h,z,Math.sin(jetzt/900)*1.4,!!x.seite);
  const sek=Math.max(0,Math.ceil(L.rest));if($("yzahl").textContent!==String(sek))$("yzahl").textContent=sek;
  $("yring").style.strokeDashoffset=(1-L.rest/x.sek)*283;$("yplay").classList.toggle("vor",!!x.vor);
  const rest=L.rest+L.plan.slice(L.i+1).reduce((a,y)=>a+y.sek,0),ganz=L.plan.reduce((a,y)=>a+y.sek,0);
  const rt=`Noch ${mmss(rest)}`;if($("yrest").textContent!==rt)$("yrest").textContent=rt;$("ybalken").style.width=100*(1-rest/ganz)+"%";
  yraf=requestAnimationFrame(yogaBild);
}
function pause(an){if(!ylauf||ylauf.pause===an)return;ylauf.pause=an;$("ypause").textContent=an?"Weiter":"Pause";if(an)stimme?.pause?.().catch(()=>{});else stimme?.resume?.().catch(()=>{})}
$("ypause").onclick=()=>pause(!ylauf?.pause);
const starts=()=>ylauf.plan.map((x,i)=>x.vor&&!x.seite?i:-1).filter(i=>i>=0);
$("yvor").onclick=()=>{if(!ylauf)return;pause(false);schritt(starts().find(i=>i>ylauf.i)??ylauf.plan.length)};
$("yzurueck").onclick=()=>{if(!ylauf)return;pause(false);const a=starts().filter(i=>i<=ylauf.i),jung=ylauf.i-a[a.length-1]<=0;schritt(jung?a[a.length-2]??0:a[a.length-1])};
function yogaStopp(){cancelAnimationFrame(yraf);wach?.release?.().catch(()=>{});wach=null;$("ypause").textContent="Pause";const L=ylauf;ylauf=null;return L}
async function merken(L){
  const m=Math.round(L.aktiv/60);if(L.aktiv<60||!cYoga)return;
  try{await cYoga.add({d:key(new Date()),min:m,at:new Date().toISOString()})}catch{toast("Der Schmetterling konnte nicht gespeichert werden.")}
}
let fraf=0;
function yogaEnde(){
  const L=yogaStopp();yogaTeil("yfertig");gong(660);sag("Geschafft! Schön, dass du dir die Zeit genommen hast.");merken(L);
  const m=Math.round(L.aktiv/60);$("yende").textContent=L.aktiv<60?"Auch reinschnuppern zählt. Bis zum nächsten Mal!":`Du hast dich ${m===1?"eine Minute":m+" Minuten"} bewegt. In deinem Garten flattert dafür heute ein Schmetterling.`;
  const t0=performance.now(),tanz=t=>{const e={f:jubel,p:.5},[h]=haltung(e,ruhig.matches?0:(t-t0)/1000);$("yjubel").innerHTML=buehneY(maennchen(h,0));if(!$("yfertig").hidden&&$("yoga").open&&!ruhig.matches)fraf=requestAnimationFrame(tanz)};tanz(t0);
}
$("yraus").onclick=()=>{if(!ylauf)return;const L=yogaStopp();stimme?.stop().catch(()=>{});merken(L);yogaTeil("yplan");if(L.aktiv>=60)toast("Auch ein halbes Training zählt.")};
$("yzu").onclick=$("yzu2").onclick=()=>$("yoga").close();
$("yoga").addEventListener("close",()=>{if(ylauf)merken(yogaStopp());cancelAnimationFrame(fraf);stimme?.stop().catch(()=>{});stimme?.soundButton?.(null).catch(()=>{})});
$("ybuehne").innerHTML=buehneY("").replace("<g></g>",'<g id="yfigur"></g>');

/* ---------- Gedankenparkplatz ---------- */
function parkenAuf(){$("pstate").textContent="";parkenMalen();$("pdlg").showModal()}
function parkenMalen(){
  $("plist").replaceChildren(...gedanken.map(g=>{const d=document.createElement("div"),t=document.createElement("span"),b=document.createElement("button");t.textContent=g.t;b.className="link";b.textContent="Loslassen";b.onclick=()=>loslassen(g,b);d.append(t,b);return d}));
  $("pleer").hidden=!!gedanken.length;
  const alt=gedanken.find(g=>g.d<heute);$("frage").hidden=!alt;
  if(alt){$("ftext").textContent=alt.t;$("fweg").onclick=()=>loslassen(alt,$("fweg"));
    $("fbleib").onclick=async()=>{try{await cGed.doc(alt.id).set({t:alt.t,at:alt.at,d:heute});toast("Bleibt geparkt. Ich frage morgen nochmal.")}catch{toast("Das hat nicht geklappt. Versuch es gleich nochmal.")}}}
}
async function loslassen(g,b){
  const r=b.getBoundingClientRect();
  try{await cGed.doc(g.id).delete();pusten(r.left+r.width/2,r.top)}catch{toast("Das hat nicht geklappt. Versuch es gleich nochmal.")}
}
function pusten(x,y){
  if(ruhig.matches)return;
  const wo=$("pdlg").open?$("pdlg"):document.body;
  for(let i=0;i<16;i++){const s=document.createElement("div");s.className="samen";s.innerHTML='<svg viewBox="0 0 20 30"><path d="M10 28V12M10 12L2 5M10 12L18 5M10 12V2M10 12L5 2M10 12L15 2" stroke="#d98a78" stroke-width="1.500" stroke-linecap="round"/><circle cx="10" cy="28" r="2" fill="#a8623f"/></svg>';wo.append(s);
    const w=(i-7.5)*9,f=60+Math.random()*180;
    s.animate([{transform:`translate(${x-10}px,${y}px) scale(.5)`,opacity:1},{transform:`translate(${x+w*2}px,${y-120}px) rotate(${w/3}deg)`,opacity:1,offset:.4},{transform:`translate(${x+w*3+f}px,${y-260-f*2}px) rotate(${w}deg)`,opacity:0}],{duration:2200+Math.random()*1400,easing:"ease-out",fill:"both"}).onfinish=()=>s.remove()}
}
$("ptext").oninput=()=>ls.set("gedanke-text",$("ptext").value);
$("pgo").onclick=async()=>{
  const t=$("ptext").value.trim();if(!t){$("ptext").focus();return}
  if(!cGed){$("pstate").textContent=keinSpeicher||"Noch nicht verbunden. Dein Text wartet solange hier.";return}
  $("pgo").disabled=true;
  try{await cGed.add({t,d:heute,at:new Date().toISOString()});if($("ptext").value.trim()===t){$("ptext").value="";ls.del("gedanke-text")}$("pstate").textContent="Geparkt. Bis morgen musst du daran nicht mehr denken."}
  catch{$("pstate").textContent="Das hat nicht geklappt. Dein Text steht noch da, versuch es gleich nochmal."}
  $("pgo").disabled=false;
};
$("pzu").onclick=()=>$("pdlg").close();
for(const d of["zdlg","adlg","pdlg"])$(d).addEventListener("click",e=>{if(e.target===$(d))$(d).close()});

let tuhr;
function toast(t){$("toast").textContent=t;$("toast").hidden=false;clearTimeout(tuhr);tuhr=setTimeout(()=>$("toast").hidden=true,4500)}
/* ---------- Umzugskiste: alles in einer Datei sichern und wieder einspielen ---------- */
const roh={},LISTEN=["herzen","bilder","weg","gedanken","koffer","bewegt","glas"];
const merk=(n,s)=>{roh[n]=s.docs.map(d=>[d.id,d.data()])};
const alsText=b=>new Promise((ok,no)=>{const f=new FileReader;f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)});
async function bildDaten(a){
  const u=bildUrl(a);
  try{const x=await fetch(u);if(x.ok){const b=await x.blob();if(/^image\/(jpeg|png|webp|gif)$/.test(b.type))return await alsText(b)}}catch{}
  const i=new Image;i.src=u;await i.decode();const c=document.createElement("canvas");c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext("2d").drawImage(i,0,0);return c.toDataURL("image/jpeg",.9);
}
$("kiste").onclick=async()=>{
  if(!bereit||LISTEN.some(n=>!roh[n])){$("exstate").textContent="Deine Sachen laden noch. Versuch es in ein paar Sekunden nochmal.";return}
  $("kiste").disabled=true;let fehlt=0;const bild={};
  for(const[i,b]of bilder.entries()){$("exstate").textContent=`Packe Bild ${i+1} von ${bilder.length} ein …`;try{bild[b.a]=await bildDaten(b.a)}catch{fehlt++}}
  const k={app:"sonnenkruemel",version:1,am:new Date().toISOString(),tage:roh.tage,listen:Object.fromEntries(LISTEN.map(n=>[n,roh[n]])),bild};
  try{
    await downloads.save({filename:`sonnenkruemel-sicherung-${heute}.json`,data:new Blob([JSON.stringify(k)],{type:"application/json"})});
    ls.set("gesichert",heute);$("exstate").textContent=fehlt?`Gesichert, aber ${fehlt} ${fehlt===1?"Bild fehlt":"Bilder fehlen"} in der Datei. Versuch es am besten nochmal.`:`Alles gesichert: ${roh.tage.length} ${roh.tage.length===1?"Tag":"Tage"}, ${zettel.length} ${zettel.length===1?"Zettel":"Zettel"} und ${bilder.length} ${bilder.length===1?"Bild":"Bilder"}.`;
  }catch{$("exstate").textContent="Es wurde nichts gesichert."}
  $("kiste").disabled=false;
};
$("auspacken").onclick=()=>$("kfile").click();
$("kfile").onchange=async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;const sagt=t=>{$("exstate").textContent=t};
  try{
    const k=JSON.parse(await f.text());if(k?.app!=="sonnenkruemel"||!Array.isArray(k.tage))throw 0;
    sagt("Packe aus …");const paare=l=>(Array.isArray(l)?l:[]).filter(x=>typeof x?.[0]==="string"&&x[1]&&typeof x[1]==="object");
    for(const[a,d]of Object.entries(k.bild||{}))if(/^data:image\/(jpeg|png|webp|gif);base64,/.test(d))await window.geraet.bildLegen(a,await(await fetch(d)).blob());
    let n=0;
    for(const[d,v]of paare(k.tage)){if(!/^\d{4}-\d\d-\d\d$/.test(d))continue;const da=E[d],t=String(v.t??"");
      // Gibt es den Tag schon, geht keiner der beiden Texte verloren
      await col.doc(d).set({...v,d,t:!da?.t.trim()||t.includes(da.t)?t:da.t.includes(t)?da.t:t+"\n\n"+da.t,m:v.m||da?.m||null});n++}
    let ohne=0;const wo={herzen:cHerz,bilder:cBild,weg:cWeg,gedanken:cGed,koffer:cKoffer,bewegt:cYoga,glas:cGlas};
    for(const l of LISTEN)for(const[i,v]of paare(k.listen?.[l]))if(l==="bilder"&&!bildUrl(String(v.a)))ohne++;else await wo[l].doc(i).set(v);
    sagt(`Alles ausgepackt: ${n} ${n===1?"Tag":"Tage"}, ${zettel.length} Zettel und ${bilder.length} ${bilder.length===1?"Bild":"Bilder"} sind da.${ohne?` ${ohne} ${ohne===1?"Bild fehlte":"Bilder fehlten"} in der Datei.`:""}`);
  }catch(x){sagt(x===0||x instanceof SyntaxError?"Das ist keine Sicherungsdatei von Sonnenkrümel.":"Beim Auspacken ist etwas schiefgegangen. Versuch es nochmal, doppelt wird dabei nichts.")}
};
/* ---------- Speicher ---------- */
let keinSpeicher="";
async function verbinden(){
  const c=window.claude;
  if(!c?.use){keinSpeicher="In dieser Ansicht kann nichts dauerhaft gespeichert werden.";return}
  c.use("assets").then(a=>assets=a).catch(()=>{});
  c.use("tts").then(t=>{stimme=t;t?.onSound?.(s=>{plattform=s.drawn})}).catch(()=>{});
  c.use("downloads").then(d=>{downloads=d;if(view==="garten")liste()}).catch(()=>{});
  const[db,user]=await Promise.all([c.use("db"),c.use("user")]),id=await user?.id();
  if(!db||!id){keinSpeicher="Melde dich in Claude an, damit deine Einträge gespeichert werden.";if(warte.size)sichern();return}
  const uhr=setTimeout(()=>{if(!bereit)$("state").textContent="Dein Tagebuch lädt noch. Schreib ruhig schon los."},10000);
  const aus=()=>{clearTimeout(uhr);bereit=false;keinSpeicher="Die Verbindung ist weg. Öffne die App bitte neu, dein Text bleibt auf diesem Gerät.";$("state").textContent=keinSpeicher};
  col=db.collection("data/users/"+id);cHerz=db.collection("data/users/"+id+"/lists/herzen");cBild=db.collection("data/users/"+id+"/lists/bilder");
  col.orderBy("d","desc").limit(1000).onSnapshot(s=>{
    merk("tage",s);E={};for(const x of s.docs){const v=x.data();if(/^\d{4}-\d\d-\d\d$/.test(x.id))E[x.id]={q:String(v.q??""),t:String(v.t??""),m:v.m??null,at:String(v.at??"")}}
    if(!s.metadata.fromCache&&!bereit){bereit=true;clearTimeout(uhr);nachholen()}
    if(!ed.neu){const e=E[ed.d];if(e&&(e.t!==ed.t||e.m!==ed.m||e.q!==ed.q)){Object.assign(ed,{q:e.q,t:e.t,m:e.m});if($("text").value!==e.t)$("text").value=e.t;zeigen();$("state").textContent="Gespeichert in deinem Garten."}}
    if(view==="garten")garten();
  },aus);
  cWeg=db.collection("data/users/"+id+"/lists/weg");
  cWeg.onSnapshot(s=>{
    merk("weg",s);
    if(s.metadata.fromCache&&!s.docs.length)return;
    weg=new Set(s.docs.map(d=>d.id));ls.set("weg",[...weg]);if(view==="sprueche")wand();
    if(!stage||weg.has(stage)){selbstGewaehlt=false;buehne(tagesbild(ed.d))}
  },()=>{cWeg=null});
  cGed=db.collection("data/users/"+id+"/lists/gedanken");cKoffer=db.collection("data/users/"+id+"/lists/koffer");
  cGed.orderBy("at").limit(500).onSnapshot(s=>{merk("gedanken",s);gedanken=s.docs.map(x=>({id:x.id,t:String(x.data().t??""),d:String(x.data().d),at:String(x.data().at)}));parkenMalen()},()=>{cGed=null});
  cKoffer.onSnapshot(s=>{merk("koffer",s);meinSatz=String(s.docs.find(d=>d.id==="satz")?.data().t??"")},()=>{cKoffer=null});
  cYoga=db.collection("data/users/"+id+"/lists/bewegt");
  cYoga.orderBy("at","desc").limit(1000).onSnapshot(s=>{merk("bewegt",s);bewegt={};for(const x of s.docs){const v=x.data(),d=String(v.d);bewegt[d]=(bewegt[d]||0)+(+v.min||0)}if(view==="garten")garten()},()=>{cYoga=null});
  cGlas=db.collection("data/users/"+id+"/lists/glas");
  cGlas.orderBy("at","desc").limit(1000).onSnapshot(s=>{
    merk("glas",s);zettel=s.docs.map(x=>({id:x.id,t:String(x.data().t??""),d:String(x.data().d),at:String(x.data().at)})).filter(z=>datum(z.d)).reverse();
    if(!s.metadata.fromCache)glasDa=true;if(view==="glas")glasMalen();if(view==="garten")garten();
  },()=>{cGlas=null;$("jarstate").textContent="Das Glücksglas ist gerade nicht erreichbar. Öffne die App bitte neu."});
  cHerz.onSnapshot(s=>{merk("herzen",s);herzen=new Set(s.docs.map(d=>d.id));herzKnopf();if(view==="sprueche")wand()},()=>{});
  cBild.orderBy("at").limit(1000).onSnapshot(s=>{
    merk("bilder",s);bilder=s.docs.map(d=>({id:d.id,a:String(d.data().a)}));
    if(view==="sprueche")wand();
    if(!selbstGewaehlt||!stage||(stage[0]==="b"&&!eigen(stage))){const k=tagesbild(ed.d);if(k!==stage)buehne(k)}
  },()=>{});
}
// Texte, die vor dem Laden oder ohne Netz geschrieben wurden, sicher zusammenführen
function nachholen(){
  try{for(let i=0;i<localStorage.length;i++){const n=localStorage.key(i);if(n.startsWith("entwurf-")){const k=n.slice(8);if(!warte.has(k)){const x=ls.get(n);if(x)warte.set(k,x)}}}}catch{}
  for(const[k,x]of warte){const s=E[k];
    if(s&&s.t.trim()&&!x.t.includes(s.t)&&s.at!==x.at){x.t=x.t.trim()&&!s.t.includes(x.t)?s.t+"\n\n"+x.t:s.t;x.m=x.m||s.m;x.q=s.q;
      if(ed.d===k){Object.assign(ed,{t:x.t,m:x.m,q:x.q});$("text").value=x.t;zeigen()}}}
  sichern();
}

function start(d){
  tag(d?.d||heute);
  if(d?.t&&d.t!==ed.t){ed.t=d.t;ed.q=d.q;ed.m=d.m;$("text").value=d.t;geaendert()}
  aendern=d?.a||null;$("paper").value=d?.g||ls.get("glas-text")||"";glasKnopf();$("ptext").value=ls.get("gedanke-text")||d?.p||"";
  show(location.hash.slice(1)||d?.v);
  window.claude?.hot?.snapshot?.(()=>({d:ed.d,t:ed.neu?ed.t:"",q:ed.q,m:ed.m,v:view,g:$("paper").value,a:aendern,p:$("ptext").value}));
  verbinden().catch(()=>{keinSpeicher="Der Speicher ist gerade nicht erreichbar. Dein Text bleibt auf diesem Gerät."});
}
const hot=window.claude?.hot;hot?.ready?hot.ready(start):start(hot?.data);
}

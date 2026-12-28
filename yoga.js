// Yoga mit dem rosa Männchen Knubbel. Zeichenfläche 400 x 300, Boden bei y = 250, von der Seite schaut es nach rechts.
// Eine Haltung nennt nur Becken P, Nacken N, Hände A/C und Füße L/R; Ellenbogen und Knie werden daraus berechnet.
// Hand: [x, y, Beugeseite oder Ellenbogen], Fuß: [x, y, Beugeseite oder Knie, Richtung der Zehen].
// b Wölbung des Rumpfs nach vorn, H Kopfwinkel, u Schultern, w Schulterbreite, k Gesicht von vorn, hc Arm C hinten, z Augen zu
const rad=w=>w*Math.PI/180,geh=([x,y],w,n)=>[x+Math.cos(rad(w))*n,y+Math.sin(rad(w))*n];
const weit=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),winkel=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
function gelenk(a,z,l,m,s){
  let d=weit(a,z)||.01;const x=(z[0]-a[0])/d,y=(z[1]-a[1])/d,g=Math.min(d,l+m-.1);
  if(d>g)z=[a[0]+x*g,a[1]+y*g];const n=(l*l-m*m+g*g)/(2*g),h=Math.sqrt(Math.max(0,l*l-n*n))*s;return[[a[0]+x*n-y*h,a[1]+y*n+x*h],z];
}
const ARM=[37,35],BEIN=[46,44];
// Reihenfolge der Punkte: 0 P, 1 Bauch, 2 N, 3 Kopf, 4-6 Arm A, 7-9 Arm C, 10-13 Bein L, 14-17 Bein R
function stell(o){
  const{P,N,v}=o,d=weit(P,N),q=[-(N[1]-P[1])/d,(N[0]-P[0])/d],w=o.w??(v?21:0),p=[P,[(P[0]+N[0])/2+q[0]*o.b,(P[1]+N[1])/2+q[1]*o.b],N,geh(N,o.H,33)];
  const glied=(S,g,[l,m])=>{const[E,Z]=typeof g[2]==="object"?[g[2],[g[0],g[1]]]:gelenk(S,g,l,m,g[2]);return[S,E,Z]};
  for(const[k,r]of[["A",-1],["C",1]])p.push(...glied([N[0]+q[0]*w*r,N[1]+q[1]*w*r+(v?4:2)+(o.u||0)],o[k],ARM));
  for(const[k,r]of[["L",-1],["R",1]]){const g=glied([P[0]+(v?11*r:0),P[1]],o[k],BEIN);p.push(...g,geh(g[2],o[k][3],v?12:17))}
  return{p,w:[o.H,v,o.k??v,o.hc||0],z:o.z};
}
const F=(o={})=>stell({v:1,P:[200,153],N:[200,99],H:-90,b:0,A:[154,169,1],C:[246,169,-1],L:[186,242,1,150],R:[214,242,-1,30],z:0,...o});
const Q=(o={})=>stell({v:0,P:[200,156],N:[202,102],H:-88,b:0,A:[212,168,1],C:[206,170,1],L:[196,242,-1,0],R:[190,242,-1,0],z:0,...o});
const sitz=(o={})=>F({P:[200,224],N:[200,170],A:[141,221,[153,199]],C:[259,221,[247,199]],L:[205,241,[148,230],20],R:[195,241,[252,230],160],z:1,...o});
const falt=y=>sitz({A:[193,232,1],C:[207,232,-1],L:[191,238,[143,y],70],R:[209,238,[257,y],110]});
const vier=o=>Q({P:[160,193],N:[212,181],A:[219,245,1],C:[214,245,1],L:[119,243,-1,180],R:[115,243,-1,180],...o});
const hund=o=>Q({P:[193,162],N:[233,199],H:46,hc:1,A:[287,245,1],C:[283,245,1],L:[154,242,-1,0],R:[150,242,-1,0],...o});
const tief=o=>Q({P:[202,206],N:[204,152],A:[232,87,1],C:[224,84,1],L:[124,243,-1,180],R:[247,242,-1,0],...o});
const lieg=(o={})=>Q({P:[215,222],N:[161,226],H:180,A:[234,244,1],C:[230,245,1],L:[256,242,-1,0],R:[250,242,-1,0],...o});
const krieg=o=>F({P:[190,178],N:[190,124],A:[98,128,1],C:[282,128,-1],L:[112,241,1,165],R:[251,242,-1,5],k:0,H:-86,...o});
const goett=y=>F({P:[200,y],N:[200,y-54],A:[140,y-84,[142,y-49]],C:[260,y-84,[258,y-49]],L:[136,242,1,155],R:[264,242,-1,25]});
// n Name, o Reihenfolge, t Schwerpunkte (r Rücken, w wach, u runterkommen, k Kraft), x anstrengend, s zwei Seiten, p Sekunden je Bild
const UEBUNGEN={
nacken:{n:"Nacken neigen",o:10,t:"ru",p:4,f:[sitz(),sitz({H:-56}),sitz(),sitz({H:-124})],w:"Setz dich bequem hin. Lass das Ohr langsam zur Schulter sinken, erst auf einer Seite, dann auf der anderen.",e:"Setz dich auf ein Kissen, dann wird der Rücken von allein lang."},
schulter:{n:"Schulterkreisen",o:12,t:"rwu",p:1.6,f:[sitz({u:-9}),sitz({u:-4,A:[140,218,[148,194]],C:[260,218,[252,194]]}),sitz({u:4}),sitz({u:1,A:[143,222,[157,200]],C:[257,222,[243,200]]})],w:"Zieh die Schultern hoch zu den Ohren und lass sie nach hinten und unten kreisen.",e:"Mach die Kreise so klein, wie es sich gut anfühlt."},
katze:{n:"Katze und Kuh",o:20,t:"rwuk",p:3.5,f:[vier({N:[212,180],b:11,H:-48}),vier({N:[209,190],b:-20,H:62})],w:"Komm auf alle viere. Einatmen: Bauch sinkt, Blick nach vorn. Ausatmen: Rücken rund wie bei einer Katze.",e:"Leg ein gefaltetes Handtuch unter die Knie."},
vogel:{n:"Vogelhund",o:22,t:"rk",x:1,s:1,p:4,f:[vier({H:12}),vier({H:-4,A:[278,154,1],R:[72,186,-1,170]})],w:"Streck einen Arm nach vorn und das gegenüberliegende Bein nach hinten. Der Bauch hält dich stabil.",e:"Heb nur den Arm oder nur das Bein."},
brett:{n:"Brett",o:26,t:"kw",x:1,p:5,f:[Q({P:[198,198],N:[248,178],H:-14,A:[251,245,1],C:[247,245,1],L:[118,231,-1,62],R:[114,232,-1,62]})],w:"Hände unter die Schultern, Körper lang wie ein Brett. Atme ruhig weiter.",e:"Setz die Knie auf dem Teppich ab."},
hund:{n:"Herabschauender Hund",o:30,t:"rwk",p:2.6,f:[hund({R:[162,231,-1,55]}),hund({L:[166,231,-1,55]})],w:"Schieb den Po nach oben und hinten. Beug abwechselnd die Knie, als würdest du auf der Stelle gehen.",e:"Lass beide Knie weich gebeugt, die Fersen dürfen oben bleiben."},
ausfall:{n:"Tiefer Ausfallschritt",o:32,t:"rwk",s:1,p:4,f:[tief({}),tief({P:[208,212],N:[212,158],A:[240,94,1],C:[232,91,1]})],w:"Ein Fuß steht vorn, das hintere Knie liegt auf. Lass das Becken sinken und die Arme nach oben wachsen.",e:"Leg die Hände auf den vorderen Oberschenkel."},
berg:{n:"Berghaltung mit Armkreisen",o:40,t:"wruk",p:3.5,f:[F(),F({A:[158,31,1],C:[242,31,-1]})],w:"Steh fest auf beiden Füßen. Einatmen: Arme hoch. Ausatmen: Arme wieder sinken lassen.",e:"Heb die Arme nur bis auf Schulterhöhe."},
seite:{n:"Seitbeuge",o:41,t:"rwu",s:1,p:4.5,f:[F({A:[170,30,-1]}),F({N:[218,102],b:-7,H:-56,A:[238,34,[200,59]],C:[236,172,-1]})],w:"Ein Arm wächst nach oben und zieht dich sanft zur Seite. Spür, wie die Flanke lang wird.",e:"Stütz die untere Hand in die Hüfte."},
schuettel:{n:"Ausschütteln",o:42,t:"wk",p:.32,f:[F({P:[195,160],N:[203,107],H:-98,A:[142,92,[151,128]],C:[262,160,[246,134]],R:[226,224,-1,40]}),F({P:[205,160],N:[197,107],H:-82,A:[138,160,[154,134]],C:[258,92,[249,128]],L:[174,224,1,140]})],w:"Schüttel Arme, Beine, alles! Hier darf es albern aussehen.",e:"Schüttel nur die Hände, das zählt auch."},
stuhl:{n:"Stuhl",o:44,t:"kw",x:1,p:4,f:[Q({P:[166,190],N:[191,142],H:-72,A:[242,95,1],C:[236,90,1]}),Q({P:[174,172],N:[194,122],H:-76,A:[240,69,1],C:[233,65,1]})],w:"Setz dich auf einen unsichtbaren Stuhl. Gewicht in die Fersen, Arme nach vorn oben.",e:"Geh nur ein kleines Stück in die Knie."},
beuge:{n:"Stehende Vorbeuge",o:46,t:"rwu",p:4.5,f:[Q({P:[186,155],N:[222,195],b:-9,H:62,hc:1,A:[232,244,1],C:[226,244,1],z:1}),Q({P:[184,155],N:[236,168],H:8,A:[214,218,1],C:[206,220,1]})],w:"Lass den Oberkörper aushängen und den Kopf schwer werden. Heb dich zwischendurch halb an.",e:"Beug die Knie, so viel du magst."},
krieger1:{n:"Krieger eins",o:50,t:"kw",x:1,s:1,p:5,f:[Q({P:[206,190],N:[209,136],H:-88,A:[238,72,1],C:[230,69,1],L:[130,239,-1,18],R:[252,242,-1,0]})],w:"Vorderes Knie gebeugt, hinteres Bein lang. Streck die Arme nach oben.",e:"Mach den Schritt kürzer."},
krieger2:{n:"Krieger zwei",o:52,t:"kw",x:1,s:1,p:4,f:[krieg({}),krieg({P:[192,184],N:[192,130],A:[100,134,1],C:[284,134,-1]})],w:"Arme weit zu beiden Seiten, vorderes Knie gebeugt. Schau über die vordere Hand.",e:"Beug das vordere Knie weniger."},
dreieck:{n:"Dreieck",o:54,t:"rk",s:1,p:5,f:[F({P:[196,168],N:[248,154],H:-14,A:[240,64,-1],C:[258,234,-1],L:[142,242,1,165],R:[262,242,-1,10]})],w:"Beide Beine lang. Eine Hand wandert zum Schienbein, die andere zeigt zur Decke.",e:"Leg die untere Hand auf den Oberschenkel."},
goettin:{n:"Göttin",o:56,t:"kw",x:1,p:4,f:[goett(188),goett(174)],w:"Breiter Stand, Knie nach außen, Arme wie ein Kaktus. Sink tiefer und komm wieder hoch.",e:"Bleib oben und beug die Knie nur leicht."},
baum:{n:"Baum",o:58,t:"ku",s:1,p:5,f:[F({A:[195,28,[163,66]],C:[205,28,[237,66]],L:[194,242,1,150],R:[211,213,[250,183],100]})],w:"Ein Fuß lehnt am anderen Bein, nur nicht direkt am Knie. Such dir einen festen Punkt zum Anschauen.",e:"Lass die Zehen am Boden oder halt dich an der Wand fest."},
kobra:{n:"Kobra",o:62,t:"rk",p:4,f:[Q({P:[186,228],N:[222,188],b:7,H:-72,A:[238,245,1],C:[234,245,1],L:[98,243,1,180],R:[96,243,1,180]}),Q({P:[186,228],N:[239,220],b:2,H:-18,A:[238,245,1],C:[234,245,1],L:[98,243,1,180],R:[96,243,1,180]})],w:"Leg dich auf den Bauch, Hände neben die Brust. Heb das Herz ein kleines Stück nach vorn und oben.",e:"Bleib auf den Unterarmen liegen."},
kind:{n:"Kindhaltung",o:64,t:"ru",p:5,f:[Q({P:[156,213],N:[205,220],b:-15,H:9,hc:1,A:[276,245,1],C:[272,245,1],L:[151,243,-1,180],R:[149,243,-1,180],z:1})],w:"Po zu den Fersen, Stirn zum Teppich, Arme nach vorn. Atme in den Rücken.",e:"Leg ein Kissen unter Stirn oder Bauch."},
schmetter:{n:"Schmetterling",o:70,t:"ru",p:2.5,f:[falt(234),falt(212)],w:"Fußsohlen aneinander. Lass die Knie ganz leicht wippen wie kleine Flügel.",e:"Schieb die Füße weiter weg von dir."},
dreh:{n:"Drehsitz",o:72,t:"ru",s:1,p:5,f:[sitz({w:13,k:0,A:[242,220,1],C:[252,240,-1],hc:1,z:0,H:-88})],w:"Werde beim Einatmen lang, dreh dich beim Ausatmen sanft zur Seite.",e:"Dreh nur so weit, dass du frei atmen kannst."},
langsitz:{n:"Vorbeuge im Sitzen",o:74,t:"ru",p:4.5,f:[Q({P:[160,226],N:[164,172],H:-88,A:[219,212,1],C:[213,214,1],L:[250,238,-1,-78],R:[248,240,-1,-78]}),Q({P:[160,226],N:[201,192],b:-9,H:-14,A:[254,232,1],C:[248,235,1],L:[250,238,-1,-78],R:[248,240,-1,-78],z:1})],w:"Beine nach vorn, Rücken erst lang, dann sanft über die Beine sinken.",e:"Beug die Knie oder setz dich auf ein Kissen."},
bruecke:{n:"Schulterbrücke",o:80,t:"rk",p:4,f:[lieg(),lieg({P:[203,195],b:4})],w:"Auf dem Rücken, Füße aufgestellt. Roll das Becken langsam hoch und Wirbel für Wirbel wieder ab.",e:"Heb das Becken nur ein kleines Stück."},
knie:{n:"Knie zur Brust",o:82,t:"ru",p:3,f:[lieg({P:[210,223],b:-4,A:[203,184,1],C:[198,188,1],L:[222,176,-1,-30],R:[217,180,-1,-30],z:1}),lieg({P:[206,218],N:[156,227],b:-6,A:[193,174,1],C:[188,178,1],L:[211,166,-1,-40],R:[206,170,-1,-40],z:1})],w:"Umarme deine Knie und schaukle ein bisschen. Dein Rücken bekommt eine kleine Massage.",e:"Nimm nur ein Knie nach dem anderen."},
baby:{n:"Glückliches Baby",o:84,t:"ru",p:2.5,f:[lieg({P:[206,222],A:[190,164,1],C:[182,162,1],L:[196,150,-1,190],R:[186,150,-1,190]}),lieg({P:[205,219],N:[155,228],A:[182,164,1],C:[174,163,1],L:[188,147,-1,185],R:[178,147,-1,185]})],w:"Greif deine Füße und schaukle wie ein zufriedenes Baby. Kichern erlaubt.",e:"Halte dich an den Knien oder Waden fest."},
beine:{n:"Beine hoch",o:86,t:"u",p:4,f:[lieg({L:[228,138,-1,200],R:[219,137,-1,200],z:1}),lieg({L:[228,138,-1,275],R:[219,137,-1,275],z:1})],w:"Streck die Beine nach oben und lass die Füße kreisen. Die Arme ruhen neben dir.",e:"Lehn die Beine an eine Wand."},
ruhe:{n:"Endentspannung",o:99,t:"rwuk",p:6,f:[lieg({A:[234,244,1],C:[230,245,1],L:[306,239,-1,-62],R:[303,241,-1,-55],z:1})],w:"Leg dich hin und lass alles schwer werden. Es gibt gerade nichts zu tun.",e:"Deck dich zu. Das gehört dazu."}
};
const jubel=[F({A:[142,50,1],C:[258,50,-1]}),F({P:[200,172],N:[200,118],A:[150,66,[143,102]],C:[250,66,[257,102]],L:[176,242,1,150],R:[224,242,-1,30]})];

// Jede Übung auf dem Teppich mittig setzen
for(const f of[...Object.values(UEBUNGEN).map(e=>e.f),jubel]){const x=f.flatMap(h=>h.p.map(p=>p[0])),d=200-(Math.min(...x)+Math.max(...x))/2;for(const h of f)for(const p of new Set(h.p))p[0]+=d}

/* ---------- Männchen zeichnen ---------- */
const flach=h=>h;
const zug=(a,b,t)=>a+(b-a)*t,punkt=(a,b,t)=>[zug(a[0],b[0],t),zug(a[1],b[1],t)];
const kurz=(a,b,t)=>a+(((b-a+540)%360+360)%360-180)*t;
// Zwischenbild: Gelenke drehen sich, aufgestützte Hände und Füße bleiben am Platz
function misch(x,y,t){
  const a=x.p,b=y.p,p=[punkt(a[0],b[0],t)],dreh=(v,i)=>p[i]=geh(p[v],kurz(winkel(a[v],a[i]),winkel(b[v],b[i]),t),zug(weit(a[v],a[i]),weit(b[v],b[i]),t));
  const mit=(v,i)=>p[i]=[p[v][0]+zug(a[i][0]-a[v][0],b[i][0]-b[v][0],t),p[v][1]+zug(a[i][1]-a[v][1],b[i][1]-b[v][1],t)];
  const seite=(q,i)=>Math.sign((q[i+2][0]-q[i][0])*(q[i+1][1]-q[i][1])-(q[i+2][1]-q[i][1])*(q[i+1][0]-q[i][0]));
  dreh(0,1);dreh(0,2);dreh(2,3);
  for(const[v,i]of[[2,4],[2,7],[0,10],[0,14]]){
    mit(v,i);const s=seite(a,i);
    if(weit(a[i+2],b[i+2])<34&&s===seite(b,i)){const[E,Z]=gelenk(p[i],punkt(a[i+2],b[i+2],t),zug(weit(a[i],a[i+1]),weit(b[i],b[i+1]),t),zug(weit(a[i+1],a[i+2]),weit(b[i+1],b[i+2]),t),s);p[i+1]=E;p[i+2]=Z}
    else{dreh(i,i+1);dreh(i+1,i+2)}
    if(i>9)dreh(i+2,i+3);
  }
  // nichts taucht durch den Teppich
  const tief=q=>Math.max(...q.map((k,i)=>k[1]+[25,0,14,23,0,9,6,0,9,6,0,13,7,5,0,13,7,5][i])),zuTief=tief(p)-Math.max(tief(a),tief(b));
  if(zuTief>0)for(const q of p)q[1]-=zuTief;
  return{p,w:[kurz(x.w[0],y.w[0],t),zug(x.w[1],y.w[1],t),zug(x.w[2],y.w[2],t),zug(x.w[3],y.w[3],t)],z:t>.5?y.z:x.z};
}
const zahl=n=>n.toFixed(1);
// Rundes Glied, das von Radius r nach s schmaler wird
function kapsel(a,r,b,s){
  const d=weit(a,b);if(d<=Math.abs(r-s)+.1){if(s>r)[a,r]=[b,s];return`M${zahl(a[0]-r)} ${zahl(a[1])}a${r} ${r} 0 1 1 ${2*r} 0a${r} ${r} 0 1 1 ${-2*r} 0Z`}
  const w=winkel(a,b),f=Math.acos((r-s)/d)*180/Math.PI,k=(p,g,n)=>geh(p,g,n).map(zahl).join(" ");
  return`M${k(a,w+f,r)}A${zahl(r)} ${zahl(r)} 0 ${f<90?1:0} 1 ${k(a,w-f,r)}L${k(b,w-f,s)}A${zahl(s)} ${zahl(s)} 0 ${f>90?1:0} 1 ${k(b,w+f,s)}Z`;
}
function maennchen(h,zu,atem=0,spiegel=false){
  const p=h.p,[H,vorn,kv,hc]=h.w,I="#3d1a2b",haut="#f7a8d3",fern="#e58abb",nah=vorn>.5;
  const rand=d=>`<path d="${d}" fill="${I}" stroke="${I}" stroke-width="5"/>`,voll=(d,c=haut)=>`<path d="${d}" fill="${c}"/>`,teil=(d,c)=>rand(d)+voll(d,c),kreis=(m,r)=>kapsel(m,r,m,r);
  const[P,B,N,K]=p,S=[2*B[0]-(P[0]+N[0])/2,2*B[1]-(P[1]+N[1])/2],kurve=t=>punkt(punkt(P,S,t),punkt(S,N,t),t);
  const st=[28,32+atem*.6,32+atem,29+atem,25,21].map((r,i)=>[kurve(i/5),r]),rumpf=st.slice(0,5).map((x,n)=>kapsel(x[0],x[1],...st[n+1])).join("")+kapsel(N,20,K,22)+kreis(K,26);
  // Weiche Glieder: Ellenbogen und Knie werden zu runden Bögen
  const weich=(a,ra,e,re,z,rz,v)=>{const x=punkt(e,a,v),y=punkt(e,z,v),l=[[a,ra],[x,zug(re,ra,v)]];for(const t of[.25,.5,.75])l.push([punkt(punkt(x,e,t),punkt(e,y,t),t),re]);l.push([y,zug(re,rz,v)],[z,rz]);return l.slice(1).map((q,n)=>kapsel(l[n][0],l[n][1],q[0],q[1])).join("")};
  const armD=i=>{const e=p[i+1],z=p[i+2],auf=nah?0:Math.max(0,Math.min(1,(z[1]-238)/5));return weich(p[i],14.5,e,13,z,10.5,.5)+kapsel(z,10.5,geh(z,kurz(winkel(e,z),0,auf),6),9)};
  const beinD=i=>weich(p[i],22,p[i+1],17.5,p[i+2],12.5,.36)+kapsel(p[i+2],12.5,p[i+3],9.5);
  const arm=(i,c)=>teil(armD(i),c),bein=(i,c)=>teil(beinD(i),c);
  // Ansatz von Arm und Bein geht ohne Linie in den Körper über
  const huefte=i=>voll(kreis(punkt(P,p[i],.35),nah?20:26.5)),schulter=i=>voll(kreis(nah?punkt(p[i],kurve(.8),.4):N,nah?15.5:18));
  const hoch=i=>p[i+2][1]<K[1]+6&&Math.abs(N[0]-P[0])<40,hA=!nah||hoch(4),hC=hoch(7)||hc>.5,x=zug(9,0,kv),steht=nah&&p[16][0]-p[12][0]>22;
  const ganz=rumpf+(steht?beinD(10)+beinD(14):"")+(nah&&hA?armD(4):"")+(nah&&hC&&hc<.5?armD(7):""),eng=steht?Math.max(0,1-Math.max(0,p[15][0]-p[11][0]-34)/8):0;
  return`<g${spiegel?' transform="translate(400 0) scale(-1 1)"':""} fill="none" stroke-linejoin="round" stroke-linecap="round">`
  +(hA&&!nah?arm(4,fern):"")+(hC&&(!nah||hc>.5)?arm(7,haut):"")+(nah?"":bein(10,fern))+teil(ganz,haut)
  +(nah&&(hA||hC)?teil(kreis(K,26),haut)+voll(kapsel(N,18,punkt(N,K,.7),21)):"")+(!nah&&hC?schulter(7):"")
  +(eng?`<path d="M${zahl(P[0])} ${zahl(P[1]+30)}q-1 9 0 26" stroke="${I}" stroke-width="2.500" opacity="${eng.toFixed(2)}"/>`:"")
  +`<g transform="translate(${K.map(zahl).join(" ")}) rotate(${zahl(H+90)})">${self.STIRNBAND?`<path d="M-24.500-9Q0-19 24.500-9" stroke="${I}" stroke-width="10" stroke-linecap="butt"/><path d="M-24.500-9Q0-19 24.500-9" stroke="#ff9a42" stroke-width="6" stroke-linecap="butt"/>`:""}<path d="M-17-10q3-6 8-8.500" stroke="#fff" stroke-width="3.200" opacity=".85"/><g transform="translate(${zahl(x)} 0)"><g fill="#ee5f9f" opacity=".5"><circle cx="-12" cy="4" r="4"/><circle cx="12" cy="4" r="4"/></g><g stroke="${I}" stroke-width="2.300">${zu?'<path d="M-8.500-4q2.500 3 5 0M3.500-4q2.500 3 5 0"/>':'<path d="M-4.500-6v2.500M4.500-6v2.500" stroke-width="2.800"/>'}<path d="M-11 3.500Q0 16 11 3.500M-13 4.500q1-2 3.500-2M13 4.500q-1-2-3.500-2"/></g></g></g>`
  +(steht?"":(nah?bein(10,haut):"")+bein(14,haut)+huefte(14)+(nah?huefte(10)+voll(kapsel([P[0]-6,P[1]-12],22,[P[0]+6,P[1]-12],22)):""))
  +(hA?"":arm(4,haut)+schulter(4))+(hC?"":arm(7,haut)+schulter(7))+"</g>";
}
const TEPPICH=`<ellipse cx="200" cy="256" rx="188" ry="30" fill="#e8787a"/><ellipse cx="200" cy="252" rx="184" ry="28" fill="#ffb35c"/><ellipse cx="200" cy="252" rx="158" ry="22" fill="none" stroke="#fff3e0" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/><ellipse cx="200" cy="252" rx="128" ry="16" fill="#ff9d6b"/>`;
// Zustand des Männchens zur Zeit t innerhalb einer Übung
function haltung(e,t){t=Math.max(0,t);const n=e.f.length,k=Math.floor(t/e.p),r=t/e.p-k,i=k%n,j=(k+1)%n,w=Math.min(1,r/.6),m=(1-Math.cos(Math.PI*w))/2;
  const h=n===1?e.f[0]:misch(e.f[i],e.f[j],m);return[h,h.z]}

/* ---------- Routine zusammenstellen ---------- */
const FOKUS={alles:"Von allem etwas",r:"Rücken und Nacken",w:"Wach werden",u:"Runterkommen",k:"Kraft und Balance"};
const VOR=7,WECHSEL=4;
const passt=(id,f)=>{const e=UEBUNGEN[id];return f==="alles"||e.t.includes(f)?1:f==="u"&&e.x?0:.12};
const kosten=(id,s)=>UEBUNGEN[id].s?VOR+WECHSEL+2*Math.round(s*.72):VOR+s;
function mischeRoutine(min,f){
  const soll=min*60,s=min<=5?36:min<=10?42:min<=20?50:58,ende={5:40,10:60,15:85,20:110,30:160}[min]||60,wahl=["katze"];
  let zeit=VOR+ende+kosten("katze",s);const topf=Object.keys(UEBUNGEN).filter(k=>k!=="ruhe"&&k!=="katze"&&passt(k,f)>0);
  const nimm=l=>{let g=l.reduce((a,k)=>a+passt(k,f),0)*Math.random();for(const k of l){g-=passt(k,f);if(g<=0)return k}return l[l.length-1]};
  const an=nimm(["nacken","schulter"]);wahl.push(an);topf.splice(topf.indexOf(an),1);zeit+=kosten(an,s);
  while(topf.length){const k=nimm(topf);topf.splice(topf.indexOf(k),1);if(zeit+kosten(k,s)<=soll+s*.5){wahl.push(k);zeit+=kosten(k,s)}if(zeit>=soll-s*.6)break}
  wahl.push("ruhe");return wahl.sort((a,b)=>UEBUNGEN[a].o-UEBUNGEN[b].o);
}
// Aus der Übungsliste wird ein Ablauf, der genau die gewählte Zeit dauert
function ablauf(ids,min){
  const ende=Math.min(200,Math.max(35,min*5.5+10)),fest=ids.reduce((a,k)=>a+VOR+(UEBUNGEN[k].s?WECHSEL:0),0)+ende;
  const teile=ids.filter(k=>k!=="ruhe").reduce((a,k)=>a+(UEBUNGEN[k].s?1.44:1),0),je=teile?(min*60-fest)/teile:0,r=[];
  for(const k of ids){const e=UEBUNGEN[k],s=k==="ruhe"?ende:e.s?je*.72:je;
    r.push({k,vor:true,sek:VOR});r.push({k,sek:s});if(e.s)r.push({k,vor:true,sek:WECHSEL,seite:1},{k,sek:s,seite:1})}
  return r;
}

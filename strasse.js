// Straße im Stil klassischer Rennspiele: jede Bildzeile zeigt ein Stück der Fahrbahntextur
const D=48000,VB=17500,VC=5600,STOP=1050,DC=1000,HALB=1120,TL=5200,WEIT=30000; // Tor-Abstand, Tempo, Halt vor dem Tor, Kamera, Fahrbahn
const STRECKE=['polar','sommer','sahara','tropen'],GRENZE=[2.6,5.5,7.4]; // Zonengrenzen in 1.000 km
const NEBEL=[[58,98,146],[176,202,214],[240,152,66],[62,92,96]];
const RAND=[[['p0',900],['p1',560],['p2',430],['p3',760],['p1',800]],[['g0',1700],['g1',1900],['g2',1700],['g3',430],['g1',1400]],[['s0',1500],['s1',1500],['s2',620],['s3',430],['s2',900]],[['t0',2300],['t2',1700],['t3',900],['t3',620],['t0',1700]]];
const BILD={};
const zoneBei=z=>{const k=z/D;return k<GRENZE[0]?0:k<GRENZE[1]?1:k<GRENZE[2]?2:3};
const kmVon=a=>Math.round(Math.max(0,Math.min(a.p,GOAL,a.z/D))*100)*10; // Anzeige: bis zum letzten geschafften Tor
const spurX=(i,n)=>-HALB+(i+.5)*2*HALB/n;
const wuerfel=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
function ladeStrecke(){
 const n=['auto-blau','auto-orange','auto-blau-lenk','auto-orange-lenk',...new Set(RAND.flat().map(r=>r[0])),...STRECKE.flatMap(z=>['weg-'+z,'boden-'+z,'fern-'+z])];
 // bis zu 4 Versuche je Bild: Im Schul-WLAN geht manchmal etwas verloren
 const lade=(k,v=0)=>new Promise((ok,nein)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>v<3?setTimeout(()=>lade(k,v+1).then(ok,nein),500+v*900):nein(k);i.src='img/'+k+'.webp'+(v?'?v='+v:'')});
 return Promise.all(n.map(k=>lade(k).then(i=>{ // fertig entpackt ablegen, damit Safari nicht bei jedem Bild neu rechnet
  const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);BILD[k]=c}))).then(()=>{
  // Autos ins Licht der jeweiligen Klimazone setzen
  for(const k of ['auto-blau','auto-orange','auto-blau-lenk','auto-orange-lenk']){const b=BILD[k];BILD[k]=[['#8fb0e0',.62,'rgba(80,255,190,.10)'],['#f2f4ea',.35,'rgba(210,235,255,.08)'],['#ffb270',.55,'rgba(255,190,90,.20)'],['#7fb3ae',.66,'rgba(150,235,220,.09)']].map(([m,st,licht])=>{const c=document.createElement('canvas');c.width=720;c.height=Math.round(720*b.height/b.width);const x=c.getContext('2d'),W=c.width,H=c.height;x.imageSmoothingQuality='high';x.drawImage(b,0,0,W,H);
   x.globalCompositeOperation='multiply';x.globalAlpha=st;x.fillStyle=m;x.fillRect(0,0,W,H);x.globalAlpha=1;let g=x.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'#fff');g.addColorStop(1,'#8b8f98');x.fillStyle=g;x.fillRect(0,0,W,H);x.globalCompositeOperation='screen';g=x.createLinearGradient(0,0,0,H*.5);g.addColorStop(0,licht);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
   x.globalCompositeOperation='destination-in';x.drawImage(b,0,0,W,H);return c})}
  // kleine Fassungen der Fahrbahn für die Ferne, sonst flimmert es
  for(const z of STRECKE)BILD['weg-'+z]=[BILD['weg-'+z],[1024,256],[512,48]].map((g,i)=>{if(!i)return g;const c=document.createElement('canvas');[c.width,c.height]=g;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(BILD['weg-'+z],0,0,...g);return c})})
}
function neuesAuto(t){const heim=t?280:-280;return{t,z:0,v:0,x:heim,heim,spur:heim,p:0,ok:0,fehl:0,phase:'start',tor:null,ziel:false,kipp:0,brems:0,lenk:0,blende:0}}
function fahre(c,dt){
 const halt=(Math.min(GOAL,c.p)+1)*D-STOP;let soll=0;
 if(c.phase==='fahrt')soll=c.z<c.p*D+5000?VB:VC;
 else if(c.phase==='frage'||c.phase==='warten'){const r=halt-c.z;soll=c.p>=GOAL?0:r<8?0:Math.min(VC,Math.sqrt(2*7000*r))}
 const dv=soll-c.v;c.v=Math.max(0,c.v+Math.max(-24000*dt,Math.min((soll===VB?15000:7000)*dt,dv)));
 c.brems+=((dv<-900||(c.phase==='falsch'))-c.brems)*Math.min(1,dt*9);
 c.z+=c.v*dt;if(c.phase!=='fahrt'&&c.p<GOAL&&c.z>halt)c.z=halt;
 const dx=(c.spur-c.x)*Math.min(1,dt*(c.v>300||c.phase==='fahrt'?3.4:1.2));if(c.phase!=='falsch'||c.v>200)c.x+=dx;
 c.kipp+=((dt?dx/dt:0)/2600-c.kipp)*Math.min(1,dt*8);c.lenk=RUHE?0:c.kipp;
}
function neueSicht(cv,ich,gegner){
 const c=cv.getContext('2d',{alpha:false});let W=0,H=0,q=Math.min(1.25,devicePixelRatio||1),weite=.62;
 const setup=()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;cv.width=Math.round(W*q);cv.height=Math.round(H*q);c.setTransform(cv.width/W,0,0,cv.height/H,0,0)};
 const ro=new ResizeObserver(setup);ro.observe(cv);
 const strahl=Array.from({length:46},()=>({w:Math.random()*Math.PI*2,r:Math.random(),t:.4+Math.random()}));
 const flocke=Array.from({length:90},()=>({x:Math.random()*2-1,y:Math.random(),d:Math.random()}));
 const rgb=(a,k=1)=>`rgba(${a.map(v=>Math.round(v)).join(',')},${k})`;
 function mal(uhr,dt){
  if(!W||!H)return;
  const turbo=Math.max(0,(ich.v-VC*1.2)/(VB-VC*1.2)),ruck=RUHE?0:turbo*1.6;
  weite+=((.62-.13*turbo)-weite)*Math.min(1,dt*4);
  const F=Math.min(H*(weite+.5),Math.max(weite*W,Math.min(H*.7,W*(weite+.13)))),hor=H*.43+Math.sin(uhr*31)*ruck,unten=H*.955,kH=(unten-H*.43)*DC/F,kZ=ich.z-DC,kX=ich.x*.62;
  const kr=1.5e-5*(Math.sin(kZ/33000)+.55*Math.sin(kZ/14000+1.3))*Math.min(1,Math.max(0,kZ+DC)/20000);
  const cx=d=>d>DC?kr*(d-DC)*(d-DC):0,X=(x,d)=>W/2+(x+cx(d)-kX)*F/d,Y=d=>hor+kH*F/d;
  // Himmel und Ferne
  const km=ich.z/D,zi=zoneBei(ich.z);let mix=0,zj=zi;for(let i=0;i<3;i++){const e=(km-GRENZE[i])/.16;if(Math.abs(e)<1){mix=(e+1)/2;zj=i+1;var za=i}}
  const ferne=(z,a)=>{const b=BILD['fern-'+STRECKE[z]];if(!b)return;const bw=Math.max(W*1.36,(hor+2)*b.width/b.height*1.02),bh=bw*b.height/b.width;c.globalAlpha=a;c.drawImage(b,(W-bw)/2+Math.max(-1,Math.min(1,kr*16000*F/W*1.3))*(bw-W)/2,hor-bh+2,bw,bh);c.globalAlpha=1};
  if(mix){ferne(za,1);ferne(zj,mix)}else ferne(zi,1);
  const nb=mix?NEBEL[za].map((v,i)=>v+(NEBEL[zj][i]-v)*mix):NEBEL[zi];
  // Boden und Straße, Zeile für Zeile
  c.fillStyle=rgb(nb);c.fillRect(0,hor,W,H-hor);
  for(let y=(Math.ceil(hor*q)+1)/q;y<H;){
   const s=1/q,d=kH*F/(y+s/2-hor);if(d>WEIT*2){y+=s;continue}
   const z=kZ+d,n=STRECKE[zoneBei(z)],w=BILD['weg-'+n],b=BILD['boden-'+n],m=w[d<3800?0:d<9500?1:2],v=((z%TL)+TL)%TL/TL,f=F/d,mi=X(0,d);
   if(b){const g=(((z*1.3)%9000)+9000)%9000/9000,l=mi-9000*f,r=mi+9000*f;if(l>0||r<W)c.drawImage(b,0,g*(b.height-1)|0,b.width,1,-W*.2,y,W*1.4,s);c.drawImage(b,0,g*(b.height-1)|0,b.width,1,l,y,r-l,s+.02)}
   c.drawImage(m,0,(1-v)*(m.height-1)|0,m.width,1,mi-4000*f,y,8000*f,s+.02);y+=s}
  const g=c.createLinearGradient(0,hor-H*.05,0,hor+H*.2);g.addColorStop(0,rgb(nb,0));g.addColorStop(.22,rgb(nb,.92));g.addColorStop(.5,rgb(nb,.4));g.addColorStop(1,rgb(nb,0));c.fillStyle=g;c.fillRect(0,hor-H*.05,W,H*.25);
  // Dinge an der Strecke, von hinten nach vorn
  const L=[];
  for(let n=Math.ceil((kZ+230)/1250);;n++){const d=n*1250-kZ;if(d>WEIT)break;for(const s of [-1,1]){const a=wuerfel(n,s),e=wuerfel(n+.5,s);if(a<.16)continue;const r=RAND[zoneBei(n*1250)][Math.floor(e*5)];L.push([d,'s',r[0],s*(HALB+330+a*a*2600+r[1]*.12),r[1]*(.82+e*.36)])}}
  for(let k=Math.max(1,Math.ceil((kZ+160)/D));k<=GOAL;k++){const d=k*D-kZ;if(d>WEIT)break;L.push([d,'t',k])}
  GRENZE.forEach((k,i)=>{const d=k*D-kZ;if(d>200&&d<WEIT)L.push([d,'b',ZN[i+1][0],ZN[i+1][1]])});
  {const d=GOAL*D+900-kZ;if(d>200&&d<WEIT)L.push([d,'z'])}
  {const d=DC+gegner.z-ich.z;if(d>300&&d<WEIT)L.push([d>=DC&&d<DC+1?DC+1:d,'g'])}
  L.push([DC,'i']);L.sort((a,b)=>b[0]-a[0]);
  for(const o of L){const d=o[0],f=F/d,y=Y(d);c.globalAlpha=Math.min(1,(WEIT-d)/9000);
   if(o[1]==='s'){const b=BILD[o[2]];if(!b)continue;const h=o[4]*f,w=h*b.width/b.height,x=X(o[3],d);if(x+w/2<0||x-w/2>W)continue;if(d<900)c.globalAlpha=Math.max(0,(d-230)/670);c.drawImage(b,x-w/2,y-h*.985,w,h)}
   else if(o[1]==='t')tor(o[2],d,f,y,X,uhr);
   else if(o[1]==='b')banner(o[2],o[3],d,f,y,X);
   else if(o[1]==='z')ziel(d,f,y,X);
   else if(o[1]==='g')wagen(gegner,X(gegner.x,d),y,f,uhr,Math.max(0,(gegner.v-VC*1.2)/(VB-VC*1.2)),0);
   else wagen(ich,X(ich.x,d),y,f,uhr,turbo,1)}
  c.globalAlpha=1;
  wetterbild(zi,uhr,turbo,hor);
  if(ich.phase==='falsch'){const g=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.7);g.addColorStop(0,'rgba(255,40,40,0)');g.addColorStop(1,'rgba(255,40,40,.42)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 }
 function wagen(a,x,y,f,uhr,turbo,nah){
  const zi=zoneBei(a.z),team=a.t?'orange':'blau',w=560*f,col=a.t?'255,150,70':'90,200,255',l=a.lenk,kurve=Math.abs(l)>.5,wackel=Math.sin(uhr*26+a.t)*Math.min(1,a.v/VC)*w*.0022;
  const auto=k=>BILD['auto-'+team+(k?'-lenk':'')][zi],b0=auto(0),h=w*b0.height/b0.width,s=kurve&&l<0?-1:1;
  c.save();c.translate(x,y);
  let g;c.globalCompositeOperation='lighter';
  const st=nah?[.34,0,.1,.4][zi]:0;if(st)for(const q of [-1,1]){c.save();c.translate(q*w*.34+l*w*.25,-h*1.02);c.scale(1,.42);g=c.createRadialGradient(0,0,0,0,0,w*.72);g.addColorStop(0,`rgba(222,236,255,${st})`);g.addColorStop(.45,`rgba(222,236,255,${st*.38})`);g.addColorStop(1,'rgba(222,236,255,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,w*.72,0,7);c.fill();c.restore()} // Scheinwerfer
  if(turbo>.02){c.save();c.translate(0,-h*.04);c.scale(1,.26);g=c.createRadialGradient(0,0,w*.2,0,0,w*.95);g.addColorStop(0,`rgba(${col},${.95*turbo})`);g.addColorStop(.5,`rgba(${col},${.5*turbo})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,w*.95,0,7);c.fill();c.restore()} // Elektro-Boost: Licht unter dem Auto
  c.globalCompositeOperation='source-over';
  // Schatten und Spiegelung auf der Fahrbahn
  g=c.createRadialGradient(0,0,0,0,0,w*.6);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.7,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate(0,-h*.035);c.scale(1,.16);c.fillStyle=g;c.beginPath();c.arc(0,0,w*.6,0,7);c.fill();c.restore();
  const al=c.globalAlpha,nass=[.2,.07,.05,.34][zi],bild=(k,A)=>{if(A<=0)return;const b=auto(k),bh=w*b.height/b.width;c.save();c.scale(k?s:1,1);c.globalAlpha=al*A*nass;c.save();c.beginPath();c.rect(-w*.6,0,w*1.2,h*.42);c.clip();c.scale(1,-.8);c.drawImage(b,-w/2,-bh+h*.03,w,bh);c.restore();c.globalAlpha=al*A;c.drawImage(b,-w/2,-bh+wackel,w,bh);c.restore()};
  a.blende+=((kurve?1:0)-a.blende)*(nah?.4:1);c.rotate(Math.max(-.035,Math.min(.035,l*.022)));
  if(a.blende<.97)bild(0,1);if(a.blende>.03)bild(1,Math.min(1,a.blende*1.4));
  c.globalAlpha=al;c.globalCompositeOperation='lighter';
  // Rueckleuchten: immer an, beim Bremsen hell
  const br=.16+.84*Math.max(0,Math.min(1,a.brems)),lx=kurve?-s*w*.055:0,ly=-h*.515+wackel;c.save();c.translate(lx,ly);c.scale(1,.2);g=c.createRadialGradient(0,0,w*.05,0,0,w*.62);g.addColorStop(0,`rgba(255,40,34,${.85*br})`);g.addColorStop(.55,`rgba(255,20,20,${.4*br})`);g.addColorStop(1,'rgba(255,0,0,0)');c.fillStyle=g;c.fillRect(-w*.62,-w*.62,w*1.24,w*1.24);c.restore();
  if(a.brems>.1){c.fillStyle=`rgba(255,190,180,${.85*a.brems})`;c.fillRect(lx-w*.42,ly-h*.012,w*.84,h*.02);c.save();c.translate(0,h*.04);c.scale(1,.3);g=c.createRadialGradient(0,0,0,0,0,w*.6);g.addColorStop(0,`rgba(255,34,26,${.5*a.brems})`);g.addColorStop(1,'rgba(255,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,w*.6,0,7);c.fill();c.restore()}
  if(turbo>.02)for(const q of [-1,1]){const x0=lx+q*w*.41,L=h*(.8+.15*Math.sin(uhr*40+q)),x1=x0+q*w*.12;g=c.createLinearGradient(x0,ly,x1,ly+L);g.addColorStop(0,`rgba(255,70,60,${.6*turbo})`);g.addColorStop(1,'rgba(255,30,20,0)');c.strokeStyle=g;c.lineCap='round';c.lineWidth=Math.max(1,w*.012);c.beginPath();c.moveTo(x0,ly);c.lineTo(x1,ly+L);c.stroke()} // Lichtspuren
  c.restore();c.globalAlpha=al;
 }
 function tafel(x,y,w,h,col,txt,klein){c.fillStyle='rgba(6,11,17,.86)';c.fillRect(x,y,w,h);c.fillStyle=col;c.fillRect(x,y,w,h*.12);c.fillRect(x,y+h*.88,w,h*.12);
  if(h>9){let s=h*.66;c.font=`${s}px Bebas,Impact,sans-serif`;const b=c.measureText(txt).width;if(b>w*.9){s*=w*.9/b;c.font=`${s}px Bebas,Impact,sans-serif`}c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x+w/2,y+h*.53)}}
 function tor(k,d,f,y,X,uhr){
  const t=ich.tor&&ich.tor.k===k?ich.tor:null,nitro=k<=ich.p&&!t,n=t?t.farben.length:4,H0=600*f,B=215*f,pf=Math.max(1,30*f);
  for(let i=0;i<n;i++){
   const x0=X(-HALB+i*2*HALB/n,d),x1=X(-HALB+(i+1)*2*HALB/n,d),w=x1-x0;let col=t?t.farben[i]:nitro?'#ffe14d':'#8291a0',a=.2+.05*Math.sin(uhr*4+i),txt=t?t.texte[i]:nitro?'Nitro':'?';
   if(t&&t.status!=='offen'){const gut=t.status==='richtig'?i===t.wahl:i===t.richtig,schlecht=t.status==='falsch'&&i===t.wahl;if(gut){col='#5be39a';a=t.status==='richtig'?.06:.3}else if(schlecht){col='#ff4040';a=.5}else{col='#51606e';a=.1}}
   const g=c.createLinearGradient(0,y-H0,0,y);g.addColorStop(0,col+'00');g.addColorStop(0,col+Math.round(a*255).toString(16).padStart(2,'0'));g.addColorStop(1,col+Math.round(Math.min(1,a*2.2)*255).toString(16).padStart(2,'0'));
   c.fillStyle=g;c.fillRect(x0,y-H0,w,H0);
   if(t&&t.status==='falsch'&&i===t.wahl){c.save();c.beginPath();c.rect(x0,y-H0*.42,w,H0*.16);c.clip();c.fillStyle='#ff3030';c.fillRect(x0,y-H0*.42,w,H0*.16);c.fillStyle='#fff';for(let s=-1;s<9;s++){const q=x0+s*w/5;c.beginPath();c.moveTo(q,y-H0*.26);c.lineTo(q+w/10,y-H0*.26);c.lineTo(q+w/5,y-H0*.42);c.lineTo(q+w/10,y-H0*.42);c.fill()}c.restore()}
   c.fillStyle='#0b1118';c.fillRect(x0-pf/2,y-H0-B,pf,H0+B);c.fillStyle=col;c.fillRect(x0-pf*.16,y-H0-B,pf*.32,H0+B);
   if(i===n-1){c.fillStyle='#0b1118';c.fillRect(x1-pf/2,y-H0-B,pf,H0+B);c.fillStyle=col;c.fillRect(x1-pf*.16,y-H0-B,pf*.32,H0+B)}
   tafel(x0,y-H0-B,w,B,col,txt);
  }
 }
 function banner(name,col,d,f,y,X){const x0=X(-HALB-260,d),x1=X(HALB+260,d),h=1150*f,p=Math.max(1,46*f);c.fillStyle='#0b1118';c.fillRect(x0-p/2,y-h,p,h);c.fillRect(x1-p/2,y-h,p,h);c.fillStyle=col;c.fillRect(x0-p*.15,y-h,p*.3,h);c.fillRect(x1-p*.15,y-h,p*.3,h);tafel(x0,y-h,x1-x0,250*f,col,name)}
 function ziel(d,f,y,X){const x0=X(-HALB-200,d),x1=X(HALB+200,d),w=x1-x0,h=1050*f,b=260*f;c.fillStyle='#e8edf2';c.fillRect(x0-24*f,y-h,48*f,h);c.fillRect(x1-24*f,y-h,48*f,h);tafel(x0,y-h,w,b,'#fff','Äquator');for(let r=0;r<2;r++)for(let i=0;i<20;i++){c.fillStyle=(i+r)%2?'#fff':'#0a0f15';c.fillRect(x0+i*w/20,y-h+b+r*52*f,w/20+.5,52*f)}}
 function wetterbild(zi,uhr,turbo,hor){
  if(RUHE)return;const tempo=.25+ich.v/VB*2.2;c.lineCap='round';
  const farbe=['255,255,255','255,244,190','255,214,150','205,228,255'][zi],menge=[90,16,54,80][zi],lang=[.018,.004,.05,.07][zi];
  c.strokeStyle=`rgba(${farbe},${[.85,.6,.5,.45][zi]})`;
  for(let i=0;i<menge;i++){const p=flocke[i],r=((p.d+uhr*(.16+p.y*.12)*tempo)%1),s=r*r*1.25+.04,a=p.x*Math.PI,x=W/2+Math.cos(a)*s*W*.75,y=hor+Math.sin(a)*s*H*.9+(zi===3?s*30:0),l=lang*(.5+tempo)*s;c.lineWidth=.6+s*2.4*(zi===3?.5:1);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l*W+(zi===2?l*W*.6:0),y+Math.sin(a)*l*H+(zi===3?l*H*1.4:0));c.stroke()}
  if(turbo>.05){c.globalCompositeOperation='lighter';for(const p of strahl){const r=(p.r+uhr*1.7*p.t)%1,a=p.w,s=.28+r*.8,x=W/2+Math.cos(a)*s*W*.62,y=hor+H*.08+Math.sin(a)*s*H*.8;c.strokeStyle=`rgba(255,255,255,${turbo*r*.34})`;c.lineWidth=1+r*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*W*.09*r*turbo,y+Math.sin(a)*W*.09*r*turbo);c.stroke()}c.globalCompositeOperation='source-over'}
 }
 return{mal,leichter(){if(q>.5){q*=.8;setup()}}};
}
// Leises Motorgeräusch, nur wenn der Ton an ist
let MO=null;
function motor(A){
 if(!tonAn){if(MO)MO.forEach(m=>m.g.gain.setTargetAtTime(0,AC.currentTime,.05));return}
 try{if(!MO)MO=A.map(a=>{const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():null;o.type='sawtooth';f.type='lowpass';f.frequency.value=420;g.gain.value=0;o.connect(f).connect(g);if(p){p.pan.value=a.t?.7:-.7;g.connect(p).connect(AC.destination)}else g.connect(AC.destination);o.start();return{o,g}});
  A.forEach((a,i)=>{MO[i].o.frequency.setTargetAtTime(38+a.v/VB*105,AC.currentTime,.08);MO[i].g.gain.setTargetAtTime(a.phase==='start'?0:.018+a.v/VB*.03,AC.currentTime,.1)})}catch(e){}
}

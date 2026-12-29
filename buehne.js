// Gemeinsame Bühne: Wetter, Töne, Spielregeln, Vorlesen
const $=id=>document.getElementById(id);
const T=['Team Blau','Team Orange'],GOAL=10,BOOST=[4,7];
const RUHE=matchMedia('(prefers-reduced-motion:reduce)').matches;
const land=(p,n)=>{const x=Math.min(GOAL,p+n);return BOOST.includes(x)?x+1:x};
const zoneVon=p=>p<3?0:p<6?1:p<8?2:3;
const felder=n=>n===1?'1 Feld':n+' Felder';
const who=t=>`<span style="color:var(--t${t})">${T[t]}</span>`;
const WX={
 polar:{d:1.1,vx:-34,vy:58,s:[1,2.8],c:'255,255,255',a:.9},
 winter:{d:1.1,vx:-34,vy:58,s:[1,2.8],c:'255,255,255',a:.9},
 fruehling:{d:.35,vx:-30,vy:26,s:[1.5,3],c:'255,214,230',a:.9},
 sommer:{d:.3,vx:9,vy:-7,s:[1,2.2],c:'255,240,170',a:.8},
 herbst:{d:.4,vx:-46,vy:40,s:[2,4],c:'245,140,50',a:.95},
 sahara:{d:1.3,vx:-300,vy:16,s:[.8,1.7],c:'255,214,150',a:.7,l:.07},
 tropen:{d:1.5,vx:-120,vy:900,s:[.8,1.4],c:'205,228,255',a:.42,l:.035}};
// felder: [{art, p:[[x,y],…]}] mit Anteilen 0–1; ohne p gilt die ganze Fläche
function wetter(cv,teile){
 const c=cv.getContext('2d');let W=0,H=0,P=[],letzte=0,an=true;
 const setup=()=>{const r=Math.min(1.5,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
  cv.width=W*r;cv.height=H*r;c.setTransform(r,0,0,r,0,0);
  P=teile.map(t=>{const w=WX[t.art],xs=t.p?t.p.map(p=>p[0]*W):[0,W],a=Math.min(...xs),b=Math.max(...xs);
   return{t,w,a,b,k:Array.from({length:Math.min(170,Math.round((b-a)*H/5200*w.d))},()=>({x:a+Math.random()*(b-a),y:Math.random()*H,q:Math.random()}))}})};
 const tick=z=>{if(!an)return;requestAnimationFrame(tick);if(document.hidden||!W)return;
  const dt=Math.min(.05,(z-letzte)/1000);letzte=z;c.clearRect(0,0,W,H);
  for(const g of P){c.save();if(g.t.p){c.beginPath();g.t.p.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]*W,p[1]*H));c.clip()}
   const w=g.w,B=g.b-g.a;c.fillStyle=c.strokeStyle=`rgba(${w.c},${w.a})`;
   for(const k of g.k){const v=.6+k.q*.8;k.x+=w.vx*v*dt+(w.l?0:Math.sin(z/900+k.q*9)*.25);k.y+=w.vy*v*dt;
    if(k.x<g.a-20)k.x+=B+40;if(k.x>g.b+20)k.x-=B+40;if(k.y>H+20)k.y-=H+40;if(k.y<-20)k.y+=H+40;
    const s=w.s[0]+(w.s[1]-w.s[0])*k.q;
    if(w.l){c.lineWidth=s;c.beginPath();c.moveTo(k.x,k.y);c.lineTo(k.x-w.vx*v*w.l,k.y-w.vy*v*w.l);c.stroke()}
    else{c.beginPath();c.arc(k.x,k.y,s,0,7);c.fill()}}
   c.restore()}};
 const ro=new ResizeObserver(setup);ro.observe(cv);setup();if(!RUHE)requestAnimationFrame(tick);
 return{setze(t){teile=t;setup()}};
}
// Töne: aus, bis jemand sie einschaltet
let tonAn=false,AC=null;
function ton(art){if(!tonAn)return;try{AC=AC||new (window.AudioContext||webkitAudioContext)();AC.resume();
 const n=({ja:[[520,0,.12],[780,.1,.22]],nein:[[210,0,.18],[150,.14,.26]],flug:[[120,0,.7,420]],tip:[[620,0,.05]],sieg:[[440,0,.15],[554,.13,.15],[659,.26,.15],[880,.39,.45]]})[art];
 for(const [f,t,d,e] of n){const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;o.type=art==='flug'?'sawtooth':'triangle';
  o.frequency.setValueAtTime(f,s);if(e)o.frequency.exponentialRampToValueAtTime(e,s+d);
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(art==='flug'?.03:.12,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(AC.destination);o.start(s);o.stop(s+d+.05)}}catch(e){}}
function tonKnopf(b){b.addEventListener('click',()=>{tonAn=!tonAn;b.textContent=tonAn?'Ton: an':'Ton: aus';ton('ja')})}
function sprich(x){try{const u=new SpeechSynthesisUtterance(x.join('. ').replace(/−/g,'minus ').replace(/\n+/g,': '));u.lang='de-DE';u.rate=.9;const v=speechSynthesis.getVoices().find(v=>/^de/i.test(v.lang));if(v)u.voice=v;still();sprich.u=u;speechSynthesis.speak(u)}catch(e){}}
function still(){try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel()}catch(e){}} // Safari verschluckt sonst den naechsten Satz
// Tippen: Zwei Finger gleichzeitig (iPad im Splitscreen) loesen in Safari kein sicheres 'click' aus, deshalb direkt auf den Finger hoeren
let letzterTipp=-1e9;
function tippen(el,fn){const ab=new Map();
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const b=e.target.closest('button');if(b&&b.dataset.do!=='say')ab.set(e.pointerId,[b,e.clientX,e.clientY])});
 el.addEventListener('pointercancel',e=>ab.delete(e.pointerId));
 addEventListener('pointerup',e=>{const a=ab.get(e.pointerId);if(!a)return;ab.delete(e.pointerId);
  if(!a[0].isConnected||a[0].disabled||Math.hypot(e.clientX-a[1],e.clientY-a[2])>40)return;letzterTipp=performance.now();fn(a[0])});
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&(b.dataset.do==='say'||performance.now()-letzterTipp>700))fn(b)});
}
// Zufall: mit Startzahl immer gleich
function zufall(n){return()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function misch(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const alsFrage=q=>Array.isArray(q)?{q:q[0],z:q[1],w:q[2],easy:true}:q;
const antworten=(q,r)=>q.z!==undefined?ZN.map((z,i)=>({t:z[0],c:z[1],ok:i===q.z})):misch(q.o.map((t,i)=>({t,ok:i===0})),r);
const richtig=q=>q.z!==undefined?ZN[q.z][0]:q.o[0];
const bildVon=q=>ZN[q.z!==undefined?q.z:q.b][2];
const datenHtml=q=>q.d?`<div class="data">${['Januar','Juli','Regen oder Schnee'].map((l,i)=>`<div><span>${l}</span><b>${q.d[i]}</b></div>`).join('')}</div>`:'';
const optsHtml=(q,opts,weg,zu)=>`<div class="opts ${q.z!==undefined?'':'long'}">${opts.map((o,i)=>`<button class="opt ${o.c?'z':''} ${zu&&o.ok?'right':weg[i]==='x'?'wrong':weg[i]?'aus':''}" ${o.c?`style="--c:${o.c}"`:''} data-do="ans" data-i="${i}" ${zu||weg[i]?'disabled':''}>${o.t}</button>`).join('')}</div>`;
const fehlerHtml=m=>m.length?`<h2>Das schauen wir noch einmal an</h2><ul class="rev">${m.map(q=>`<li><span class="soft">${q.q}${q.d?` (Januar ${q.d[0]}, Juli ${q.d[1]})`:''}</span><br><b>${richtig(q)}</b> – ${q.w}</li>`).join('')}</ul>`:'<p>Kein einziger Fehler. Stark!</p>';

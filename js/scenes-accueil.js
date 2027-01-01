/* Accueil : le nuage des quinze sources, les deux bulletins qui en sortent, les six exemples, la carte. */
(() => {
const {seg,lerp,borne,doux,cubique,entree,sortie,rebond,dessineIcone,rouleau,Formes} = V;
const CASSE = '#F7F4EF', CIEL = '#87A5E8', PALE = '#B9C9F0', MARINE = '#0A1B4D', ROUGE = '#FF4D57';

/* ---- les quinze sources, en nuage autour de la préfecture. Places en hauteurs de lettre, calculées une fois pour toutes : serrées, sans se toucher.
   Première liste pour un écran large, seconde pour un téléphone. */
const SRC = [['orage','Vigilance météo'],['vague','Vigicrues'],['route','Bison Futé'],['air','Atmo'],['eclair','Ecowatt'],['goutte','VigiEau'],['antenne','Arcep'],['pouls','Santé publique France'],['thermo','Températures'],['atome','Téléray'],['neige','Relevés météo'],['gaz','Ecogaz'],['soleil','Indice UV'],['flamme','Météo des forêts'],['pompe','Prix des carburants']];
const PLACES = [[[-8.72,-3.93],[-8.46,-1.23],[-7.12,4.19],[1.18,-6.06],[-5.47,-6.62],[7.52,-4.48],[-7.7,1.47],[0.73,9.59],[9.39,-1.73],[8.08,0.97],[-4.73,6.88],[6.88,-7.97],[7.4,3.71],[5.8,6.42],[-2.48,-9.31]],
 [[-7.83,-1.1],[7.06,1.34],[-5.92,-3.69],[1.12,-4.12],[6.48,-6.09],[-6.04,3.57],[7.14,-3.56],[-0.52,8.41],[7.94,-0.99],[-3.32,-6.39],[-7.89,1.23],[6.44,3.68],[-4.22,5.91],[4.89,6.07],[-0.19,-8.96]]];
const HALO = 1.2, CARB = 14, cache = {};
function placer(c,s){ const {W,H} = s, e = s.etroit, cle = W+'x'+H+'x'+Math.round(s.y0)+'x'+devicePixelRatio; if(cache.cle===cle) return cache; c.font = '500 100px Outfit';
  const P = SRC.map(([ic,no],i) => ({ic,no,l:c.measureText(no).width/100+2.95,x:PLACES[+e][i][0],y:PLACES[+e][i][1]})), x0 = Math.min(...P.map(p => p.x-p.l/2))-HALO, x1 = Math.max(...P.map(p => p.x+p.l/2))+HALO, y0 = Math.min(...P.map(p => p.y))-1-HALO, y1 = Math.max(...P.map(p => p.y))+1+HALO;
  const g = e ? 10 : W*.466, d = e ? W-14 : W*.941, h = e ? s.y0+12 : 88, b = H-(e?14:22), f = Math.min((d-g)/(x1-x0),(b-h)/(y1-y0),e?18:27);
  /* Chaque pastille (fond, icône et texte) est dessinée une seule fois, en double définition, puis déplacée d'un bloc.
     Écrit directement dans le dessin, un texte se cale sur le pixel entier le plus proche : il avançait par à-coups dans sa pastille, qui, elle, glisse. */
  const z = Math.min(devicePixelRatio||1,2)*2*f; for(const o of P){ const k = o.im = document.createElement('canvas'), q = k.getContext('2d'); o.L = o.l+.2; k.width = Math.ceil(o.L*z); k.height = Math.ceil(2.2*z); q.scale(k.width/o.L,k.height/2.2); q.translate(o.L/2,1.1);
    q.fillStyle = '#173C98'; q.beginPath(); q.roundRect(-o.l/2,-1,o.l,2,1); q.fill(); dessineIcone(q,o.ic,-o.l/2+1.22,0,1.16,CIEL,3.8); q.font = '500 1px Outfit'; q.fillStyle = CASSE; q.textBaseline = 'alphabetic'; q.textAlign = 'left'; q.fillText(o.no,-o.l/2+2.06,.354); }
  return Object.assign(cache,{cle,P,f,r:f*(e?1.95:2.5),cx:(g+d)/2-(x0+x1)/2*f,cy:(h+b)/2-(y0+y1)/2*f}); }
/* de temps en temps, une information part d'une source : un point rouge sur le pointillé */
const PAUSE = 3.1, TRAJET = 1.7, tirage = n => { const x = Math.sin(n*127.1+31.7)*43758.5453; return Math.floor((x-Math.floor(x))*SRC.length); };
V.scene('sources',{
  /* le fond s'écarte un peu quand les deux bulletins prennent toute la largeur */
  fond(s){ const u = doux(s.q.q||0), a = Formes.S(s.etroit?.98:.52), b = Formes.S(s.etroit?1.05:.62); return {pts:a.map((p,i) => [lerp(p[0],b[i][0],u),lerp(p[1],b[i][1],u)]), force:1.2, t0:0, t1:0, mel:0, voile:0}; },
  image(s){ const rep = s.rep ||= s.el.querySelector('.reponse'), R = s.r ||= [...rep.querySelectorAll('.b-heure')].map(h => h.querySelectorAll('.rouleau')), ici = s.vue && s.p>=.42; s.g('q',ici,1.15,.6);
    R.forEach(([h,m],i) => { const sept = s.g('h'+i,ici,1.05+i*.14,.2)>=1; rouleau(h,sept?'7':'6'); rouleau(m,sept?'00':'59'); }); rep.classList.toggle('posee',s.g('pose',ici,2.3,.1)>=1); },
  dessin(c,s){ const {t} = s, e = s.etroit, m = placer(c,s), {f,cx,cy,r} = m, q = s.q.q||0, b = s.g('b',s.vue,1.25,.3); if(q>=1) return; c.lineCap = 'round';
    const pos = m.P.map((o,i) => { const p = seg(b,.04+i*.04,.42+i*.04,rebond), amp = e?2:3.6; return {o,p,x:cx+o.x*f+amp*Math.sin(t*.9+i*2.1),y:cy+o.y*f+amp*.8*Math.cos(t*.75+i*1.3)}; }), part = 1-seg(q,0,.45,x=>x);
    /* la silhouette du nuage : une seule tache, faite de toutes les pastilles élargies et d'un cœur plein */
    c.globalAlpha = s.v*part*seg(b,.1,.8,doux); c.beginPath(); for(const {o,p,x,y} of pos){ const l = (o.l+2*HALO)*f*borne(p), h = (2+2*HALO)*f*borne(p); if(l>1){ c.moveTo(x-l/2+h/2,y-h/2); c.roundRect(x-l/2,y-h/2,l,h,h/2); } } const z = seg(b,.25,.85,doux), zx = 5*f*z, zy = 7.4*f*z; if(z>0) c.moveTo(cx,cy-zy), c.roundRect(cx-zx,cy-zy,zx*2,zy*2,zx*.7); c.fillStyle = 'rgba(150,176,240,.13)'; c.fill();
    pos.forEach(({p,x,y}) => { if(p<=0) return; c.strokeStyle = PALE; c.globalAlpha = .5*borne(p)*part*s.v; c.lineWidth = Math.max(1.6,f*.105); c.setLineDash([.1,f*.47]); c.lineDashOffset = -t*f*1.1; c.beginPath(); c.moveTo(x,y); c.lineTo(cx,cy); c.stroke(); }); c.setLineDash([]);
    if(b>=1 && q<=0){ const n = Math.floor(t/PAUSE), u = (t%PAUSE)/TRAJET, {x,y} = pos[tirage(n)]; if(u<1){ const k = doux(u), px = lerp(x,cx,k), py = lerp(y,cy,k), a = Math.sin(Math.PI*u)**.6*s.v; c.fillStyle = ROUGE; c.globalAlpha = .18*a; c.beginPath(); c.arc(px,py,f*.42,0,7); c.fill(); c.globalAlpha = a; c.beginPath(); c.arc(px,py,Math.max(2.3,f*.175),0,7); c.fill(); } }
    /* le bâtiment : la préfecture, qui doit tout consulter */
    const rr = r*seg(b,0,.4,rebond)*(1-seg(q,.05,.5,entree)); if(rr>1){ c.globalAlpha = s.v; c.beginPath(); c.arc(cx,cy,rr,0,7); c.fillStyle = MARINE; c.fill(); c.strokeStyle = CASSE; c.lineWidth = Math.max(2,f*.13); c.stroke();
      c.save(); c.translate(cx,cy-1); c.scale(rr/160,rr/160); c.lineWidth = 6.5; c.lineJoin = 'round'; c.beginPath(); for(const L of [[[-100,78],[100,78]],[[-88,60],[88,60]],[[-80,-26],[80,-26]],[[-94,-44],[94,-44],[0,-92],[-94,-44]],...[-66,-39.6,-13.2,13.2,39.6,66].map(x => [[x,56],[x,-22]])]) L.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.stroke(); c.restore(); }
    /* la réponse : chaque source rejoint son bulletin ; le prix des carburants sert aux deux */
    const but = q>0 ? (s.cb ||= [...s.el.querySelectorAll('.bulletin')]).map(k => { const z = k.getBoundingClientRect(); return [z.left+z.width/2,Math.min(z.top+z.height*.55,s.H-60)]; }) : null;
    pos.forEach(({o,p,x,y},i) => { if(p<=0) return; for(const vers of i===CARB && q>0 ? [0,1] : [i===CARB?0:1]){ const z = seg(q,i*.018,.62+i*.018,cubique); if(z>=1) continue; const X = but ? lerp(x,but[vers][0],z) : x, Y = but ? lerp(y,but[vers][1],z)-Math.sin(Math.PI*z)*f*2.2 : y, k = p*lerp(1,.35,z);
      c.save(); c.globalAlpha = s.v*(1-z**3); c.translate(X,Y); c.scale(f*k,f*k); c.drawImage(o.im,-o.L/2,-1.1,o.L,2.2); c.restore(); } });
    c.globalAlpha = 1; }
});

/** même allure que la courbe --rideau de style.css, cubic-bezier(.35,.85,.25,1) : départ vif, arrivée douce */
const rideau = x => { if(x<=0 || x>=1) return borne(x); let a = 0, b = 1, m = x; for(let k=0;k<22;k++){ m = (a+b)/2; if(3*m*(1-m)**2*.35+3*m*m*(1-m)*.25+m**3<x) a = m; else b = m; } return 3*m*(1-m)**2*.85+3*m*m*(1-m)+m**3; };
/* ---- les six exemples, rangés par bulletin : un cran par exemple. Survoler une ligne place la page sur son cran : la sélection ne revient donc jamais en arrière toute seule. */
V.scene('exemples',{
  debut(s){ const fam = s.fam = s.el.querySelector('.fam'), encre = s.encre = fam.cloneNode(true); encre.classList.add('encre'); encre.setAttribute('aria-hidden','true'); encre.inert = true; fam.after(encre);
    const pile = s.el.querySelector('.feuille'); let y1 = 0; pile.parcours = {peut:q => s.etroit && s.vue && (q>0 ? s.y<s.max-3 : s.y>3), prendre(){ s.main = true; s.elan = 0; y1 = s.y; }, bouger(d){ s.y = borne(y1+d,0,s.max); }, lacher(v){ s.elan = borne(v*1000,-3200,3200); }};
    s.li = [...fam.querySelectorAll('.situations li')]; s.familles = [...fam.querySelectorAll('.famille')]; s.im = [...s.el.querySelectorAll('.pile img')]; s.etiq = [...s.el.querySelectorAll('.etiq-f>b')]; s.et = s.el.querySelector('.etiq-f'); s.f = s.el.querySelector('.feuille'); s.quitte = s.im.map(() => null); s.i = -1;
    let ou = [0,0], sur = -1, attente = 0; s.fige = null; addEventListener('pointermove',e => ou = [e.clientX,e.clientY],{passive:true}); s.souris = () => ou;
    s.li.forEach((l,i) => {
      /* la souris choisit seulement si elle bouge vraiment, et s'attarde un instant : traverser la liste ne fait pas tout défiler */
      l.addEventListener('pointermove',e => { if(e.pointerType!=='mouse' || e.clientX===ou[0] && e.clientY===ou[1] || sur===i || s.fige && Math.hypot(e.clientX-s.fige[0],e.clientY-s.fige[1])<9) return; s.fige = null; sur = i; clearTimeout(attente); attente = setTimeout(() => { s.choix = i; V.rejoindre(s,i); },70); });
      l.addEventListener('pointerleave',() => { sur = -1; clearTimeout(attente); });
      l.addEventListener('focusin',e => { if(e.target.matches(':focus-visible')) V.rejoindre(s,i); }); }); },
  /** la pastille blanche part de l'endroit où elle se trouve vers la ligne i ; net : elle s'y pose sans glisser */
  pastille(s,i,net){ const a = s.li[i].firstElementChild, f = s.fam, y = a.offsetTop, x = a.offsetLeft, l = a.offsetWidth, h = a.offsetHeight, but = [y,f.offsetWidth-x-l,f.offsetHeight-y-h,x,Math.min(h/2,parseFloat(getComputedStyle(a).borderTopLeftRadius)||h/2)];
    s.fen = {de:net || !s.ouvre ? but : s.ouvre, but, t:performance.now(), fini:false, net:net || V.calme.matches}; },
  /* Dessinée ici image par image, et non par une transition CSS : à la fin d'une transition de « clip-path », Chrome remontre parfois l'ancienne position pendant une image, d'où un éclair blanc. */
  glisser(s){ const F = s.fen; if(!F || F.fini) return; const u = F.net ? 1 : borne((performance.now()-F.t)/500), k = rideau(u); s.ouvre = F.but.map((v,j) => lerp(F.de[j],v,k)); F.fini = u>=1;
    const [h,d,b,g,r] = s.ouvre.map(v => +v.toFixed(2)); s.encre.style.clipPath = s.encre.style.webkitClipPath = `inset(${h}px ${d}px ${b}px ${g}px round ${r}px)`; },
  image(s){ const {W,H} = s, e = s.etroit, n = s.li.length, i = Math.min(n-1,Math.floor(s.vise*n+1e-6)), o = seg(s.g('o',s.vue,.9,.3),0,1), cle = W+'x'+H+'x'+s.fam.offsetHeight;
    if(s.i!==i || s.cle!==cle){ const net = s.cle!==cle; s.cle = cle; this.pastille(s,i,net); }
    this.glisser(s);
    if(s.i!==i){ if(s.choix!==i) s.fige = s.souris(); s.choix = -1; if(s.i>=0) s.quitte[s.i] = s.t; s.quitte[i] = null; s.i = i; s.t0 = s.t;
      s.im.forEach((m,j) => { const v = m.parentElement.classList; v.toggle('leve',j<=i); v.toggle('dessous',j<i); }); const b = +(i>0); for(const L of [s.familles,s.etiq]) L.forEach((x,j) => x.classList.toggle('on',j===b)); }
    const l = e ? Math.min(W*.78,460) : Math.min(W*.35,H*.70), y = e ? s.y0+16 : 92+Math.max(38,W*.034), a = s.vue?o:s.v; s.f.style.cssText = `width:${l}px;height:${s.HL+30-y}px;top:${y}px;left:${e?(W-l)/2:W*.725-l/2}px;opacity:${a};transform:translateY(${(1-o)*H*.4}px)`;
    s.et.style.cssText = `left:${W*.725-l/2+4}px;top:92px;opacity:${a*o}`;
    /* la feuille du dessus descend lentement, après un temps d'arrêt ; au doigt, on la parcourt soi-même, jusqu'en bas. Une feuille recouverte se remet en haut, à l'abri des regards */
    const m = s.im[i], lien = s.lien ||= s.el.querySelector('.entier'); if(e){ if(s.lie!==i){ s.lie = i; lien.href = s.li[i].firstElementChild.getAttribute('href'); s.y = 0; s.main = false; s.elan = 0; } if(s.vue && m.dataset.long && m.complete && m.naturalWidth && !m.__long){ m.__long = 1; const g = new Image; g.onload = () => g.decode().finally(() => { m.height = g.naturalHeight; m.src = g.src; }); g.src = m.dataset.long; } }
    const haut = l*(+m.getAttribute('height'))/900, max = s.max = Math.max(0,haut-(e?H-y-66:s.HL+4-y));
    if(e && s.main){ if(Math.abs(s.elan)>4){ s.y = borne(s.y+s.elan*s.dt,0,max); s.elan *= Math.exp(-s.dt*3.2); } } else s.y = cubique(borne((s.t-s.t0-(e?1.4:1))/(e?6:5)))*borne(l*1456/900-(s.HL+4-y),0,l*.36);
    m.style.transform = `translateY(${-s.y}px)`; s.quitte.forEach((t,j) => { if(t!==null && s.t-t>.8){ s.quitte[j] = null; s.im[j].style.transform = ''; } }); }
});

/* ---- la carte */
V.carte(document.getElementById('carte-accueil'));
})();

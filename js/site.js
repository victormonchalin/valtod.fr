/* Mécanique commune à toutes les pages : menu, textes animés, scènes au fil du défilement, enchaînement des fonds. */
(() => {
const doc = document.documentElement, calme = matchMedia('(prefers-reduced-motion: reduce)');
doc.classList.add('anime');
/* ---- petites fonctions de mouvement, les mêmes que dans les vidéos */
const borne = (x,a=0,b=1) => x<a?a:x>b?b:x, lerp = (a,b,u) => a+(b-a)*u;
const sortie = x => 1-(1-x)**4, entree = x => x**3, doux = x => x*x*x*(x*(6*x-15)+10), cubique = x => x<.5?4*x**3:1-(-2*x+2)**3/2, rebond = x => 1+2.35*(x-1)**3+1.35*(x-1)**2;
const seg = (t,a,b,f=sortie) => f(borne((t-a)/(b-a)));
const rvb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const melange = (a,b,u) => { const x = rvb(a), y = rvb(b); return `rgb(${x.map((v,i) => Math.round(v+(y[i]-v)*u)).join()})`; };
const alea = g => () => { g = g+0x6D2B79F5|0; let t = Math.imul(g^g>>>15,1|g); t = t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
/* ---- icônes au trait (grille 48), celles des vidéos */
const IC = {
 envoi:'M42 6.5L5.500 19.500l15 8 8 15z|M42 6.500L20.500 27.500', base:'M24 6c8.300 0 14 2.200 14 5s-5.700 5-14 5-14-2.200-14-5 5.700-5 14-5z|M10 11v26c0 2.800 5.700 5 14 5s14-2.200 14-5V11|M10 24c0 2.800 5.700 5 14 5s14-2.200 14-5',
 controle:'M24 5l15 5.500V22c0 10-6 17-15 21C15 39 9 32 9 22V10.500z|M16.500 23.500l5.500 5.500 10-11', filtre:'M6.500 9h35L28.500 25v11l-9 5V25z', somme:'M34 14V9H13l12.500 15L13 39h21v-5', comparer:'M7 7v34h34|M14 32l8-9 6 5 12-15',
 alerte:'M24 7.500L42 39H6z|M24 20v9|M24 34v.01', personne:'M24 8a7.500 7.500 0 1 1-.01 0z|M9 41c1.200-8.500 7-13 15-13s13.800 4.500 15 13', barre:'M7 7l34 34', coche:'M9 25l10 10 20-22', fleche:'M9 24h30|M27 12l12 12-12 12', copie:'M16 15h22a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V18a3 3 0 0 1 3-3z|M7 33V9a3 3 0 0 1 3-3h22',
 serveur:'M9 8h30a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z|M9 27h30a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z|M14 14.500v.01|M14 33.500v.01',
 vent:'M6 18h21a6 6 0 1 0 -6 -6|M6 26h30a6 6 0 1 1 -6 6|M6 34h13a4.500 4.500 0 1 1 -4.500 4.500', pluie:'M14 29a8.500 8.500 0 0 1 .5 -17A11 11 0 0 1 35 14.500a7.300 7.300 0 0 1 0 14.500z|M16 35l-2.500 6|M25 35l-2.500 6|M34 35l-2.500 6',
 orage:'M14 29a8.500 8.500 0 0 1 .5 -17A11 11 0 0 1 35 14.500a7.300 7.300 0 0 1 0 14.500z|M26 29l-5 7h7l-4 7', air:'M13 36a9 9 0 0 1 .5 -18A12 12 0 0 1 36 20.500a7.800 7.800 0 0 1 0 15.500z|M20 28h9',
 neige:'M24 5v38|M7.500 14.500l33 19|M40.500 14.500l-33 19|M18.500 8l5.500 5 5.500 -5|M18.500 40l5.500 -5 5.500 5|M7.500 21.500l7 -3 -1 -7.500|M40.500 26.500l-7 3 1 7.500|M40.500 21.500l-7 -3 1 -7.500|M7.500 26.500l7 3 -1 7.500',
 vague:'M5 15c4 -5 9 -5 13 0s9 5 13 0 9 -5 12 -1|M5 26c4 -5 9 -5 13 0s9 5 13 0 9 -5 12 -1|M5 37c4 -5 9 -5 13 0s9 5 13 0 9 -5 12 -1', route:'M17 7L7 41|M31 7l10 34|M24 8v5|M24 20v6|M24 33v8', eclair:'M27 5L11 27h12l-3 16 17 -23H25z',
 goutte:'M24 6C24 6 11 20 11 30a13 13 0 0 0 26 0C37 20 24 6 24 6z|M17.500 31a6.500 6.500 0 0 0 6.500 6.500', antenne:'M24 23v20|M17 43h14|M24 16a3 3 0 1 1 -.01 0z|M17 26a10 10 0 0 1 0 -14|M31 26a10 10 0 0 0 0 -14|M11.500 31.500a18 18 0 0 1 0 -25|M36.500 31.500a18 18 0 0 0 0 -25',
 pouls:'M4 25h9l5 -14 9 27 5 -13h12', pompe:'M9 42V10a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v32|M6 42h26|M15 13h8v8h-8z|M29 25h3a3 3 0 0 1 3 3v6a3.500 3.500 0 0 0 7 0V17l-7 -7', flamme:'M25 5c1 8 12 13 12 24.500a13 13 0 0 1 -26 0c0 -5 2.500 -8.500 5 -11.500 1 3 2 5 4 6 .5 -7 1 -13 5 -19z',
 gaz:'M24 6c1 6 9 10 9 18a9 9 0 0 1 -18 0c0 -4 2 -6 4 -8 .5 2 1 3 2 3.500 .5 -5 1 -9 3 -13.500z|M9 41h30', soleil:'M24 15.500a8.500 8.500 0 1 1 -.01 0z|M24 4v4|M24 40v4|M4 24h4|M40 24h4|M9.900 9.900l2.800 2.800|M35.300 35.300l2.800 2.800|M9.900 38.100l2.800 -2.800|M35.300 12.700l2.800 -2.800',
 atome:'M5 24a19 7.500 0 1 1 38 0a19 7.500 0 1 1 -38 0z|M33.500 40.450A19 7.500 60 1 1 14.500 7.550A19 7.500 60 1 1 33.500 40.450z|M14.500 40.450A19 7.500 -60 1 1 33.500 7.550A19 7.500 -60 1 1 14.500 40.450z', thermo:'M20 28V10a4 4 0 0 1 8 0v18a8 8 0 1 1 -8 0z|M24 19v15',
 montagne:'M4 40L18 14l8 14 5-8 13 20z|M13.500 22.500l4.500 3.500 4-4', canicule:'M17 28V10a4 4 0 0 1 8 0v18a8 8 0 1 1 -8 0z|M21 18v16|M33 9l3 -3|M34 17h5|M33 25l3 3', mer:'M5 31c4 -5 9 -5 13 0s9 5 13 0 9 -5 12 -1|M5 40c4 -5 9 -5 13 0s9 5 13 0 9 -5 12 -1|M8 21C12 9 25 5 34 11c5 4 3 10 -2 9 -3 -1 -3 -4 -1 -6', bas:'M24 9v30|M12 27l12 12 12-12', horloge:'M24 6a18 18 0 1 1 -.01 0z|M24 14v11l7 5',
 cyclone:'M24 17.500a6.500 6.500 0 1 1 -.01 0z|M30.500 24c1.500 9 -4 16 -15.500 17c5 -2 7.500 -5 8.500 -10.500|M17.500 24c-1.500 -9 4 -16 15.500 -17c-5 2 -7.500 5 -8.500 10.500', volcan:'M4 42l13 -21h14l13 21z|M17 21c2.500 4.500 4.500 -.5 7 3s5 1 7 -3|M24 14V6|M32 13l3.500 -5|M16 13l-3.500 -5', seisme:'M4 25h8l3.500 -9 5 20 5 -30 5 27 4 -8h9.500',
 liste:'M18 12h23|M18 24h23|M18 36h23|M7 12h2|M7 24h2|M7 36h2', bouclier:'M24 5l16 6v11c0 10 -6.500 17 -16 21C14.500 39 8 32 8 22V11z|M14 24h5l3.500 -7 4 13 3 -6H34'
};
const icone = (n,classe='') => `<svg class="ic ${classe}" viewBox="0 0 48 48" aria-hidden="true">${IC[n].split('|').map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;
for(const e of document.querySelectorAll('[data-ic]')) e.insertAdjacentHTML('afterbegin', icone(e.dataset.ic, e.dataset.trace!==undefined?'trace':''));
const chemins = {}; const chemin2D = n => chemins[n] ||= IC[n].split('|').map(d => new Path2D(d));
/** dessine une icône centrée en (x,y) dans un canevas */
const dessineIcone = (c,n,x,y,t,coul,e=3.4) => { c.save(); c.translate(x-t/2,y-t/2); c.scale(t/48,t/48); c.strokeStyle = coul; c.lineWidth = e; c.lineCap = c.lineJoin = 'round'; for(const p of chemin2D(n)) c.stroke(p); c.restore(); };

/* ---- titres : chaque mot passe derrière un masque */
for(const t of document.querySelectorAll('.monte')){ let i = 0;
  const couper = n => { for(const f of [...n.childNodes]){ if(f.nodeType===3){ const g = document.createDocumentFragment();
      for(const m of f.textContent.split(/([ \n\t]+)/)){ if(!m) continue; if(/^[ \n\t]+$/.test(m)){ g.append(' '); continue; }
        const a = document.createElement('span'), b = document.createElement('span'); a.className = 'm'; a.style.setProperty('--i',i++); b.textContent = m; a.append(b); g.append(a); }
      f.replaceWith(g); } else if(f.nodeType===1 && f.tagName!=='BR') couper(f); } };
  couper(t); }
doc.classList.remove('avant');
/* ---- apparition des blocs ordinaires */
const oeil = new IntersectionObserver(l => { for(const e of l) if(e.isIntersecting || e.boundingClientRect.top<0) e.target.classList.add('vu'); }, {rootMargin:'0px 0px -14% 0px'});
for(const e of document.querySelectorAll('.monte,.doux,.trace')) if(!e.closest('.scene')) oeil.observe(e);

/* ---- chiffres à rouleaux, comme à la pompe */
function rouleau(el,txt){
  if(el.__txt===txt) return; const neuf = !el.__txt || el.__txt.length!==txt.length; el.__txt = txt;
  if(neuf){ el.innerHTML = [...txt].map(z => /\d/.test(z) ? `<i>${'0123456789'.replace(/./g,'<b>$&</b>')}</i>` : `<span>${z===' '?'&nbsp;':z}</span>`).join(''); }
  [...txt].forEach((z,i) => { if(/\d/.test(z)) el.children[i].style.transform = `translateY(${-z*10}%)`; });
}

/* ---- scènes : chaque page est un petit film. Les images (.plateau) sont fixes à l'écran et se remplacent au même endroit ;
   les sections .scene ne servent qu'à donner de la longueur au défilement. Une scène est active quand sa section contient le milieu de l'écran. */
const {creer,Formes} = window.ValtodFond, moteur = creer(document.getElementById('fond')), toile = document.getElementById('fond');
/* les dessins passent au niveau du fond, tout derrière la page : dans .plateau, Safari les couperait au ras de sa barre. Leur description reste à sa place. */
{ let avant = toile; for(const c of document.querySelectorAll('.plateau>canvas')){ const n = c.getAttribute('aria-label'), sc = c.closest('.scene'); if(n){ const d = document.createElement('span'); d.className = 'lu'; d.setAttribute('role','img'); d.setAttribute('aria-label',n); c.before(d); c.removeAttribute('role'); c.removeAttribute('aria-label'); c.setAttribute('aria-hidden','true'); } c.className = 'dessin'; c.dataset.de = sc.dataset.scene; avant.after(c); avant = c; } }
/* deux hauteurs sur un téléphone : la hauteur utile (H, barre du navigateur affichée) et la hauteur totale (HL, barre repliée) */
const sonde = document.createElement('i'); sonde.style = 'position:fixed;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; document.body.append(sonde);
CanvasRenderingContext2D.prototype.roundRect ||= function(x,y,l,h,r){ this.moveTo(x+r,y); this.arcTo(x+l,y,x+l,y+h,r); this.arcTo(x+l,y+h,x,y+h,r); this.arcTo(x,y+h,x,y,r); this.arcTo(x,y,x+l,y,r); this.closePath(); };
const blocs = [...document.querySelectorAll('[data-fond],.scene')].map(el => ({el, nom:el.dataset.scene, film:el.classList.contains('scene'), tenir:!!el.nextElementSibling?.classList.contains('document'),
  pas:[...el.querySelectorAll('.pas,[data-p]')].map(e => { const [a,b] = (e.dataset.p||'0 1').split(' ').map(Number); return {e,a:a||-1,b:b>=1?9:b}; }), toile:el.dataset.scene && document.querySelector(`.dessin[data-de="${el.dataset.scene}"]`), long:el.querySelector('.glisse'), a0:+(el.querySelector('.glisse')?.dataset.p||'0').split(' ')[0], exc:0, p:0, v:0, q:{}, t:0, pret:0}));
const pose = {S:(d=.16,f=1.2) => ({pts:Formes.S(d),force:f,t0:0,t1:0,mel:0,voile:0}), H:(y=.8,b=.12,f=.45) => ({pts:Formes.H(y,b),force:f,t0:0,t1:0,mel:0,voile:0}), L:(f,force=.06) => ({pts:Formes.L(f),force,t0:0,t1:0,mel:0,voile:0})};
/* sur un téléphone, les sections de texte ordinaires gardent un fond sombre jusqu'en bas */
const lirePose = (large,debout,libre) => { const fixe = {}; return () => { const cle = innerWidth+'x'+innerHeight, v = innerWidth/innerHeight<1, [g,...n] = (v&&debout||large).split(' '), b = n.map(Number); if(libre && v && !debout) b[0] = Math.max(b[0], g==='S' ? 1.15 : 1.1); return fixe[cle] ||= pose[g](...b); }; };
/** valeur qui glisse de 0 à 1 en `duree` secondes dès que la condition est vraie, et revient sinon */
class Scene { constructor(b){ Object.assign(this,b); }
  g(nom,vrai,duree=.8,retour=duree){ const o = this.q[nom] ??= 0; return this.q[nom] = vrai ? Math.min(1,o+this.dt/duree) : Math.max(0,o-this.dt/retour); } }
const scenes = blocs.map(b => { const s = new Scene(b); s.def = null; s.poseFixe = lirePose(b.el.dataset.fond||'S .98', b.el.dataset.etroit, !b.film); return s; });
const V = window.V = {borne,lerp,sortie,entree,doux,cubique,rebond,seg,melange,alea,icone,dessineIcone,rouleau,Formes,pose,calme,scenes,
  scene(nom,def){ for(const s of scenes) if(s.nom===nom){ s.def = def; def.debut?.(s); } }};

/* ---- menu */
const barre = document.querySelector('.barre'), grand = document.getElementById('grand-logo'), lien = barre.querySelector('.logo'), petit = lien.querySelector('svg');
const bMenu = barre.querySelector('.menu'); const fermer = () => { barre.classList.remove('ouvert'); bMenu.setAttribute('aria-expanded','false'); };
bMenu.addEventListener('click',() => bMenu.setAttribute('aria-expanded',barre.classList.toggle('ouvert')));
barre.querySelector('.liens').addEventListener('click',fermer); addEventListener('keydown',e => { if(e.key==='Escape') fermer(); }); document.addEventListener('click',e => { if(!barre.contains(e.target)) fermer(); });
/* au clavier : un lien qui se trouve dans une image du film la fait venir à l'écran, à la bonne étape ; ailleurs, son texte apparaît aussitôt */
document.addEventListener('focusin',e => { const t = e.target; if(t.tabIndex<0 || !t.matches?.(':focus-visible')) return; const s = scenes.find(s => s.film && s.el.contains(t));
  if(!s){ for(let x = t; x; x = x.parentElement) if(x.matches('.doux,.monte')) x.classList.add('vu'); const v = crante() && volets.find(v => v.contains(t)); if(!v) return;
    const h = t.getBoundingClientRect().top+scrollY, L = crans.filter(c => c.el===v), c = L.find(c => h>c.y+76 && h+t.offsetHeight<c.y+H0-8) || L[0]; if(c){ poser(); scrollTo(0,c.y); } return; }
  const q = s.pas.find(q => q.e.contains(t)), r = t.getBoundingClientRect(); if(s.vue && (!q || q.e.classList.contains('vu')) && r.top>=0 && r.bottom<=H0) return;
  const E = etapes(s), a = Math.max(0,q?.a??0), bas = s.exc && s.long.contains(t) && r.bottom-s.long.getBoundingClientRect().top+s.long.offsetTop>H0; const L = arrets(s,E.find(p => p[1]>a+1e-6)||E[0]); poser(); scrollTo(0, bas ? L.at(-1) : L[0]); });

/* ---- la boucle : une image du film à la fois */
const feuilles = document.querySelectorAll('.document,.panneau'), GLISSE = 1.7;                                                                          // durée, toujours la même, du passage d'un fond au suivant
const TACTILE = matchMedia('(max-width:820px),(pointer:coarse)'); let nuit = 0, nuitPied = false;             // nuit : de 0 à 1 quand on arrive au pied de page, sur un écran tactile
/* d'une page à l'autre, sur un téléphone : le fond reprend où la page précédente l'a laissé */
let repris = null; try{ repris = JSON.parse(sessionStorage.getItem('valtod-fond')); sessionStorage.removeItem('valtod-fond'); if(!(Date.now()-repris?.h<6000) || !TACTILE.matches || calme.matches) repris = null; }catch{}
let avant = 0, temps = repris?.temps||0, dernier = null, pair = 0, y0 = -1, bouge = 0, cadre = '', H0 = innerHeight, actif = -1, depuis = null, tf = 1, affiche = repris?.a||null, gLogo = -1;
/* ---- les crans : la page s'arrête à chaque étape, comme un sélecteur que l'on tourne.
   Un geste (molette, pavé tactile, doigt, flèche) fait avancer d'un cran, quelle que soit sa force : aucune étape ne peut être sautée. */
/** intervalles de progression où l'image change (data-etapes, sinon les textes de la scène) */
const etapes = s => { const c = (s.el.dataset.etapes ? [s.el.dataset.etapes] : [...s.el.querySelectorAll('.pas,.glisse')].map(e => e.dataset.p||'0 1')).flatMap(t => t.split(' ').map(Number)), b = [...new Set([0,...c,1])].sort((x,y) => x-y); return b.slice(1).map((v,i) => [b[i],v]); };
/** hauteur de page à laquelle la scène s atteint la progression p */
const lieu = (s,p) => { const i = scenes.indexOf(s), r = s.el.getBoundingClientRect(), L = H0*.5; return r.top+scrollY-(i?L:0)+p*(r.height-(i?0:L)-(s.tenir?L:0)); };
/** points d'arrêt d'une étape : un seul, vers son milieu ; d'autres plus bas quand son contenu dépasse de l'écran, pour que tout puisse être lu */
const arrets = (s,[a,b]) => { const un = s===scenes[0], d = lieu(s,a), f = lieu(s,b), y = un && !a ? 0 : d+Math.min((f-d)*.45, s.exc ? H0*.3 : 1e9); if(!s.exc || a<s.a0-1e-6) return [y];
  const n = Math.ceil(s.exc/(H0*.75)), z = lieu(s,s.a0)+H0*(un?.02:.34); if(s.exc<30) return [un && !a ? y : Math.max(y,z+s.exc+2)]; return [y,...Array.from({length:n},(_,k) => z+s.exc*(k+1)/n+2)]; };
const arret = (s,p) => arrets(s,p)[0];
const sommet = e => e.getBoundingClientRect().top+scrollY-(innerWidth<821?92:112);
const enFilm = scenes.filter(s => s.film), feuille = document.querySelector('.document'), film = enFilm.length>0;
/* la feuille claire : sur un ordinateur, chacune de ses rubriques (et le pied de page) est un cran ; sur un téléphone, où une rubrique dépasse l'écran, elle se lit avec le défilement ordinaire */
const CRANTE = matchMedia('(min-width:821px) and (min-height:481px) and (min-aspect-ratio:1001/1000)'), volets = film && feuille ? [...feuille.querySelectorAll(':scope>section'),document.querySelector('.pied:not(.scene)')].filter(Boolean) : [], crante = () => volets.length>0 && CRANTE.matches;
let ecran = '';
/** une question que l'on ouvre s'allonge vers le bas, sans déplacer ce que l'on lit */
for(const v of volets) v.addEventListener('click',e => { if(!crante() || !e.target.closest('summary')) return; const y = v.firstElementChild.getBoundingClientRect().top-v.getBoundingClientRect().top; v.style.paddingTop = y+'px'; v.style.justifyContent = 'flex-start'; });
/* une rubrique apparaît d'un bloc quand elle arrive à l'écran */
const oeilVolet = new IntersectionObserver(l => { for(const e of l) if(e.isIntersecting && crante()) for(const x of e.target.querySelectorAll('.monte,.doux,.trace')) x.classList.add('vu'); }, {rootMargin:'0px 0px -34% 0px'}); for(const v of volets) oeilVolet.observe(v);
let crans = [], iCran = 0;                                                             // la liste des arrêts de la page, et celui où l'on se trouve
function graduer(){ if(!film) return; if(ecran!==innerWidth+'x'+innerHeight){ ecran = innerWidth+'x'+innerHeight; for(const v of volets) v.style.paddingTop = v.style.justifyContent = ''; } const max = doc.scrollHeight-innerHeight, c0 = crans[iCran], l = [];
  for(const s of enFilm) for(const p of etapes(s)) arrets(s,p).forEach((y,k) => l.push({y:borne(Math.round(y),0,max),s,el:s.el,p,k,tenue:+s.el.dataset.tenue||900}));
  if(crante()) for(const el of volets){ const y = el.getBoundingClientRect().top+scrollY, reste = el.offsetHeight-H0, n = reste>30 ? Math.ceil(reste/(H0*.72)) : 0; for(let k=0;k<=n;k++) l.push({y:borne(Math.round(y+(n?reste*k/n:0)),0,max),s:null,el,p:[0,1],k,tenue:1150}); }   // rubrique plus haute que l'écran : d'autres arrêts, plus bas
  else if(feuille) l.push({y:borne(Math.round(feuille.getBoundingClientRect().top+scrollY-H0*.12),0,max),s:null,el:feuille,p:[0,1],k:0,tenue:1100}); else l.at(-1).y = max-(parseFloat(getComputedStyle(document.body).paddingBottom)||0);   // MARGE : voir style.css
  crans = l.filter((c,i) => !i || c.y>l[i-1].y+8);
  /* la fenêtre a changé de taille : on reste sur la même étape */
  if(c0){ const meme = c => c.el===c0.el && c.p[0]===c0.p[0]; let i = crans.findIndex(c => meme(c) && c.k===c0.k); if(i<0) i = crans.findIndex(meme); if(i>=0 && (dedans || crante()) && Math.abs(crans[i].y-c0.y)>1){ poser(); iCran = i; scrollTo(0,crans[i].y); } } }
/** arrêt de la rubrique qui contient cet élément */
const lieuVolet = e => crans.find(c => !c.s && volets.includes(c.el) && c.el.contains(e))?.y;
const fin = () => crans.at(-1).y, proche = Y => { let k = 0; crans.forEach((c,i) => { if(Math.abs(c.y-Y)<Math.abs(crans[k].y-Y)) k = i; }); return k; };
let dedans = true;                                                                     // vrai tant qu'on est dans le film, avant la feuille claire
let voyage = 0, vers = 0; const poser = () => { cancelAnimationFrame(voyage); voyage = 0; };
/** va jusqu'à y en douceur ; de loin, la page se rapproche d'abord d'un coup (saut), sans faire défiler tout le film */
function aller(y,duree=640,saut=true){ poser(); y = vers = borne(Math.round(y),0,doc.scrollHeight-innerHeight); if(calme.matches) return scrollTo(0,y); const e = y-scrollY; if(saut && Math.abs(e)>1.3*H0) scrollTo(0,y-Math.sign(e)*.26*H0);
  const a = scrollY, t0 = performance.now(), pas = t => { const u = borne((t-t0)/duree); scrollTo(0,lerp(a,y,saut ? 1-(1-u)**3 : cubique(u))); voyage = u<1 ? requestAnimationFrame(pas) : 0; }; voyage = requestAnimationFrame(pas); }
V.aller = aller; V.crans = () => crans; V.occupe = () => voyage!==0 || !!D?.sens;           // vrai pendant que la page passe d'un cran à l'autre
const ouEnEst = () => voyage ? vers : scrollY, loupe = () => (window.visualViewport?.scale||1)>1.05;   // loupe : page agrandie avec deux doigts, on ne touche à rien
let tCran = -1e9, sCran = 1, tenue = 0, enAttente = 0, pousse = 0;                                  // instant et sens du dernier cran, temps minimal d'affichage (ms), cran demandé un peu trop tôt, début de poussée
/** passe au cran suivant (1) ou précédent (-1) */
function cran(sens){ const Y = ouEnEst(), k = sens>0 ? crans.findIndex(c => c.y>Y+6) : crans.length-1-[...crans].reverse().findIndex(c => c.y<Y-6); if(k<0 || k>=crans.length) return; const clair = !crans[k].s, dela = clair!==!crans[iCran]?.s; tCran = performance.now(); sCran = sens; tenue = dela ? 1250 : sens>0 ? crans[k].tenue : 520; enAttente = pousse = 0; iCran = k; aller(crans[k].y, dela ? 950 : clair ? 780 : 640, !dela && !clair); }   // la feuille claire, elle, glisse vraiment sur l'écran : pas de saut
/** place directement la page sur l'étape k d'une scène, sans voyage (survol d'une liste) */
V.rejoindre = (s,k) => { const p = etapes(s)[k], i = crans.findIndex(c => c.s===s && c.p[0]===p[0]); if(i<0) return; poser(); iCran = i; scrollTo(0,crans[i].y); };
/** le geste nous concerne-t-il ? oui dans le film, non dans la feuille claire, qui se lit avec le défilement ordinaire */
const concerne = sens => crans.length>1 && (sens>0 ? !feuille || ouEnEst()<fin()-4 : ouEnEst()<=fin()+4 && ouEnEst()>4);

/* molette et pavé tactile. Un pavé envoie encore des mouvements une bonne seconde après que les doigts sont partis : cet élan est absorbé, seule une nouvelle impulsion compte. */
const SEUIL = 24, MAC = /Mac/.test(navigator.platform), G = {t:-1e9,t0:0,ev:[],elan:0,sens:0,pris:false,pic:0,creux:1e9};
const debit = (t,a,b=0) => { let q = 0; for(const e of G.ev) if(e.t>t-a && e.t<=t-b) q += e.d; return q/(a-b); };   // pixels par milliseconde, entre t-a et t-b
if(film) addEventListener('wheel',e => {
  if(!e.deltaY || e.ctrlKey || e.defaultPrevented || loupe() || Math.abs(e.deltaX)>Math.abs(e.deltaY)) return; const liste = e.target.closest?.('.rep-titres'); if(liste && liste.scrollHeight>liste.clientHeight+2) return;
  const t = e.timeStamp||performance.now(), sens = Math.sign(e.deltaY), d = Math.abs(e.deltaY)*(e.deltaMode===1 ? 34 : e.deltaMode===2 ? H0 : 1);
  if(t-G.t>140 || sens!==G.sens){ Object.assign(G,{ev:[],elan:0,pris:false,pic:0,creux:1e9,sens}); enAttente = 0; }
  G.t = t; G.ev.push({t,d}); while(G.ev[0].t<t-520) G.ev.shift();
  if(!G.pris && !concerne(sens)){ if(voyage) poser(); return; }
  if(!e.cancelable){ const l = crans.at(-2).y; if(sens<0 && scrollY<l) scrollTo(0,l); return; }        // élan parti de la feuille claire : il s'arrête à la dernière image du film
  e.preventDefault();
  if(G.pris){                                                                            // geste déjà compté : son élan s'éteint-il, ou y a-t-il une nouvelle poussée ?
    const v = debit(t,80); G.pic = Math.max(G.pic,v); if(v<.75*G.pic) G.creux = Math.min(G.creux,v);
    const relance = v>G.creux*1.7+.12, continu = t-tCran>=tenue && t-G.t0>500 && debit(t,250)>Math.max(.25,.72*debit(t,500,250));
    if(!relance && !continu) return; Object.assign(G,{pris:false,elan:SEUIL,pic:0,creux:1e9}); if(!concerne(sens)) return;
  } else G.elan += d*(MAC && !e.deltaMode && e.deltaY%1 ? 5 : 1);                       // sur Mac, une molette à crans envoie de très petites valeurs, à virgule
  if(G.elan<SEUIL){ pousse = sens*G.elan/SEUIL; return; }
  Object.assign(G,{pris:true,t0:t,elan:0,pic:0,creux:1e9}); const reste = tCran+(sens===sCran?tenue:Math.min(tenue,280))-t; if(reste<=0) cran(sens); else if(reste<tenue*.45) enAttente = sens;
},{passive:false});

/* au doigt : la page suit un peu le mouvement, puis passe au cran suivant ou revient à sa place */
let D = null;
if(film) addEventListener('touchstart',e => { const p = e.touches[0]; D = e.touches.length>1 || loupe() || e.target.closest?.('.repere,.barre') ? null : {x:p.clientX,y:p.clientY,sens:0,f:e.target.closest?.('.parcours'),ev:[[performance.now(),p.clientY]]}; },{passive:true});
if(film) addEventListener('touchmove',e => { if(!D) return; if(e.touches.length>1){ D = null; return; } const p = e.touches[0], dy = D.y-p.clientY, dx = D.x-p.clientX;
  if(!D.sens){ const q = Math.sign(dy); if(Math.hypot(dx,dy)<5){ if(e.cancelable && (q ? concerne(q) : concerne(1) && concerne(-1))) e.preventDefault(); return; }   // premiers pixels : trop tôt pour juger, mais on garde la main
    if(D.f && !D.dans && Math.abs(dy)>Math.abs(dx) && e.cancelable && !voyage && D.f.parcours.peut(q)){ D.dans = true; D.sens = 1; D.f.parcours.prendre(); }   // le doigt est sur un document : il le fait défiler, tant qu'il reste quelque chose à lire
    else if(Math.abs(dy)<=Math.abs(dx) || !concerne(q) || !e.cancelable){ D = null; return; } if(!D.dans){ if(voyage){ scrollTo(0,vers); poser(); } D.sens = 1; D.i = proche(scrollY); } }
  e.preventDefault(); D.ev.push([performance.now(),p.clientY]); if(D.ev.length>12) D.ev.shift(); if(D.dans) return D.f.parcours.bouger(dy);
  const c = crans[D.i], v = crans[D.i+(dy>0?1:-1)]; if(!v) return; const E = v.y-c.y; scrollTo(0, v.s===c.s && v.p[0]===c.p[0] ? c.y+Math.sign(dy)*Math.min(Math.abs(dy),Math.abs(E)) : c.y+E*.36*(1-Math.exp(-Math.abs(dy)/(H0*.35))));
},{passive:false});
const lacher = () => { if(!D?.sens){ D = null; return; } const [t1,y1] = D.ev.at(-1), [t0,yy] = D.ev.find(q => q[0]>t1-90)||D.ev[0], dy = D.y-y1, vit = (yy-y1)/Math.max(1,t1-t0); if(D.dans){ D.f.parcours.lacher(vit); D = null; return; } const c = crans[D.i]; D = null;
  const sens = Math.abs(vit)>.25 && Math.sign(vit)===Math.sign(dy) || Math.abs(dy)>46 ? Math.sign(dy) : 0; scrollY!==c.y && !sens ? aller(c.y,320) : 0; if(sens){ const v = crans[borne(crans.indexOf(c)+sens,0,crans.length-1)]; tCran = performance.now(); tenue = 300; iCran = crans.indexOf(v); aller(v.y,520); } };
for(const n of ['touchend','touchcancel']) addEventListener(n,lacher,{passive:true});

/* au clavier : flèches, Page suivante, Page précédente et barre d'espace */
if(film) addEventListener('keydown',e => { const esp = e.key===' ', sens = e.key==='ArrowDown' || e.key==='PageDown' || esp && !e.shiftKey ? 1 : e.key==='ArrowUp' || e.key==='PageUp' || esp ? -1 : 0;
  if(!sens || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input,textarea,select') || esp && e.target.closest?.('a,button,summary')) return;
  if(!concerne(sens)){ if(sens<0 && e.key!=='ArrowUp' && ouEnEst()>fin()+4 && ouEnEst()-innerHeight*.9<fin()){ e.preventDefault(); aller(fin()); } return; }
  e.preventDefault(); if(performance.now()-tCran>=(e.repeat ? tenue*.85 : 260)) cran(sens); });

/* les liens internes mènent au premier cran de leur image */
if(film) document.addEventListener('click',e => { const a = e.target.closest?.('a[href^="#"]'); if(!a || a.matches('.saut') || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; const c = document.getElementById(a.hash.slice(1)); if(!c) return; e.preventDefault();
  const s = scenes.find(s => s.film && s.el===c); aller(s ? arret(s,etapes(s)[0]) : lieuVolet(c) ?? sommet(c)); try{ history.pushState(null,'',a.hash); }catch{} c.tabIndex = -1; c.focus({preventScroll:true}); });

/** à chaque image : exécute un cran demandé un peu trop tôt, et recale la page si elle s'est arrêtée entre deux crans (barre de défilement, recherche dans la page) */
function tenirCran(h,Y){ if(!crans.length) return; dedans = (voyage ? vers : Y)<fin()-2; if(!voyage && dedans) iCran = proche(Y); else if(!voyage) iCran = crans.length-1;
  if(enAttente && h>=tCran+(enAttente===sCran?tenue:Math.min(tenue,280))){ const q = enAttente; enAttente = 0; if(concerne(q)) cran(q); }
  if(!voyage && !D && h-bouge>200 && Y<fin()-2 && !loupe() && Math.abs(crans[iCran].y-Y)>2) aller(crans[iCran].y,480);
  if(h-G.t>120) pousse *= .86; }

/* ---- la réglette, à droite de l'écran : une frise que l'on parcourt (en anglais, « timeline scrubber »). Un trait par cran, plus long au début de chaque image.
   Au survol, les titres apparaissent ; un clic y mène ; en gardant le bouton appuyé, on la parcourt cran par cran. */
const REP = [...document.querySelectorAll('[data-repere]')].map((el,i) => { const s = scenes.find(s => s.film && s.el.contains(el)), plage = (el.dataset.plage || s && el!==s.el && el.dataset.p || '0 1').split(' ').map(Number); el.id ||= 'sequence-'+(i+1); return {el,s,plage,nom:el.dataset.repere,chap:el.closest('[data-chap]')?.dataset.chap||''}; });
REP.forEach((q,i) => { const a = REP[i-1]; q.tete = !a || q.chap!==a.chap; q.gros = !a || q.s!==a.s || !q.s || q.el.dataset.gros!==undefined; });
const cranRep = q => crans.find(c => c.s===q.s && c.p[1]>q.plage[0]+1e-6), yRep = q => q.s ? cranRep(q)?.y ?? 0 : lieuVolet(q.el) ?? sommet(q.el);
let repere = null;
if(REP.length>2){
  const nav = document.createElement('nav'); nav.className = 'repere'; nav.setAttribute('aria-label','Étapes de la page'); nav.style.setProperty('--n',REP.length);
  nav.innerHTML = `<button class="rep-traits" type="button" aria-expanded="false" aria-controls="rep-titres" aria-label="Choisir une étape de la page">${REP.map(q => `<i${q.gros?' class="gros"':''}></i>`).join('')}<b></b></button><div class="rep-titres" id="rep-titres"><span class="rep-fond"></span>${REP.map(q => `<a href="#${q.el.id}"${q.tete?' class="tete"':''}><small>${q.tete?q.chap:''}</small>${q.nom}</a>`).join('')}</div>`;
  document.querySelector('main').before(nav);
  const traits = nav.firstElementChild, T = [...traits.querySelectorAll('i')], curseur = traits.lastElementChild, titres = nav.lastElementChild, A = [...titres.querySelectorAll('a')], cache = titres.firstElementChild; let vise = -1, ici = -1, attente = 0, doigt = false, but = 0, rang = -1, elan = 0, C = [], tire = false, jt = -1, y00 = 0;
  const mesurer = () => { const tel = innerWidth<821, h = borne(Math.floor((H0-(tel?260:230))/REP.length),tel?7:8,tel?12:14); nav.style.setProperty('--h',h+'px'); nav.style.setProperty('--e',Math.round(h*.42)+'px'); C = T.map(i => i.offsetTop+i.offsetHeight/2); nav.style.setProperty('--c','auto'); nav.style.setProperty('--c',Math.max(...A.map(a => a.firstElementChild.offsetWidth))+'px'); }, ou = x => { const i = borne(Math.floor(x),0,C.length-1); return lerp(C[i],C[Math.min(C.length-1,i+1)],borne(x-i)); };
  const sous = e => { const y = e.clientY-traits.getBoundingClientRect().top; let j = 0; C.forEach((c,i) => { if(Math.abs(c-y)<Math.abs(C[j]-y)) j = i; }); return [j,y]; };
  /** désigne le titre j ; y est la hauteur du pointeur dans les traits, qui s'allongent autour de lui */
  const viser = (j,y) => { T.forEach((t,i) => t.style.setProperty('--g', y===undefined ? +(i===j)*.8 : Math.exp(-(((C[i]-y)/19)**2)).toFixed(3)));
    if(j===vise) return; for(const L of [A,T]){ L[vise]?.classList.remove('vise'); L[j]?.classList.add('vise'); } if(j>=0){ if(vise<0) cache.style.transition = 'opacity .2s'; cache.style.transform = `translateY(${A[j].offsetTop}px)`; cache.style.height = A[j].offsetHeight+'px'; cache.offsetHeight; cache.style.transition = ''; if(tire) A[j].scrollIntoView({block:'nearest'}); } cache.style.opacity = +(j>=0); vise = j; };
  const ouvrir = o => { clearTimeout(attente); if(o && !nav.classList.contains('ouvert')){ mesurer(); titres.scrollTop = A[Math.max(0,ici)].offsetTop-titres.clientHeight/2; } nav.classList.toggle('ouvert',o); traits.setAttribute('aria-expanded',o); if(!o) viser(-1); };
  const partir = (j,duree) => { tCran = performance.now(); tenue = 300; enAttente = 0; aller(yRep(REP[j]),duree); };
  nav.addEventListener('pointerenter',e => { if(e.pointerType==='mouse') ouvrir(true); });
  nav.addEventListener('pointerleave',e => { if(e.pointerType==='mouse' && !tire){ viser(-1); attente = setTimeout(ouvrir,240,false); } });
  /* souris : appuyer mène au trait visé, glisser parcourt les crans ; doigt : appuyer ouvre la liste, glisser parcourt */
  traits.addEventListener('pointerdown',e => { if(e.button) return; doigt = e.pointerType!=='mouse'; y00 = e.clientY; jt = -1; traits.setPointerCapture(e.pointerId); if(!doigt){ tire = true; const [j,y] = sous(e); viser(j,y); partir(jt = j); } });
  traits.addEventListener('pointermove',e => { const [j,y] = sous(e); if(e.pointerType!=='mouse'){ if(!tire && Math.abs(e.clientY-y00)>7){ tire = true; ouvrir(true); } if(!tire) return; } viser(j,y); if(tire && j!==jt) partir(jt = j,420); });
  const finir = e => { const glisse = tire; tire = false; if(e.pointerType!=='mouse' && glisse) setTimeout(ouvrir,420,false); else if(!nav.matches(':hover')) ouvrir(false); traits.dataset.glisse = doigt && glisse ? 1 : ''; };
  traits.addEventListener('pointerup',finir); traits.addEventListener('pointercancel',finir);
  traits.addEventListener('click',e => { if(traits.dataset.glisse){ traits.dataset.glisse = ''; return; } if(doigt || !e.detail) ouvrir(!nav.classList.contains('ouvert')); });
  titres.addEventListener('pointermove',e => { const a = e.target.closest('a'); if(a && e.pointerType==='mouse') viser(A.indexOf(a)); });
  A.forEach((a,j) => { a.addEventListener('click',e => { e.preventDefault(); e.stopPropagation(); partir(j); if(doigt) ouvrir(false); }); a.addEventListener('pointerdown',e => { doigt = e.pointerType!=='mouse'; }); a.addEventListener('focus',() => { if(a.matches(':focus-visible')) viser(j); }); });
  nav.addEventListener('keydown',e => { const j = A.indexOf(document.activeElement); if(e.key==='Escape'){ ouvrir(false); traits.focus(); } else if((e.key==='ArrowDown'||e.key==='ArrowUp') && nav.classList.contains('ouvert')){ e.preventDefault(); A[(j<0 ? ici : j+(e.key==='ArrowDown'?1:-1)+A.length)%A.length].focus(); } });
  nav.addEventListener('focusout',e => { if(!nav.contains(e.relatedTarget) && !nav.matches(':hover')) ouvrir(false); });
  document.addEventListener('pointerdown',e => { if(!nav.contains(e.target)) ouvrir(false); });
  const debut = q => q.el.getBoundingClientRect().top+scrollY-H0*.5;
  repere = {nav, mesurer, suivre(Y){ let k = 0, x; const c = crans[voyage ? proche(vers) : iCran];
      /* rubrique de la feuille claire : son propre trait, quel que soit l'arrêt */
      if(crante() && c && !c.s) x = k = Math.max(0,REP.findIndex(q => q.el===c.el));
      else if(c?.s && (!feuille || (voyage ? vers<fin()-2 : dedans))){ REP.forEach((q,i) => { if(q.s && c && (q.s===c.s ? q.plage[0]<=c.p[0]+1e-6 : enFilm.indexOf(q.s)<enFilm.indexOf(c.s))) k = i; }); x = k; }
      else { REP.forEach((q,i) => { if(!q.s && (debut(q)<=Y+1 || !REP[i-1] || REP[i-1].s)) k = i; }); const f = REP[k+1] ? debut(REP[k+1]) : doc.scrollHeight-innerHeight, a = debut(REP[k]), u = f>a ? borne((Y-a)/(f-a)) : 1; x = Math.min(T.length-1,k+doux(borne((u-.6)/.4))); }
      if(k!==ici){ for(const L of [A,T]){ L[ici]?.classList.remove('ici'); L[k].classList.add('ici'); } T.forEach((t,i) => t.classList.toggle('fait',i<k)); A[ici]?.removeAttribute('aria-current'); A[k].setAttribute('aria-current','true'); ici = k; } but = x; },
    /** le curseur s'enclenche sur son trait avec un léger rebond ; il se décale un peu dès qu'on commence à pousser */
    glisser(dt){ const b = but+pousse*.34; if(rang<0||calme.matches) rang = b; if(Math.abs(b-rang)<.002 && Math.abs(elan)<.01 && curseur.style.transform) return; for(let k=0;k<4;k++){ const q = dt/4; elan += ((b-rang)*420-elan*30)*q; rang += elan*q; } curseur.style.transform = `translateY(${ou(borne(rang,0,T.length-1)).toFixed(2)}px)`; }};
}

/** place laissée au dessin dans chaque scène : de y0 (bas du texte le plus long) à y1 (haut de la note du bas) ; et contenu plus haut que l'écran, qui glissera */
function zones(H){ for(const s of scenes) if(s.film){ s.y0 = 0; s.y1 = H-16; for(const e of s.el.querySelectorAll('.pas,.releve')) s.y0 = Math.max(s.y0,e.offsetTop+e.offsetHeight); for(const e of s.el.querySelectorAll('.credit')) s.y1 = Math.min(s.y1,e.offsetTop-8);
    /* la petite flèche du bas n'apparaît que si elle ne touche pas le texte */
    const fl = s.el.querySelector('.suivre'); if(fl && s.long){ const b = Math.max(...[...s.long.children].map(e => e.offsetTop+e.offsetHeight)); fl.classList.toggle('serree',s.long.offsetTop+b>H-(innerWidth<821?64:74)); }
    if(s.long){ const x = Math.max(0,Math.round(s.long.offsetTop+s.long.offsetHeight-H)); if(x!==s.exc){ s.exc = x; s.el.style.setProperty('--plus',x+'px'); } } } }
new ResizeObserver(() => cadre = '').observe(document.body); for(const s of scenes) if(s.long) new ResizeObserver(() => cadre = '').observe(s.long);
let premiere = true;
function image(h){
  requestAnimationFrame(image); if(document.hidden) return;
  const dt = Math.min(.06,(h-avant)/1000||0); avant = h; if(!calme.matches) temps += dt;
  const H = H0 = sonde.clientHeight||innerHeight, HL = Math.max(H,toile.clientHeight), Y = scrollY, L = H*.5; if(Y!==y0){ bouge = h; y0 = Y; } if(cadre!==innerWidth+'x'+H){ cadre = innerWidth+'x'+H; zones(H); graduer(); repere?.mesurer(); } if(film) tenirCran(h,scrollY); if(repere){ repere.suivre(scrollY); repere.glisser(dt); }
  barre.classList.toggle('serre', Y > (grand ? H*.17 : 24));
  const logo = () => { if(!grand) return; gLogo = calme.matches||gLogo<0 ? +(k>0) : borne(gLogo+(k>0?dt:-dt)/.75); const a = grand.getBoundingClientRect(), b = lien.getBoundingClientRect(), u = cubique(gLogo); petit.style.transform = u>=1 ? '' : `translate(${lerp(a.left-b.left,0,u)}px,${lerp(a.top-b.top,0,u)}px) scale(${lerp(a.width/b.width,1,u)})`; };
  let k = 0, couvert = false; scenes.forEach((s,i) => { const r = s.el.getBoundingClientRect(); s.top = r.top; s.h = r.height; if(s.top<=L) k = i; }); logo();
  let dessus = false, cote = false; for(const d of feuilles){ const r = d.getBoundingClientRect(); if(r.top<=0 && r.bottom>=HL) couvert = true; if(TACTILE.matches ? r.top<120 && r.bottom>-80 : r.top<44 && r.bottom>44) dessus = true; if(r.top<H*.62 && r.bottom>H*.42) cote = true; } barre.classList.toggle('plein',dessus); repere?.nav.classList.toggle('plein',cote);
  scenes.forEach((s,i) => {
    s.dt = dt; s.t = temps; s.W = innerWidth; s.H = H; s.HL = HL; s.etroit = s.W/H<=1 || s.W<=820 && H>480; s.haut = s.film ? 0 : s.top; s.premier = i===0;
    if(!s.film){ if(s.def?.image && s.top<H && s.top+s.h>0) s.def.image(s); return; }
    const vue = i===k || s.tenir && s.top<=L && s.top+s.h>0, avance = (i ? L : 0)-s.top, course = s.h-(i ? 0 : L)-(s.tenir ? L : 0), c = s.vise = borne(avance/course);
    s.p = Math.abs(c-s.p)>.5||calme.matches||!s.vue ? c : s.p+(c-s.p)*(1-Math.exp(-dt*11)); s.vue = vue; s.pret = i===k||vue ? (i===k?tf:1) : 0;
    s.el.classList.toggle('vue',vue); for(const {e,a,b} of s.pas) e.classList.toggle('vu', vue && s.p>=a && s.p<b); s.v = s.g('_v',vue,.45,.25); s.el.classList.toggle('eteinte',!vue && s.v<=0); if(s.toile) s.toile.style.visibility = !vue && s.v<=0 && !s.sale ? 'hidden' : '';
    if(s.exc) s.long.style.transform = `translateY(${-borne(avance-s.a0*course-H*(i?.34:.02),0,s.exc)}px)`; else if(s.long) s.long.style.transform = '';
    const pres = Math.abs(i-k)<=1 || s.v>0 || s.encore; s.encore = s.v>0; if(pres && !s.images){ s.images = 1; for(const im of s.el.querySelectorAll('img[data-src]')){ im.src = im.dataset.src; im.removeAttribute('data-src'); } }
    if(!pres) s.q = {_v:0}; if(s.def?.image && pres) s.def.image(s);
    if(s.toile && s.def?.dessin && (s.v>0 || s.sale)){ const z = Math.min(devicePixelRatio||1,2), w = Math.round(s.W*z), hh = Math.round(HL*z); if(s.toile.width!==w||s.toile.height!==hh){ s.toile.width = w; s.toile.height = hh; }
      const c2 = s.c ||= s.toile.getContext('2d'); c2.setTransform(z,0,0,z,0,0); c2.clearRect(0,0,s.W,HL); if(s.v>0) s.def.dessin(c2,s); s.sale = s.v>0; }
  });
  /* le fond : à chaque changement d'image, la courbe glisse de sa forme actuelle vers la suivante, toujours à la même allure */
  if(!moteur) return; const S = scenes[k], Q = S.def?.fond?.(S) || S.poseFixe();
  if(k!==actif){ depuis = affiche && {pts:affiche.pts.map(p => [p[0],p[1]]), force:affiche.force, voile:affiche.voile, t:affiche.mel>.5?affiche.t1:affiche.t0}; actif = k; tf = depuis && !calme.matches ? 0 : 1; }
  tf = Math.min(1,tf+dt/(S.def?.glisse||GLISSE)); const u = doux(tf);
  affiche = tf>=1 || !depuis ? Q : {pts:Q.pts.map((b,j) => [lerp(depuis.pts[j][0],b[0],u),lerp(depuis.pts[j][1],b[1],u)]), force:lerp(depuis.force,Q.force,u), voile:lerp(depuis.voile,Q.voile,u), t0:depuis.t, t1:Q.mel>.5?Q.t1:Q.t0, mel:u};
  /* pied de page : c'est le fond lui-même qui s'assombrit vers le bas. Il ne bouge pas quand la page rebondit, donc rien de clair n'apparaît dessous. */
  const pied = TACTILE.matches ? (S.nom==='pied' ? 1 : enFilm.length && !feuille ? 0 : borne(1.5-(doc.scrollHeight-innerHeight-Y)/(H*.6))) : 0; if(S.nom==='pied') nuitPied = true; else if(nuit===0) nuitPied = false; nuit += (pied-nuit)*(1-Math.exp(-dt*(nuitPied?3:7))); if(Math.abs(pied-nuit)<.004) nuit = pied;
  /* un fond sur deux quand rien ne presse, et sous les scènes chargées en dessins */
  const remue = moteur.remuer?.(dt); pair++; const tour = pair%2 || !dernier;
  if(!couvert && (tour || remue || !(S.def?.lourd && S.etroit) && (tf<1 || h-bouge<900 || S.def?.fond))){ moteur.dessiner(affiche, 6+temps, H/HL, [HL-H+34,H*.42,nuit]); dernier = 1; }
  if(premiere){ premiere = false; doc.classList.remove('attente'); }   // voir js/debut.js
}
/* téléphone : on quitte la page en effaçant le texte, puis on ouvre la suivante, qui reprend le même fond */
document.addEventListener('click',e => { const a = e.target.closest?.('a[href]'); if(!a || !TACTILE.matches || calme.matches || !moteur || !affiche || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  const u = new URL(a.href); if(u.origin!==location.origin || u.pathname===location.pathname || u.pathname.includes('/exemples/')) return; e.preventDefault(); fermer(); doc.classList.add('sortie');
  setTimeout(() => { try{ sessionStorage.setItem('valtod-fond',JSON.stringify({h:Date.now(),temps,nuit,a:affiche})); }catch{} location.href = u.href; },200); });
addEventListener('pageshow',e => { if(e.persisted) doc.classList.remove('sortie'); });
if(repris && moteur){ nuit = repris.nuit||0; const H = sonde.clientHeight||innerHeight, HL = Math.max(H,toile.clientHeight); moteur.dessiner(affiche,6+temps,H/HL,[HL-H+34,H*.42,nuit]); }   // dessiné tout de suite, avant même que la police soit prête
/* le défilement des scènes a besoin de la police avant de dessiner du texte */
(document.fonts?.load ? Promise.all(['400','500','600'].map(g => document.fonts.load(g+' 20px Outfit'))) : Promise.resolve()).finally(() => requestAnimationFrame(image));
})();

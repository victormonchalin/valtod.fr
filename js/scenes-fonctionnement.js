/* Fonctionnement : la chaîne, étape par étape, puis la source en panne. */
(() => {
const {seg,lerp,borne,doux,cubique,sortie,rebond,alea} = V;
const CASSE = '#F7F4EF', PALE = '#B9C9F0', MARINE = '#0A1B4D', ROUGE = '#FF4D57';
const rond = (c,x,y,l,h,r) => { c.beginPath(); c.roundRect(x,y,l,h,r); };

/* ---- la chaîne : les grains avancent jusqu'à l'étape en cours. En rouge, les données impropres : « Vérifier » les rejette, aucune ne va plus loin. */
const r8 = alea(8), GR = Array.from({length:190},() => ({u0:r8(),j:(r8()+r8()+r8()-1.5)*1.2,sp:.95+.23*r8(),refus:r8()<.10,b:+(r8()<.55),n:[0,0,0,0,1,1,2][Math.floor(r8()*7)],de:r8()*2-1,pale:r8()<.3}));
const ALLURE = .155*4.9;                                                               // étapes parcourues par seconde
/* quelques exemples de ce qui est refusé : trop vieux, ou impossible. [texte, angle de départ en degrés, vers la gauche si négatif] */
const REJETS = [['−99 °C',-40],['prix de 2019',16],['0,009 €',-14],['fichier vide',38]], CADENCE = 2.1, LENT = .6, VIE = 2.3/LENT;                  // LENT : allure des rejets (1 = celle de la version 4)
const ETAPE = [0,1,2,3,3,3,3,4], LIM = [.45,1.45,2.5,4.45,5];
V.scene('chaine',{
  mesure(s){ const p = s.el.querySelector('.plateau').getBoundingClientRect(); const C = [...s.el.querySelectorAll('.noeud i')].map(i => { const r = i.getBoundingClientRect(); return [r.left+r.width/2-p.left, r.top+r.height/2-p.top, i.offsetWidth/2]; });
    s.B = [[0,1,2,3,4,7],[0,1,2,5,6,7]].map(l => l.map(i => C[i])); s.taille = s.W+'x'+s.H; },
  /** trajectoire d'un objet lancé depuis le bord du bouclier : angle a (radians depuis la verticale), q secondes après le choc */
  jet(s,k,a,q,v0,g,x,y,r){ const e = s.vert, w = e ? -1.25+a*.35 : a, f = e ? .62 : 1; return [x+Math.sin(w)*(r+v0*k*f*q), y-Math.cos(w)*(r+v0*k*f*q)+.5*g*k*f*q*q]; },
  /** un grain refusé : choc sur le bouclier, puis croix rouge projetée au-dessus, avec sa traînée */
  ejecter(c,s,g,q,vie,k,al,x,y,r){ q *= LENT; vie *= LENT; const a = (-9+40*g.de)*Math.PI/180, v0 = 335+90*(g.u0*7%1), pos = z => this.jet(s,k,a,z,v0,430,x,y,r), fin = 1-seg(q,vie*.62,vie,x=>x);
    if(q<.42){ const w = q/.42; c.globalAlpha = al*(1-w)*.85; c.strokeStyle = ROUGE; c.lineWidth = lerp(7,1.5,w)*k; c.beginPath(); c.arc(x,y,r*(1.04+.5*sortie(w)),0,7); c.stroke(); }
    c.strokeStyle = ROUGE; c.lineCap = 'round'; for(let i=0;i<5;i++){ const z1 = q-i*.034, z2 = z1-.034; if(z2<0) break; const [x1,y1] = pos(z1), [x2,y2] = pos(z2); c.globalAlpha = al*fin*.5*(1-i/5); c.lineWidth = (6-i)*k; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
    const [px,py] = pos(q), z = 9.5*k*seg(q,0,.16,rebond), o = g.de*2.4*q; c.save(); c.translate(px,py); c.rotate(o); c.globalAlpha = al*fin; c.lineWidth = Math.max(2.6,4.4*k); c.beginPath(); c.moveTo(-z,-z); c.lineTo(z,z); c.moveTo(z,-z); c.lineTo(-z,z); c.stroke(); c.restore(); },
  /** à l'étape « Vérifier » seulement : des exemples lisibles de données refusées, projetés un par un */
  exemples(c,s,k,v,x,y,r){ if(s.n0==null){ s.n0 = s.t; s.nd = -1; } const T = s.t-s.n0, der = Math.floor(T/CADENCE);
    if(der!==s.nd){ s.nd = der; if(!V.calme.matches) s.no[1].firstElementChild.animate([{boxShadow:'0 0 0 9px rgba(185,201,240,.2)',transform:'none'},{boxShadow:'0 0 0 11px rgba(255,77,87,.6)',transform:s.vert?'translateX(2px)':'translateY(2.5px)',offset:.22},{boxShadow:'0 0 0 9px rgba(185,201,240,.2)',transform:'none'}],{duration:900,easing:'ease-out'}); }
    for(let n=Math.max(0,der-Math.ceil(VIE/CADENCE));n<=der;n++){ const q = T-n*CADENCE; if(q>=VIE) continue; const [txt,deg] = REJETS[n%REJETS.length], q1 = q*LENT; let [X,Y] = this.jet(s,k,deg*Math.PI/180,q1,300,255,x,y,r); const f = s.vert ? 14 : Math.max(15,23*k), m = seg(q,0,.5);
      c.save(); c.font = `600 ${f}px Outfit`; const l = c.measureText(txt).width+f*2.5, h = f*1.9; X = Math.max(l/2+8,X); c.translate(X,Y); c.rotate(deg/57.3*.22+(deg<0?-1:1)*.09*q1); c.scale(m,m); c.globalAlpha = v*(1-seg(q,VIE*.66,VIE,x=>x)); c.shadowColor = 'rgba(2,8,28,.45)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#C81E2B'; rond(c,-l/2,-h/2,l,h,h/2); c.fill(); c.shadowColor = 'transparent';
      const z = f*.27, cx = -l/2+f*.95; c.strokeStyle = '#fff'; c.lineWidth = f*.15; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx-z,-z); c.lineTo(cx+z,z); c.moveTo(cx+z,-z); c.lineTo(cx-z,z); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt,-l/2+f*1.6,f*.05); c.restore(); } },
  pt(s,b,u){ const L = s.B[b], i = Math.min(4,Math.max(0,Math.floor(u))), f = u-i, A = L[i], B = L[i+1], d = doux(f); return s.vert ? [lerp(A[0],B[0],d),lerp(A[1],B[1],f)] : [lerp(A[0],B[0],f),lerp(A[1],B[1],d)]; },
  image(s){ const no = s.no ||= [...s.el.querySelectorAll('.noeud,.branche')], k = s.vue ? Math.min(4,Math.floor(s.p*5)) : -1; if(k!==s.k){ s.k = k; no.forEach((n,i) => { const e = i<8 ? ETAPE[i] : 3; n.classList.toggle('on',e<=k); n.classList.toggle('ici',e===k); }); } },
  dessin(c,s){ s.vert = s.etroit; if(s.taille!==s.W+'x'+s.H) this.mesure(s); const {t,v} = s, k = s.vert ? .62 : Math.max(.6,Math.min(s.W/1920,s.H/1080)), cible = s.vue ? LIM[Math.max(0,s.k)] : s.lim||0; s.lim = s.v<.02 ? 0 : (s.lim||0)+(cible-(s.lim||0))*(1-Math.exp(-s.dt*2.4)); const lim = s.lim;
    c.strokeStyle = PALE; c.lineWidth = 2.4; c.lineCap = 'round'; c.setLineDash([.5,9]); for(const b of [0,1]) for(const [a,z,al] of [[0,Math.min(5,lim+.15),.6],[Math.min(5,lim+.15),5,.2]]){ if(z<=a) continue; c.globalAlpha = al*v; c.beginPath(); for(let u=a;u<=z+.001;u+=.04){ const [x,y] = this.pt(s,b,Math.min(5,u)); u===a ? c.moveTo(x,y) : c.lineTo(x,y); } c.stroke(); } c.setLineDash([]);
    const [bx,by,br] = s.B[0][1], ici = s.k===1, passe = borne((lim-.9)*8);                 // le nœud « Vérifier »
    GR.forEach(g => { let u = ((t*.155*g.sp+g.u0)%1)*4.9; const tri = g.refus && u>1;
      if(tri){ const q = (u-1)/(ALLURE*g.sp), vie = 1.55/LENT; if(q<vie && passe>0) this.ejecter(c,s,g,q,vie,k,v*passe*(ici?1:.62),bx,by,br); return; }
      if(u>lim+.2) return; let [x,y] = this.pt(s,g.b,u), al = v*borne(u*5)*borne((4.8-u)*5)*borne((lim+.2-u)*4); const amp = 30*k*(1-.85*seg(u,0,2,cubique))*Math.min(1,u*3)*(1+.3*Math.sin(u*5+g.u0*9)); if(s.vert) x += g.j*amp; else y += g.j*amp;
      if(al<=0) return; c.globalAlpha = al;
      if(g.b && u>3){ const z = 4; c.fillStyle = ['#4DCB6C','#F2C21A','#FF9E3D'][g.n]; c.fillRect(x-z,y-z,2*z,2*z); }
      else { c.fillStyle = g.refus ? ROUGE : g.pale ? PALE : CASSE; c.beginPath(); c.arc(x,y,Math.max(2.4,(g.refus?5.6:4.8)*k),0,7); c.fill(); } });
    if(ici && lim>.95) this.exemples(c,s,k,v,bx,by,br); else s.n0 = null;
    if(lim>4.7) [0,1].forEach(b => { const u = (t*.24+b*.5)%1, z = lerp(3.15,5,doux(u)), [x,y] = this.pt(s,b,z), al = v*borne((lim-4.7)*5)*borne(u*7)*borne((1-u)*9), f = (s.vert?.38:Math.max(.6,k))*lerp(1,.6,borne((z-4.3)*1.4)); if(al<=0) return; c.save(); c.globalAlpha = al; c.translate(x,y); c.scale(f,f); c.shadowColor = 'rgba(2,8,28,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 8; c.fillStyle = '#fff';
      if(!b){ rond(c,-84,-32,168,64,14); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = MARINE; c.font = '600 38px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2,425 €',0,3); }
      else { rond(c,-72,-42,144,84,14); c.fill(); c.shadowColor = 'transparent'; ['#D3101E','#FF9E3D','#F2C21A','#1B47A8'].forEach((h,j) => { c.fillStyle = h; c.fillRect(-56,-28+j*16.5,10,10); c.fillStyle = '#B9C5DF'; rond(c,-36,-27+j*16.5,[90,76,60,82][j],8,4); c.fill(); }); }
      c.restore(); }); c.globalAlpha = 1; }
});

/* ---- une source en panne : trois essais, puis « n.d. », et le bulletin part quand même */
V.scene('panne',{ image(s){ const l = s.l ||= [...s.el.querySelectorAll('.lecture li')], a = s.g('a',s.vue,6.4,.2); const T = [.04,.10,.16,.22,.34,.40,.46];
  l.forEach((e,i) => { const em = e.querySelector('em'), panne = e.dataset.panne!==undefined; let etat = a<T[i] ? '' : 'lit'; if(panne){ if(a>=.86) etat = 'nd'; else if(a>=T[i]) em.dataset.t = 'essai '+(a<.46?1:a<.66?2:3); } else if(a>=T[i]+.07) etat = 'recu'; if(e.className!==etat) e.className = etat; });
  s.el.querySelector('.parti').classList.toggle('on',a>=.95); } });
})();

/* Bulletin carburants : la courbe des prix, les stations de France, le département inventé. */
(() => {
const {seg,lerp,borne,doux,cubique,rebond,melange,rouleau,alea} = V;
const CASSE = '#F7F4EF', CIEL = '#87A5E8', PALE = '#B9C9F0', MARINE = '#0A1B4D', NUIT = '#02081C', ETIQ = '#DDE5F6', ROUGE = '#C9202C';
const etiquette = (c,x,y,txt,f,m,a,fond=ETIQ,encre=MARINE,centre=.5) => { if(m<=0||a<=0) return; c.save(); c.globalAlpha = a; c.translate(x,y); c.scale(m,m); c.font = `600 ${f}px Outfit`; const l = c.measureText(txt).width+f*1.2, h = f*1.75; c.shadowColor = 'rgba(2,8,28,.35)'; c.shadowBlur = f*.8; c.shadowOffsetY = f*.3; c.fillStyle = fond; c.beginPath(); c.roundRect(-l*centre,-h,l,h,f*.35); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = encre; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt,-l*centre+f*.6,-h/2+f*.05); c.restore(); };

/* ---- la courbe des prix : elle se trace toute seule, à la même allure pour tout le monde, quel que soit le défilement. Le fond de la page suit la courbe. */
const P = window.PRIX, val = f => { if(f<=P.x[0]) return P.p[0]; const n = P.x.length-1; if(f>=P.x[n]) return P.p[n]; let a = 0, b = n; while(b-a>1){ const m = a+b>>1; P.x[m]<=f ? a = m : b = m; } return lerp(P.p[a],P.p[b],(f-P.x[a])/(P.x[b]-P.x[a])); };
const FIN = P.x[P.x.length-1], K = P.cles.map(c => c[1]), DUREE = 4.3;                                       // secondes, de 2016 à 2026
/* allure du tracé : elle ralentit aux dates importantes, sans jamais s'arrêter */
const NM = 600, cloche = (x,c,l,h) => h*Math.exp(-(((x-c)/l)**2)), MARCHE = [0]; for(let i=1;i<=NM;i++){ const x = (i-.5)/NM*FIN; MARCHE.push(MARCHE[i-1]+1+cloche(x,0,.05,1.4)+cloche(x,K[1],.036,2.4)+cloche(x,K[3],.04,1.1)+cloche(x,K[4],.05,2.6)); }
const date = u => { const v = borne(u)*MARCHE[NM]; let a = 0, b = NM; while(b-a>1){ const m = a+b>>1; MARCHE[m]<=v ? a = m : b = m; } return lerp(a,b,(v-MARCHE[a])/(MARCHE[b]-MARCHE[a]))/NM*FIN; };
/* la même courbe, sans ses petites secousses hebdomadaires, pour le fond */
const NL = 700, BRUTE = Array.from({length:NL+1},(_,i) => val(i/NL*FIN)), LISSE = BRUTE.map((_,i) => { let s = 0, w = 0; for(let k=-26;k<=26;k++){ const g = Math.exp(-k*k/200), j = Math.min(NL,Math.max(0,i+k)); s += g*BRUTE[j]; w += g; } return s/w; });
const lisse = f => { const q = borne(f/FIN)*NL, a = Math.min(NL-1,Math.floor(q)); return lerp(LISSE[a],LISSE[a+1],q-a); };
V.scene('prix',{ glisse:1.1,
  geo(s){ const e = s.etroit, m = e ? .06 : .078, b = e ? s.y1-36 : s.H*.817, h = e ? Math.min(s.H*.34,b-s.y0-64) : Math.min(s.H*.40,b-s.y0-s.H*.075); return {X:f => s.W*(m+f*(1-2*m)), F:x => (x/s.W-m)/(1-2*m), Y:p => b-(p-1)/1.38345*h, A:e ? s.y1-8 : s.H*.925}; },
  image(s){ s.f = date(V.calme.matches ? +s.vue : s.g('trace',s.vue && s.pret>.45,DUREE,.3)); },
  fond(s){ const g = this.geo(s), f = s.f||0; return {pts:V.Formes.XH.map(x => [x,(s.haut+g.Y(lisse(Math.min(f,g.F(x*s.W/2))))+4)/s.H]), force:.05, t0:0, t1:0, mel:0, voile:0}; },
  dessin(c,s){ const g = this.geo(s), f = s.f||0, t = s.t, v = s.v*seg(s.pret,.4,.85,x=>x), e = s.etroit, fs = e ? 14 : Math.max(15,Math.min(27,s.W*.0145)); c.lineJoin = c.lineCap = 'round'; c.textBaseline = 'alphabetic';
    c.textAlign = 'center'; c.font = `500 ${fs}px Outfit`; c.fillStyle = CASSE; for(const [a,x] of P.annees){ c.globalAlpha = v*lerp(.6,1,borne((f-x)*20)); c.fillText(a,g.X(x)+(x<.01?fs:0),g.A); }
    c.globalAlpha = v; c.strokeStyle = MARINE; c.lineWidth = e ? 3.5 : 5; c.beginPath(); c.moveTo(g.X(P.x[0]),g.Y(P.p[0])); for(let i=1;i<P.x.length&&P.x[i]<f;i++) c.lineTo(g.X(P.x[i]),g.Y(P.p[i])); c.lineTo(g.X(f),g.Y(val(f))); c.stroke();
    const point = (x,y,r,h,b=MARINE) => { if(r<=0) return; c.globalAlpha = v; c.beginPath(); c.arc(x,y,r,0,7); c.fillStyle = h; c.fill(); c.strokeStyle = b; c.lineWidth = e?3:4.5; c.stroke(); };
    /* à chaque date importante, une fiche : la date, le prix */
    const fiche = (k,quand,haut,centre,q=1,fin=0,place=1) => { const m = s.g('f'+k,s.vue && f>=K[k]-.005,.55,.2); if(m<=0) return; const x = g.X(K[k]), y = g.Y(val(K[k])), h = haut*seg(m,0,.7), a = Math.max(11.5,fs*.86)*q, b = fs*1.28*q;
      if(haut>40){ c.globalAlpha = v; c.strokeStyle = CASSE; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-h); c.stroke(); }
      if(fin) for(let i=0;i<2;i++){ const w = (t*.6+i/2)%1; c.globalAlpha = v*(1-w)*.8*m; c.strokeStyle = CASSE; c.lineWidth = 2.5; c.beginPath(); c.arc(x,y,12+w*50,0,7); c.stroke(); }
      if(k) point(x,y,(fin?(e?9:13):(e?6:9))*Math.min(1,m*2),fin?'#C81E2B':CASSE,fin?CASSE:MARINE);
      const u = seg(m,.15,1,rebond); if(u<=0) return; c.save(); c.globalAlpha = v*borne(m*3)*place; c.translate(x,y-h); c.scale(u,u); c.font = `500 ${a}px Outfit`; const l1 = c.measureText(quand).width; c.font = `600 ${b}px Outfit`; const t2 = P.cles[k][2].replace('.',',')+' €', l = Math.max(l1,c.measureText(t2).width)+fs*1.3*q, H = (a+b)*1.16+fs*.8*q, x0 = -l*centre;
      c.shadowColor = 'rgba(2,8,28,.35)'; c.shadowBlur = fs*.8; c.shadowOffsetY = fs*.3; c.fillStyle = ETIQ; c.beginPath(); c.roundRect(x0,-H,l,H,fs*.55); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = MARINE; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(t2,x0+fs*.65*q,-fs*.52*q-b*.06); c.font = `500 ${a}px Outfit`; c.fillText(quand,x0+fs*.65*q,-H+fs*.42*q+a*.88); c.restore(); };
    /* sur un petit téléphone, la première fiche laisse la place à la deuxième */
    fiche(0,'janvier 2016',e?28:38,e?.1:.06,1,0,e && g.Y(val(K[0]))-g.Y(val(K[1]))<38 ? 1-seg(s.q.f1||0,0,.35,x=>x) : 1); fiche(1,'2018 · Gilets jaunes',e?42:Math.min(84,s.H*.1),e?.42:.5); fiche(3,'mars 2022',e?14:24,.5);
    if(f<K[4]-.001 || f>K[4]+.006) point(g.X(f),g.Y(val(f)),e?6.5:10,CASSE);
    fiche(4,'septembre 2026',e?20:32,e?.84:.72,1.16,1);
    c.globalAlpha = 1; c.textAlign = 'left'; }
});

/* ---- les stations-service de France */
const brut = atob(window.STATIONS), ST = new Float32Array(brut.length/2); for(let i=0;i<ST.length;i++) ST[i] = (brut.charCodeAt(2*i)|brut.charCodeAt(2*i+1)<<8)/65535*1.1;
const NS = ST.length/2, al = alea(4), BRUT = Array.from({length:64},() => [Math.floor(al()*NS),al()*3,(1.93+al()*.62).toFixed(3).replace('.',',')]), ECL = Array.from({length:110},() => [Math.floor(al()*NS),al(),1.6+al()*2]);
const DEP = window.FRANCE.dep.map(([code,,an]) => { const p = new Path2D(); let x = 9; for(const a of an){ const n = a.split(' '); x = Math.min(x,n[0]/1e4); for(let i=0;i<n.length;i+=2) p[i?'lineTo':'moveTo'](n[i]/1e4,n[i+1]/1e4); p.closePath(); } return [code,p,x]; });
V.scene('stations',{
  image(s){ rouleau(s.r ||= s.el.querySelector('.rouleau'), s.vue && s.g('n',s.vue,.5,.05)>=1 ? '9 800' : '0 000'); },
  dessin(c,s){ const {W,H,t} = s, e = s.etroit, a = s.g('a',s.vue,2.2,.3), br = s.g('b',s.vue&&s.p>.5,1,.4), T = e ? Math.min(W*.92/1.075,H-s.y0-26) : Math.min(H*.80,W*.47), x0 = e ? (W-T*1.075)/2 : W*.934-T*1.075, y0 = e ? s.y0+12+Math.max(0,H-s.y0-26-T)*.4 : H*.54-T/2, k = T;
    c.save(); c.translate(x0+T*.54,y0+T*.52); c.scale(k,k); c.translate(-.54,-.52);
    for(const [,p,x] of DEP){ const u = seg(a,.02+x*.22,.30+x*.22); if(u<=0) continue; c.globalAlpha = .10*u*s.v; c.fillStyle = CIEL; c.fill(p); c.globalAlpha = .42*u*s.v; c.strokeStyle = PALE; c.lineWidth = 1.2/k; c.stroke(p); }
    const n = Math.floor(NS*seg(a,.28,.95,cubique)), r = (e?1.7:Math.max(2,T/300))/k; c.fillStyle = CASSE; c.globalAlpha = .9*s.v; for(let i=0;i<n;i++) c.fillRect(ST[2*i]-r/2,ST[2*i+1]-r/2,r,r);
    if(a>=1) for(const [i,b,d] of ECL){ const u = ((t/d+b*5)%3); if(u<1){ const g = Math.sin(Math.PI*u)**2; c.fillStyle = '#fff'; c.globalAlpha = .16*g*s.v; c.beginPath(); c.arc(ST[2*i],ST[2*i+1],(2+6*g)/k,0,7); c.fill(); c.globalAlpha = g*s.v; c.beginPath(); c.arc(ST[2*i],ST[2*i+1],(1.4+1.5*g)/k,0,7); c.fill(); } }
    c.restore();
    if(br>0){ const f = e?11:Math.max(13,T*.0225); c.font = `500 ${f}px Outfit`; c.textAlign = 'center'; c.textBaseline = 'middle'; BRUT.forEach(([i,d,q],n) => { const u = (t/2.6+d)%3; if(u>=1||n/64>br*1.2) return; const g = Math.sin(Math.PI*u)**.7*br*s.v, x = x0+ST[2*i]*T, y = y0+ST[2*i+1]*T; c.globalAlpha = g; c.fillStyle = '#12307F'; c.beginPath(); c.roundRect(x-f*1.75,y-f*.85,f*3.5,f*1.7,f*.35); c.fill(); c.fillStyle = CASSE; c.fillText(q,x,y+f*.05); }); c.textAlign = 'left'; }
    c.globalAlpha = 1; }
});

/* ---- un département inventé, vu par les prix */
const {CEL,CONTOUR,STN} = V.departement, TA = [CASSE,CIEL,ROUGE], TT = [ROUGE,CASSE,'#3A69DC'], DEC = [[.05,-.035],[-.055,-.005],[.005,.055]];
const BUL = [[.42,-.33,'2,431'],[-.62,-.10,'2,409'],[.10,.66,'2,442']];
/* familles de stations et stations à sec, dans les proportions de l'exemple */
const hz = alea(11), FAM = STN.map(() => { const u = hz(); return u<.145 ? 0 : u<.607 ? 1 : u<.775 ? 2 : 3; }), CF = ['#FF4D57',CASSE,CIEL,'#4F7BE8'], TX = [.71,.074,.068,.034], VUS = [0,0,0,0], TOT = [0,1,2,3].map(f => FAM.filter(x => x===f).length), SEC = FAM.map(f => VUS[f]++ < Math.round(TX[f]*TOT[f]));
V.scene('territoire',{
  dessin(c,s){ const {W,H,t} = s, e = s.etroit, i = Math.min(3,Math.floor(s.p*4)), a = s.g('a',s.vue,1,.3), u1 = s.g('u1',s.vue&&i>=1,1), u2 = s.g('u2',s.vue&&i>=2,1), u3 = s.g('u3',s.vue&&i>=3,1.1), R = e ? Math.max(50,Math.min(W*.385,(s.y1-s.y0-16)/2.1)) : Math.min(W*.195,H*.36), k = R*lerp(.5,1,seg(a,0,1)), ec = seg(u1,.1,.8,doux)*(1-seg(u2,.1,.7,doux)), X = e?W/2-.086*R:W*.685, Y = e?lerp(s.y0,s.y1,.48):H*.54;
    c.save(); c.translate(X,Y); c.scale(k,k); c.globalAlpha = s.v*borne(a*2); c.lineJoin = c.lineCap = 'round';
    for(const [ar,ty,x,y,p] of CEL){ const d = (x+1.1)/2.2*.45; let h = melange('#1C3E9C',TA[ar],seg(u1,d,d+.5)); const f2 = seg(u2,d,d+.5), f3 = seg(u3,d,d+.5); if(f2>0) h = f2>=1 ? TT[ty] : melange(TA[ar],TT[ty],f2); if(f3>0) h = melange(TT[ty],'#12307F',f3); c.save(); c.translate(DEC[ar][0]*ec,DEC[ar][1]*ec); c.fillStyle = h; c.fill(p); c.strokeStyle = f3>.5 ? 'rgba(135,165,232,.16)' : 'rgba(10,27,77,.42)'; c.lineWidth = 1.4/k; c.stroke(p); c.restore(); }
    if(ec<.01){ c.strokeStyle = CASSE; c.lineWidth = 2.6/k; c.stroke(CONTOUR); }
    const q = e ? .6 : Math.max(.8,Math.min(1.25,R/264)); STN.forEach(([x,y,ar,ty],n) => { const p = seg(a,.45+n*.003,.65+n*.003,rebond); if(p<=0) return; let h = melange(CASSE,ar<2?MARINE:CASSE,u1); if(u2>0) h = u2>.5 ? (ty===1?MARINE:CASSE) : h; const px = x+DEC[ar][0]*ec, py = y+DEC[ar][1]*ec, w = seg(u3,(x+1.1)/2.2*.35,(x+1.1)/2.2*.35+.4,cubique), f = FAM[n];
      if(w<1){ c.globalAlpha = s.v*(1-w); c.fillStyle = h; c.beginPath(); c.arc(px,py,(e?2.6:4.4)*p/k,0,7); c.fill(); }
      if(w>0){ c.globalAlpha = s.v*w; const r = (f?6.4:9.6)*q/k; if(SEC[n]){ if(!f){ const b = (t*.7+n*.17)%1; c.globalAlpha = s.v*w*(1-b)*.7; c.strokeStyle = CF[0]; c.lineWidth = 2*q/k; c.beginPath(); c.arc(px,py,r+18*q/k*b,0,7); c.stroke(); c.globalAlpha = s.v*w; } c.fillStyle = NUIT; c.beginPath(); c.arc(px,py,r*1.12,0,7); c.fill(); c.strokeStyle = CF[f]; c.lineWidth = 2.6*q/k; c.stroke(); const b = r*.46; c.beginPath(); c.moveTo(px-b,py-b); c.lineTo(px+b,py+b); c.moveTo(px-b,py+b); c.lineTo(px+b,py-b); c.stroke(); } else { c.fillStyle = CF[f]; c.beginPath(); c.arc(px,py,r,0,7); c.fill(); } } });
    c.restore();
    BUL.forEach(([x,y,v],n) => { const m = seg(u1,.5+n*.1,.8+n*.1,rebond)*(1-seg(u2,0,.25)); etiquette(c,X+(x+DEC[n][0]*ec)*R,Y+(y+DEC[n][1]*ec)*R,v,e?17:Math.max(19,R*.085),m,s.v,'#fff'); }); }
});
})();

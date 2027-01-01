/* Bulletin sécurité civile : six risques, l'heure de chaque source, le département couche par couche, les autres rubriques, la montagne, l'été et la mer, les alarmes silencieuses. */
(() => {
const {seg,lerp,borne,doux,cubique,entree,sortie,rebond,melange,alea,dessineIcone,Formes} = V;
const CASSE = '#F7F4EF', CIEL = '#87A5E8', PALE = '#B9C9F0', MARINE = '#0A1B4D', NUIT = '#02081C';
const pouls = u => { const g = (c,l) => Math.exp(-(((u-c)/l)**2)); return .15*g(.20,.050)-.14*g(.385,.026)+g(.45,.034)-.34*g(.525,.030)+.24*g(.72,.062); }, mod = (a,b=1) => ((a%b)+b)%b;
const boite = (c,x,y,l,h) => c.fillRect(x,y,l,h);

/* ---- les six risques : la ligne de crête devient l'eau, la houle, les flammes, la brume, le pouls, puis s'éteint */
const NR = 6, r5 = alea(5), PAR = Array.from({length:150},() => [r5(),r5(),.6+.4*r5(),r5()]);
const SAP = []; for(let x=-30;x<3400;x+=46) SAP.push([x+r5()*44-22,105+130*r5(),.36+.1*r5()]); SAP.sort((a,b) => b[1]-a[1]);
const VILLE = []; for(let x=-30;x<3400;){ const n = 3+Math.floor(r5()*3), w = n*30+16, m = 3+Math.floor(r5()*6), F = []; for(let i=0;i<n;i++) for(let j=0;j<m;j++) if(r5()<.62) F.push([14+i*30,16+j*30,r5()]); VILLE.push([x,w,m*30+20,F]); x += w+[4,4,18,34][Math.floor(r5()*4)]; }
const MAIS = [[1080,190,140],[1322,226,182],[1618,176,134]], CHEM = [[1092,742,0,1],[1222,790,1.7,.85],[1386,716,3.1,1.1]];
const CR = [ (x,t) => .775+.011*Math.sin(x*4.6-t*2.6)+.007*Math.sin(x*8.3+t*2), (x,t) => .800-.034*Math.sin(x*3.7-t*5.4)-.020*Math.sin(x*6.9-t*7.6+1),
  (x,t) => .812-.060*Math.max(0,Math.sin(x*6.3+1.4*Math.sin(t*2.3)))**1.5*(.72+.28*Math.sin(t*6.1+x*9))-.030*Math.max(0,Math.sin(x*12.7-t*4.4)), (x,t) => .812+.012*Math.sin(x*2.9+t*1.1)+.05*(x-1)**2,
  (x,t) => .846-.104*pouls(mod((x-t*1.05)/.86)), (x,t,n) => lerp(.93,1.2,n)+.06*(x-1)**2 ];
const FORCE = [.10,.45,.22,.60,.05,.30], COUL = [4,4,0,3,0,0];
V.scene('risques',{
  debut(s){ s.k = Array(NR).fill(0); },
  avance(s){ const i = s.i = Math.min(NR-1,Math.floor(s.p*NR)); for(let j=0;j<NR;j++) s.k[j] = s.g('k'+j,s.vue&&j===i || !s.vue&&s.k[j]>0&&j===i,.5,.5); s.noir = s.g('noir',s.vue&&i===5,1.1,.2); },
  image(s){ this.avance(s); },
  fond(s){ const w = s.k.map(doux), som = w.reduce((a,b) => a+b,0), i = s.i||0, t = s.t; let f = 0; const p = som>.01 ? w.map(v => v/som) : w.map((_,j) => +(j===i));
    const pts = Formes.XH.map(x => { let y = 0; for(let j=0;j<NR;j++) if(p[j]>.001) y += p[j]*(j===4 ? .838+.006*Math.sin(x*2.6-t*1.05) : CR[j](x,t,seg(s.noir||0,.35,1,doux))); return [x,y]; }); p.forEach((v,j) => f += v*FORCE[j]);
    if(i!==s.i1){ s.i0 = s.i1 ?? i; s.i1 = i; } const m = w[i]; return {pts,force:f,t0:COUL[s.i0],t1:COUL[i],mel:som>.01?m:1,voile:0}; },
  dessin(c,s){ const {W,H,t} = s, e = s.etroit, z = H/1080*(e?.62:1), L = W/z, bas = H/z, dx = e ? L*.5-1390 : Math.max(L*.735-1400,L*.60-1300); c.save(); c.scale(z,z); c.translate(0,bas-1080); const pr = seg(s.pret,.45,.95,x=>x), v = s.k.map(k => seg(k,0,1,cubique)*s.v*pr), Y = e ? 1080-H/z : 0;
    const crete = x => CR[s.i](x*2/L,t,0); 
    if(v[0]>0){ const a = v[0], eau = x => { const y = CR[0](x*2/L,t)*H/z+(1080-bas); return y; }; c.save(); c.beginPath(); c.moveTo(-9,-900); for(let x=-9;x<=L+30;x+=24) c.lineTo(x,eau(x)+16); c.lineTo(L+30,-900); c.closePath(); c.clip(); const g = .775*H/z+1080-bas+lerp(453,148,seg(s.k[0],0,1));
      for(const [x0,w,h] of MAIS){ const x = x0+dx; c.fillStyle = '#08123A'; boite(c,x,g-h-1,w,h+60); boite(c,x+w*.7,g-h-88,22,68); c.beginPath(); c.moveTo(x-20,g-h); c.lineTo(x+w/2,g-h-92); c.lineTo(x+w+20,g-h); c.fill(); c.fillStyle = `rgba(247,244,239,${.92*a})`; for(const q of [.17,.59]) boite(c,x+w*q,g-h+26,w*.24,38); }
      c.restore(); c.strokeStyle = CASSE; c.globalAlpha = .85*a; c.lineWidth = 4.5; c.beginPath(); for(let x=-9;x<=L+30;x+=24) x<0 ? c.moveTo(x,eau(x)+16) : c.lineTo(x,eau(x)+16); c.stroke();
      c.strokeStyle = CIEL; c.lineWidth = 2.4; for(let i=0;i<110;i++){ const [px,py,q] = PAR[i], d = t*q, x = mod(px*(L+400)-d*300,L+400)-200, y = mod(py*(bas+100)+d*1650,bas+100)+1020-bas; c.globalAlpha = .34*a*q; c.beginPath(); c.moveTo(x,y); c.lineTo(x-11,y+58); c.stroke(); } }
    if(v[1]>0){ const a = v[1]; c.strokeStyle = CIEL; c.lineWidth = 2.4; for(let i=0;i<120;i++){ const [px,py,q] = PAR[i], d = t*q, x = mod(px*(L+700)+d*1500,L+700)-400, y = mod(py*(bas+100)+d*1150,bas+100)+1020-bas; c.globalAlpha = .38*a*q; c.beginPath(); c.moveTo(x,y); c.lineTo(x+46,y+36); c.stroke(); }
      c.strokeStyle = CASSE; c.lineWidth = 3; for(let i=100;i<136;i++){ const [px,py,q,r] = PAR[i], d = t*q, x = mod(px*(L+800)+d*2300,L+800)-500, y = 1080-bas+140+py*(bas-340)+12*Math.sin(x*.007+r*6); c.globalAlpha = .30*a*q; c.beginPath(); c.moveTo(x,y); c.lineTo(x+190+280*r,y+6); c.stroke(); } }
    if(v[2]>0){ const a = v[2]; for(let i=0;i<120;i++){ const [px,py,q,r] = PAR[i], h = mod(py+t*q*.36), y = 1010-h*900, x = px*(L+80)-40+34*Math.sin(t*1.7*q+r*6)+h*90; c.globalAlpha = a*q*.95*(1-h)**.7; c.fillStyle = ['#F2A8A2',CASSE,'#FF6A5C'][Math.floor(r*3)]; c.beginPath(); c.arc(x,y,(2.2+3.4*r)*(1-.5*h),0,7); c.fill(); }
      c.globalAlpha = a; c.fillStyle = '#07102F'; c.save(); c.translate(0,(1-a)*150); for(const [x,h,l] of SAP){ if(x>L+60) continue; for(const [o,u,q] of [[0,.42,.52],[.24,.72,.76],[.5,1,1]]){ const w = h*l*q; c.beginPath(); c.moveTo(x,1096-h*(1-o)); c.lineTo(x+w,1096-h*(1-u)); c.lineTo(x-w,1096-h*(1-u)); c.fill(); } } boite(c,-5,1024,L+10,600); c.restore(); }
    if(v[3]>0){ const a = v[3], dy = (1-a)*240; for(const [x1,y0,ph,am] of CHEM){ const x0 = x1+dx, D = []; for(let d=0;d<=1000;d+=d<60?5:20) D.push(d); const g = c.createLinearGradient(x0,0,x0+980,0); [[0,.59],[.4,.36],[1,0]].forEach(([o,q]) => g.addColorStop(o,`rgba(233,238,250,${q})`)); c.globalAlpha = a; c.fillStyle = g;
        const P = D.map(d => [y0+12-36*(1-Math.exp(-d/20))-84*am*(1-Math.exp(-d/300))+15*Math.sin(d*.010-t*2.1+ph)*Math.min(1,d/220), 2+14*(1-Math.exp(-d/16))+.082*d+6*Math.sin(d*.019-t*2.9+ph)*Math.min(1,d/160)]); c.beginPath(); D.forEach((d,i) => c.lineTo(x0+d,P[i][0]-P[i][1]+dy)); for(let i=D.length-1;i>=0;i--) c.lineTo(x0+D[i],P[i][0]+P[i][1]+dy); c.fill(); }
      c.globalAlpha = 1; for(const [x1,y0] of CHEM){ const x0 = x1+dx; c.fillStyle = '#08123A'; c.beginPath(); c.moveTo(x0-19,y0+dy); c.lineTo(x0+19,y0+dy); c.lineTo(x0+31,1090+dy); c.lineTo(x0-31,1090+dy); c.fill(); c.fillStyle = `rgba(247,244,239,${.3*a})`; boite(c,x0-20,y0+26+dy,41,9); }
      c.fillStyle = '#08123A'; for(const [x,y,w] of [[996,960,266],[1261,925,199],[1450,985,280]]) boite(c,x+dx,y+dy,w,1600-y); c.beginPath(); c.moveTo(1450+dx,985+dy); for(let k=0;k<4;k++){ c.lineTo(1450+k*70+dx,945+dy); c.lineTo(1520+k*70+dx,985+dy); } c.fill(); }
    if(v[4]>0){ c.globalAlpha = v[4]; c.strokeStyle = MARINE; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); for(let x=-6;x<=L+6;x+=5){ const y = CR[4](x*2/L,t)*H/z+(1080-bas)-8; x<0 ? c.moveTo(x,y) : c.lineTo(x,y); } c.stroke(); }
    if(v[5]>0){ const dy = (1-v[5])*260; c.globalAlpha = 1; for(const [x,w,h,F] of VILLE){ if(x>L) break; c.fillStyle = '#050C27'; boite(c,x,1086-h+dy,w,h+500); for(const [a,j,r] of F){ const o = .34+(x+a)/L*.42+r*.12, u = borne((s.noir-o)*30); c.fillStyle = melange(CASSE,'#0F1D4D',u); boite(c,x+a,1086-h+j+dy,14,16); } } }
    c.restore(); c.globalAlpha = 1; }
});

/* ---- le même département, couche par couche */
const {CEL,CONTOUR,STN} = V.departement;
const douce = (P,n=14) => { P = [[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]],...P,[2*P.at(-1)[0]-P.at(-2)[0],2*P.at(-1)[1]-P.at(-2)[1]]]; const o = []; for(let i=1;i<P.length-2;i++) for(let k=0;k<n;k++){ const u = k/n; o.push([0,1].map(d => .5*(2*P[i][d]+(P[i+1][d]-P[i-1][d])*u+(2*P[i-1][d]-5*P[i][d]+4*P[i+1][d]-P[i+2][d])*u*u+(3*P[i][d]-P[i-1][d]-3*P[i+1][d]+P[i+2][d])*u**3))); } o.push(P.at(-2)); return o; };
const RIV = [[[.30,1.35],[.22,1],[.05,.72],[.12,.42],[-.02,.16],[.10,-.12],[.02,-.42],[.16,-.72],[.10,-1.3]],[[-1.5,.10],[-1.05,.22],[-.72,.14],[-.42,.30],[-.18,.22],[-.02,.16]],[[1.5,-.20],[1.02,-.02],[.70,-.12],[.46,.02],[.26,-.10],[.10,-.12]]].map(p => douce(p));
const ROU = [[[-1.4,-.62],[-.8,-.40],[-.30,-.20],[.16,-.12],[.62,.10],[1.4,.22]],[[.55,-1.4],[.36,-.72],[.16,-.12],[.26,.30],[.42,.62],[.40,1.4]],[[-.60,.40],[-.25,.12],[.16,-.12]]].map(p => douce(p));
const VIGI = RIV[1].slice(Math.floor(RIV[1].length*.3)), PF = ROU[0].reduce((a,b) => Math.hypot(b[0]-.44,b[1])<Math.hypot(a[0]-.44,a[1])?b:a);
const longs = P => { const d = [0]; for(let i=1;i<P.length;i++) d.push(d[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); return d; }, LR = ROU.map(longs);
const surLa = (r,u) => { const d = LR[r], s = u*d.at(-1); let i = 1; while(i<d.length-1&&d[i]<s) i++; const f = (s-d[i-1])/(d[i]-d[i-1]); return [lerp(ROU[r][i-1][0],ROU[r][i][0],f),lerp(ROU[r][i-1][1],ROU[r][i][1],f)]; };
const ligne = (c,P,u=1) => { const n = (P.length-1)*u; c.beginPath(); c.moveTo(...P[0]); for(let i=1;i<=n;i++) c.lineTo(...P[i]); const f = n%1, i = Math.floor(n); if(f>0&&i<P.length-1) c.lineTo(lerp(P[i][0],P[i+1][0],f),lerp(P[i][1],P[i+1][1],f)); c.stroke(); };
const HS = STN.map((_,i) => i).filter(i => (i*29)%8===3).slice(0,14), h9 = alea(9), VL = Array.from({length:46},() => [h9()*2.2-1.2,h9()*2.1-1.05,.7+.3*h9(),.16+.24*h9()]);
const etiq = (c,x,y,txt,f,m,a,fond='#fff',encre=MARINE) => { if(m<=0||a<=0) return; c.save(); c.globalAlpha = a; c.translate(x,y); c.scale(m,m); c.font = `600 ${f}px Outfit`; const l = c.measureText(txt).width+f*1.1, h = f*1.7; c.fillStyle = fond; c.beginPath(); c.roundRect(-l/2,-h-f*.45,l,h,f*.34); c.moveTo(-f*.4,-f*.5); c.lineTo(f*.4,-f*.5); c.lineTo(0,0); c.fill(); c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt,0,-h/2-f*.42); c.restore(); };
/** une antenne dans sa pastille, de rayon r. coupe : de 0 (elle émet) à 1 (hors service, barrée) */
const antenne = (c,x,y,r,coupe,t,v) => { const z = r/25; c.save(); c.translate(x,y); c.scale(z,z); c.lineCap = c.lineJoin = 'round';
  c.globalAlpha = v; c.fillStyle = CASSE; c.beginPath(); c.arc(0,0,25,0,7); c.fill(); c.strokeStyle = NUIT; c.lineWidth = 2.6; c.stroke();
  const encre = melange(MARINE,'#6B7391',coupe*.25); c.strokeStyle = encre; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0,-3); c.lineTo(0,14.5); c.moveTo(-6.5,14.5); c.lineTo(6.5,14.5); c.stroke(); c.fillStyle = encre; c.beginPath(); c.arc(0,-5.5,3.5,0,7); c.fill();
  /* les ondes : elles partent de l'antenne tant qu'elle émet, clignotent à la coupure, puis restent à peine visibles */
  const saute = coupe>0 && coupe<.5 && Math.floor(coupe*22)%2 ? .15 : 1; for(const [q,d] of [[9,0],[15.5,.35]]){ const onde = coupe<=0 ? .45+.55*Math.max(0,Math.sin((t*1.6-d)*2*Math.PI)) : lerp(1,.4,seg(coupe,.3,.6))*saute; c.globalAlpha = v*onde; for(const w of [0,Math.PI]){ c.beginPath(); c.arc(0,-5.5,q,w-.82,w+.82); c.stroke(); } }
  const b = seg(coupe,.5,1,cubique); if(b>0){ c.globalAlpha = v; for(const [h,l] of [[CASSE,8],['#D3101E',4.2]]){ c.strokeStyle = h; c.lineWidth = l; c.beginPath(); c.moveTo(-13.8,-13.8); c.lineTo(lerp(-13.8,13.8,b),lerp(-13.8,13.8,b)); c.stroke(); } }
  c.restore(); };
V.scene('couches',{
  dessin(c,s){ const {W,H,t} = s, e = s.etroit, i = Math.min(4,Math.floor(s.p*5)), a = s.g('a',s.vue,1,.3), g = [0,1,2,3,4].map(j => s.g('c'+j,s.vue&&i>=j,.75,.4)), R = e ? Math.max(50,Math.min(W*.385,(s.y1-s.y0-12)/2.1)) : Math.min(W*.195,H*.36), k = R*lerp(.6,1,seg(a,0,1)), X = e?W/2-.086*R:W*.685, Y = e?lerp(s.y0,s.y1,.48):H*.54, v = s.v*borne(a*2);
    const passe = j => j===4 ? 1 : 1-seg(g[j+1],0,.6,cubique);
    c.save(); c.translate(X,Y); c.scale(k,k); c.globalAlpha = v; c.lineJoin = c.lineCap = 'round';
    for(const [ar,ty,x,y,p] of CEL){ const d = (x+y+2.2)/4.4*.6, w = seg(g[3],d,d+.4)*passe(3); c.fillStyle = w>0 ? melange(ty===0?'#2048B3':'#1C3E9C','#4DB866',.75*w) : ty===0?'#2048B3':'#1C3E9C'; c.fill(p); c.strokeStyle = 'rgba(2,8,28,.3)'; c.lineWidth = 1.3/k; c.stroke(p); }
    c.save(); c.clip(CONTOUR);
    const o0 = seg(g[0],0,.7,cubique)*passe(0); if(o0>0){ const y = lerp(.8,0,seg(g[0],0,1)), q = c.createLinearGradient(0,-1.2+y,0,1.2+y); [[0,'#0B2A86'],[.36,'#1B4FC4'],[.55,'#87A5E8'],[.63,'#FBF6E6'],[.72,'#FFE05A'],[1,'#F2C21A']].forEach(z => q.addColorStop(...z)); c.globalAlpha = o0*v; c.fillStyle = q; c.fillRect(-1.5,-1.5,3,3); c.strokeStyle = 'rgba(2,8,28,.28)'; c.lineWidth = 1.2/k; for(const z of CEL) c.stroke(z[4]);
      c.strokeStyle = '#fff'; c.lineWidth = (e?2.2:3.4)/k; for(const [px,py,q2,lo] of VL){ const x = mod(px+1.2+t*q2*1.2,2.7)-1.45; c.globalAlpha = .6*o0*q2*v; c.beginPath(); c.moveTo(x,py+.02*Math.sin(x*4+py*9)); c.lineTo(x+lo,py+.02*Math.sin((x+lo)*4+py*9)); c.stroke(); } }
    const s1 = passe(1); if(g[1]>0) RIV.forEach((P,j) => { c.strokeStyle = CIEL; c.globalAlpha = v*lerp(.34,1,s1); c.lineWidth = [12,8,8][j]*(e?.6:1)/k; ligne(c,P,seg(g[1],j*.1,.7+j*.1,cubique)); if(g[1]>=1&&s1>0){ c.strokeStyle = '#fff'; c.globalAlpha = .7*v*s1; c.lineWidth = 2.4/k; c.setLineDash([14/k,40/k]); c.lineDashOffset = -t*90/k; ligne(c,P); c.setLineDash([]); } });
    const w1 = seg(g[1],.6,1,cubique)*s1; if(w1>0){ c.strokeStyle = '#F2C21A'; c.globalAlpha = .3*v*w1; c.lineWidth = (28+10*Math.sin(t*5))*(e?.6:1)/k; ligne(c,VIGI); c.globalAlpha = v*w1; c.lineWidth = 12*(e?.6:1)/k; ligne(c,VIGI); }
    const s2 = passe(2); if(g[2]>0&&s2>0){ ROU.forEach((P,j) => { const u = seg(g[2],j*.1,.65+j*.1,cubique); if(u<=0) return; for(const [h,l,q] of [[NUIT,15,.55],[CASSE,8.500,1]]){ c.strokeStyle = h; c.globalAlpha = v*q*s2; c.lineWidth = l*(e?.55:1)/k; ligne(c,P,u); } });
      if(g[2]>.7) for(let j=0;j<26;j++){ const r = j%3, w = mod(j*.137+t*(.09+.022*(j%4))), [x,y] = surLa(r,j%2?w:1-w); if(r===0&&Math.hypot(x-PF[0],y-PF[1])<.17) continue; c.globalAlpha = v*s2; c.fillStyle = '#2C5FE0'; c.beginPath(); c.arc(x,y,(e?3.4:5.6)/k,0,7); c.fill(); } }
    c.restore(); c.globalAlpha = v; c.strokeStyle = CASSE; c.lineWidth = 2.8/k; c.stroke(CONTOUR);
    /* les antennes du département ; quatorze d'entre elles tombent en panne l'une après l'autre */
    const hsv = s.g('hs',s.vue&&i>=4&&g[4]>=.8,2.6,.3); if(g[4]>0){ const q = e?.62:1; STN.forEach(([x,y],n) => { const d = (x+1.1)/2.2*.45, p = seg(g[4],d,d+.35,rebond); if(p<=0) return; const j = HS.indexOf(n), o = j<0 ? 0 : seg(hsv,.02+j*.012,.14+j*.012,rebond);
      if(o<1){ if(n%2){ const w = mod(t*.8+n*.13); c.globalAlpha = (1-w)*.45*v*(1-o); c.strokeStyle = CASSE; c.lineWidth = 1.6/k; c.beginPath(); c.arc(x,y,(5+17*w)*q/k,0,7); c.stroke(); } c.globalAlpha = v*(1-borne(o)); c.fillStyle = CASSE; c.beginPath(); c.arc(x,y,5*p*q/k,0,7); c.fill(); } });
      const rh = (e?11.5:Math.max(15,Math.min(23,R*.062)))/k; HS.forEach((n,j) => { const o = seg(hsv,.02+j*.012,.14+j*.012,rebond); if(o>0) antenne(c,STN[n][0],STN[n][1],rh*o,borne((hsv-.34-j*.034)/.16),t+j*.21,v); }); }
    c.restore(); const f = e?15:Math.max(17,R*.082), E = q => [X+q[0]*k,Y+q[1]*k];
    etiq(c,X+6,Y+8,'Vent violent',f,seg(g[0],.55,1,rebond),v*passe(0),'#FFF1AB','#5C4800'); etiq(c,...E(VIGI[Math.floor(VIGI.length/3)]),'1,84 m, en hausse',f,seg(g[1],.7,1,rebond),v*s1,'#FFF1AB','#5C4800');
    const p2 = seg(g[2],.6,.9,rebond); if(p2>0&&s2>0){ const [x,y] = E(PF), q = e?.6:.85, w = mod(t*.9); c.globalAlpha = (1-w)*v*s2; c.strokeStyle = CASSE; c.lineWidth = 3; c.beginPath(); c.arc(x,y,(30+46*w)*q,0,7); c.stroke(); c.globalAlpha = v*s2; c.fillStyle = MARINE; c.beginPath(); c.arc(x,y,30*p2*q,0,7); c.fill(); c.lineWidth = 4*q; c.stroke(); c.lineWidth = 7*q; c.beginPath(); c.moveTo(x-13*q,y); c.lineTo(x+13*q,y); c.stroke(); etiq(c,x,y-30*q,'Chaussée inondée',f,seg(g[2],.7,1,rebond),v*s2); }
    c.globalAlpha = 1; }
});

/* ---- les autres rubriques : six petites cartes vivantes */
const BRS = Array.from({length:46},() => [h9(),h9(),.6+.4*h9(),h9()]), BOIS = []; for(let x=4;x<560;x+=27) BOIS.push([x+h9()*18-9,64+64*h9(),.36+.1*h9()]);
const onde = (c,f,bas) => { c.beginPath(); for(let x=-6;x<=542;x+=6) c.lineTo(x,f(x)); if(bas){ c.lineTo(542,bas); c.lineTo(-6,bas); c.fill(); } else c.stroke(); };
const VIE = {
  electricite(c,t,u){ [['#3E68DA',3.4],[CIEL,3.4],[CASSE,4.2]].forEach(([h,e],k) => { c.strokeStyle = h; c.lineWidth = e; onde(c,x => 178+(24+10*u)*Math.sin(2*Math.PI*(x/196-t*.42+k/3))); }); },
  eau(c,t,u){ const y = lerp(136,206,u); [['#2C5FE0',.75,0,7],[CIEL,.55,1.9,6]].forEach(([h,al,de,am]) => { c.fillStyle = h; c.globalAlpha = al; onde(c,x => y+(de?6:0)+am*Math.sin(x*.021+t*1.5*(de?1:-1)+de),302); }); c.globalAlpha = 1; },
  sante(c,t,u,v,tel){ const tete = mod(t*.5,1.5), x0 = tel?410:238, [y0,am] = tel?[178,58]:v<290?[206,64]:[196,86], y = x => y0-am*pouls(mod((x/250)*1.18+.05)); c.lineWidth = 3.4; c.strokeStyle = '#3E68DA'; c.lineJoin = 'round'; c.beginPath(); for(let x=x0;x<=542;x+=2.5) c.lineTo(x,y(x)); c.stroke(); c.strokeStyle = CASSE; c.lineWidth = 4.4; c.beginPath(); let X = 0; for(let x=x0;x<=542;x+=2.5){ const q = (x-x0)/(536-x0); if(q<=tete&&q>tete-.55){ c.lineTo(x,y(x)); X = x; } } c.stroke(); if(X&&tete<1){ c.fillStyle = CASSE; c.beginPath(); c.arc(X,y(X),6.5,0,7); c.fill(); } },
  foret(c,t,u){ const g = c.createRadialGradient(300,328,0,300,328,330); [[0,.95],[.45,.45],[1,0]].forEach(([o,a]) => g.addColorStop(o,`rgba(219,23,31,${a})`)); c.fillStyle = g; c.globalAlpha = lerp(.45,1,u); c.fillRect(0,0,536,298); for(const [px,py,v,r] of BRS){ const h = mod(py+t*.22*v); c.globalAlpha = v*(1-h)*lerp(.35,1,u); c.fillStyle = ['#F2A8A2',CASSE,'#FF6A5C'][Math.floor(r*3)]; c.beginPath(); c.arc(px*536+12*Math.sin(t*2*v+r*6),268-h*190,(1.5+2.2*r)*(1-.4*h),0,7); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = '#071033'; for(const [x,h,l] of BOIS) for(const [o,q,w] of [[0,.42,.52],[.24,.72,.76],[.5,1,1]]){ c.beginPath(); c.moveTo(x,306-h*(1-o)); c.lineTo(x+h*l*w,306-h*(1-q)); c.lineTo(x-h*l*w,306-h*(1-q)); c.fill(); } c.fillRect(0,248,536,60); },
  soleil(c,t,u,v,tel){ const x = tel?478:424, y = 280, r = (tel?44:74)+4*Math.sin(t*2); c.strokeStyle = CASSE; c.lineWidth = 5; c.lineCap = 'round'; c.globalAlpha = lerp(.45,.95,u); for(let k=0;k<18;k++){ const b = k*Math.PI/9+t*.2, e = (k%2?26:40)*lerp(.7,1,u); c.beginPath(); c.moveTo(x+(r+16)*Math.cos(b),y+(r+16)*Math.sin(b)); c.lineTo(x+(r+16+e)*Math.cos(b),y+(r+16+e)*Math.sin(b)); c.stroke(); } c.globalAlpha = 1; c.fillStyle = CASSE; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); },
  releves(){} };
/* ---- montagne, été, mer : trois grandes cartes (grille 536 x 560) */
const NEI = Array.from({length:70},() => [h9(),h9(),.5+.5*h9(),h9()]), COUL2 = Array.from({length:90},() => [h9(),h9(),h9()]);
const crete2 = [[-10,430],[60,372],[118,404],[205,238],[268,176],[318,236],[352,222],[430,330],[474,304],[548,392]], pente = u => { const P = [[262,196],[300,262],[352,330],[424,396],[520,452]], q = Math.min(3.999,Math.max(0,u*4)), i = Math.floor(q); return [lerp(P[i][0],P[i+1][0],q-i),lerp(P[i][1],P[i+1][1],q-i)]; };
Object.assign(VIE,{
  avalanche(c,t,u){ c.fillStyle = '#0B1F63'; c.beginPath(); c.moveTo(-10,600); for(const [x,y] of [[-10,392],[90,300],[176,356],[300,250],[410,318],[548,262]]) c.lineTo(x,y); c.lineTo(548,600); c.fill();
    const g = c.createLinearGradient(0,170,0,520); g.addColorStop(0,'#F7F4EF'); g.addColorStop(.5,'#AFC3F0'); g.addColorStop(1,'#3C64CC'); c.fillStyle = g; c.beginPath(); c.moveTo(-10,600); for(const [x,y] of crete2) c.lineTo(x,y); c.lineTo(548,600); c.fill();
    c.fillStyle = 'rgba(27,71,168,.55)'; c.beginPath(); c.moveTo(268,176); c.lineTo(205,238); c.lineTo(118,404); c.lineTo(150,470); c.lineTo(214,360); c.lineTo(236,300); c.lineTo(250,250); c.closePath(); c.fill();
    for(const [a,b,d] of COUL2){ const w = mod(a+t*.17), [x,y] = pente(w), l = 8+66*w; c.globalAlpha = u*.85*Math.sin(Math.PI*w)**.6; c.fillStyle = d>.35 ? '#FFFFFF' : '#C9D6F5'; c.beginPath(); c.arc(x+(b-.5)*l*.8,y+(d-.5)*l,(2.5+9*w)*(.5+.7*b),0,7); c.fill(); }
    c.fillStyle = '#FFFFFF'; for(const [px,py,q,z] of NEI){ c.globalAlpha = .8*q*u; c.beginPath(); c.arc(mod(px+t*.03*q+.02*Math.sin(t+z*6))*536,mod(py+t*.09*q)*560,1.4+2*z,0,7); c.fill(); } c.globalAlpha = 1; },
  canicule(c,t,u){ const x = 268, y = lerp(420,318,u); const g = c.createRadialGradient(x,y,20,x,y,420); [[0,.95],[.28,.62],[.62,.22],[1,0]].forEach(([o,a]) => g.addColorStop(o,`rgba(219,23,31,${a})`)); c.fillStyle = g; c.globalAlpha = lerp(.3,1,u); c.fillRect(0,0,536,560); c.globalAlpha = 1;
    for(let k=0;k<3;k++){ const w = mod(t*.16+k/3); c.globalAlpha = (1-w)*.5*u; c.strokeStyle = CASSE; c.lineWidth = 3; c.beginPath(); c.arc(x,y,86+150*w,0,7); c.stroke(); } c.globalAlpha = 1; const s2 = c.createLinearGradient(0,y-86,0,y+86); s2.addColorStop(0,'#FFFDF8'); s2.addColorStop(1,'#FFD9A8'); c.fillStyle = s2; c.beginPath(); c.arc(x,y,82+3*Math.sin(t*2),0,7); c.fill();
    c.lineCap = 'round'; for(let k=0;k<5;k++){ c.strokeStyle = `rgba(247,244,239,${(.5-.07*k)*u})`; c.lineWidth = 5; c.beginPath(); for(let q=0;q<=536;q+=8) c.lineTo(q,418+k*21+7*Math.sin(q*.026+t*2.1+k*1.3)); c.stroke(); } },
  mer(c,t,u){ const ph = 424; c.fillStyle = '#08123A'; c.beginPath(); c.moveTo(ph-34,452); c.lineTo(ph-15,214); c.lineTo(ph+15,214); c.lineTo(ph+34,452); c.fill(); c.fillRect(ph-22,202,44,13); c.fillRect(ph-13,170,26,34); c.beginPath(); c.moveTo(ph-18,172); c.lineTo(ph,150); c.lineTo(ph+18,172); c.fill(); c.fillStyle = '#F7F4EF'; c.fillRect(ph-7,178,14,19);
    c.save(); c.translate(ph,187); for(const d of [0,Math.PI]){ const a = t*.5+d; c.globalAlpha = .16+.2*Math.max(0,Math.cos(a)); c.fillStyle = CASSE; c.beginPath(); c.moveTo(0,0); c.lineTo(620*Math.cos(a)-60*Math.sin(a),40*Math.sin(a)-70); c.lineTo(620*Math.cos(a)+60*Math.sin(a),40*Math.sin(a)+70); c.fill(); } c.restore(); c.globalAlpha = 1;
    [['#5E86E4',338,30,.012,1.5,0],['#2C5FE0',382,34,.0105,1.9,1.4],['#12318C',432,30,.0125,2.3,2.6]].forEach(([h,y0,am,q,v,d]) => { const f = x => y0+lerp(50,0,u)-am*Math.max(0,Math.sin(x*q-t*v+d))**1.7-9*Math.sin(x*q*2.1-t*v*1.2+d); c.fillStyle = h; onde(c,f,600); c.strokeStyle = 'rgba(247,244,239,.85)'; c.lineWidth = 3.4; onde(c,f); });
    c.fillStyle = CASSE; for(const [px,py,q,z] of NEI){ const w = mod(py+t*.55*q); c.globalAlpha = (1-w)*.75*u; c.beginPath(); c.arc(ph-30+px*70+w*46,440-Math.sin(Math.PI*w)*(70+90*z),1.8+2.4*z,0,7); c.fill(); } c.globalAlpha = 1; }
});
VIE.cyclone = (c,t,u) => { const x = 268, y = 300, R = lerp(.75,1,u), g = c.createRadialGradient(x,y,10,x,y,330); [[0,.0],[.12,.5],[.5,.22],[1,0]].forEach(([o,a]) => g.addColorStop(o,`rgba(185,201,240,${a})`)); c.fillStyle = g; c.fillRect(0,0,536,560);
  /* la spirale : six bras qui s'enroulent autour de l'œil */
  c.lineCap = 'round'; for(let k=0;k<6;k++){ const a0 = -t*.55+k*Math.PI/3; for(const [e,al,de] of [[26,.20,0],[12,.55,.1],[5,.95,.2]]){ c.strokeStyle = k%2 ? '#C9D6F5' : CASSE; c.globalAlpha = al*u*(k%2?.7:1); c.lineWidth = e; c.beginPath(); for(let q=0;q<=1.001;q+=.05){ const r = (30+176*q**1.25)*R, a = a0+de+q*2.5; c.lineTo(x+r*Math.cos(a)*1.12,y+r*Math.sin(a)*.8); } c.stroke(); } }
  c.globalAlpha = u; c.fillStyle = '#0A1B4D'; c.beginPath(); c.ellipse(x,y,25*R,19*R,0,0,7); c.fill();
  /* la montagne Pelée, et les ondes d'un séisme sous la mer */
  c.globalAlpha = 1; c.fillStyle = '#08123A'; c.beginPath(); c.moveTo(-10,600); c.lineTo(-10,452); c.lineTo(70,430); c.lineTo(150,372); c.lineTo(168,378); c.lineTo(186,370); c.lineTo(262,428); c.lineTo(352,462); c.lineTo(380,600); c.fill();
  for(let k=0;k<3;k++){ const w = mod(t*.3+k/3); c.globalAlpha = (1-w)*.8*u; c.strokeStyle = '#FF5A64'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(440,452,12+96*w,6+40*w,0,0,7); c.stroke(); } c.globalAlpha = u; c.fillStyle = '#FF5A64'; c.beginPath(); c.arc(440,452,7,0,7); c.fill(); c.globalAlpha = 1; };
/* Pour rester fluides, les cartes se partagent les images : sur un téléphone, une sur deux (six cartes) ou deux sur quatre à chaque tour, et aucune pendant que la page change de cran. */
const cartes = haut => ({ lourd:true, image(s){ const tel = s.etroit, tour = s.tour = (s.tour||0)+1, fige = V.occupe(); s.cartes ||= [...s.el.querySelectorAll('[data-vie]')].map(el => ({el,c:el.querySelector('canvas'),f:VIE[el.dataset.vie]}));
  s.cartes.forEach((k,i) => { const u = s.g('r'+i,s.vue && s.g('d'+i,s.vue,.25+i*.11,.1)>=1,1.1,.3); k.el.classList.toggle('vu',u>.02); k.t = (k.t??s.t)+(fige?0:s.dt); if(!k.c || !s.vue && s.v<=0 || tel && ((i+tour)%2 || fige && k.fait)) return; k.fait = true; const b = k.el.getBoundingClientRect(), d = Math.min(devicePixelRatio||1,tel?1.6:2), w = Math.round(b.width*d), h = Math.round(b.height*d); if(!w||b.bottom<0||b.top>s.HL) return; if(k.c.width!==w||k.c.height!==h){ k.c.width = w; k.c.height = h; }
    const c = k.c.getContext('2d'), z = Math.max(w/536,h/haut); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,w,h); c.setTransform(z,0,0,z,(w-536*z)/(haut>400?2:1),h-haut*z); k.f(c,k.t,seg(u,0,1,cubique),h/z,tel); }); } });
V.scene('rubriques',cartes(298)); V.scene('reliefs',cartes(560));

/* ---- l'heure de chaque source : quinze lignes, une journée, puis tout converge à 7 h. Heures comptées depuis hier 0 h : 31 = aujourd'hui 7 h. */
const JOUR = [['pouls','Santé',['mercredi']],['antenne','Antennes mobiles',[11]],['gaz','Gaz',[11]],['air','Qualité de l’air',[14]],['vague','Crues',[10,16]],['eclair','Électricité',[10.5,17]],['flamme','Feux de forêt',[17]],['soleil','Indice UV',[8.3,19.7]],['goutte','Restrictions d’eau',[25.5]],['thermo','Températures',[9,12,15,18,21,24,27,30]],['orage','Vigilance météo',[16,30]],['neige','Relevés météo',Array.from({length:23},(_,i) => 8.17+i)],['route','Routes nationales',0],['atome','Radioactivité',0],['pompe','Prix des carburants',0]];
V.scene('horloge',{
  dessin(c,s){ const {W,H,t} = s, e = s.etroit, v = s.v, a = s.g('a',s.vue,1.7,.3), q = s.g('q',s.vue&&s.p>.5,1.9,.6), g0 = e?16:W*.475, d0 = W-(e?Math.max(40,W*.075):W*.068), y0 = e?s.y0+30:118, y1 = H-(e?30:58), n = JOUR.length, pas = (y1-y0)/n, f = Math.max(e?11.5:13,Math.min(24,pas*.52)); c.font = `500 ${f}px Outfit`;
    const larg = Math.max(...JOUR.map(j => c.measureText(j[1]).width))+f*1.9, ax = g0+larg+f*1.1, X = h => ax+(h-8)/(31.6-8)*(d0-ax), x7 = X(31); c.textBaseline = 'middle'; c.lineCap = 'round';
    c.font = `400 ${f*.86}px Outfit`; c.textAlign = 'center'; for(const [h,l] of (e?[[12,'12 h'],[18,'18 h'],[24,'minuit']]:[[12,'12 h'],[15,'15 h'],[18,'18 h'],[21,'21 h'],[24,'minuit'],[27,'3 h']])){ c.globalAlpha = v*seg(a,.1,.4); c.fillStyle = CASSE; c.fillText(l,X(h),y1+f*1.05); c.globalAlpha = .13*v*seg(a,.1,.5); c.strokeStyle = PALE; c.lineWidth = 1; c.beginPath(); c.moveTo(X(h),y0); c.lineTo(X(h),y1); c.stroke(); }
    c.globalAlpha = v*seg(a,.1,.4); c.fillStyle = CASSE; c.textAlign = 'left'; c.fillText('hier',ax-f*.2,y1+f*1.05);
    const bar = seg(q,0,.3,cubique);
    JOUR.forEach(([ic,nom,hs],i) => { const y = y0+pas*(i+.5), p = seg(a,i*.035,.35+i*.035), k = seg(q,.18+i*.03,.5+i*.03,cubique); if(p<=0) return; c.globalAlpha = v*p; dessineIcone(c,ic,g0+f*.62,y,f*1.2,CIEL,3.8); c.font = `500 ${f}px Outfit`; c.textAlign = 'left'; c.fillStyle = CASSE; c.fillText(nom,g0+f*1.7,y+f*.05);
      c.globalAlpha = .22*v*p; c.strokeStyle = PALE; c.lineWidth = 1; c.beginPath(); c.moveTo(ax,y); c.lineTo(lerp(ax,d0,p),y); c.stroke();
      const r = Math.max(2.6,f*.27), terne = 1-.68*seg(q,.1,.5);
      if(!hs){ c.globalAlpha = .8*v*p*terne; c.strokeStyle = CIEL; c.lineWidth = r*.95; c.setLineDash([.1,r*2.1]); c.lineDashOffset = -t*14; c.beginPath(); c.moveTo(ax,y); c.lineTo(lerp(ax,x7,p),y); c.stroke(); c.setLineDash([]); }
      else hs.forEach((h,j) => { const x = h==='mercredi' ? ax : X(h), der = j===hs.length-1, m = seg(a,.25+((h==='mercredi'?8:h)-8)/24*.5,.4+((h==='mercredi'?8:h)-8)/24*.5,rebond); if(m<=0) return; c.globalAlpha = v*(der?1:terne); c.fillStyle = der&&k>0 ? CASSE : hs.length>9 ? CIEL : CASSE; c.beginPath(); c.arc(x,y,r*m*(hs.length>9?.62:1)*(der?1+.25*k:1),0,7); c.fill(); if(h==='mercredi'){ c.globalAlpha = .9*v*m*(1-k); c.font = `400 ${f*.86}px Outfit`; c.fillStyle = PALE; c.fillText('mercredi',x+f*.7,y); } });
      if(k>0){ const x = !hs ? x7-1 : hs.at(-1)==='mercredi' ? ax : X(hs.at(-1)), z = lerp(x,x7,k); c.globalAlpha = v; c.strokeStyle = CASSE; c.lineWidth = Math.max(1.8,f*.13); c.beginPath(); c.moveTo(x,y); c.lineTo(z,y); c.stroke(); c.fillStyle = CASSE; c.beginPath(); c.arc(z,y,r*1.05,0,7); c.fill(); } });
    if(bar>0){ c.globalAlpha = v; c.strokeStyle = CASSE; c.lineWidth = e?3:4; c.beginPath(); c.moveTo(x7,y0-2); c.lineTo(x7,lerp(y0,y1,bar)); c.stroke(); const m = seg(q,.05,.3,rebond); c.save(); c.translate(x7,y0-(e?13:17)); c.scale(m,m); const F = f*1.12; c.font = `600 ${F}px Outfit`; c.fillStyle = CASSE; c.beginPath(); c.roundRect(-F*1.35,-F*.9,F*2.7,F*1.7,F*.4); c.fill(); c.fillStyle = MARINE; c.textAlign = 'center'; c.fillText('7 h',0,0); c.restore();
      const o = seg(q,.8,1,rebond); if(o>0){ c.save(); c.translate(x7,y1+(e?15:26)); c.scale(o,o); const z = e?26:38; c.fillStyle = CASSE; c.beginPath(); c.arc(0,0,z*.62,0,7); c.fill(); dessineIcone(c,'envoi',-z*.02,0,z*.66,MARINE,4); c.restore(); } }
    c.globalAlpha = 1; c.textAlign = 'left'; }
});

/* ---- alarmes silencieuses : le fond de la page est la mesure */
V.scene('alarme',{
  pic:s => Math.max(s.H*.5,s.y0+64),
  mesure(s,x){ const u = x/s.W*1920, pic = s.etroit ? 1180 : 1500, l = s.etroit ? 260 : 150; const y = 868+5*Math.sin(u*.021+.6)+4*Math.sin(u*.047)+3*Math.sin(u*.093+2)-seg(s.al||0,0,.8,doux)*(s.etroit?868-this.pic(s)/s.H*1080:372)*Math.exp(-(((u-pic)/l)**2)); return y/1080*s.H; },
  image(s){ const haut = s.vue && s.p>.4; s.el.classList.toggle('depasse',haut); s.al = s.g('al',haut,1.1,.8); },
  fond(s){ const m = seg(s.al||0,.1,.7,doux); return {pts:Formes.XH.map(x => [x,(this.mesure(s,x*s.W/2)+16*s.H/1080)/s.H]),force:.03,t0:3,t1:2,mel:m,voile:0}; },
  dessin(c,s){ const {W,H,t} = s, e = s.etroit, a = s.g('a',s.vue&&s.pret>.4,1.3,.3), v = s.v*seg(s.pret,.45,.95,x=>x); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = v; c.strokeStyle = MARINE; c.lineWidth = e?3.5:5; c.beginPath(); for(let x=W*.02;x<=W*.02+W*.96*seg(a,0,1,x=>x);x+=5) c.lineTo(x,this.mesure(s,x)); c.stroke();
    const ys = e ? lerp(this.pic(s),H*.804,.42) : H*.6185, q = seg(a,.25,.8,cubique), x0 = e?W*.06:W*.56; c.strokeStyle = CASSE; c.lineWidth = 2.6; c.globalAlpha = .85*v; c.setLineDash([12,12]); c.beginPath(); c.moveTo(x0,ys); c.lineTo(x0+(W*.93-x0)*q,ys); c.stroke(); c.setLineDash([]); const f = e?16:Math.max(17,Math.min(32,W*.0165)); c.globalAlpha = v*q; c.fillStyle = CASSE; c.font = `500 ${f}px Outfit`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Seuil d’alerte',x0,ys-f*.6);
    const b = seg(s.al,.62,.95,rebond); if(b>0){ const x = (e?1180:1500)/1920*W, y = this.mesure(s,x), w = mod(t*.8); c.globalAlpha = (1-w)*.8*v; c.strokeStyle = CASSE; c.lineWidth = 3; c.beginPath(); c.arc(x,y,14+(e?30:70)*sortie(w),0,7); c.stroke(); c.globalAlpha = v; c.fillStyle = '#FF9E3D'; c.beginPath(); c.arc(x,y,(e?9:13)*b,0,7); c.fill(); c.lineWidth = 4; c.stroke(); etiq(c,x,y-(e?18:26),'Point d’attention',f*1.1,b,v); }
    c.globalAlpha = 1; }
});
})();

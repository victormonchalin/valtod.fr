/* Fond « Crépuscule » de Valtod, calculé en direct par la carte graphique.
   Même recette que les vidéos : une ligne de crête (blanche), du bleu d'un côté, du rouge de l'autre, un grain fixe.
   La crête peut prendre n'importe quelle forme : la courbe en S du logo, un horizon, la courbe des prix, un pouls…
   Coordonnées de la crête : x de 0 à 2 (largeur de l'écran), y de 0 à 1 (hauteur). */
(() => {
const N = 65;                                                      // points de la ligne de crête
const BLEUS = [[-1.3,'#02081C'],[-.44,'#081540'],[-.19,'#0B37B5'],[-.05,'#87A5E8']];
const TEINTES = [                                                  // ce qu'il y a de l'autre côté de la crête
  [[0,'#F6F2ED'],[.028,'#F2A8A2'],[.088,'#DB0E1D'],[.235,'#5B030F'],[1,'#35020A']],     // 0 charte
  [[0,'#FBF6E6'],[.028,'#FFF3B8'],[.088,'#FFE05A'],[.235,'#FFD53A'],[1,'#F2C21A']],     // 1 vigilance jaune
  [[0,'#F8F1E8'],[.028,'#FFE2C0'],[.088,'#FFB368'],[.235,'#FFA24A'],[1,'#F28C2E']],     // 2 vigilance orange
  [[0,'#F3F6FD'],[.05,'#DDE6FA'],[.16,'#AFC3F0'],[.4,'#6F8FDC'],[1,'#4A6BC0']],         // 3 calme
  [[0,'#EEF3FE'],[.016,'#B4C8F5'],[.05,'#6A8FE6'],[.13,'#3563D0'],[.34,'#1F49B0'],[1,'#12318C']]   // 4 eau
];
const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }';
/* Première passe, en petit : distance signée de chaque point à la crête, rangée sur deux octets. */
const DISTANCE = `precision highp float;
uniform vec2 taille, crete[${N}], grille; uniform vec4 bassin; uniform float temps, force, agite; uniform sampler2D remous;
void main(){
  vec2 q = vec2(gl_FragCoord.x*2./taille.x, 1.-gl_FragCoord.y/taille.y);
  float braise = 0.;
  if(agite>0.){                                                                            // la souris a remué le fond : chaque point va chercher sa couleur là d'où le liquide l'a apportée
    vec2 u = q*bassin.xy+bassin.zw-.5, b = floor(u), f = u-b, w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = ((3.*f-6.)*f*f+4.)/6., w3 = f*f*f/6., w2 = 1.-w0-w1-w3, dep = vec2(0.);
    for(int j=0;j<4;j++) for(int i=0;i<4;i++){ vec4 c = texture2D(remous,(b+vec2(float(i),float(j))-.5)/grille)*255.;
      dep += (i==0?w0.x:i==1?w1.x:i==2?w2.x:w3.x)*(j==0?w0.y:j==1?w1.y:j==2?w2.y:w3.y)*vec2(c.r*256.+c.g-32768.,c.b*256.+c.a-32768.)/32768.; }
    dep *= agite; q -= dep*vec2(2.*taille.y/taille.x,1.); float m = dot(dep,dep); braise = m/(m+.012); }
  for(int i=1;i<4;i++){ float k = float(i);
    q += force*vec2(.060/k*sin(k*2.1*q.y + temps*.31*k + k*1.7), .045/k*sin(k*1.7*q.x - temps*.27*k + k*2.3)); }
  float s = 0., c = 0., proche = 1e9;
  for(int i=0;i<${N-1};i++) proche = min(proche, length(q-.5*(crete[i]+crete[i+1])));
  for(int i=0;i<${N-1};i++){ vec2 a = crete[i], d = crete[i+1]-a, v = q-a-.5*d; float l = length(d), w = l*exp(-19.*(length(v)-proche));
    s += w; c += w*dot(v, vec2(d.y,-d.x))/max(l,1e-5); }
  float v = proche - log(s*9.5)/19.; c /= s;
  float d = .5*(v+sqrt(v*v+.0006))*c/sqrt(c*c+.0012);
  { float x = d-.11; d -= braise*.42*(x+sqrt(x*x+.003)); }                                  // et le rouge sombre se ravive sur son passage
  float n = clamp((d+1.6)/3.2, 0., 1.)*255.;
  gl_FragColor = vec4(floor(n)/255., fract(n), 0., 1.);
}`;
/* Seconde passe, en grand : couleur selon la distance, puis le grain. */
const COULEUR = `precision highp float;
uniform vec2 taille, petit; uniform sampler2D champ, rampes; uniform float t0, t1, mel, voile; uniform vec3 pied;
float lire(vec2 p){ vec4 c = texture2D(champ, (p+.5)/petit); return (c.r*255.+c.g)/255.; }
float hasard(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
  vec2 u = gl_FragCoord.xy/taille*petit-.5, b = floor(u), f = u-b;
  vec2 g0 = f*f*f/6., g1 = (((-3.*f+3.)*f+3.)*f+1.)/6., g2 = ((3.*f-6.)*f*f+4.)/6., g3 = 1.-g0-g1-g2; float d = 0.;
  vec4 X = vec4(g3.x,g2.x,g1.x,g0.x), Y = vec4(g3.y,g2.y,g1.y,g0.y);
  for(int j=0;j<4;j++){ float y = b.y+float(j)-1., wy = j==0?Y.x:j==1?Y.y:j==2?Y.z:Y.w;
    d += wy*(X.x*lire(vec2(b.x-1.,y))+X.y*lire(vec2(b.x,y))+X.z*lire(vec2(b.x+1.,y))+X.w*lire(vec2(b.x+2.,y))); }
  vec3 col = mix(texture2D(rampes, vec2(d,(t0+.5)/${TEINTES.length}.)).rgb, texture2D(rampes, vec2(d,(t1+.5)/${TEINTES.length}.)).rgb, mel);
  col = mix(col, vec3(.012,.035,.125), voile);
  float g = hasard(gl_FragCoord.xy)+hasard(gl_FragCoord.xy*1.37+71.7)-1.;
  float n = pied.z*(1.-smoothstep(pied.x, pied.x+pied.y, gl_FragCoord.y));                 // bas de page : le fond rejoint peu à peu la couleur de la nuit
  gl_FragColor = vec4(mix(col+g*.065, vec3(.0078,.0314,.1098), n), 1.);
}`;
/* Dégradés sans arête : mélange dans l'espace OKLab, lissage croissant loin de la crête. */
const versLab = h => { const [r,g,b] = [1,3,5].map(i => { const c = parseInt(h.slice(i,i+2),16)/255; return c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4; });
  const l = Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b), m = Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b), s = Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s, 1.9779984951*l-2.428592205*m+.4505937099*s, .0259040371*l+.7827717662*m-.808675766*s]; };
const versRvb = ([L,a,b]) => { const l = (L+.3963377774*a+.2158037573*b)**3, m = (L-.1055613458*a-.0638541728*b)**3, s = (L-.0894841775*a-1.291485548*b)**3;
  return [4.0767416621*l-3.3077115913*m+.2309699292*s, -1.2684380046*l+2.6097574011*m-.3413193965*s, -.0041960863*l-.7034186147*m+1.707614701*s]
    .map(c => { c = Math.min(1,Math.max(0,c)); return 255*(c<=.0031308 ? 12.92*c : 1.055*c**(1/2.4)-.055); }); };
function rampes(){
  const M = 512, pas = 3.2/(M-1), out = new Uint8Array(M*TEINTES.length*4);
  TEINTES.forEach((t,r) => { const b = BLEUS.concat(t).map(([p,h]) => [p,versLab(h)]);
    const brut = Array.from({length:M}, (_,i) => { const x = i*pas-1.6; let j = 0; while(j<b.length-2 && x>b[j+1][0]) j++;
      const u = Math.min(1,Math.max(0,(x-b[j][0])/(b[j+1][0]-b[j][0]))); return b[j][1].map((v,c) => v+(b[j+1][1][c]-v)*u); });
    for(let i=0;i<M;i++){ const s = [0,0,0], d = i*pas-1.6, x = Math.abs(d), lis = (.012+(d<0?.38:.24)*x*x/(x+.06))/pas, R = Math.ceil(2.6*lis); let w = 0;
      for(let k=-R;k<=R;k++){ const g = Math.exp(-k*k/(2*lis*lis)), v = brut[Math.min(M-1,Math.max(0,i+k))]; w += g; for(let c=0;c<3;c++) s[c] += v[c]*g; }
      const c = versRvb(s.map(v => v/w)), o = (r*M+i)*4; for(let n=0;n<3;n++) out[o+n] = Math.round(c[n]); out[o+3] = 255; } });
  return [M,out];
}
/* ---- formes de la crête */
const S_ = y => 1.74-.30*Math.exp(-(((y-.23)/.19)**2))-.86/(1+Math.exp(-(y-.88)/.115));
const YS = Array.from({length:N}, (_,i) => -.6+i*2.176/(N-1)), XH = Array.from({length:N}, (_,i) => 2.9-i*3.8/(N-1));
const debout = () => innerWidth/innerHeight < 1;
const Formes = {
  XH, N,
  /** la courbe en S du logo ; d l'écarte vers la droite (vers le bas sur un téléphone) */
  S(d=.06){ const v = debout(), c = Math.min(.2,Math.max(0,(2-innerHeight/innerWidth)*.45)); return YS.map(y => v ? [2*(1-y), (S_(y)+d+.36+c)/2] : [S_(y)+d, y]); },
  /** un horizon à la hauteur y, plus ou moins bombé */
  H(y=.8,b=.12){ return XH.map(x => [x, y+b*(x-1)**2]); },
  /** une ligne quelconque, donnée par sa hauteur f(x) */
  L(f){ return XH.map(x => [x, f(x)]); }
};
/* ---- la souris remue le fond (ordinateur seulement) : une petite simulation de liquide.
   Une grille couvre l'écran. La souris y entraîne le liquide, qui tourbillonne, ralentit, puis tout revient en place.
   Unité : la hauteur de l'écran. VX, VY : vitesse du liquide ; DX, DY : de combien la couleur a été déplacée. */
function creerBassin(){
  const LIG = 60, BORD = .12, C = (1+2*BORD)/LIG, RAYON = .105, calme = matchMedia('(prefers-reduced-motion: reduce)');
  let col = 0, asp = 0, n = 0, VX, VY, DX, DY, A, B, P, Q, oct, cible = null, x = 0, y = 0, vx = 0, vy = 0;
  const former = a => { asp = a; col = Math.min(170,Math.ceil((a+2*BORD)/C)); n = col*LIG; [VX,VY,DX,DY,A,B,P,Q] = Array.from({length:8}, () => new Float32Array(n)); oct = new Uint8Array(n*4); };
  const oublier = () => { cible = null; };
  addEventListener('pointermove',e => { if(e.pointerType!=='mouse' || calme.matches) return; const a = e.clientX/innerHeight, b = e.clientY/innerHeight; if(!cible){ x = a; y = b; vx = vy = 0; } cible = [a,b]; },{passive:true});
  document.documentElement.addEventListener('pointerleave',oublier); addEventListener('blur',oublier);
  /** déplace deux champs avec le courant : chaque case va lire d'où vient son contenu */
  const porter = (F,G,dt) => { const k = dt/C; for(let j=1;j<LIG-1;j++) for(let i=1;i<col-1;i++){ const o = j*col+i; let u = i-VX[o]*k, v = j-VY[o]*k; u = u<0?0:u>col-1.001?col-1.001:u; v = v<0?0:v>LIG-1.001?LIG-1.001:v;
      const a = u|0, b = v|0, s = u-a, t = v-b, z = b*col+a; A[o] = (F[z]*(1-s)+F[z+1]*s)*(1-t)+(F[z+col]*(1-s)+F[z+col+1]*s)*t; B[o] = (G[z]*(1-s)+G[z+1]*s)*(1-t)+(G[z+col]*(1-s)+G[z+col+1]*s)*t; } };
  const echanger = quoi => { if(quoi){ [VX,A] = [A,VX]; [VY,B] = [B,VY]; } else { [DX,A] = [A,DX]; [DY,B] = [B,DY]; } };
  /** un liquide ne se comprime pas : ce qui est poussé d'un côté revient par l'autre. C'est ce qui fait les tourbillons. */
  const equilibrer = () => { for(let j=1;j<LIG-1;j++) for(let i=1;i<col-1;i++){ const o = j*col+i; Q[o] = .5*(VX[o+1]-VX[o-1]+VY[o+col]-VY[o-col]); }
    for(let k=0;k<16;k++) for(let j=1;j<LIG-1;j++) for(let i=1;i<col-1;i++){ const o = j*col+i; P[o] += 1.6*(.25*(P[o-1]+P[o+1]+P[o-col]+P[o+col]-Q[o])-P[o]); }
    for(let j=1;j<LIG-1;j++) for(let i=1;i<col-1;i++){ const o = j*col+i; VX[o] -= .5*(P[o+1]-P[o-1]); VY[o] -= .5*(P[o+col]-P[o-col]); } };
  return {vif:false, get col(){ return col; }, lig:LIG, bord:BORD, c:C,
    avancer(dt){ const a = innerWidth/innerHeight; if(Math.abs(a-asp)>1e-3){ former(a); this.vif = false; } if(!dt) return;
      /* la main suit la souris par un ressort : son geste reste continu, même si la souris n'envoie pas ses positions au rythme de l'écran */
      const x0 = x, y0 = y; if(cible){ const w = 20, m = 4; for(let k=0;k<m;k++){ const h = dt/m; vx += (w*w*(cible[0]-x)-2*w*vx)*h; vy += (w*w*(cible[1]-y)-2*w*vy)*h; x += vx*h; y += vy*h; } }
      const vit = cible ? Math.hypot(vx,vy) : 0; if(vit<.004 && !this.vif) return; this.vif = true;
      if(vit>.004){ const f = 1.5*Math.tanh(vit/1.5)/vit, gx = vx*f, gy = vy*f, lx = x-x0, ly = y-y0, l2 = lx*lx+ly*ly||1e-9, prise = 1-Math.exp(-dt*13), R = 3*RAYON,
          i0 = Math.max(1,Math.floor((Math.min(x,x0)-R+BORD)/C)), i1 = Math.min(col-2,Math.ceil((Math.max(x,x0)+R+BORD)/C)), j0 = Math.max(1,Math.floor((Math.min(y,y0)-R+BORD)/C)), j1 = Math.min(LIG-2,Math.ceil((Math.max(y,y0)+R+BORD)/C));
        for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const px = (i+.5)*C-BORD-x0, py = (j+.5)*C-BORD-y0, t = Math.max(0,Math.min(1,(px*lx+py*ly)/l2)), ex = px-t*lx, ey = py-t*ly, g = prise*Math.exp(-(ex*ex+ey*ey)/(RAYON*RAYON)), o = j*col+i; VX[o] += (gx-VX[o])*g; VY[o] += (gy-VY[o])*g; } }
      equilibrer(); porter(DX,DY,dt); echanger(false); const rv = Math.exp(-dt*1.5), rd = Math.exp(-dt*1.3); let max = 0;
      for(let o=0;o<n;o++){ DX[o] = (DX[o]+VX[o]*dt)*rd; DY[o] = (DY[o]+VY[o]*dt)*rd; const m = Math.abs(DX[o])+Math.abs(DY[o])+Math.abs(VX[o])*.3+Math.abs(VY[o])*.3; if(m>max) max = m; }
      porter(VX,VY,dt); echanger(true); for(let o=0;o<n;o++){ VX[o] *= rv; VY[o] *= rv; }
      if(max<.0012 && vit<.004){ this.vif = false; for(const F of [VX,VY,DX,DY,P]) F.fill(0); } },
    /** la grille des déplacements, rangée sur deux octets par valeur pour la carte graphique */
    image(){ for(let o=0;o<n;o++){ const dx = DX[o], dy = DY[o], k = 32768/(1+1.3*Math.sqrt(dx*dx+dy*dy)), a = 32768+Math.round(dx*k), b = 32768+Math.round(dy*k); oct[4*o] = a>>8; oct[4*o+1] = a&255; oct[4*o+2] = b>>8; oct[4*o+3] = b&255; } return oct; }
  };
}
/* ---- moteur */
function creer(toile){
  const gl = toile.getContext('webgl', {antialias:false, alpha:false, powerPreference:'low-power'});
  if(!gl) return null;
  const prog = frag => { const p = gl.createProgram(); for(const [t,s] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,frag]]){ const o = gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); gl.attachShader(p,o); }
    gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) return null;
    const u = {}; for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){ const a = gl.getActiveUniform(p,i).name.replace('[0]',''); u[a] = gl.getUniformLocation(p,a); } return {p,u}; };
  const A = prog(DISTANCE), B = prog(COULEUR); if(!A||!B) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex = (unite,filtre) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unite); gl.bindTexture(gl.TEXTURE_2D,t);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,filtre],[gl.TEXTURE_MAG_FILTER,filtre],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v); return t; };
  const [M,R] = rampes(); const champ = tex(0,gl.NEAREST), rp = tex(1,gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,M,TEINTES.length,0,gl.RGBA,gl.UNSIGNED_BYTE,R);
  const fb = gl.createFramebuffer(); let w=0,h=0,pw=0,ph=0; const pts = new Float32Array(N*2), bassin = creerBassin(), tb = tex(2,gl.NEAREST);
  return {
    /** fait vivre le liquide remué par la souris ; vrai tant qu'il bouge : il faut alors dessiner chaque image */
    remuer(dt){ bassin.avancer(dt); return bassin.vif; },
    taille(){ const L = innerWidth, H = toile.clientHeight||innerHeight, k = Math.min(devicePixelRatio||1, 2, 2400/L); const nw = Math.round(L*k), nh = Math.round(H*k); if(nw===w&&nh===h) return;
      w = toile.width = nw; h = toile.height = nh; const r = Math.min(1, 300/Math.max(L,H)); pw = Math.max(64,Math.round(L*r)); ph = Math.max(64,Math.round(H*r));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,champ); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,pw,ph,0,gl.RGBA,gl.UNSIGNED_BYTE,null); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,champ,0); },
    dessiner(P,t,r=1,bas=[0,1,0]){ this.taille(); for(let i=0;i<N;i++){ pts[2*i] = P.pts[i][0]; pts[2*i+1] = P.pts[i][1]*r; }
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.viewport(0,0,pw,ph); gl.useProgram(A.p); gl.uniform2f(A.u.taille,pw,ph); gl.uniform2fv(A.u.crete,pts); gl.uniform1f(A.u.temps,t); gl.uniform1f(A.u.force,P.force); { const f = bassin.vif ? Math.max(0,Math.min(1,(P.force-.1)/.6)) : 0, L = innerWidth/innerHeight; gl.uniform1f(A.u.agite,f); gl.uniform1i(A.u.remous,2);
        if(f){ gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,tb); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,bassin.col,bassin.lig,0,gl.RGBA,gl.UNSIGNED_BYTE,bassin.image()); gl.uniform2f(A.u.grille,bassin.col,bassin.lig); gl.uniform4f(A.u.bassin,L/2/bassin.c,1/bassin.c,bassin.bord/bassin.c,bassin.bord/bassin.c); } } gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,w,h); gl.useProgram(B.p); gl.uniform1i(B.u.champ,0); gl.uniform1i(B.u.rampes,1); gl.uniform2f(B.u.taille,w,h); gl.uniform2f(B.u.petit,pw,ph);
      gl.uniform1f(B.u.t0,P.t0); gl.uniform1f(B.u.t1,P.t1); gl.uniform1f(B.u.mel,P.mel); gl.uniform1f(B.u.voile,P.voile||0); { const z = h/(toile.clientHeight||innerHeight); gl.uniform3f(B.u.pied,bas[0]*z,bas[1]*z,bas[2]); } gl.drawArrays(gl.TRIANGLES,0,3); }
  };
}
/* Secours, si l'ordinateur n'a pas d'accélération graphique (postes verrouillés) : même recette, calculée en tout petit par le processeur, puis agrandie. */
function secours(toile){
  let c = toile.getContext('2d'); if(!c){ const n = toile.cloneNode(); toile.replaceWith(n); toile = n; c = n.getContext('2d'); }
  const [M,R] = rampes(), petit = document.createElement('canvas'), g = petit.getContext('2d'); let w=0, h=0, im = null, motif = null, dernier = -1e9;
  const n = N-1, X = new Float32Array(n), Y = new Float32Array(n), L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n), D = new Float32Array(n);
  const grain = document.createElement('canvas'); grain.width = grain.height = 256; { const q = grain.getContext('2d'), z = q.createImageData(256,256); for(let i=0;i<65536;i++){ const v = Math.random()+Math.random()-1; z.data[4*i] = z.data[4*i+1] = z.data[4*i+2] = v>0?255:0; z.data[4*i+3] = Math.abs(v)*17; } q.putImageData(z,0,0); }
  return {
    taille(){ const l = innerWidth, a = toile.clientHeight||innerHeight; if(toile.width===l&&toile.height===a) return; toile.width = l; toile.height = a; const r = Math.min(1,104/Math.max(l,a)); w = petit.width = Math.max(24,Math.round(l*r)); h = petit.height = Math.max(24,Math.round(a*r)); im = g.createImageData(w,h); motif = c.createPattern(grain,'repeat'); dernier = -1e9; },
    dessiner(P,t,r=1,bas=[0,1,0]){ this.taille(); const quand = performance.now(); if(quand-dernier<55) return; dernier = quand;
      for(let i=0;i<n;i++){ const a = P.pts[i], b = P.pts[i+1], dx = b[0]-a[0], dy = (b[1]-a[1])*r; L[i] = Math.hypot(dx,dy)||1e-6; X[i] = a[0]+dx/2; Y[i] = a[1]*r+dy/2; A[i] = dy/L[i]; B[i] = -dx/L[i]; }
      const o = im.data, f = P.force; let k = 0;
      for(let j=0;j<h;j++) for(let i=0;i<w;i++){ let x = 2*(i+.5)/w, y = (j+.5)/h; for(let m=1;m<4;m++){ const u = x+f*.060/m*Math.sin(m*2.1*y+t*.31*m+m*1.7); y += f*.045/m*Math.sin(m*1.7*x-t*.27*m+m*2.3); x = u; }
        let proche = 1e9; for(let m=0;m<n;m++){ const u = x-X[m], v = y-Y[m], d = Math.sqrt(u*u+v*v); D[m] = d; if(d<proche) proche = d; }
        let s = 0, q = 0; for(let m=0;m<n;m++){ const e = D[m]-proche; if(e>.4) continue; const z = L[m]*Math.exp(-19*e); s += z; q += z*((x-X[m])*A[m]+(y-Y[m])*B[m]); }
        const v = proche-Math.log(s*9.5)/19; q /= s; const d = .5*(v+Math.sqrt(v*v+.0006))*q/Math.sqrt(q*q+.0012), z = Math.max(0,Math.min(M-1,Math.round((d+1.6)/3.2*(M-1)))), a = (P.t0*M+z)*4, b = (P.t1*M+z)*4;
        for(let m=0;m<3;m++) o[k+m] = R[a+m]+(R[b+m]-R[a+m])*P.mel; o[k+3] = 255; k += 4; }
      g.putImageData(im,0,0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const e = toile.width/w, z = toile.height/h; c.drawImage(petit,-e/2,-z/2,toile.width+e,toile.height+z); c.fillStyle = motif; c.fillRect(0,0,toile.width,toile.height);
      if(bas[2]>0){ const H = toile.height, q = c.createLinearGradient(0,H-bas[0]-bas[1],0,H-bas[0]); q.addColorStop(0,'rgba(2,8,28,0)'); q.addColorStop(.5,`rgba(2,8,28,${.5*bas[2]})`); q.addColorStop(1,`rgba(2,8,28,${bas[2]})`); c.fillStyle = q; c.fillRect(0,H-bas[0]-bas[1],toile.width,H); } }
  };
}
window.ValtodFond = {creer:t => creer(t)||secours(t), Formes};
})();

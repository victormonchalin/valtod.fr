/* Carte de France en départements : décor sur l'accueil, sélecteur sur la page « Demander un bulletin ». */
(() => {
const {alea} = V;
const h = alea(21), T = ['#F7F4EF','#87A5E8','#4F7BE8','#2350C4'];            // teintes tirées au hasard : aucun département n'est désigné
V.carte = (el,choisir) => {
  const F = window.FRANCE, L = Math.round(F.ratio*1e4), g = [];
  for(const [code,nom,an] of F.dep){ const pts = an.map(a => a.split(' ')), n = pts[0].length/2; let x = 0, y = 0; pts[0].forEach((v,i) => i%2 ? y += +v : x += +v); x /= n; y /= n;
    const d = pts.map(a => { let s = 'M'; for(let i=0;i<a.length;i+=2) s += (i?'L':'')+a[i]+' '+a[i+1]; return s+'Z'; }).join('');
    g.push(`<path d="${d}" data-code="${code}" data-nom="${nom}" style="--c:${T[Math.floor(h()*4)]};--d:${Math.round(Math.hypot(x-5500,y-5500)/11)}ms"/>`); }
  el.innerHTML = `<svg viewBox="-40 -40 ${L+80} 10080" ${choisir?'role="group" aria-label="Carte des départements"':'aria-hidden="true"'}>${g.join('')}</svg>`;
  if(choisir){ const nom = document.createElement('div'); nom.className = 'nom-dep'; nom.hidden = true; el.append(nom);
    el.addEventListener('pointermove',e => { const p = e.target.closest('path'); if(!p||e.pointerType==='touch'){ nom.hidden = true; return; } const r = el.getBoundingClientRect(); nom.hidden = false; nom.textContent = `${p.dataset.nom} (${p.dataset.code})`; nom.style.transform = `translate(${e.clientX-r.left}px,${e.clientY-r.top}px)`; });
    el.addEventListener('pointerleave',() => nom.hidden = true);
    el.addEventListener('click',e => { const p = e.target.closest('path'); if(p) choisir(p.dataset.code); }); }
  return el.firstElementChild;
};
})();

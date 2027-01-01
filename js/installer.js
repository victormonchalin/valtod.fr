/* Page « Installer en interne » : choix du bulletin, copie des commandes, sommaire qui suit la lecture. */
(() => {
const g = document.getElementById('guide'), choix = [...g.querySelectorAll('[name=guide]')];
const montrer = () => { const v = choix.find(c => c.checked).value; for(const e of g.querySelectorAll('[data-b]')) e.hidden = e.dataset.b!==v; };
choix.forEach(c => c.addEventListener('change',montrer)); montrer();
const copier = async t => { try{ await navigator.clipboard.writeText(t); return true; }catch{ const z = document.createElement('textarea'); z.value = t; document.body.append(z); z.select(); const ok = document.execCommand('copy'); z.remove(); return ok; } };
for(const p of g.querySelectorAll('pre')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'copie'; b.textContent = 'Copier'; b.addEventListener('click',async () => { b.textContent = await copier(p.querySelector('code').textContent) ? 'Copié' : 'Impossible'; setTimeout(() => b.textContent = 'Copier',2000); }); p.append(b); }
document.getElementById('copier-domaines').addEventListener('click',async e => { const b = e.currentTarget, t = [...g.querySelectorAll('#reseau [data-b]:not([hidden]) td:first-child')].map(d => d.textContent.trim()).join('\n'); b.textContent = await copier(t) ? 'Liste copiée' : 'Copie impossible'; setTimeout(() => b.textContent = 'Copier la liste',2000); });
const liens = [...g.querySelectorAll('.sommaire a')], vus = new IntersectionObserver(l => { for(const e of l) if(e.isIntersecting) for(const a of liens) a.toggleAttribute('aria-current',a.hash==='#'+e.target.id); },{rootMargin:'-20% 0px -65% 0px'});
for(const s of g.querySelectorAll('.etape')) vus.observe(s);
})();

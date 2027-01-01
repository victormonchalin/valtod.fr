/* Page « Demander un bulletin » : la page rédige le courriel, le visiteur l'envoie depuis sa messagerie. Rien n'est enregistré. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], f = $('#demande'), DEST = 'contact@valtod.fr';
const RUB = {vigilance:'Vigilance météo',temperatures:'Températures',releves:'Dernières 24 heures (pluie, vent, neige)',crues:'Crues',routes:'Routes nationales',air:'Qualité de l’air',electricite:'Électricité',gaz:'Gaz',eau:'Restrictions d’eau',antennes:'Antennes mobiles',radio:'Radioactivité',forets:'Feux de forêt',uv:'Indice UV',sante:'Santé',carburants:'Prix et ruptures de carburant',avalanches:'Avalanches (montagne)',canicule:'Canicule (été)',littoral:'Mer et littoral (côte)',seismes:'Séismes',cyclones:'Cyclones (outre-mer)',volcans:'Volcans (outre-mer)'};
const TYPE = {prefecture:['Préfecture',Object.keys(RUB)],ddt:['DDT ou DDTM',['vigilance','crues','eau','forets','routes','carburants']],sdis:['SDIS',['vigilance','releves','crues','forets','routes','antennes']],gendarmerie:['Gendarmerie',['vigilance','routes','antennes','carburants','crues']],autre:['Autre service',['vigilance']]};
const OM = {971:'Guadeloupe',972:'Martinique',973:'Guyane',974:'La Réunion',976:'Mayotte',977:'Saint-Barthélemy',978:'Saint-Martin',987:'Polynésie française'};
/* ---- départements : la carte et la liste disent la même chose */
const liste = $('#dep'); for(const [c,n] of window.FRANCE.dep) liste.add(new Option(`${c} · ${n}`,c)); { const g = document.createElement('optgroup'); g.label = 'Outre-mer'; for(const [c,n] of Object.entries(OM)) g.append(new Option(`${c} · ${n}`,c)); liste.append(g); }
const svg = V.carte($('#carte'), c => { liste.value = c; maj(); });
const nomDep = () => liste.value==='' ? '' : `${liste.selectedOptions[0].text.split(' · ')[1]} (${liste.value})`;
/* ---- rubriques */
$('#rubriques').innerHTML = Object.entries(RUB).map(([k,n]) => `<label class="puce"><input type="checkbox" name="rub" value="${k}"><span>${n}</span></label>`).join('');
const preset = k => { for(const i of $$('[name=rub]')) i.checked = TYPE[k][1].includes(i.value); $('#autre-service').hidden = k!=='autre'; };
/* ---- le message */
const v = id => ($(id)?.value||'').trim(), mode = () => f.elements.mode.value;
function message(){
  const m = mode(), d = nomDep(), manque = [], trou = t => { manque.push(t); return `[${t}]`; }; let objet, corps;
  const fin = () => `\n\nCordialement,\n${v('#qui')||trou('votre nom et votre fonction')}`;
  if(m==='suggestion'){ objet = 'Valtod : suggestion'; corps = `Bonjour,\n\n${v('#idee')||trou('votre suggestion')}${fin()}`; }
  else if(m==='service'){ const k = f.elements.service.value, s = k==='autre' ? v('#nom-service')||trou('votre service') : TYPE[k][0], r = $$('[name=rub]:checked').map(i => '- '+RUB[i.value]);
    objet = `Valtod : bulletin adapté, ${k==='autre'?v('#nom-service')||'autre service':TYPE[k][0]}${d?', '+d:''}`;
    corps = `Bonjour,\n\nNotre service souhaite un bulletin sécurité civile adapté à ses besoins.\n\nService : ${s}\nDépartement : ${d||trou('département')}\n\nRubriques souhaitées :\n${r.join('\n')||trou('au moins une rubrique')}${v('#plus')?`\n\nCe qu’il faudrait ajouter :\n${v('#plus')}`:''}\n\nAdresse de réception : ${v('#ou')||trou('adresse de réception')}${fin()}`; }
  else { const b = $$('[name=bulletin]:checked').map(i => i.value), q = b.length===2 ? 'les bulletins carburants et sécurité civile' : b.length ? `le bulletin ${b[0]}` : trou('un bulletin');
    objet = `Valtod : ${b.length===2?'bulletins carburants et sécurité civile':b.length?'bulletin '+b[0]:'demande de bulletin'}${d?', '+d:''}`;
    corps = `Bonjour,\n\nJe souhaite recevoir ${q}.\n\nDépartement : ${d||trou('département')}\nAdresse de réception : ${v('#ou')||trou('adresse de réception')}${fin()}`; }
  return {objet,corps,manque};
}
const echappe = t => t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\[([^\]]+)\]/g,'<em>$1</em>');
function maj(){ const m = mode(), M = message(); f.dataset.mode = m;
  for(const e of $$('[data-pour]')) e.hidden = !e.dataset.pour.split(' ').includes(m);
  svg.querySelector('.on')?.classList.remove('on'); if(liste.value) svg.querySelector(`[data-code="${liste.value}"]`)?.classList.add('on');
  const corse = ['2A','2B'].includes(liste.value) && m==='departement' && !!$('[name=bulletin][value=carburants]:checked'), note = $('#note-dep'), om = liste.value in OM; note.hidden = !corse && !om; note.textContent = corse ? 'Le bulletin carburants ne couvre pas encore la Corse. Demandez-le quand même : c’est à étudier.' : 'Outre-mer, seul le bulletin sécurité civile est disponible. Il part à 7 h, heure locale, avec les cyclones, les séismes, la mer et, s’il y a lieu, le volcan ; certaines rubriques de métropole n’y ont pas de source.';
  $('#l-objet').textContent = M.objet; $('#l-corps').innerHTML = echappe(M.corps);
  $('#ouvrir').href = `mailto:${DEST}?subject=${encodeURIComponent(M.objet)}&body=${encodeURIComponent(M.corps.replace(/\n/g,'\r\n'))}`; const long = $('#ouvrir').href.length>1900;
  $('#manque').textContent = M.manque.length ? 'À compléter : '+M.manque.join(', ')+'.' : long ? 'Le courriel est prêt. Il est long : utilisez plutôt « Copier ».' : 'Le courriel est prêt.'; $('#manque').classList.toggle('pret',!M.manque.length); }
f.addEventListener('input',e => { if(e.target.name==='service') preset(e.target.value); maj(); });
f.addEventListener('submit',e => e.preventDefault());
$('#copier').addEventListener('click',async e => { const M = message(), t = `À : ${DEST}\nObjet : ${M.objet}\n\n${M.corps}`, b = e.currentTarget.querySelector('span'); let ok = false;
  try{ await navigator.clipboard.writeText(t); ok = true; }catch{ const z = document.createElement('textarea'); z.value = t; document.body.append(z); z.select(); ok = document.execCommand('copy'); z.remove(); }
  b.textContent = ok ? 'Copié' : 'Copie impossible'; setTimeout(() => b.textContent = 'Copier',2200); });
/* ---- arrivée depuis une autre page : demander.html?service=sdis#service */
const arriver = () => { const h = location.hash.slice(1); if(['departement','service','suggestion'].includes(h)) f.elements.mode.value = h; maj(); };
let s = new URLSearchParams(location.search).get('service'); if(TYPE[s]) f.elements.service.value = s; preset(f.elements.service.value);
addEventListener('hashchange',arriver); arriver();
})();

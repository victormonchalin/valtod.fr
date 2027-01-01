/* Compteur de visites, avec GoatCounter (goatcounter.com, hébergé en Finlande et en Allemagne).
   Envoie une seule chose à l'ouverture d'une page : son adresse, son titre et, si l'on vient d'un autre site, le nom de ce site.
   Aucun cookie. Rien n'est écrit sur l'appareil, sauf si l'on choisit de ne plus être compté (bouton de la page Confidentialité). */
(() => {
const COMPTEUR = 'https://valtod.goatcounter.com/count', CLE = 'valtod-non-compte';
let refus = false; try{ refus = localStorage.getItem(CLE)==='1'; }catch{}
const compter = () => {
  if(refus || navigator.webdriver || !/^(www\.)?valtod\.fr$/.test(location.hostname)) return;      // jamais compté : une copie du site ouverte ailleurs que sur valtod.fr
  const q = new URLSearchParams({p:location.pathname.replace(/index\.html$/,''), t:document.title});
  try{ const d = new URL(document.referrer); if(d.hostname.replace(/^www\./,'')!=='valtod.fr') q.set('r',d.origin); }catch{}
  try{ navigator.sendBeacon(COMPTEUR+'?'+q); }catch{}
};
if(document.visibilityState==='visible') compter();
else document.addEventListener('visibilitychange',function vu(){ if(document.visibilityState==='visible'){ document.removeEventListener('visibilitychange',vu); compter(); } });
/* le bouton de la page Confidentialité */
const b = document.getElementById('non-compte'), etat = document.getElementById('non-compte-etat'); if(!b) return;
const dire = () => { b.textContent = refus ? 'Compter à nouveau mes visites' : 'Ne plus compter mes visites'; };
b.hidden = false; dire(); if(refus) etat.textContent = 'Vos visites ne sont pas comptées sur ce navigateur.';
b.addEventListener('click',() => { try{ refus ? localStorage.removeItem(CLE) : localStorage.setItem(CLE,'1'); refus = !refus; etat.textContent = refus ? 'C’est noté : vos visites ne sont plus comptées sur ce navigateur.' : 'C’est noté : vos visites sont de nouveau comptées.'; }
  catch{ etat.textContent = 'Votre navigateur n’a pas pu enregistrer ce choix.'; } dire(); });
})();

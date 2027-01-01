/* Chargé tout en haut de chaque page, avant le premier affichage : rien ne s'affiche tant que la première image complète (titres, logo, fond) n'est pas prête,
   au plus pendant 1,5 s (classe « attente »). Les grands titres restent cachés jusqu'à ce que js/site.js les ait découpés en mots (classe « avant ») :
   sans cela, les titres de toutes les scènes s'affichaient un instant les uns sur les autres. */
(() => { const d = document.documentElement; d.classList.add('anime','avant','attente'); setTimeout(() => d.classList.remove('attente'),1500); })();

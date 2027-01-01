/* Le vrai courriel, qui défile dans son cadre : un cran de la page = un passage du bulletin, atteint en une seconde. */
V.scene('courriel',{
  image(s){ const {W,H} = s, e = s.etroit, F = s.f ||= s.el.querySelector('.feuille'), im = F.firstElementChild, l = e ? Math.min(W*.86,H*.6) : Math.min(720,W*.42,H*.82), y0 = e ? Math.max(H*.34,s.y0+18) : Math.max(88,H*.125), o = V.seg(s.g('o',s.vue,.95,.3),0,1);
    const ht = l*(+im.getAttribute('height'))/(+im.getAttribute('width')), course = Math.max(0,ht-(H-y0)+H*.04), arrets = (s.arrets ||= F.dataset.arrets.split(' ').map(Number)), n = arrets.length;
    const but = arrets[Math.min(n-1,Math.floor(s.vise*n+1e-6))]; if(s.but!==but){ s.de = s.vue && s.ou!==undefined ? s.ou : but; s.but = but; s.t1 = s.t; }
    s.ou = V.calme.matches ? but : V.lerp(s.de,but,V.cubique(V.borne((s.t-s.t1)/1))); const y = Math.min(course,s.ou*l/680);
    F.style.cssText = `width:${l}px;height:${s.HL-y0+30}px;top:${y0}px;left:${e?(W-l)/2:W*.935-l}px;opacity:${s.vue?o:s.v};transform:translateY(${(1-o)*H*.4}px)`; im.style.transform = `translateY(${-y}px)`; }
});

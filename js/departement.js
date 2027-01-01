/* Le département inventé, commun aux deux bulletins : tracés prêts à dessiner. */
V.departement = (() => { const D = window.DEPARTEMENT, trace = t => { const p = new Path2D(), n = t.split(' '); for(let i=0;i<n.length;i+=2) p[i?'lineTo':'moveTo'](n[i]/1e3,n[i+1]/1e3); p.closePath(); return p; };
  return {CEL:D.cel.map(([a,t,x,y,p]) => [a,t,x,y,trace(p)]), CONTOUR:trace(D.contour), STN:D.st}; })();

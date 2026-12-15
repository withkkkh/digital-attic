// Both canvases share one animation clock and the 400 × 240 coast coordinates.
(() => {
  const canvas=document.querySelector('.grass');
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('dialog');
  const tufts=[];
  let seed=5001;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  // Sunlit ridge and shaded foreground, sampled every 40 source pixels.
  const crest=[186,191,195,195,193,188,184,180,177,175,173];
  const shade=[218,215,209,204,198,193,188,187,190,193,198];
  function edge(samples,x) {
    const index=Math.floor(x/40);
    return samples[index]+(samples[index+1]-samples[index])*(x/40-index);
  }
  const sun=['#55844a','#78a253','#83a858','#a3bc61','#b4c76b'];
  const green=['#285a46','#46774b','#537f48','#679350','#99ae5b'];
  for(let i=0;i<430;i++) {
    const x=random()*400;
    const ridge=edge(crest,x);
    const y=i<90?ridge+1+random()*5:ridge+6+random()*(240-ridge);
    const lit=y<edge(shade,x);
    const length=(lit?3.4:4.8)+(y-ridge)*.062+random()*3.7;
    const blades=[];
    const count=1+Math.floor(random()*3);
    for(let j=0;j<count;j++) blades.push({
      height:length*2*(.65+.45*random()),
      lean:random()*.75-.42,
      color:(lit?sun:green)[Math.floor(random()*5)],
      seed:!lit && random()<.061
    });
    tufts.push({x:Math.round(2*x),y:Math.round(2*y),phase:random()*2,blades});
  }
  tufts.sort((a,b)=>a.y-b.y);

  function draw(t) {
    window.drawWeather(t);
    ctx.clearRect(0,320,800,160);
    for(const tuft of tufts) {
      const {x,y,phase}=tuft;
      // A broad gust travels across the hillside. Local ripples trail it.
      const wave=1.9*t-x*.013+y*.018+.32*Math.sin(t*.7);
      const gust=Math.pow(.5+.5*Math.cos(wave),3);
      const wind=.07+.49*gust+.16*Math.sin(3.4*t-x*.031+phase)+.08*Math.sin(5*t-y*.08+phase);
      for(const blade of tuft.blades) {
        const h=Math.round(blade.height*(1-.13*wind));
        ctx.fillStyle=blade.color;
        let tip=x;
        for(let i=0;i<=h;i++) {
          const fraction=i/h;
          tip=Math.round(x+i*(blade.lean+wind*(.32+.68*fraction)));
          ctx.fillRect(tip,y-i,i<h*.57?2:1,1);
        }
        if(blade.seed) {
          ctx.fillStyle='#f6efb3';
          ctx.fillRect(tip,y-h-2,2,3);
        }
      }
    }
  }
  let frame=0, elapsed=0, last=0;
  function tick(time) {
    if(time-last>=1000/30-1) {
      elapsed+=Math.min(60,time-last)/1000;
      draw(elapsed);
      last=time;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    const run=!document.hidden && !document.querySelector('dialog[open]') && !reduced.matches && document.documentElement.dataset.theme==='attic';
    if(run && !frame) {
      last=performance.now();
      draw(elapsed);
      frame=requestAnimationFrame(tick);
    } else if(!run && frame) {
      cancelAnimationFrame(frame);
      frame=0;
    }
  }
  const observer=new MutationObserver(sync);
  observer.observe(dialog,{attributeFilter:['open']});
  observer.observe(document.querySelector('#collection'),{attributeFilter:['open']});
  observer.observe(document.documentElement,{attributeFilter:['data-theme']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();

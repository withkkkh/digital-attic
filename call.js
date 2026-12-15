// The portrait is static. Only the separate transmission strip and controls move.
(() => {
  const html=document.documentElement;
  const shore=document.querySelector('.shore');
  const portrait=shore.querySelector('.portrait');
  const choices=shore.querySelector('.responses');
  const rows=[...choices.querySelectorAll('button')];
  const message=shore.querySelector('.speech p');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const neon=()=>html.dataset.theme==='neon';

  const rig=document.createElement('span');
  rig.className='nc-rig';
  rig.setAttribute('aria-hidden','true');
  rig.innerHTML=`
    <span class="nc-status">瓦莱莉</span>
    <span class="nc-still"></span>
    <svg class="nc-frame" viewBox="0 0 430 575" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M1 66 429 66V157L421 165V427L429 435V555L413 574H1Z"/>
      <path d="M2 561h50l8 10H2Z" fill="currentColor"/>
      <g class="nc-bars" stroke="none" fill="currentColor">
        <path d="M382 24h6v6h-6zM392 20h6v10h-6z"/>
        <path d="M402 15h6v15h-6z"/>
        <path d="M412 9h6v21h-6z"/>
      </g>
    </svg>
    <canvas class="nc-wave" width="580" height="94"></canvas>`;
  portrait.append(rig);
  const wave=rig.querySelector('canvas');
  const ctx=wave.getContext('2d');

  // Street light and weather live behind the call. Register their positions
  // to the same centered cover projection as the feed, including on mobile.
  const sky=document.createElement('canvas');
  sky.className='nc-weather';
  shore.querySelector('.far-view').append(sky);
  const scene=sky.getContext('2d');
  const streaks=Array.from({length:178},()=>[
    Math.random(),Math.random(),.62+Math.random()*.95,Math.random()*1.8+.35
  ]);
  const lightSources=[
    [1352,228,24,'#ff224c',.46],[1297,243,20,'#e81348',.25],
    [1202,651,32,'#ff3864',.62],[1333,649,30,'#ff223e',.38],
    [1115,659,22,'#fff5d9',.67],[774,117,112,'#ff00b5',.16],
    [1130,154,83,'#ff20f0',.16],[1544,350,70,'#ffa62e',.23],
    [1026,11,6,'#ff242e',.51],[943,49,14,'#fe283a',.6]
  ];
  function fitStreet(){
    if(!neon())return;
    const scale=Math.min(1.5,window.devicePixelRatio||1,1536/shore.clientWidth);
    sky.width=Math.round(shore.clientWidth*scale);
    sky.height=Math.round(shore.clientHeight*scale);
  }
  function weather(time){
    const w=sky.width,h=sky.height;
    if(!w||!h)return;
    const k=Math.max(w/1672,h/941);
    const x0=(w-1672*k)/2,y0=(h-941*k)/2;
    scene.clearRect(0,0,w,h);
    scene.save();
    scene.translate(x0,y0);scene.scale(k,k);
    scene.globalCompositeOperation='lighter';
    for(const [x,y,r,tint,power] of lightSources){
      scene.globalAlpha=power*(.49+.47*Math.sin(time*(1.5+y%3)+x));
      const lamp=scene.createRadialGradient(x,y,0,x,y,r);
      lamp.addColorStop(0,tint);lamp.addColorStop(1,tint+'00');
      scene.fillStyle=lamp;
      scene.fillRect(x-r,y-r,2*r,2*r);
    }
    scene.restore();
    scene.strokeStyle='#bdeaff';
    for(const [u,v,s,l] of streaks){
      const phase=(v+time*s*.57)%1;
      const x=(u+1.08-.08*phase)%1*w,y=phase*h;
      const length=k*l*10;
      scene.lineWidth=Math.max(.6,k*.48*l);
      scene.globalAlpha=.072*l*(.5+.5*Math.sin(phase*7+u*31));
      scene.beginPath();scene.moveTo(x,y);scene.lineTo(x-1.3*k*l,y+length);scene.stroke();
    }
    // Small elliptical ripples in the shallow puddles on the road.
    scene.lineWidth=.78;scene.strokeStyle='#bbfbff';
    for(let i=0;i<24;i++){
      const [x,y,s,l]=streaks[i],t=(y+time*s*.52)%1;
      scene.globalAlpha=.17*(1-t);
      scene.beginPath();scene.ellipse(x*w,(.79+.19*(s-.6))*h,t*k*l*12,t*k*l*1.6,0,0,Math.PI*2);scene.stroke();
    }
    scene.globalAlpha=1;
  }
  window.addEventListener('resize',fitStreet);
  // Time the peaks to the same reveal delays used by the speaker's letters.
  let raf=0, started=0, previous=0, duration=1600, elapsed=0;
  const active=()=>neon() && document.body.classList.contains('ashore') &&
    !document.hidden && !document.querySelector('dialog[open]');
  function draw(time, amount) {
    ctx.clearRect(0,0,wave.width,wave.height);
    ctx.fillStyle='#ff3343';
    const bell=x=>Math.exp(-x*x);
    for(let i=0;i<51;i++){
      const x=i/50;
      const strength=bell((x-.38-Math.sin(time*1.7)*.09)*10)+
        .63*bell((x-.69-Math.sin(time*2.45)*.052)*14)+.18*bell((x-.21)*9);
      const pulse=.6+.4*Math.sin(i*1.47+time*13)*Math.cos(i*.44-time*7);
      const h=Math.min(45,2.4+strength*(10+35*amount)*pulse);
      ctx.beginPath();
      ctx.roundRect(2+i*11.5,47-h,6,2*h,3);
      ctx.fill();
    }
  }
  function tick(now) {
    const delta=now-previous;
    if(delta>40) {
      previous=now;
      elapsed+=Math.min(delta,80)/1000;
      const t=now-started;
      const level=t<duration ? .58+.42*Math.abs(Math.sin(t*.008)) :
        .13+.38*Math.exp(-(t-duration)/360);
      draw(elapsed,level);
      weather(elapsed);
    }
    raf=requestAnimationFrame(tick);
  }
  function sync() {
    const visible=active(), run=visible && !reduce.matches;
    if(!run && raf) {
      cancelAnimationFrame(raf);
      raf=0;
    }
    if(run && !raf) {
      fitStreet();
      started=previous=performance.now();
      raf=requestAnimationFrame(tick);
    }
    if(!run)scene.clearRect(0,0,sky.width,sky.height);
    if(visible) draw(elapsed,.8);
    shore.classList.toggle('nc-live',run);
    choose(Number(choices.dataset.ncChoice || 0));
  }
  function choose(i) {
    choices.dataset.ncChoice=String(i);
    rows.forEach((row,index)=>{
      if(index===i && active()) row.setAttribute('aria-keyshortcuts','F');
      else row.removeAttribute('aria-keyshortcuts');
    });
  }
  rows.forEach((row,i)=>{
    const pick=()=>{ if(neon())choose(i) };
    row.addEventListener('pointerenter',pick);
    row.addEventListener('focus',pick);
  });
  choices.addEventListener('keydown',e=>{
    if(!neon() || e.metaKey || e.ctrlKey || e.altKey || !['ArrowUp','ArrowDown'].includes(e.key))return;
    const index=rows.indexOf(e.target);
    if(index<0)return;
    e.preventDefault();e.stopPropagation();
    rows[(index+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length].focus({preventScroll:true});
  });
  document.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()!=='f'||!active()||e.defaultPrevented||e.repeat||e.isComposing||
      e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    e.preventDefault();
    const row=rows[Number(choices.dataset.ncChoice)];
    row.focus({preventScroll:true});
    row.click();
  });
  const controls=new MutationObserver(sync);
  controls.observe(html,{attributeFilter:['data-theme']});
  controls.observe(document.body,{attributeFilter:['class']});
  document.querySelectorAll('dialog').forEach(d=>controls.observe(d,{attributeFilter:['open']}));
  new MutationObserver(()=>{
    if(!neon())return;
    started=performance.now();
    const last=Array.from(message.querySelectorAll('span')).at(-1);
    duration=Math.max(1350,(parseFloat(last?.style.getPropertyValue('--wait')) || 0)+380);
    const current=rows.findIndex(row=>row.matches(':hover,:focus-visible'));
    choose(Math.max(0,current));
  }).observe(message,{childList:true});
  reduce.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();

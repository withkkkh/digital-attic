(() => {
  'use strict';
  const host = document.querySelector('#nightDeck');
  if (!host) return;

  const labels = ['档案', '手账', '项目', '视觉', '影像'];
  const symbols = [
    '<circle cx="16" cy="10" r="6"/><path d="M4 28v-3c0-8 24-8 24 0v3Z"/>',
    '<path d="M5 4h21v24H5zM3 10h4m-4 6h4m-4 6h4M12 10h9m-9 5h7"/>',
    '<path d="M3 26V5h9l4 4h13v17ZM3 13h26"/>',
    '<path d="M3 5h26v22H3zM3 24l9-10 6 6 4-4 7 8"/><circle cx="21" cy="10.5" r="2"/>',
    '<path d="M3 8h7l2-4h8l2 4h7v19H3Z"/><circle cx="16" cy="17" r="6"/>'
  ];

  // Match the local units and camera in the Blender model. Positions stay
  // in the 1200 x 1000 source coordinate system until the final projection.
  const units=1200/13.35, yaw=-8*Math.PI/180, pitch=Math.atan2(14,31.5);
  const c=Math.cos(yaw), s=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
  const point=(x,y,z)=>[600+units*(x*c-y*s),500-units*((x*s+y*c)*cp+(z-.84)*sp)];
  const xy=([x,y])=>'left:'+x/12+'%;top:'+y/10+'%;';
  const surface='matrix('+[c,-s*cp,s,c*cp,0,0].join(',')+')';
  const glass=xy(point(0,.93,1.69))+'width:'+7.8*units/12+'%;height:'+4.39*units/10+'%;';
  const led=Array.from({length:12},(_,i)=>'<i style="--phase:-'+(i*137%970)+'ms"></i>').join('');
  const keys=labels.map((label,i)=>{
    const [x,y]=point(1.52*(i-2),-2.52,1.945);
    const sprite='background-position:'+(x-87)/(1200-174)*100+'% '+(y-87)/(1000-174)*100+'%;';
    return `<button class="deck-key" data-index="${i}" type="button" style="${xy([x,y])}" aria-label="打开${window.ATTIC[i].label}">
      <span class="deck-cap" style="${sprite}">
        <span class="deck-mark" aria-hidden="true"><svg viewBox="0 0 32 32">${symbols[i]}</svg><span>${label}</span></span>
      </span>
    </button>`;
  }).join('');

  host.innerHTML=`
    <div class="deck-shadow"></div>
    <div class="deck-cheek"></div>
    <div class="deck-foot"></div>
    <div class="deck-panel" style="--plane:${surface}">
      <div class="deck-housing"><div class="deck-metal"><div></div></div></div>
      <button type="button" class="deck-gate" style="${glass}" aria-label="接入夜之城">
        <img draggable="false" class="deck-feed" alt="">
        <span class="deck-overlay" aria-hidden="true">
          <span class="deck-lamps"></span>
          <canvas class="deck-grain" width="640" height="360"></canvas>
          <span class="deck-slice"></span>
          <span class="deck-sweep"></span>
          <span class="deck-reflection"></span>
          <svg viewBox="0 0 702 395" class="deck-hud" fill="none" stroke="currentColor" stroke-width="2.7">
            <path d="M20 73V20h105m503 0h54v53M20 284v91h124m438 0h100v-41"/>
            <path stroke-width=".85" d="M20 85v50m0 126v15M682 87v145m0 12v22M154 375h54m350 0h14M133 20h48m405 0h31"/>
            <path stroke-width="1.4" d="M34 59h36m14 0h20m-70 5h89M34 282h89m-89 6h45m6 0h8m-59 6h59M34 345h106m-106 7h40m5 0h13"/>
            <path class="deck-target" d="M331 187h-10v21h10m40 0h10v-21h-10"/>
            <path stroke-width="1.5" d="M347 197.5h8m-4-4v8"/>
          </svg>
          <span class="deck-rec">REC <time></time></span>
          <span class="deck-selected"></span>
          <span class="deck-level">${led}</span>
          <span class="deck-join">接入 <b>››</b></span>
          <span class="deck-radar">
            <svg viewBox="0 0 100 100" stroke="currentColor" fill="none">
              <circle cx="50" cy="50" r="46" stroke-width="2"/><circle cx="50" cy="50" r="37"/><circle cx="50" cy="50" r="24"/>
              <path d="M0 50h30m40 0h30M50 0v30m0 40v30"/><circle cx="50" cy="50" r="2" fill="currentColor"/>
            </svg>
          </span>
        </span>
      </button>
      ${keys}
    </div>`;

  const get=name=>host.querySelector('.deck-'+name);
  const panel=get('panel'), gate=get('gate'), foot=get('foot'), cheek=get('cheek');
  const sheen=get('metal').firstElementChild, reflection=get('reflection');
  const keyList=Array.from(host.querySelectorAll('.deck-key'));
  const clock=host.querySelector('time'), stage=document.querySelector('.stage');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.max(-1,Math.min(1,x));
  let drag=null, active=false, moving=false, interval=0;
  let tx=0,ty=0,x=0,y=0,frame=0,previous=0;

  // Recover depth from the rendered top and front planes. A turn changes
  // their visible areas independently. Both share the same hinge line.
  const [fx,fy]=point(-5,-4.125,1.78), [rx,ry]=point(5,-4.125,1.78);
  const slope=(ry-fy)/(rx-fx);
  const edge=v=>fy+slope*(v-fx);
  const cut='0% '+edge(0)/10+'%,100% '+edge(1200)/10+'%';
  get('housing').style.clipPath='polygon('+cut+',100% 0%,0% 0%)';
  foot.style.clipPath='polygon(0% '+(edge(0)-1.5)/10+'%,100% '+(edge(1200)-1.5)/10+'%,100% 100%,0 100%)';

  function project(){
    const ax=y*.128,ay=x*.165;
    const sa=Math.sin(ax),ca=Math.cos(ax),sb=Math.sin(ay),cb=Math.cos(ay);
    const rotate=(u,v,z)=>{
      const h=z*ca+(v-500)*sa;
      return [600+(u-600)*cb+h*sb,500+(v-500)*ca-z*sa];
    };
    const top=(u,v)=>rotate(u,v,(v-500)*sp/cp);
    const bottom=(u,v)=>rotate(u,v,(v-500)*sp/cp-(v-edge(u))/(sp*cp));
    const scale=host.clientWidth/1200;
    const place=(el,a,b,d)=>{
      el.style.transform='matrix('+[(b[0]-a[0])/1200,(b[1]-a[1])/1200,
        (d[0]-a[0])/1000,(d[1]-a[1])/1000,a[0]*scale,a[1]*scale].join(',')+')';
    };
    place(panel,top(0,0),top(1200,0),top(0,1000));
    place(foot,bottom(0,0),bottom(1200,0),bottom(0,1000));
    // Side wall is a real plane, so it can grow beyond the original silhouette.
    const sign=x>0?-1:1;
    const rear=point(4.94*sign,3.76,1.78), front=point(4.94*sign,-3.91,1.78);
    const a=top(...rear), b=top(...front);
    const d=rotate(...rear,(rear[1]-500)*sp/cp-1.65*units*cp);
    d[1]+=1.65*units*sp*ca;
    place(cheek,a,b,d);
    sheen.style.transform=reflection.style.transform='translateX('+(x*28)+'%)';
  }

  function tick(t){
    const blend=1-Math.exp(-Math.min(50,previous?t-previous:16)/(moving?32:76));
    x+=(tx-x)*blend;y+=(ty-y)*blend;
    previous=t;
    if(Math.abs(tx-x)+Math.abs(ty-y)<.001) {
      x=tx;y=ty;frame=previous=0;
    }else frame=requestAnimationFrame(tick);
    project();
  }
  function aim(a,b){
    if(!active||reduced.matches)return;
    tx=a;ty=b;
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function reset(){
    cancelAnimationFrame(frame);
    frame=previous=x=y=tx=ty=0;
    drag=null;
    panel.style.transform=foot.style.transform='';
    cheek.style.transform='scale(0)';
    sheen.style.transform=reflection.style.transform='';
  }
  host.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!active||moving||reduced.matches||e.target.closest('.deck-key'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:host.clientWidth,a:x,b:y,held:false};
  });
  host.addEventListener('pointermove',e=>{
    if(!active||moving||reduced.matches)return;
    if(drag&&drag.id===e.pointerId){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.held&&Math.hypot(dx,dy)>7){
        drag.held=true;
        host.setPointerCapture(e.pointerId);
      }
      if(drag.held)aim(clamp(drag.a+dx*4/drag.width),clamp(drag.b-dy*5/drag.width));
    }else if(e.pointerType==='mouse'){
      const rect=host.getBoundingClientRect();
      aim(.52*clamp((e.clientX-rect.left)/rect.width*2-1),.56*clamp(1-(e.clientY-rect.top)/rect.height*2));
    }
  });
  function release(e){
    if(drag?.id!==e.pointerId)return;
    drag=null;
    aim(0,0);
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  host.addEventListener('pointerleave',()=>{if(!drag)aim(0,0)});
  gate.addEventListener('click',()=>{if(active&&!moving)document.querySelector('.dive').click()});

  function reflect(i){
    if(!keyList[i])return;
    keyList.forEach((el,k)=>el.setAttribute('aria-current',String(k===i)));
    get('selected').textContent='0'+(i+1)+' / '+window.ATTIC[i].label;
  }
  document.addEventListener('attic-select',e=>reflect(e.detail.index));
  reflect(Number(document.querySelector('#folders [aria-current=true]')?.dataset.index||0));
  keyList.forEach((key,i)=>{
    key.addEventListener('pointerenter',e=>{
      if(active&&!moving&&e.pointerType==='mouse')window.select(i,true);
    });
    key.addEventListener('focus',()=>{if(active&&!moving)window.select(i,true)});
    key.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();e.stopPropagation();
      keyList[(i+(e.key==='ArrowRight'?1:4))%5].focus({preventScroll:true});
    });
  });

  function time(){clock.textContent=new Date().toTimeString().slice(0,8)}
  // Generate film grain once. Offset its texture in discrete steps to keep
  // the screen live without rasterising new pixels on the main thread.
  function connect(){
    const feed=get('feed');
    if(feed.hasAttribute('src'))return;
    feed.src='assets/nc-street.webp';
    const grain=get('grain'),ctx=grain.getContext('2d',{alpha:false});
    const map=ctx.createImageData(grain.width,grain.height);
    for(let i=0;i<map.data.length;i+=4){
      const level=Math.random()*256;
      map.data[i]=map.data[i+1]=map.data[i+2]=level;
      map.data[i+3]=255;
    }
    ctx.putImageData(map,0,0);
  }
  function sync(){
    const enabled=document.documentElement.dataset.theme==='neon';
    if(enabled)connect();
    active=enabled&&!document.hidden
      &&!document.body.classList.contains('ashore')&&!document.querySelector('dialog[open]');
    moving=stage.classList.contains('moving');
    host.classList.toggle('deck-running',active&&!reduced.matches);
    if(!active||reduced.matches){
      clearInterval(interval);interval=0;
      reset();
      if(active)time();
    }else{
      if(!interval){time();interval=setInterval(time,1000)}
      if(moving){drag=null;aim(0,0)}
    }
  }
  const observer=new MutationObserver(sync);
  observer.observe(document.documentElement,{attributeFilter:['data-theme']});
  observer.observe(document.body,{attributeFilter:['class']});
  observer.observe(stage,{attributeFilter:['class']});
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  window.addEventListener('blur',()=>{drag=null;aim(0,0)});
  sync();
})();

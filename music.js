// Record shelf. An empty TRACKS array uses synthesized, local sound sketches.
(() => {
  const room = document.querySelector('#musicRoom');
  if (!room) return;
  const demo = !Array.isArray(window.TRACKS) || !window.TRACKS.length;
  const colors = ['#f76e56','#60a1d0','#9974b3','#41b295','#e8a42a','#cd8299','#3c4853','#475ec5'];
  const mouldURL=i=>'assets/case-'+(i%colors.length+1)+'.webp';
  const sketches = [
    ['Coastline','32 579a75 39 72 539'],
    ['Blue Hour','57a7 59 357a 975'],
    ['In Orbit','a5 a795 237 5357'],
    ['Sea Glass','9303 295 5352375'],
    ['Citrus Pop','73 575a 75975302'],
    ['Petal Mail','9a97 537 535 320'],
    ['Afterglow','725 3297 320 075'],
    ['Night Bus','537a 750 325 857']
  ];
  const tracks = demo ? sketches.map(([title],i)=>({title,artist:'Digital Attic',cover:'assets/sleeve-'+(i+1)+'.webp'})) : window.TRACKS;
  const n=tracks.length;
  const pad = x=>String(x).padStart(2,'0');
  const wrap = x=>((x%n)+n)%n;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = (path)=>'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+path+'"/></svg>';
  const pauseIcon=svg('M5 4h5v16H5zM14 4h5v16h-5z'), playIcon=svg('M6 3 21 12 6 21z');
  const externalIcon=svg('M4 18 16 6h-9V3h14v14h-3V8L6 20z');
  room.innerHTML=`
    <div class="music-layout">
      <div class="music-heading">
        <h2>最近在听 <small>LISTENING ROOM</small></h2>
        <div class="music-count"></div>
      </div>
      <div class="music-rack" role="region" aria-label="唱片架，拖动或按左右键切换" tabindex="0">
        <div class="music-line"></div><div class="music-cards"></div>
      </div>
      <div class="music-console">
        <div class="music-caption"><i></i><span class="music-hint">左右滑动选片</span></div>
        <div aria-live="polite" aria-atomic="true" class="music-meta">
          <h3 class="music-title"></h3><div class="music-sub"><span></span><a class="music-link" target="_blank" rel="noopener noreferrer" hidden>原曲 ↗</a></div>
        </div>
        <div class="music-buttons">
          <button type="button" class="music-prev" aria-label="上一张">${svg('M3 5h3v14H3zM20 4 7 12l13 8z')}</button>
          <button type="button" class="music-play" aria-label="播放"></button>
          <button type="button" class="music-next" aria-label="下一张">${svg('M18 5h3v14h-3zM4 4l13 8-13 8z')}</button>
        </div>
        <div class="music-seek"><span>0:00</span><input type="range" min="0" max="1000" value="0" step="1" aria-label="播放进度"><span>0:00</span></div>
        <div class="music-state" role="status"></div>
      </div>
    </div>`;
  const $=s=>room.querySelector('.music-'+s);
  const mini=document.createElement('div');
  mini.className='music-mini';mini.hidden=true;
  mini.innerHTML='<button type="button" aria-label="返回唱片架"><i></i><span></span></button><button type="button" aria-label="暂停音乐">'+pauseIcon+'</button>';
  document.body.append(mini);
  const cards=$('cards'), rack=$('rack'), range=$('seek').querySelector('input');
  const safeLink=value=>{
    if(!value) return '';
    try { const u=new URL(value,document.baseURI);return /^https?:$/.test(u.protocol)?u.href:'' } catch {return ''}
  };

  // Repeat sleeves outside the visible shelf. A wrap occurs offscreen, never
  // between the centre and its neighbours. The audio library isn't duplicated.
  const itemCount=n<=2?n:Math.ceil(16/n)*n;
  const items=Array.from({length:itemCount},(_,slot)=>{
    const i=wrap(slot),t=tracks[i];
    const card=document.createElement('button');
    card.type='button';card.className='music-tape';card.tabIndex=-1;
    if(slot>=n)card.setAttribute('aria-hidden','true');
    card.setAttribute('aria-label',t.title || 'Track '+pad(i+1));
    card.style.setProperty('--case',colors[i%colors.length]);
    card.style.setProperty('--mould','url("'+mouldURL(i)+'")');
    card.innerHTML=`<span class="music-box">
      <i class="music-spine music-left"><i></i></i><i class="music-spine music-right"><i></i></i>
      <span class="music-face">
        <span class="music-lamp"></span>
        <span class="music-window"><span class="music-art"></span></span>
        <span class="music-label"><b></b><small>DA · ${pad(i+1)} / ${pad(n)} &nbsp; DIGITAL ATTIC</small><span class="music-barcode"></span><strong><i></i>kkkh</strong></span>
        <span class="music-shade"></span><span class="music-catchlight"></span>
      </span></span>`;
    card.querySelector('b').textContent=card.getAttribute('aria-label');
    const art=card.querySelector('.music-art');
    if(t.cover){
      const img=new Image();img.alt='';img.draggable=false;img.decoding='async';img.loading=demo?'eager':'lazy';
      img.onerror=()=>{img.hidden=true};img.src=t.cover;
      art.append(img);
    }
    card.addEventListener('click',e=>{if(e.detail===0)select(i,true)});
    cards.append(card);
    return {
      card,box:card.firstChild,art:art.firstElementChild,
      shade:card.querySelector('.music-shade'),glint:card.querySelector('.music-catchlight'),
      foil:card.querySelector('strong i'),edges:card.querySelectorAll('.music-spine i')
    };
  });

  // Generate one small mono WAV at a time. The same <audio> handles real
  // tracks and sketches, including seeking, interruption and mini playback.
  function sample(index,notes) {
    const rate=22050, step=.32+index*.012;
    const melody=notes.replace(/ /g,'').split('').map(x=>parseInt(x,16));
    const count=Math.ceil(rate*(step*48+1.5));
    const bytes=new ArrayBuffer(44+count*2), view=new DataView(bytes);
    function tag(i,s){[...s].forEach((c,j)=>view.setUint8(i+j,c.charCodeAt(0)))}
    const int=(i,x)=>view.setUint32(i,x,true), short=(i,x)=>view.setInt16(i,x,true);
    tag(0,'RIFF');int(4,36+count*2);tag(8,'WAVEfmt ');int(16,16);short(20,1);short(22,1);
    int(24,rate);int(28,rate*2);short(32,2);short(34,16);tag(36,'data');int(40,count*2);
    const pcm=new Float32Array(count),tones=new Map();
    function sound(at,note,gain,decay) {
      const start=Math.round(at*rate),key=note+':'+decay;
      let tone=tones.get(key);
      if(!tone){
        // Rotate a unit vector once per sample. Reuse each note, including its
        // envelope and first three harmonics, wherever it recurs in the loop.
        const phase=2*Math.PI*246.94*2**((note+index)/12)/rate;
        const ds=Math.sin(phase),dc=Math.cos(phase),fall=Math.exp(-1/(rate*decay));
        let s=0,c=1,amp=gain;
        tone=new Float64Array(Math.ceil(rate*decay*5));
        for(let i=0;i<tone.length;i++){
          tone[i]=amp*Math.min(1,i*70/rate)*s*(1.165+.36*c-.22*s*s);
          const next=s*dc+c*ds;
          c=c*dc-s*ds;s=next;amp*=fall;
        }
        tones.set(key,tone);
      }
      const end=Math.min(count-start,tone.length);
      for(let i=0;i<end;i++)pcm[start+i]+=tone[i];
    }
    for(let j=0;j<48;j++) {
      const pitch=melody[j%melody.length];
      if(j%4===0) sound(j*step,pitch-12,.18,.55);
      if(j%8!==7) sound(j*step,pitch+(j>=16&&j<32?12:0),.235,.23);
      if(j%2===0) sound((j+.7)*step,pitch+12,.059,.34);
    }
    pcm.forEach((value,k)=>short(44+2*k,Math.max(-1,Math.min(value,1))*31500*Math.min(1,(count-k)/rate)));
    return bytes;
  }

  let position=0, goal=0, current=0, loaded=-1, objectURL='', playing=false, shown=false;
  let drag=null, frame=0, lastFrame=0, velocity=0, wheelEnd=0, rim=1.5;
  let wheelTarget=0, lastWheel=0, lastStep=0;
  const player=new Audio();
  player.preload='metadata';
  const time=x=>Math.floor(x/60)+':'+pad(Math.floor(x%60));
  function progress(){
    const duration=Number.isFinite(player.duration)?player.duration:0;
    const fraction=duration?player.currentTime/duration:0;
    range.disabled=!duration;
    range.value=Math.round(1000*fraction);
    range.style.setProperty('--position',fraction*100+'%');
    range.previousElementSibling.textContent=time(player.currentTime||0);
    range.nextElementSibling.textContent=time(duration);
    range.setAttribute('aria-valuetext',time(player.currentTime||0)+' / '+time(duration));
  }
  function controls(){
    const track=tracks[current], external=!demo && !track.src && safeLink(track.url);
    $('play').innerHTML=external ? externalIcon : playing?pauseIcon:playIcon;
    $('play').setAttribute('aria-label',external?'去音乐平台收听':playing?'暂停音乐':demo?'播放试听':'播放音乐');
    $('play').disabled=!demo&&!external&&!track.src;
    $('seek').style.visibility=external||$('play').disabled?'hidden':'';
    $('state').textContent=external?'去音乐平台收听':$('play').disabled?'暂无音频':'';
    room.classList.toggle('music-playing',playing);
    mini.hidden=shown||!playing;
    mini.querySelector('span').textContent=track.title||'Track '+pad(current+1);
  }
  function metadata(){
    const t=tracks[current];
    $('title').textContent=t.title||'Track '+pad(current+1);
    $('sub').firstElementChild.textContent=[t.artist,demo?'原创旋律试听':''].filter(Boolean).join('  ·  ');
    const url=safeLink(t.url);
    $('link').hidden=!url||!t.src;
    if(url)$('link').href=url;
    else $('link').removeAttribute('href');
    $('count').textContent=pad(current+1)+' / '+pad(n);
    $('hint').textContent=n===1?'点按收听':'左右滑动';
    $('prev').disabled=$('next').disabled=n<2;
    controls();
  }
  // Precompute the optional demos off the UI thread. The synchronous path is
  // only for an immediate play gesture before warmup, or a restricted browser.
  const clips=[];
  function cacheClip(i,bytes){
    return clips[i]??=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
  }
  let warming=false;
  function prepare(){
    if(!demo || typeof Worker==='undefined')return;
    const source='const synth='+sample.toString()+';onmessage=({data:[i,notes]})=>{const bytes=synth(i,notes);postMessage([i,bytes],[bytes])}';
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    let worker,pending=n;
    function stop(){
      warming=false;
      worker?.terminate();URL.revokeObjectURL(url);
      if(shown)load();
    }
    try{
      worker=new Worker(url);warming=true;
      worker.onmessage=({data:[i,bytes]})=>{
        cacheClip(i,bytes);
        if(i===current&&shown)load();
        if(!--pending)stop();
      };
      worker.onerror=stop;
      sketches.forEach((entry,i)=>worker.postMessage([i,entry[1]]));
    }catch{stop()}
  }
  function load(immediate=false){
    if(loaded===current) return;
    if(demo && warming && !clips[current] && !immediate){
      loaded=-1;
      if(player.hasAttribute('src')){player.removeAttribute('src');player.load()}
      progress();
      return;
    }
    loaded=current;
    objectURL=demo?(clips[current]||cacheClip(current,sample(current,sketches[current][1]))):'';
    const src=objectURL || tracks[current].src;
    if(src)player.src=src;
    else {player.removeAttribute('src');player.load()}
    progress();
  }
  function play(){
    const t=tracks[current];
    if(!demo&&!t.src)return;
    load(true);
    const startTrack=loaded;
    player.play().catch(e=>{
      if(startTrack!==loaded||e.name==='AbortError')return;
      playing=false;controls();$('state').textContent='暂时无法播放，请重试';
    });
  }
  function toggle(){
    if(!player.paused){player.pause();return}
    const t=tracks[current];
    if(!demo&&!t.src){
      const url=safeLink(t.url);
      if(url)window.open(url,'_blank','noopener,noreferrer');
    } else play();
  }
  for(const event of ['durationchange','timeupdate','loadedmetadata'])player.addEventListener(event,progress);
  for(const event of ['play','pause','ended'])player.addEventListener(event,()=>{
    playing=!player.paused&&!player.ended;
    controls();
  });
  player.addEventListener('error',()=>{if(player.hasAttribute('src'))$('state').textContent='暂时无法播放，请检查音频'});
  range.addEventListener('input',()=>{if(Number.isFinite(player.duration))player.currentTime=player.duration*Number(range.value)/1000;progress()});
  $('play').addEventListener('click',toggle);
  mini.firstElementChild.addEventListener('click',()=>window.openCollection('music'));
  mini.lastElementChild.addEventListener('click',()=>player.pause());

  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const limit=x=>n===2?clamp(x,0,1):x;
  const unit=()=>Math.max(90,cards.clientWidth*.68);
  const smooth=x=>x*x*(3-2*x);
  // Small inspection movement, independent of the shelf's selection spring.
  let aimX=0,aimY=0,leanX=0,leanY=0,leanFrame=0,leanTime=0;
  function followPointer(t){
    const k=1-Math.exp(-Math.min(55,t-(leanTime||t-16))/78);
    leanX+=(aimX-leanX)*k;leanY+=(aimY-leanY)*k;
    if(Math.abs(leanX-aimX)+Math.abs(leanY-aimY)>.002 && shown && !motion.matches){
      leanTime=t;
      leanFrame=requestAnimationFrame(followPointer);
    }else{
      leanX=aimX;leanY=aimY;leanTime=leanFrame=0;
    }
    if(!frame&&shown)paint();
  }
  function aim(x=0,y=0){
    if(x===aimX&&y===aimY)return;
    aimX=x;aimY=y;
    if(!leanFrame)leanFrame=requestAnimationFrame(followPointer);
  }
  rack.addEventListener('pointerleave',()=>aim());
  motion.addEventListener('change',()=>aim());
  function offset(f){
    const front=Math.min(f,1),slope=Math.max(0,f-1);
    const raw=.736*front+front*(1-front)*(.015+.169*front)
      +.135*slope+.039*(1-Math.exp(-slope*2.6));
    return f<=.5?raw:Math.min(raw,rim-(.143+.126*Math.exp(-slope*2)));
  }
  let renderCases;
  function paint(){
    // The centre pair clear each other at half travel, then turn edge-on.
    // A smooth tangent at the shoulder avoids snapping from face to spine.
    const outer=clamp(Math.floor((rim-.955)/.135)+1,1,7),poses=[];
    items.forEach(({card,box,shade,glint,art,edges,foil},i)=>{
      let d=i-position;
      if(n>2)d-=Math.round(d/itemCount)*itemCount;
      const f=Math.abs(d),side=Math.sign(d);
      if(f>=outer+1){
        if(!card.hidden)card.hidden=true;
        if(card.getAttribute('aria-current')==='true')card.setAttribute('aria-current','false');
        return;
      }
      if(card.hidden)card.hidden=false;
      const front=Math.min(f,1);
      const slope=Math.max(0,f-1);
      const turn=front*(1.30-.30*front);
      const inspection=1-smooth(front);
      const angle=side*(-65*turn-14*(1-Math.exp(-slope*2.1)))-3*(1-turn)+leanX*4.1*inspection;
      // Return each outgoing cassette behind the last solid spine. Fading the
      // whole body would make the print and metal hardware look transparent.
      const behind=smooth(Math.max(0,f-outer));
      const spread=offset(f)*(1-behind)+(offset(outer)-.036)*behind;
      const scale=1-.071*turn-.033*(1-Math.exp(-slope))-.026*behind;
      const tilt=(-1.2+1.2*front)-clamp(velocity*.15,-1.4,1.4)*(1-front);
      if(renderCases)poses.push({i,f,x:side*spread,scale,angle,tilt,lean:-leanY*2.2*inspection,light:leanX*inspection});
      card.style.transform='translate3d('+(100*side*spread)+'%,0,0) scale('+scale+')';
      const order=200-Math.round(f*10);
      if(card.style.zIndex!==String(order))card.style.zIndex=order;
      box.style.transform='perspective(90em) rotateX('+(-leanY*2.2*inspection)+'deg) rotateY('+angle+'deg) rotateZ('+tilt+'deg)';
      // Let the print recess shift independently from the reflection on the lid.
      const facing=Math.sin(angle*Math.PI/180);
      if(art)art.style.transform='translate3d('+(-2.3*facing)+'%,0,0) scale(1.052)';
      shade.style.opacity=String(turn*.15+.13*(1-Math.exp(-slope)));
      const lightX=-facing*47+leanX*19*inspection;
      glint.style.opacity=String(.78-.31*turn);
      glint.style.transform='translate3d('+lightX+'%,'+leanY*3.5*inspection+'%,0)';
      foil.style.transform='translate3d('+(-lightX*.83)+'%,0,0)';
      const flare=clamp(-35+28*f+side*6+6*leanY,-45,52);
      edges[angle<0?1:0].style.transform='translate3d(0,'+flare+'%,0)';
      const selected=f<.5;
      if((card.getAttribute('aria-current')==='true')!==selected)card.setAttribute('aria-current',String(selected));
    });
    if(shown&&renderCases)renderCases(poses);
  }
  // Exact solution for a critically damped spring. Velocity survives a change
  // of target so rapid key repeats, flings and trackpad scrolls stay continuous.
  function settle(t){
    const dt=lastFrame?clamp((t-lastFrame)/1000,.001,.045):.016;
    lastFrame=t;frame=0;
    const target=wheelEnd?wheelTarget:goal;
    const k=wheelEnd?31:15;
    const delta=position-target,term=velocity+k*delta,fall=Math.exp(-k*dt);
    position=target+(delta+term*dt)*fall;
    velocity=(velocity-k*term*dt)*fall;
    if(motion.matches||(Math.abs(target-position)<.0007 && Math.abs(velocity)<.013)){
      position=target;velocity=lastFrame=0;
      if(!wheelEnd && n>2)position=goal=((goal%itemCount)+itemCount)%itemCount;
    }else frame=requestAnimationFrame(settle);
    paint();
  }
  function wake(){if(!frame)frame=requestAnimationFrame(settle)}
  function stopWheel(){clearTimeout(wheelEnd);wheelEnd=0}
  function go(to){
    if(n<2)return;
    stopWheel();
    goal=limit(to);
    const next=wrap(Math.round(goal));
    if(next!==current){
      const wasPlaying=!player.paused;
      player.pause();playing=false;current=next;
      metadata();load(wasPlaying);
      if(wasPlaying)play();
      else if(typeof window.play==='function')window.play([800]);
    }
    wake();
  }
  function select(index,tap=false){
    let d=index-wrap(Math.round(position));
    if(n>2)d-=Math.round(d/n)*n;
    if(!d&&tap&&index===current){toggle();go(Math.round(position));return}
    go(Math.round(position)+d);
  }
  function step(dir){
    if(n===2)go(1-current);
    else go(goal+dir);
  }
  $('prev').addEventListener('click',()=>step(-1));
  $('next').addEventListener('click',()=>step(1));
  rack.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    aim();
    stopWheel();
    cancelAnimationFrame(frame);
    frame=lastFrame=velocity=0;
    drag={x:e.clientX,lastX:e.clientX,origin:position,t:e.timeStamp,v:0,moved:false,
      stride:unit(),target:items.findIndex(item=>item.card===e.target.closest('.music-tape'))};
    rack.setPointerCapture(e.pointerId);
  });
  rack.addEventListener('pointermove',e=>{
    if(!drag && e.pointerType==='mouse' && !e.buttons && !motion.matches){
      const rect=cards.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width*2-1, y=(e.clientY-rect.top)/rect.height*2-1;
      const influence=1-smooth(clamp((Math.abs(x)-.88)/.56,0,1));
      aim(x*influence,clamp(y,-1,1)*influence);
    }
    if(!drag||!e.isPrimary||n<2)return;
    const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)<4)return;
    drag.moved=true;
    const dt=clamp(e.timeStamp-drag.t,6,75);
    const weight=1-Math.exp(-dt/35);
    drag.v+=(clamp((drag.lastX-e.clientX)*1000/dt/drag.stride,-14,14)-drag.v)*weight;
    drag.lastX=e.clientX;drag.t=e.timeStamp;
    position=limit(drag.origin-dx/drag.stride);
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()});
  });
  function drop(e){
    if(!drag||!e.isPrimary)return;
    const state=drag;drag=null;
    cancelAnimationFrame(frame);frame=0;
    if(state.moved){
      velocity=e.type==='pointerup'?state.v*Math.exp(-Math.max(0,e.timeStamp-state.t-25)/50):0;
      go(Math.round(position+velocity*.142));
    }else if(e.type==='pointerup'&&state.target>=0)select(wrap(state.target),true);
    else go(Math.round(position));
  }
  rack.addEventListener('pointerup',drop);
  rack.addEventListener('pointercancel',drop);
  rack.addEventListener('wheel',e=>{
    if(n<2||e.ctrlKey||drag)return;
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    const delta=horizontal?e.deltaX:e.deltaY;
    if(!delta)return;
    e.preventDefault();
    const tick=e.timeStamp;
    if(!horizontal&&(e.deltaMode!==0||Math.abs(delta)>=80)&&tick-lastWheel>50){
      if(tick-lastStep>110){step(Math.sign(delta));lastStep=tick}
      lastWheel=tick;return;
    }
    lastWheel=tick;
    if(!wheelEnd)wheelTarget=position;
    wheelTarget=limit(wheelTarget+clamp(delta/(unit()*.88),-.85,.85));
    stopWheel();
    wheelEnd=setTimeout(()=>go(Math.round(wheelTarget)),95);
    wake();
  },{passive:false});
  document.addEventListener('keydown',e=>{
    if(!shown||room.hidden||!room.closest('dialog')?.open||e.altKey||e.metaKey||e.ctrlKey||e.key==='Escape')return;
    if(e.target===range && ['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.stopPropagation();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.stopPropagation();e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    }else if((e.key===' '||e.key==='Enter')&&!e.target.closest('button,a,input')){
      e.preventDefault();e.stopPropagation();toggle();
    }
  },true);
  function resize(){
    if(!cards.clientWidth)return;
    rim=$('line').clientWidth*.457/cards.clientWidth;
    paint();
  }
  new ResizeObserver(resize).observe(rack);
  function initCases(){
    if(renderCases!==undefined)return;
    try{renderCases=window.createCases?.(room,tracks,mouldURL) || null}
    catch(error){renderCases=null;console.warn('Using CSS cases because WebGL could not start.',error)}
  }
  // Warm the shader when the visitor reaches for the CD or the music tab.
  function approach(e){
    if(!e.target.closest('[data-room="music"]'))return;
    document.removeEventListener('pointerover',approach);
    document.removeEventListener('focusin',approach);
    initCases();
  }
  document.addEventListener('pointerover',approach);
  document.addEventListener('focusin',approach);
  metadata();paint();prepare();
  window.musicRoom={
    show(){
      shown=true;load();controls();
      initCases();
      resize();
    },
    hide(){
      shown=false;drag=null;stopWheel();cancelAnimationFrame(frame);cancelAnimationFrame(leanFrame);
      frame=lastFrame=velocity=leanFrame=leanTime=leanX=leanY=aimX=aimY=0;
      position=goal;paint();controls();
    }
  };
})();

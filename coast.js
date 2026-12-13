// The original Blender shot uses an orthographic camera. Invert the projected
// axes of the upper LCD to align it exactly with the viewport at the end.
(() => {
  const get = s => document.querySelector(s);
  const stage = get('.stage'), view = get('.view'), world = get('.world');
  const shore = get('.shore'), dive = get('.dive'), back = get('.back');
  const horizon = get('.horizon');
  const dust = get('.dust'), ctx = dust.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = get('meta[name=theme-color]');
  const clamp = x => Math.min(1,Math.max(0,x));
  const smooth = (a,b,x) => {const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
  let width,height,worldW,worldH,cx,cy,zoom,limit,particles = [];
  let frame = 0, here = false, progress = 0;

  function sampleTitle() {
    const r = get('.title').getBoundingClientRect();
    const mask = document.createElement('canvas');
    mask.width=600;mask.height=455;
    const m = mask.getContext('2d');
    m.font='italic 214px "Times New Roman",serif';
    m.letterSpacing='-11px';
    m.fillText('Digital',10,213);
    m.font='italic 201px "Times New Roman",serif';
    m.fillText('Attic',149,415);
    const pixels=m.getImageData(0,0,600,455).data;
    particles=[];
    let seed=52;
    const random = ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let y=0;y<455;y+=10) for(let x=0;x<600;x+=9) {
      if(pixels[4*(600*y+x)+3]<80) continue;
      particles.push([r.left+r.width*x/600,r.top+r.height*y/455,random(),'+:*./<>#'[Math.floor(random()*8)]]);
    }
    ctx.font='bold '+Math.max(8,r.width*.024)+'px monospace';
  }

  function scatter(p,x,y) {
    ctx.clearRect(0,0,width,height);
    if (p>.44 || p<=0) return;
    for(const [sx,sy,seed,char] of particles) {
      const t=smooth(.05+seed*.14,.26+seed*.17,p);
      ctx.globalAlpha=smooth(0,.09,p)*(1-t)*.92;
      ctx.fillStyle=seed>.5?'#fff9ed':'#ffcade';
      ctx.fillText(char,sx+(x-sx)*t,sy+(y-sy)*t+Math.sin(t*Math.PI)*(seed-.5)*height*.32);
    }
    ctx.globalAlpha=1;
  }
  function measure(){
    const r=view.getBoundingClientRect();
    width=r.width;height=r.height;
    limit=Math.max(1,document.querySelector('.journey').offsetHeight-height);
    const unit=parseFloat(getComputedStyle(stage).fontSize);
    const portrait=matchMedia('(max-aspect-ratio:1/1)').matches;
    worldW=(portrait?1800:2400)*unit;
    worldH=(portrait?2500:1600)*unit;
    cx=(portrait?34.7:334.7)*unit;
    cy=(portrait?91.4:-173.6)*unit;
    zoom=Math.max(width/(446*unit),height/(268*unit));
    dust.width=width;dust.height=height;
    sampleTitle();
    update();
  }

  function update() {
    frame=0;
    const p=progress=clamp(window.scrollY/limit);
    const end=reduced.matches ? p>=.5 : p>=.9;
    if(here!==end) {
      here=end;
      document.body.classList.toggle('ashore',end);
      shore.inert=!end;
      if (!get('dialog').open) document.title=end?'kkkh · Digital Attic':'Digital Attic · 蔡玮晨的个人数字阁楼';
      theme.content=end?'#437dcc':'#754331';
      if(end && document.activeElement===dive) back.focus({preventScroll:true});
      if(!end && document.activeElement===back) dive.focus({preventScroll:true});
    }
    const moving=!reduced.matches && p>.015 && !end;
    stage.inert=end || moving;
    stage.classList.toggle('moving',moving);
    dive.style.opacity=String(moving ? 1-smooth(.05,.24,p) : 1);
    dive.style.pointerEvents=moving && p>.23?'none':'auto';
    dive.tabIndex=end?-1:0;
    shore.style.setProperty('--arrival',moving ? smooth(.81,.895,p) : 0);
    if (!moving) {
      world.style.transform='';
      horizon.style.opacity='0';
      return;
    }
    stage.style.setProperty('--ink-alpha', 1-smooth(.015,.165,p));
    const turn=smooth(.015,.68,p);
    const center=smooth(0,.615,p);
    const scale=Math.pow(zoom,smooth(0,.825,p));
    const a=1-.022*turn,b=.205*turn,c=-.195*turn,d=1-.034*turn;
    const k=scale/(a*d-b*c);
    const ox=worldW/2+cx,oy=worldH/2+cy;
    const tx=cx*(1-center),ty=cy*(1-center);
    const mat=[k*d,-k*b,-k*c,k*a,tx-k*(d*ox-c*oy),ty-k*(a*oy-b*ox)];
    world.style.transform='matrix('+mat.join(',')+')';
    horizon.style.opacity=smooth(.59,.835,p);
    scatter(p,width/2+tx,height/2+ty);
  }
  function queue() {if(!frame) frame=requestAnimationFrame(update)}
  function travel(toCoast) {
    window.scrollTo({top:toCoast?limit:0,behavior:reduced.matches?'instant':'smooth'});
  }
  dive.addEventListener('click',()=>travel(true));
  back.addEventListener('click',()=>travel(false));
  window.addEventListener('keydown',event=>{
    if(get('dialog').open || event.altKey || event.metaKey || event.ctrlKey) return;
    if((event.key==='Escape'||event.key.toLowerCase()==='b')&&progress>0) travel(false);
    if(event.key==='Enter' && stage.inert && !here && document.activeElement===document.body) {
      event.preventDefault();
      travel(true);
    }
  },true);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  reduced.addEventListener('change',measure);
  measure();
})();

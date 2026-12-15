// The reference portrait is a 971 × 1620 drawing. Keep the face as one
// rigid piece, with separate shoulder pivots for the two paws.
(() => {
  const button = document.querySelector('.portrait');
  const img = button.querySelector('img');
  const canvas = button.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const message = document.querySelector('.speech p');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const head = new Path2D('M0 0H971V790H740Q486 957 230 790H0Z');
  const torso = new Path2D('M361 850 Q356 907 312 980 Q283 1030 269 1108 L241 1245 H0 V1620 H971 V1245 H730 L692 1108 Q681 1030 655 980 Q610 906 607 850Z');
  const arm = new Path2D('M0 842 H321 Q379 853 328 944 L215 1180 L188 1245 H0Z');
  const eyelid = new Path2D('M210 258 Q215 263 222 282 C265 161 417 181 406 325 Q396 460 209 456 Q174 358 210 258Z');
  let last, frame, idle, active=false;
  const ease = (a,b,x)=> {
    const f=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return f*f*(3-2*f);
  };

  function piece(mask) {
    ctx.save();
    ctx.clip(mask);
    ctx.drawImage(img,0,0,971,1620);
    ctx.restore();
  }
  function mirrored(right,paint) {
    ctx.save();
    if(right) {ctx.translate(971,0);ctx.scale(-1,1)}
    paint();
    ctx.restore();
  }
  function paw(angle) {
    ctx.translate(324,904);
    ctx.rotate(angle);
    // Shoulder under the collar, visible when the paw is raised.
    ctx.fillStyle='#f68eae';
    ctx.beginPath();ctx.arc(5,-3,34,0,Math.PI*2);ctx.fill();
    ctx.translate(-324,-904);
    piece(arm);
  }
  function closeEye() {
    const pink=ctx.createLinearGradient(211,310,406,312);
    pink.addColorStop(0,'#fc98bd');pink.addColorStop(1,'#fdafce');
    ctx.fillStyle=pink;ctx.fill(eyelid);
    ctx.lineCap='round';ctx.lineWidth=25;ctx.strokeStyle='#4a2434';
    ctx.stroke(new Path2D('M226 366 Q304 241 379 339 M236 350 Q218 351 211 337'));
  }
  // Idle blinks use a downward-curving lash, separate from the happy arcs
  // in the greeting. The original eyes stay still underneath the moving lids.
  const eyeArea=new Path2D('M194 345 Q195 314 222 266 L235 282 C285 167 410 192 404 320 C399 422 297 457 246 453 Q199 451 207 363Z');
  function lid(amount,right) {
    if(amount<=0) return;
    ctx.clip(eyeArea);
    const fur=ctx.createLinearGradient(202,320,406,320);
    fur.addColorStop(0,right?'#ffa5c3':'#fb96bd');
    fur.addColorStop(.55,right?'#ffabc8':'#fda4c4');
    fur.addColorStop(1,'#feb4ce');
    ctx.fillStyle=fur;
    const upper=216+138*amount, lower=461-107*amount*amount;
    const edge=108*amount-46;
    ctx.beginPath();
    ctx.moveTo(190,185);ctx.lineTo(190,upper);
    ctx.quadraticCurveTo(290,upper+edge,410,upper-12);
    ctx.lineTo(410,185);ctx.fill();
    ctx.beginPath();
    ctx.moveTo(190,465);ctx.lineTo(190,lower);
    ctx.quadraticCurveTo(290,lower+62*amount,410,lower-12);
    ctx.lineTo(410,465);ctx.fill();
    ctx.beginPath();
    ctx.globalAlpha=ease(.37,.83,amount);
    ctx.moveTo(209,upper-5);ctx.quadraticCurveTo(217,upper+11,232,upper+14*amount);
    ctx.quadraticCurveTo(298,upper+edge*.7,386,upper-2);
    ctx.strokeStyle='#411e30';
    ctx.lineCap='round';ctx.lineWidth=11+7*amount;
    ctx.stroke();
  }
  function blink(repeat=false) {
    const start=performance.now();
    const speed=(repeat ? .86 : 1)*(.92+.16*Math.random());
    function tick(now) {
      if(!active || reduced.matches) return;
      const t=(now-start)/speed;
      if(t>255 || document.hidden || document.querySelector('dialog').open) {
        button.classList.remove('blinking');
        if(!repeat && Math.random()<.13 && !document.hidden && !document.querySelector('dialog').open)
          idle=setTimeout(()=>blink(true),150+Math.random()*120);
        else rest();
        return;
      }
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const s=canvas.height/1620;
      ctx.setTransform(s,0,0,s,(canvas.width-971*s)/2,0);
      for(const right of [false,true]) {
        const phase=t-(right?3:0);
        const amount=ease(0,83,phase)*(1-ease(110,249,phase));
        mirrored(right,()=>lid(amount,right));
      }
      button.classList.add('blinking');
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function smile(open) {
    const lip=795+57*open;
    ctx.fillStyle='#612938';
    ctx.fill(new Path2D('M312 742 Q481 '+(835-81*open)+' 656 742 C598 '+lip+' 566 '+lip+' 485 '+lip+' C406 '+lip+' 362 '+lip+' 312 742Z'));
    if(open>.35) {
      ctx.fillStyle='#e97079';
      ctx.beginPath();ctx.ellipse(486,lip-25,76*open,24*open,0,0,Math.PI*2);ctx.fill();
    }
  }
  function draw(left,right,tilt,closed,open) {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const s=canvas.height/1620;
    ctx.setTransform(s,0,0,s,(canvas.width-971*s)/2,0);
    if(!left && !right && !tilt) ctx.drawImage(img,0,0,971,1620);
    else {
      mirrored(false,()=>paw(left));
      mirrored(true,()=>paw(right));
      piece(torso);
      ctx.fillStyle='#d9eff0';
      ctx.beginPath();ctx.ellipse(485,854,109,45,0,0,Math.PI*2);ctx.fill();
      ctx.translate(485,682);
      ctx.rotate(tilt);
      ctx.translate(-485,-682);
      piece(head);
    }
    if(closed) {mirrored(false,closeEye);mirrored(true,closeEye)}
    if(open>.03) smile(open);
    button.classList.add('ready');
  }
  function rest() {
    button.classList.remove('ready');
    if(!active || reduced.matches) return;
    idle=setTimeout(()=>{
      if(document.hidden || document.querySelector('dialog[open]')) return rest();
      blink();
    },2200+Math.random()*3000);
  }
  function gesture(kind) {
    const start=performance.now();
    function tick(now) {
      if(!active || reduced.matches) return;
      const t=now-start;
      const rise=ease(0,360,t)*(1-ease(1050,1510,t));
      const bob=rise*Math.sin((t-280)*Math.PI/210);
      const talk=rise*(.77+.23*Math.cos(t/62));
      if(kind==='wave') draw(1.75*rise+.29*bob,.17*rise,.065*rise,false,talk);
      if(kind==='tilt') draw(.30*rise,.53*rise,-.165*rise,t>930 && t<1080,talk);
      if(kind==='cheer') draw(.95*rise+.09*bob,.95*rise+.09*bob,.09*rise,t>240 && t<950,talk);
      if(t<1520) frame=requestAnimationFrame(tick);
      else rest();
    }
    frame=requestAnimationFrame(tick);
  }

  function greet() {
    cancelAnimationFrame(frame);
    clearTimeout(idle);
    button.classList.remove('blinking');
    const signals=window.SIGNALS[document.documentElement.dataset.theme];
    const options=(signals || window.GREETINGS).filter(g=>g[0]!==last);
    const pool=options.length ? options : (signals || window.GREETINGS);
    const [kind,...lines]=pool[Math.floor(Math.random()*pool.length)];
    last=kind;
    const text=document.createDocumentFragment();
    let wait=160;
    lines.forEach((line,i)=>{
      if(i) {text.append(document.createElement('br'));wait+=105}
      line.split('*').forEach((part,j)=>{
        const run=j%2?document.createElement('strong'):document.createDocumentFragment();
        for(const char of part) {
          const span=document.createElement('span');
          span.textContent=char;
          span.style.setProperty('--wait',wait+'ms');
          run.append(span);
          wait+=/[！？，。]/.test(char)?75:31;
        }
        text.append(run);
      });
    });
    message.replaceChildren(text);
    if(signals){
      button.classList.remove('ready');
      if(!reduced.matches && document.documentElement.dataset.theme==='tower') {
        button.querySelector('.avatar svg').animate([{transform:'scale(.74) rotate(-12deg)'},{transform:'none'}],{duration:380,easing:'ease-out'});
      }
      return;
    }
    if(!reduced.matches && img.naturalWidth) gesture(kind);
    else rest();
  }
  button.addEventListener('click',greet);
  window.coastGreeting=on=>{
    active=on;
    if(on) greet();
    else {
      clearTimeout(idle);
      cancelAnimationFrame(frame);
      button.classList.remove('ready','blinking');
    }
  };
})();

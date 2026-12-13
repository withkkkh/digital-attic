// Three strips from the original pixel scene: fixed foreground, cloud banks,
// and the high wisp. All positions use a 3x grid for sub-pixel travel.
(() => {
  const ctx=document.querySelector('.weather').getContext('2d');
  const atlas=new Image();
  atlas.src='assets/weather.webp';
  ctx.imageSmoothingEnabled=false;
  const sky=ctx.createLinearGradient(0,0,0,570);
  sky.addColorStop(0,'#3074d8');
  sky.addColorStop(1,'#c1e2fa');
  let seed=44;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const ripples=Array.from({length:185},()=>({
    x:random()*1200,y:465+random()*127,phase:random()*6.28,
    speed:6+random()*12,width:6+random()*32
  }));

  function clouds(t) {
    // Mirror just the outer edges of the banks where they meet the frame.
    const offset=Math.round(87*Math.sin(t*.102));
    const bank=x=>ctx.drawImage(atlas,0,240,400,150,x,0,1200,450);
    bank(offset);
    ctx.save();
    ctx.scale(-1,1);
    bank(offset>0?-offset:-2400-offset);
    ctx.restore();
    // Distant wisps travel continuously, each at its own height and speed.
    function wisp(x,y,w,h,period) {
      for(let left=Math.round(x%period)-period;left<1200;left+=period) {
        if(left+w>0) ctx.drawImage(atlas,116,390,104,20,left,y,w,h);
      }
    }
    wisp(348+t*21,84,312,60,1410);
    wisp(508+t*13,211,174,33,1070);
    wisp(55+t*16,154,117,24,1380);
  }
  function waves(t) {
    ctx.fillStyle='#56a2df';ctx.fillRect(0,450,1200,15);
    ctx.fillStyle='#2a7ac9';ctx.fillRect(0,465,1200,255);
    for(const r of ripples) {
      const angle=t*1.85-r.x*.017+r.y*.087;
      const x=(r.x+r.speed*t+6*Math.sin(angle))%1240-20;
      const y=Math.round(r.y+2.5*Math.sin(angle+r.phase));
      const swell=.5+.5*Math.sin(r.phase+1.9*t);
      const glint=.5+.5*Math.cos(x*.019+y*.065-t*2.5);
      const length=Math.round((.25+.75*swell)*r.width);
      ctx.fillStyle='#378dda';
      ctx.globalAlpha=.35+.5*swell;
      ctx.fillRect(Math.round(x-length),y+2,length*2,3);
      ctx.fillStyle='#d3ebf9';
      ctx.globalAlpha=.11+.89*glint*(.38+.62*swell);
      ctx.fillRect(Math.round(x-length*.5),y,length,3);
      if(glint*swell>.65) ctx.fillRect(Math.round(x+length*.7),y-3,5,3);
    }
    ctx.globalAlpha=1;
  }

  window.drawWeather=t=>{
    if(!atlas.naturalWidth) return;
    ctx.fillStyle=sky;
    ctx.fillRect(0,0,1200,450);
    clouds(t);
    waves(t);
    ctx.drawImage(atlas,0,0,400,240,0,0,1200,720);
  };
})();

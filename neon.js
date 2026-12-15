(() => {
  const root = document.documentElement;
  const view = $('.view'), rig = $('#deckCamera'), deck = $('#nightDeck');
  const stage = $('#neon-stage'), rain = $('.nc-rain');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const light = rain.getContext('2d');
  const active = () => root.dataset.theme === 'neon';
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = (a,b,x) => {
    const t = clamp((x - a) / (b - a));
    return t*t*(3 - 2*t);
  };
  let scene, drops = [], raf = 0, last = 0;

  // Use the orthographic screen's own basis, including Blender's tilt.
  // Keeping the camera outside the deck leaves hover, cables and cap travel
  // in local coordinates. Cover the same centered street area in both views.
  function measure() {
    const screen = deck.querySelector('.deck-gate');
    if (!active() || !screen || !deck.offsetWidth) return;
    const box = getComputedStyle(deck);
    const w = parseFloat(box.width), h = parseFloat(box.height);
    const pixels = (s,n) => parseFloat(s)*n/100;
    const plane = getComputedStyle(screen).getPropertyValue('--plane').trim();
    const basis = new DOMMatrix(plane).inverse();
    const width = view.clientWidth, height = view.clientHeight;
    const sw = pixels(screen.style.width,w), sh = pixels(screen.style.height,h);
    scene = {
      width, height, basis,
      cx: parseFloat(box.left) + pixels(screen.style.left,w),
      cy: parseFloat(box.top) + pixels(screen.style.top,h),
      zoom: Math.max(width/sw,height/sh)*1.002
    };
    const dpi = Math.min(1.5,window.devicePixelRatio || 1);
    rain.width = Math.round(rain.clientWidth*dpi);
    rain.height = Math.round(rain.clientHeight*dpi);
    light.setTransform(dpi,0,0,dpi,0,0);
    drops = Array.from({length:Math.ceil(width/9)}, () => ({
      x: Math.random(), y: Math.random(), speed: .08 + Math.random()**3*.65,
      tail: 3 + Math.random()**2*24, alpha: .17 + Math.random()*.48
    }));
    camera(parseFloat(view.style.getPropertyValue('--journey')) || 0);
  }
  function camera(t) {
    if (!t || t === 1) {
      rig.style.transform = '';
      return;
    }
    if (!scene) { measure(); return }
    const {width,height,basis:m,cx,cy,zoom} = scene;
    const aim = ease(0,.74,t), turn = ease(.035,.76,t);
    const s = Math.pow(zoom,ease(0,.94,t));
    const a = s*(1+turn*(m.a-1)), b = s*turn*m.b;
    const c = s*turn*m.c, d = s*(1+turn*(m.d-1));
    const x = cx + (width/2-cx)*aim - a*cx-c*cy;
    const y = cy + (height/2-cy)*aim - b*cx-d*cy;
    rig.style.transform = 'matrix('+[a,b,c,d,x,y].join(',')+')';
  }

  // Thin refractions slide down the glass only. No whole-screen flashing.
  function draw(now) {
    raf = requestAnimationFrame(draw);
    if (now - last < 33) return;
    const dt = Math.min(.06,(now-last)/1000);
    last = now;
    const w = rain.clientWidth, h = rain.clientHeight;
    light.clearRect(0,0,w,h);
    light.lineCap = 'round';
    for (const drop of drops) {
      drop.y += dt*drop.speed;
      if (drop.y>1.15) {drop.y = 0; drop.x = Math.random()}
      const x = drop.x*w - drop.y*4;
      const y = drop.y*h;
      light.globalAlpha = drop.alpha*(.64 + .35*Math.cos(drop.x*23+now*.002));
      light.strokeStyle = drop.x>.68 ? '#ff8aae' : '#90e6ff';
      light.lineWidth = .6+drop.speed;
      light.beginPath(); light.moveTo(x+.3,y-drop.tail); light.lineTo(x,y); light.stroke();
      light.fillStyle = '#d7f8ff';
      light.beginPath(); light.ellipse(x,y,drop.speed+.44,1.3+drop.speed,0,0,2*Math.PI); light.fill();
    }
  }
  function sync() {
    const visible = active();
    if (stage.hidden === visible) {
      stage.hidden = !visible;
      if (visible) measure();
      else scene = null;
    }
    const run = visible && !document.hidden && !reduced.matches &&
      !document.body.classList.contains('ashore') && !$('dialog[open]');
    stage.classList.toggle('nc-running',run);
    if (run && !raf) raf = requestAnimationFrame(draw);
    if (!run && raf) {cancelAnimationFrame(raf); raf = 0}
    if (reduced.matches) light.clearRect(0,0,rain.width,rain.height);
  }
  const waveform = $('.nc-track i');
  for (let i=0;i<34;i++) {
    const bar = document.createElement('b');
    bar.style.height = (13+82*Math.abs(Math.sin(1.85*i))*(1-Math.abs(i-17)/17))+'%';
    bar.style.animationDelay = -(i%11)*.08+'s';
    waveform.append(bar);
  }
  const observer = new MutationObserver(sync);
  observer.observe(root,{attributeFilter:['data-theme']});
  observer.observe(document.body,{attributeFilter:['class']});
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  window.addEventListener('resize',measure);
  new ResizeObserver(measure).observe(deck);
  let loading;
  function preload() {
    return loading ??= Promise.all(['nc-workshop.webp','nc-street.webp','deck-base.webp','deck-keys.webp','nc-valerie.webp','nc-title.svg','nc-disc.webp'].map(src=>{
      const image = new Image();
      image.src = 'assets/' + src;
      return image.decode().catch(()=>{ loading = null });
    }));
  }
  window.nightCity = { camera, preload };
  sync();
})();

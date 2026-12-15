const files = window.ATTIC;
const $ = s => document.querySelector(s);
const dialog = $('#archive');
let index = 0;
let audio;
let audible = false;
let origin = false;

function play(pitches) {
  if (!audible || !audio) return;
  pitches.forEach((hz, i) => {
    const t = audio.currentTime + i * .08;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(.105, t + .01);
    gain.gain.exponentialRampToValueAtTime(.0001, t + .32);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + .35);
  });
}

function toggleSound() {
  if (!window.AudioContext) {
    $('#sound').textContent = 'NO AUDIO';
    return;
  }
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  audible = !audible;
  $('#sound').textContent = audible ? 'SOUND ON' : 'SOUND OFF';
  document.querySelectorAll('[data-action=sound]').forEach(b => b.setAttribute('aria-pressed', audible));
  play([523,659,784,1046]);
}

function folder(f, first) {
  return `<svg viewBox="0 0 38 32" aria-hidden="true" stroke="#593344" stroke-width="1.9" stroke-linejoin="round">
    <path fill="${f.color}" d="M1 28V4Q1 1 4 1h12l4 5h13q3 0 3 3v19z"/>
    <rect x="2" y="7" width="33" height="21" rx="1" fill="#fffbea"/>
    <rect x="1" y="11" width="36" height="20" rx="3" fill="${f.color}"/>
    <path fill="white" stroke="none" d="${first?'M13 16h5v2h2v-2h5v6h-2v2h-2v2h-4v-2h-2v-2h-2Z':'M6 16h14v2H6Z'}"/></svg>`;
}

$('#folders').innerHTML = files.map((f,i) => `<button aria-label="打开${f.label}" data-index="${i}">${folder(f,i===0)}</button>`).join('');
$('#sections').innerHTML = files.map((f,i) => `<a href="#${f.id}" data-index="${i}">${f.label}</a>`).join('<i aria-hidden="true">✦</i>');

// Coordinates are projected from the Blender camera, relative to the hinge.
const keys = [
  ['A · 打开','open',250,192,40],['B · 返回个人档案','home',201,223,40],
  ['X · 目录','menu',218,145,40],['Y · 切换声音','sound',170,175,40],
  ['START','dive',185,275,96,34],['SELECT','next',177,309,96,34],
  ['HOME','home',-67,312,83,37],['摇杆 · 下一栏','next',-259,49,95],
  ['左键','prev',-306,169,47,88],['右键','next',-259,180,47,88]
];
$('#keys').innerHTML = keys.map(([label,action,x,y,w,h=w]) =>
  `<button tabindex="-1" class="key" aria-label="${label}" data-action="${action}" style="left:${x}em;top:${y}em;width:${w}em;height:${h}em"></button>`).join('');

function select(i, tone=false) {
  const next = (i + files.length) % files.length;
  if (tone && index !== next) play([392 * 2**(next/12)]);
  index = next;
  document.querySelectorAll('.seals button').forEach((el,k)=>el.setAttribute('aria-current',k===index));
  const signal=document.querySelector('.signal-id');
  if(signal)signal.textContent='0'+(index+1)+'  /  '+files[index].label;
  $('#folders').style.setProperty('--choice',index);
  document.querySelectorAll('[data-index]').forEach(el => {
    el.setAttribute('aria-current', Number(el.dataset.index) === index);
  });
  $('#counter').textContent = '0' + (index+1) + ' / 0' + files.length;
  $('#selected').textContent = files[index].label;
  document.dispatchEvent(new CustomEvent('attic-select',{detail:{index}}));
}

document.querySelectorAll('[data-index]').forEach(el => {
  el.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse' && !dialog.open) select(Number(el.dataset.index), true);
  });
  el.addEventListener('focus', () => select(Number(el.dataset.index)));
});
function route() {
  const id = location.hash.slice(1);
  const i = files.findIndex(f => f.id === id);
  if(['works','music','games'].includes(id)) return;
  const menu = id === 'index';
  if (!menu && i < 0) {
    if (dialog.open) {
      const last = index;
      dialog.close();
      select(last);
    }
    document.title = document.body.classList.contains('ashore') ? 'kkkh · Digital Attic' : 'Digital Attic · 蔡玮晨的个人数字阁楼';
    origin = false;
    return;
  }
  const page = $('#page');
  $('footer').hidden = menu;
  if (menu) {
    $('#path').textContent = '✦  kkkh / INDEX';
    page.innerHTML = '<h2 id="heading">阁楼目录</h2><div class="list">' +
      files.map((f,k) => `<a href="#${f.id}" data-index="${k}">${folder(f,k===0)} ${f.label}<small>${f.en} ↗</small></a>`).join('') +
      '</div><p class="hint">左右键切换栏目，回车打开，Esc 返回。</p>';
  } else {
    select(i);
    const f = files[i];
    $('#path').textContent = '0' + (i+1) + ' / ' + f.en + '　' + f.label;
    page.innerHTML = '<h2 id="heading"></h2>';
    $('#heading').textContent = f.title;
    const edition = document.documentElement.dataset.theme==='neon' && f.neon;
    const paragraphs = edition ? [f.text[0],edition.description] : f.text;
    for (const text of paragraphs) {
      const p = document.createElement('p');
      p.textContent = text;
      page.append(p);
    }
    const picture = edition || f;
    if (picture.image) {
      const img = new Image();
      img.alt = picture.alt;
      img.src = picture.image;
      page.append(img);
    }
    if (f.palette) {
      const palette = document.createElement('div');
      palette.className = 'palette';
      f.palette.forEach(color => {
        const swatch = document.createElement('span');
        swatch.style.backgroundColor = color;
        swatch.textContent = color;
        palette.append(swatch);
      });
      page.append(palette);
    }
  }
  page.insertAdjacentHTML('beforeend','<nav class="archive-links"><button data-room="works">作品选集 ↗</button><button data-room="music">最近在听 ↗</button><button data-room="games">游戏换肤 ↗</button></nav>');
  document.title = $('#heading').textContent + ' · Digital Attic';
  page.scrollTop = 0;
  if (!dialog.open) dialog.showModal();
}
function openFile(id) {
  if (!dialog.open) {
    history.pushState(null,'','#'+id);
    origin = true;
  } else history.replaceState(null,'','#'+id);
  route();
  play([659,988]);
}
function closeFile() {
  if (origin) history.back();
  else {
    history.replaceState(null,'',location.pathname+location.search);
    route();
  }
  play([523,392]);
}
function move(direction) {
  select(index + direction,true);
  if (dialog.open) openFile(files[index].id);
}
const actions = {
  dive:()=>$('.dive').click(),
  profile:()=>openFile('about'),works:()=>window.openCollection('works'),
  open:()=>openFile(files[index].id),menu:()=>openFile('index'),
  prev:()=>move(-1),next:()=>move(1),sound:toggleSound,
  home:()=>{select(0);play([523]);},close:closeFile
};
document.addEventListener('click',e => {
  if ($('#collection').open) return;
  if (e.target === dialog) return closeFile();
  const target = e.target.closest('[data-action],[data-index]');
  if (!target || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  if (target.dataset.index !== undefined) {
    select(Number(target.dataset.index));
    actions.open();
  } else actions[target.dataset.action]();
});
dialog.addEventListener('cancel', e=>{e.preventDefault();closeFile();});
document.addEventListener('keydown',e=>{
  if ($('#collection').open) return;
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!dialog.open && (document.body.classList.contains('ashore') || $('.stage').inert)) return;
  if (['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
    move(e.key==='ArrowLeft'?-1:1);
    if (!dialog.open && document.activeElement.matches('[data-index]')) $('#selected').focus();
  }
  if (!dialog.open && e.key === 'Enter' && e.target === document.body) actions.open();
});
window.addEventListener('hashchange',route);
select(0);
route();

(() => {
  const room = document.getElementById('gameRoom');
  const skin = () => document.documentElement.dataset.theme || 'attic';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function make(tag, name, text) {
    const el = document.createElement(tag);
    el.className = 'game-' + name;
    if (text) el.textContent = text;
    return el;
  }

  function render() {
    const games = window.GAMES || [];
    const current = skin();
    const page = make('div', 'page');
    const mast = make('div', 'mast');
    const heading = make('h2', 'heading', '游戏收藏');
    const intro = make('p', 'guide', ({
      attic: '选一枚卡匣，切换整站风格',
      neon: '接入一款游戏，切换整站风格',
      tower: '穿过一道拱门，切换整站风格'
    })[current] || '选择游戏，切换整站风格');
    const mark = make('span','mark');
    mark.setAttribute('aria-hidden','true');
    mark.innerHTML = '<svg viewBox="0 0 44 28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"><path d="M13 3h18c7 0 10 12 10 19 0 5-6 4-8 1l-4-5H15l-4 5c-2 3-8 4-8-1C3 15 6 3 13 3Z"/><path d="M11 11h7m-3.5-3.5v7m13-2h.2m4-3h.2"/></svg>';
    heading.prepend(mark);
    mast.append(heading, intro);
    const grid = make('div','grid');
    const cards = games.map((game, i) => {
      const button = make('button','item');
      button.type='button';
      const selected = game.theme === current;
      button.setAttribute('aria-pressed',String(selected));
      button.dataset.skin = game.theme;
      button.style.setProperty('--game-z', ['-4deg','1deg','4deg'][i%3]);

      const slot = make('span','slot');
      const frame = make('span','frame');
      const plate = make('span','plate');
      const serial = make('span','number',String(i+1).padStart(2,'0'));
      serial.setAttribute('aria-hidden','true');
      const cover = make('img','art');
      cover.alt = '';
      cover.src = game.cover;
      cover.draggable = false;
      const label = make('span','label');
      label.append(make('span','title',game.title), make('span','sub',game.en));
      const note = make('span','note',game.note);
      const status = make('span','status',selected ? '当前风格' : '切换风格');
      const badge = make('span','seal');
      badge.setAttribute('aria-hidden','true');
      badge.textContent='✦';
      plate.append(cover,badge);
      frame.append(serial,plate,make('span','pins'));
      slot.append(frame);
      const details=make('span','details');
      details.append(label,note,status);
      button.append(slot,details);
      button.addEventListener('click', () => window.changeTheme(game.theme));
      if (current === 'attic') {
        button.addEventListener('pointermove', e => {
          if (motion.matches || e.pointerType !== 'mouse') return;
          const r=button.getBoundingClientRect();
          frame.style.setProperty('--game-rx', (6-12*(e.clientY-r.top)/r.height)+'deg');
          frame.style.setProperty('--game-ry', (15*(e.clientX-r.left)/r.width-7.5)+'deg');
        });
        button.addEventListener('pointerleave', () => {
          frame.style.removeProperty('--game-rx');
          frame.style.removeProperty('--game-ry');
        });
      }
      return button;
    });
    grid.append(...cards);
    page.append(mast,grid);
    room.replaceChildren(page);
  }

  room.addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || !e.key.startsWith('Arrow')) return;
    const cards=[...room.querySelectorAll('.game-item')];
    const i=cards.indexOf(e.target);
    if (i<0) return;
    e.preventDefault();
    const step=['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 1;
    cards[(i+step+cards.length)%cards.length].focus();
  });
  window.gameRoom={
    show() {
      render();
      room.scrollTop=0;
    },
    hide() {}
  };
})();

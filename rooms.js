(() => {
  const html=document.documentElement, modal=$('#collection');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const rooms={
    works:[$('#workRoom'),window.workRoom,'作品'],
    music:[$('#musicRoom'),window.musicRoom,'音乐'],
    games:[$('#gameRoom'),window.gameRoom,'游戏收藏']
  };
  const symbols=[
    'M3 5h7l3 3h8v12H3zM3 11h18',
    'M9 17V5l11-2v12M9 17a3 3 0 1 1-3-3h3m11 1a3 3 0 1 1-3-3h3',
    'M7 6h10c4 0 7 13 4 13-2 0-4-4-5-4H8c-1 0-3 4-5 4C0 19 3 6 7 6ZM6 10h4m-2-2v4m7-1h.2m2-2h.2'
  ];
  const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
  const nav=Object.entries(rooms).map(([k,v],i)=>'<button data-room="'+k+'">'+icon(symbols[i])+'<span>'+v[2]+'</span></button>').join('');
  $('.quick').innerHTML=$('.collection-bar nav').innerHTML=nav;
  const glyphs=['M12 3v6m-4-4 4 4 4-4M4 12h16l-8 9Z','M4 4h16v16H4zM8 16l8-8m-8 0h8v8','M3 18l9-14 9 14H3m9-8v10','M2 12Q12-2 22 12 12 26 2 12M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0','M4 5h16v14H4ZM5 17l5-6 3 3 2-2 4 5M16 9h.1'];
  $('.seals').innerHTML=files.map((f,i)=>'<button aria-label="'+f.label+'" data-index="'+i+'">'+icon(glyphs[i])+'</button>').join('');
  $('.seals').querySelectorAll('button').forEach((button,i)=>{
    button.onfocus=()=>select(i);
    button.onpointerenter=e=>{if(e.pointerType==='mouse')select(i,true)};
  });
  $('.gate').onclick=()=>$('.dive').click();
  $('.skyline').innerHTML=Array.from({length:36},(_,i)=>'<i style="--n:'+i+';height:'+(25+Math.floor(57*(Math.sin(i*59)+1)/2))+'%"></i>').join('');
  const themes={
    attic:['去海边','返回书桌','','','珮琳',''],
    neon:['接入夜之城','返回终端','','','V','夜之城 · 通讯'],
    tower:['穿过拱门','返回石台','◇　卷 一　·　藏 书 室　◇','入  塔','守门人','回 声 庭 院']
  };
  let room=null, previous=null, savedTitle='', switching=false;
  const isRoom=id=>Object.hasOwn(rooms,id);
  function display(name) {
    if(name===room)return;
    if(!modal.open) {
      savedTitle=document.title;
      modal.showModal();
    }
    if(room){
      rooms[room][1].hide();
      rooms[room][0].hidden=true;
    }
    previous=room;
    room=name;
    modal.dataset.room=name;
    const [page,api,title]=rooms[name];
    page.hidden=false;
    document.title=title+' · kkkh';
    modal.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-current',b.dataset.room===room));
    api.show();
    $('.room-return').focus({preventScroll:true});
  }
  function dismiss() {
    if(!room)return;
    rooms[room][1].hide();
    rooms[room][0].hidden=true;
    room=previous=null;
    modal.close();
    document.title=savedTitle;
  }
  function urlFor(name){return location.pathname+location.search+(name?'#'+name:'')}
  function open(name) {
    if(!isRoom(name)||switching||room===name)return;
    if(!dialog.open){
      if(!room)history.pushState({collection:true},'',urlFor(name));
      else history.replaceState(history.state,'',urlFor(name));
    }
    display(name);
    play([622,932]);
  }
  function close(){
    if(!room)return;
    dismiss();
    if(dialog.open)return;
    if(history.state?.collection)history.back();
    else history.replaceState(null,'',urlFor(''));
  }
  window.openCollection=open;
  window.closeCollection=()=>{
    close();
    if(dialog.open)closeFile();
    if(document.body.classList.contains('ashore'))$('.back').click();
  };
  modal.addEventListener('cancel',e=>{e.preventDefault();close()});
  $('.room-return').onclick=close;
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-room]');
    if(!button||button===modal)return;
    open(button.dataset.room);
  });
  function syncHash(){
    const id=location.hash.slice(1);
    if(isRoom(id))display(id);
    else if(room){dismiss();route()}
  }
  window.addEventListener('hashchange',syncHash);
  function themeInfo(theme) {
    const [to,back,intro,call,speaker,title]=themes[theme];
    html.dataset.theme=theme;
    $('meta[name=theme-color]').content={neon:'#07171d',tower:'#fad665'}[theme] || (document.body.classList.contains('ashore')?'#437dcc':'#754331');
    $('.dive').firstChild.textContent=to+' ';
    $('.back').lastChild.textContent=back;
    $('.realm-intro').textContent=intro;
    $('.gate-call').textContent=call;
    $('.station-title').textContent=title;
    $('.shore').setAttribute('aria-label',title || 'kkkh 的海边');
    $('.gate').setAttribute('aria-label',to);
    $('.speaker').textContent=speaker;
    const replies = theme==='neon' ? ['说说 kkkh 吧。','我想看看作品。'] : ['认识 kkkh','翻翻作品'];
    document.querySelectorAll('.responses button').forEach((button,i)=>{
      button.lastChild.textContent=replies[i];
    });
    $('.avatar').innerHTML=icon(theme==='tower'?glyphs[3]:glyphs[0]);
    $('.portrait').setAttribute('aria-label',theme==='neon'?'再和瓦莱莉通话':'再和'+speaker+'打个招呼');
    $('.portrait').title=$('.portrait').getAttribute('aria-label');
    $('.restore').hidden=theme==='attic';
    if(document.body.classList.contains('ashore'))window.coastGreeting(true);
    if(dialog.open && location.hash==='#about')route();
    select(index);
    window.dispatchEvent(new Event('resize'));
  }
  async function change(theme) {
    if(!Object.hasOwn(themes,theme)||switching)return;
    switching=true;
    const target=room==='games'?previous:room;
    if(theme==='neon'){
      await window.nightCity.preload();
    } else if(theme!=='attic'){
      const img=new Image();img.src='assets/'+theme+'.webp';
      await img.decode().catch(()=>{});
    }
    const update=()=>{
      themeInfo(theme);
      try{localStorage.setItem('attic-theme',theme)}catch{}
      if(target){
        if(!dialog.open)history.replaceState(history.state,'',urlFor(target));
        display(target);
      } else close();
    };
    try{
      if(reduce.matches)update();
      else if(document.startViewTransition)await document.startViewTransition(update).finished;
      else {
        const el=modal.open?modal:document.body;
        await el.animate([{opacity:1},{opacity:.12}],{duration:260}).finished;
        update();
        (modal.open?modal:document.body).animate([{opacity:0},{opacity:1}],{duration:430});
      }
    }finally{switching=false}
  }
  window.changeTheme=change;
  $('.restore').onclick=()=>change('attic');
  const disc=$('.disc');
  disc.addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    const b=disc.getBoundingClientRect();
    disc.style.setProperty('--dx',(e.clientX-b.left)/b.width-.5);
    disc.style.setProperty('--dy',(e.clientY-b.top)/b.height-.5);
  });
  themeInfo(html.dataset.theme);
  syncHash();
})();

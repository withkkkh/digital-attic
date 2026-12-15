// Project credits describe work on the websites. URLs point to the public originals.
(() => {
  const entries = [
    {
      key:'exhibit', tab:'VERSION X', title:'未完之境', subtitle:'VERSION X',
      field:'三维线上展馆', role:'网页制作 · 团队协作',
      text:'我和两位伙伴一起制作了 X-Lab 的展览网站。俯瞰展馆，四个展区环绕着中央装置。选一个方向走进去，就能停在感兴趣的作品前，翻开它的档案。',
      alt:'VERSION X 三维展馆鸟瞰，四片白色曲面围绕中央装置',
      action:'进入展馆', url:'https://withkkkh.github.io/Version-X-online/gallery/'
    },
    {
      key:'755', tab:'7:55', title:'7:55', subtitle:'VERSION X / S01',
      field:'展馆内页', role:'网页档案 · 影音编排',
      text:'早上七点五十五分，离上课还有五分钟。我在展馆里把软件团队的《7:55》整理成一页可翻看的档案，从像素校园、早八闹钟，一路看到游戏宣传片。',
      alt:'《7:55》网页档案，左侧是三段内容索引，右侧是叠放的像素窗口',
      action:'翻开档案', url:'https://withkkkh.github.io/Version-X-online/gallery/story-software.html?project=vx-065#object-vx-065'
    },
    {
      key:'attic', tab:'数字阁楼', title:'数字阁楼', subtitle:'DIGITAL ATTIC',
      field:'个人网站', role:'场景设计 · 交互制作',
      text:'这张书桌是我的个人主页。我用 Blender 搭出掌机、蕾丝和光盘，再把网页里的海岸装进掌机上屏。点一下屏幕，海风就从桌上吹到了眼前。',
      alt:'珠光粉掌机和桌面上的蓝色像素海岸',
      action:'回到书桌'
    }
  ];

  const room=document.getElementById('workRoom');
  if(!room) return;
  const number=i=>String(i+1).padStart(2,'0');
  let index=0;
  room.innerHTML=`
    <div class="wk-wrap">
      <div class="wk-top">
        <h2><span>Selected Works</span>作品选集</h2>
        <div class="wk-steps">
          <button type="button" aria-label="上一件作品">←</button>
          <span></span>
          <button type="button" aria-label="下一件作品">→</button>
        </div>
      </div>
      <div class="wk-shelf">
        <div class="wk-tabs" aria-label="作品索引" role="group"></div>
        <div class="wk-spread" aria-live="polite" aria-atomic="true"></div>
      </div>
    </div>`;
  const tabs=room.querySelector('.wk-tabs');
  const detail=room.querySelector('.wk-spread');
  const controls=room.querySelectorAll('.wk-steps button');
  const counter=room.querySelector('.wk-steps span');
  function display(next) {
    index=(next+entries.length)%entries.length;
    const item=entries[index];
    [...tabs.children].forEach((tab,i)=>tab.setAttribute('aria-pressed',i===index));
    counter.textContent=number(index)+' / '+number(entries.length-1);
    detail.dataset.item=item.key;
    detail.innerHTML=`
      <div class="wk-visual">
        <figure><img src="assets/work-${item.key}.webp" alt="${item.alt}">
          <figcaption>${item.subtitle}<span>FIG. ${number(index)}</span></figcaption>
        </figure>
      </div>
      <div class="wk-copy">
        <div class="wk-id"><span>NO. ${number(index)}</span> ${item.field}</div>
        <h3>${item.title}</h3>
        <div class="wk-credit">${item.role}</div>
        <p>${item.text}</p>
        ${item.url ? '<a target="_blank" rel="noopener noreferrer" href="'+item.url+'">'+item.action+' <span>↗</span></a>' :
          '<button type="button">'+item.action+' <span>↩</span></button>'}
      </div>`;
    if(!item.url)detail.querySelector('button').addEventListener('click',()=>window.closeCollection());
  }
  entries.forEach((item,i)=>{
    const tab=document.createElement('button');
    tab.type='button';
    tab.innerHTML='<span>'+number(i)+'</span>'+item.tab;
    tab.addEventListener('click',()=>display(i));
    tabs.append(tab);
  });
  controls[0].addEventListener('click',()=>display(index-1));
  controls[1].addEventListener('click',()=>display(index+1));
  room.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key) || event.metaKey || event.ctrlKey || event.altKey)return;
    event.preventDefault();
    event.stopPropagation();
    display(index+(event.key==='ArrowLeft'?-1:1));
    if(!event.target.closest('.wk-steps'))tabs.children[index].focus({preventScroll:true});
  });
  window.workRoom={
    show() {
      if(!detail.children.length) display(index);
      room.scrollTop=0;
    },
    hide() {}
  };
})();

// 按掌机上的文件夹顺序填写。id 决定分享链接，保留它可以让旧链接继续使用。
// 每条的 title、text 会显示在档案窗里。图片用 assets/ 下的相对路径并填写 alt。
window.ATTIC = [
  {
    id: "about", label: "个人档案", en: "PROFILE", color: "#ff99ac",
    title: "你好，我是 kkkh。",
    text: [
      "我在浙江大学管理学院读智能财务，也在启真交叉学科创新创业实验室做运营，负责宣传与设计。",
      "这个小阁楼用来收集我的项目、设计和影像。桌上这台粉色掌机，装着五个可以翻看的文件夹。"
    ],
    neon: {
      description: "我把项目、设计和影像收在这间数字阁楼里。终端上有五枚按键，每一枚都能打开一份档案。",
      image: "assets/nc-street.webp", alt: "雨夜的城市街口，列车正经过高架桥"
    },
    image: "assets/sky.webp", alt: "掌机里的夏日海岸与 ASCII 小猫"
  },
  {
    id: "notes", label: "运营手账", en: "NOTES", color: "#8acdbf",
    title: "在启真做运营",
    text: [
      "浙江大学启真交叉学科创新创业实验室 · 运营成员、品宣负责人",
      "在 VERSION X 线上展馆里，我参与了网页制作。把一件作品放上网，要考虑观众先看见什么、怎么走到下一件作品，以及在哪里停下来听完整个故事。"
    ]
  },
  {
    id: "projects", label: "项目档案", en: "PROJECTS", color: "#ffc65c",
    title: "从展馆到阁楼",
    text: [
      "在 VERSION X，观众走进展厅，打开《7:55》的档案。在我的数字阁楼，访客从书桌走进掌机里的海岸。两个网站都有一个可以亲自走进去的入口。",
      "掌机、蕾丝、光碟和彩珠在 Blender 里搭成一张桌子。上下两块屏幕，一块留给夏天的海，一块用来翻档案。"
    ],
    image: "assets/desk.webp", alt: "木桌上的珠光粉掌机、蕾丝与散落的彩珠"
  },
  {
    id: "visual", label: "视觉抽屉", en: "VISUALS", color: "#c4a7f3",
    title: "珠光粉色样",
    text: [
      "粉色机壳配上樱桃木，边缘留一点冰紫。试过把整台掌机调成银蓝色，最后还是选了粉色。"
    ],
    palette: ["#ffc9dc", "#ef9fc2", "#cec4fb", "#fff4da", "#874e39"]
  },
  {
    id: "album", label: "影像相册", en: "ALBUM", color: "#91b9ea",
    title: "海岸，按下开始",
    text: [
      "这是掌机开机画面的像素插画。电线越过草坡，一直连到海边。",
      "点一下上屏，小猫和开机提示渐渐隐去。同一片海铺满整个屏幕，云还在往前走。"
    ],
    image: "assets/coast.webp", alt: "蓝天、白云、草坡和向远处延伸的电线杆"
  }
];

// 每项可以填写 title、artist、cover（封面）、src（音频文件）或 url（原曲链接）。
// 留空展示本站合成的试听段。封面和音频使用相对路径，如 assets/music/01.mp3。
window.TRACKS = [];
window.SIGNALS = {
  neon:[
    ['a','喂，我是 *V*。你找 kkkh？','我这儿有份档案，还有几件作品。'],
    ['b','车刚过去，有点吵。','你刚才问 *kkkh* 做过什么来着？'],
    ['c','收到一段标着《7:55》的记录。','*kkkh* 把它收在作品里了。'],
    ['d','夜之城这么大，你倒挺会找。','这儿就是 *kkkh* 的数字阁楼。']
  ],
  tower:[
    ['a','看，门上刻着 *kkkh*。','翻到下一页，看看是谁留下的？'],
    ['b','*眼睛*，在这里是读的意思。','你想先读哪一卷？'],
    ['c','风翻动了 *kkkh 的手记*。','第一张画的，原来是一片海。']
  ]
};
window.GAMES = [
  {title:'集合啦！动物森友会',en:'Animal Crossing: New Horizons',cover:'assets/coast.webp',theme:'attic',note:'珠光掌机 · 海岸小屋'},
  {title:'赛博朋克 2077',en:'Cyberpunk 2077',cover:'assets/nc-street.webp',theme:'neon',note:'夜之城 · 接入终端'},
  {title:'巴别塔圣歌',en:'Chants of Sennaar',cover:'assets/tower.webp',theme:'tower',note:'刻字石板 · 回声庭院'}
];

// 每句两行，星号之间的短语会用粉色突出。
window.GREETINGS = [
  ['wave', '嗨！欢迎来 *kkkh 的数字阁楼*，琳琳！', '今天想先看看什么呢？'],
  ['tilt', '咦？你从*掌机*里钻出来啦！', '一路上有没有看见小猫，琳琳？'],
  ['cheer', '海风把你吹来啦，琳琳！', '要一起翻翻 *kkkh 的相册* 吗？'],
  ['wave', '喂——*这边这边*，琳琳！', '我给你留了个看海的位置。'],
  ['tilt', '听见*海浪*的声音了吗，琳琳？', '嘘……再听一会儿吧。'],
  ['cheer', '一、二、三，*笑一个*！', '好啦，今天的合照有你了，琳琳！']
];

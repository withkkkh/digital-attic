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
    image: "assets/sky.webp", alt: "掌机里的夏日海岸与 ASCII 小猫"
  },
  {
    id: "notes", label: "运营手账", en: "NOTES", color: "#8acdbf",
    title: "在启真做运营",
    text: [
      "浙江大学启真交叉学科创新创业实验室 · 运营成员、品宣负责人",
      "这里留给活动策划、宣传物料和活动结束后的复盘。第一篇手账还在整理中。"
    ]
  },
  {
    id: "projects", label: "项目档案", en: "PROJECTS", color: "#ffc65c",
    title: "Digital Attic",
    text: [
      "这个网站本身是我的第一件展品。一开始只想给设计、摄影和运营经历找个地方，后来想把打开文件夹的动作也做成作品的一部分。",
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
      "先用这张画做相册的封面。摄影作品稍后再放进来。"
    ],
    image: "assets/coast.webp", alt: "蓝天、白云、草坡和向远处延伸的电线杆"
  }
];

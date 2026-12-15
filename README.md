# Digital Attic · 个人数字阁楼

[打开网页](https://withkkkh.github.io/digital-attic/)

[夜之城终端](https://withkkkh.github.io/digital-attic/?theme=neon) · [音乐收藏](https://withkkkh.github.io/digital-attic/#music) · [作品](https://withkkkh.github.io/digital-attic/#works)

这是一个静态个人站。Blender 为横屏和竖屏分别渲染了桌面，网页负责标题、掌机触控、声音和档案窗。无需安装依赖或运行构建工具。

## 更新内容

1. 打开 [content.js](content.js)，找到需要修改的栏目。修改 `title` 和 `text`，每个段落各占一个字符串。
2. 如需配图，将压缩后的图片放进 `assets/`，填写 `image` 的相对路径和 `alt` 图片说明。色卡使用 `palette` 数组。可省略配图与色卡。
3. 保留各栏目的 `id` 和五个文件夹的顺序，原有分享链接就能继续使用。例如 [项目档案](https://withkkkh.github.io/digital-attic/#projects)。
4. 发布前可在本地直接打开 `index.html` 检查，或在仓库目录运行 `python -m http.server 8080 --bind 127.0.0.1`。GitHub Pages 使用 main 分支根目录。

## 交互和布局

- 「游戏收藏」里选《赛博朋克 2077》，五个栏目在接入终端的物理键上。横向拖动机身可观察厚度。点击屏幕或「接入夜之城」，也可以轻轻下滑。按 B 或上滑退回终端。
- 通话中，点头像换一句话。鼠标悬停或在选项上按上下键切换，按 F 或点击确认。肖像是独立静态插画，信号波形和街景天气单独运行。系统开启减少动态效果时，镜头跳转且停播持续动效。
- 分享时可以在路径后加 `?theme=neon`、`?theme=tower` 或 `?theme=attic`，也可以接上 `#works`、`#music` 等地址。主题会保存到当前浏览器，点「恢复原版」可回到珠光粉掌机。

- 点击栏目或屏幕文件夹。左右键切换，回车打开，Esc 返回。声音默认关闭。右上角控制按键音，左下角的光盘打开音乐。
- 点掌机上屏、START 或「去海边」，也可以直接下滑，进入海岸。下屏文件夹和 A 键打开栏目。海边的「认识 kkkh」打开个人档案，「翻翻作品」打开作品选集。上滑、按 B 或点「返回书桌」都能回到首页。
- `coast.js` 在滚动达到 56 像素后自动推进到海岸，耗时约一秒。上滑返回。系统开启减少动态效果时直接切换场景，同时停用角色动作与逐字显示。
- 到海边或点击珮琳可以触发问候。编辑 `content.js` 末尾的 GREETINGS 即可改台词。动作有 wave、tilt、cheer 三种，相邻两次的动作不同。`greeting.js` 控制角色与对话，`coast.css` 控制第二屏样式。
- 掌机上屏与全屏海岸复用同一组画布，`grass.js` 和 `weather.js` 共用一个时钟。草叶随风弯曲，云层分速漂移，海面波光起伏。`assets/weather.webp` 从上到下是固定前景、云层和高空小云。打开档案、切换到其他标签页或开启减少动态效果时背景停止绘制。
- 珮琳待机时随机眨眼，点击可随时切换到招呼动作。待机眼睑和打招呼时的笑眼分别由 `greeting.js` 中的 `lid` 与 `closeEye` 绘制。
- `style.css` 控制字体和场景定位。两张背景共用同一套掌机坐标，基准点位于转轴附近。重新渲染时如改变机位或开合角度，请同步调整 .console、.lcd、.upper 和 app.js 中的 keys。
- `assets/desk.webp` 为横屏，`assets/pocket.webp` 为竖屏。源工程和未发布作品单独保存。

## [最近在听](https://withkkkh.github.io/digital-attic/#music)

在 `content.js` 中替换空的 `window.TRACKS` 数组。下例的路径需换成实际文件名。封面推荐横幅图片。只填 `url` 会转到音乐平台，填 `src` 可以站内播放。仅将有权公开的音频和图片放入仓库。

```js
window.TRACKS = [
  { title: "歌名", artist: "歌手", cover: "assets/cover.webp", src: "assets/song.mp3" },
  { title: "另一首", artist: "歌手", cover: "assets/cover2.webp", url: "https://example.com/song" }
];
```

列表为空时，本站在浏览器后台合成八段试听旋律。拖动或滚动唱片架，松手后自动对齐。点击中央盒或播放键收听，离开时可用迷你播放器暂停。

每种彩盒的 Blender 材质图同时包含正面和盒脊。网页将封面与歌名嵌入盒壳，无需为新增的曲目重新建模。支持 WebGL 2 和 OffscreenCanvas 的浏览器会用 `cases.js` 在后台绘制弧面、高光与镭射贴。使用同站的封面文件就能看到全部效果。直接双击源目录的 `index.html`、引用站外封面或浏览器不支持实时渲染时，页面会使用相同材质图的 CSS 透视版本。

## [游戏收藏](https://withkkkh.github.io/digital-attic/#games) 和 [作品选集](https://withkkkh.github.io/digital-attic/#works)

- 在 `content.js` 的 `window.GAMES` 追加标题、封面、简介和对应主题。可复用 `attic`、`neon`、`tower`。新场景需要在 `rooms.js`、`rooms.css` 和各收藏页的样式中补上相应的交互与布局。个人致意设计与游戏发行方无关。
- 收藏页共用同一份数据。切换场景后会返回上一页，浏览器记住选择。点「恢复原版」可切回珠光粉掌机。
- 在 `works.js` 的 `entries` 里更新分工、作品介绍和成果页。配图按 `assets/work-作品编号.webp` 命名。VERSION X 是团队合作的网页，《7:55》展示的是软件团队作品的网页档案。

## 终端的设计参考

终端和唱机以个人数字阁楼的原有功能为出发点。终端外壳参考[星海贝 Pulse 联名系列](https://store.hiby.com/products/hiby-digital-cyberpunk-2077-pulse)的缎面材质。字标为 Digital Attic 单独绘制，通话和选项参考[游戏界面的排版](https://interfaceingame.com/screenshots/cyberpunk-2077-call/)。街景是夜之城主题的创作，瓦莱莉为静态同人肖像。两者均为生成式图像。角色与游戏的相关权利属于原权利方，本个人网站与 CD PROJEKT RED 无关联。

## 海边的设计参考

- 海边的按钮和缎带参考[任天堂的岛民图鉴](https://www.nintendo.com/jp/switch/acbaa/namelist/inu.html)。珮琳是《动物森友会》中的角色，同人插画参考了 [Nookipedia 角色图](https://nookipedia.com/wiki/Cookie)。本站为个人作品，与任天堂无关联。
- 圆体字使用[寒蝉全圆体](https://github.com/Warren2060/ChillRound)的网页子集，已重命名为 Attic Round。许可见 [SIL Open Font License 1.1](assets/OFL.txt)。新增文字缺字时使用系统字体。

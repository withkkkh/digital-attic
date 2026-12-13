# Digital Attic · 个人数字阁楼

[打开网页](https://withkkkh.github.io/digital-attic/)

这是一个静态个人站。Blender 为横屏和竖屏分别渲染了桌面，网页负责标题、掌机触控、声音和档案窗。无需安装依赖或运行构建工具。

## 更新内容

1. 打开 [content.js](content.js)，找到需要修改的栏目。修改 `title` 和 `text`，每个段落各占一个字符串。
2. 如需配图，将压缩后的图片放进 `assets/`，填写 `image` 的相对路径和 `alt` 图片说明。色卡使用 `palette` 数组。可省略配图与色卡。
3. 保留各栏目的 `id` 和五个文件夹的顺序，原有分享链接就能继续使用。例如 [项目档案](https://withkkkh.github.io/digital-attic/#projects)。
4. 发布前可在本地直接打开 `index.html` 检查，或在仓库目录运行 `python -m http.server 8080 --bind 127.0.0.1`。GitHub Pages 使用 main 分支根目录。

## 交互和布局

- 可以点击栏目或屏幕文件夹。左右键切换，回车打开，Esc 返回。声音默认关闭，点右上角声波或光碟启用按键音。
- 点掌机上屏、START 或「去海边」，也可以直接下滑，进入海岸。下屏文件夹和 A 键打开栏目。海边的「认识 kkkh」打开个人档案，「翻翻作品」打开其余四个栏目。上滑、按 B 或点「返回书桌」都能回到首页。
- `coast.js` 在滚动达到 56 像素后自动推进到海岸，耗时约一秒。上滑返回。系统开启减少动态效果时直接切换场景，同时停用角色动作与逐字显示。
- 到海边或点击珮琳可以触发问候。编辑 `content.js` 末尾的 GREETINGS 即可改台词。动作有 wave、tilt、cheer 三种，相邻两次的动作不同。`greeting.js` 控制角色与对话，`coast.css` 控制第二屏样式。
- 掌机上屏与全屏海岸复用同一组画布，`grass.js` 和 `weather.js` 共用一个时钟。草叶随风弯曲，云层分速漂移，海面波光起伏。`assets/weather.webp` 从上到下是固定前景、云层和高空小云。打开档案、切换到其他标签页或开启减少动态效果时背景停止绘制。
- 珮琳待机时随机眨眼，点击可随时切换到招呼动作。待机眼睑和打招呼时的笑眼分别由 `greeting.js` 中的 `lid` 与 `closeEye` 绘制。
- `style.css` 控制字体和场景定位。两张背景共用同一套掌机坐标，基准点位于转轴附近。重新渲染时如改变机位或开合角度，请同步调整 .console、.lcd、.upper 和 app.js 中的 keys。
- `assets/desk.webp` 为横屏，`assets/pocket.webp` 为竖屏。源工程和未发布作品单独保存。

## 海边的设计参考

- 海边的按钮和缎带参考[任天堂的岛民图鉴](https://www.nintendo.com/jp/switch/acbaa/namelist/inu.html)。珮琳是《动物森友会》中的角色，同人插画参考了 [Nookipedia 角色图](https://nookipedia.com/wiki/Cookie)。本站为个人作品，与任天堂无关联。
- 圆体字使用[寒蝉全圆体](https://github.com/Warren2060/ChillRound)的网页子集，已重命名为 Attic Round。许可见 [SIL Open Font License 1.1](assets/OFL.txt)。新增文字缺字时使用系统字体。

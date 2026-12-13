# Digital Attic · 个人数字阁楼

[打开网页](https://withkkkh.github.io/digital-attic/)

这是一个静态个人站。Blender 为横屏和竖屏分别渲染了桌面，网页负责标题、掌机触控、声音和档案窗。无需安装依赖或运行构建工具。

## 更新内容

1. 打开 [content.js](content.js)，找到需要修改的栏目。修改 `title` 和 `text`，每个段落各占一个字符串。
2. 如需配图，将压缩后的图片放进 `assets/`，填写 `image` 的相对路径和 `alt` 图片说明。色卡使用 `palette` 数组。可省略配图与色卡。
3. 保留各栏目的 `id` 和五个文件夹的顺序，原有分享链接就能继续使用。例如 [项目档案](https://withkkkh.github.io/digital-attic/#projects)。
4. 发布前可在本地直接打开 `index.html` 检查，或在仓库目录运行 `python -m http.server 8080 --bind 127.0.0.1`。GitHub Pages 使用 main 分支根目录。

## 交互和布局

- 可以点击栏目或屏幕文件夹。方向键切换，回车打开，Esc 返回。声音默认关闭，点右上角声波或光碟启用按键音。
- `style.css` 控制字体和场景定位。两张背景共用同一套掌机坐标，基准点位于转轴附近。重新渲染时如改变机位或开合角度，请同步调整 .console、.lcd、.upper 和 app.js 中的 keys。
- `assets/desk.webp` 为横屏，`assets/pocket.webp` 为竖屏。源工程和未发布作品单独保存。


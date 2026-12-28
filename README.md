# 水の庭 · 夏日水巷

[走进庭院](https://fl385.github.io/mizu-no-niwa/)　[从树下看夏云](https://fl385.github.io/mizu-no-niwa/?view=sky&look=summer)

木门下浮着纸船。绕过汽水机，三花猫坐在石墩上。再穿过一道门，水巷通向书店、竹林、水车和灯笼亮起的长廊。

[![水中庭院的汽水机、邮筒、绣球花和小黄鸭](media/pond.jpg)](https://fl385.github.io/mizu-no-niwa/)

## 走进水里

开场用 14 秒穿过两道木门，随后继续走到第二座小院。点击画面或按移动键可以随时接手。轻点水面拨水，长按投食。点汽水机选择饮料，再点出货口的瓶子开盖。

打开**水巷图**，点选 22 处地名或圆点。选择「沿水漫步」会从脚下出发，沿虚线走到目的地。选择「直接到达」可跳到该处。漫步时可以暂停、换目的地或自己走。

[从书店走到睡莲池](https://fl385.github.io/mizu-no-niwa/?place=books&walk=lotus&look=summer)　[竹林](https://fl385.github.io/mizu-no-niwa/?place=forest&look=summer)　[晚霞下的茶房](https://fl385.github.io/mizu-no-niwa/?place=tea&time=dusk&look=summer)　[夜里的灯市](https://fl385.github.io/mizu-no-niwa/?place=market&time=night&look=summer)

**手机和平板**　左半边拖动行走，右半边拖动环顾，同侧双指捏合缩放。轻点画面后，右下角的纸船会短暂出现。点纸船可打开滤镜、声音、水巷图和拍照等选项。

**电脑**　点击画面锁定鼠标，直接移动鼠标即可连续 360° 环顾，无须按住鼠标键。按 `Esc` 释放鼠标，再次点击画面即可继续。用画面中央的白点对准物件，单击左键互动，长按左键喂鱼。按住右键可以边走边看。

用 `W A S D` 控制行走方向，按住 `Shift` 快走，按住 `C` 蹲低。方向键环顾，滚轮缩放。`Q` 回正视角，`R` 回到庭院。`H` 可查看操作、调整转向灵敏度和视野。

| 操作 | 快捷键 |
| --- | --- |
| 点击视野中心的物件、投食 | `E`、`G` |
| 水巷图、漫步播放或暂停 | `M`、`T` |
| 切换滤镜、切换时刻 | `K`、`N` |
| 全屏、拍照 | `F`、`X` |
| 声音、切换鼠标环顾、隐藏界面 | `B`、`L`、`P` |

首次打开默认使用 62% 的夏日胶片。Lo-Fi 面板可预览原色、夏日胶片、旧磁带和蓝调。拖动滑杆调整浓度，按住对比按钮可查看原色。拍照会保存当前画幅的 PNG，画面中不含操作面板。

画面和照片跟随窗口比例，手机旋转时自动重新取景。浏览器会记住滤镜和开场漫步等设置。系统启用「减少动态效果」时，首次进入会停在原地，可手动开始漫步。

<p><img src="media/bookshop.webp" width="49%" alt="午后书店檐下的橘猫和风铃"> <img src="media/lanterns.webp" width="49%" alt="夜里灯笼亮起的水廊"></p>

## 离线运行和开发

下载 [index.html](https://raw.githubusercontent.com/FL385/mizu-no-niwa/main/index.html) 后，用支持 WebGL 2 的浏览器打开。三维场景、着色器、纹理绘制程序和声音均包含在这个文件中。

修改源码后，使用 Node.js 22 或更高版本运行以下命令。

```sh
npm install
npm test
npm run build
```

- `src/route.js` 和 `src/path.js` 控制开场路径、取景与自由行走。`src/mouse.js` 处理鼠标环顾和互动。
- `src/map.js`、`src/trail.js` 和 `src/walk.js` 处理地图选点、沿水寻路和碰撞。链接中的 `place` 和 `walk` 可使用 `src/land.js` 内的地点编号。`time` 支持 `day`、`dusk`、`night`。
- `src/pond.js` 和 `src/town.js` 管理庭院、水巷和物件互动。
- `src/sky.js` 计算云层的受光与遮挡。水面与天空共用云层，`src/wires.js` 处理檐间电线的抗锯齿。
- `src/optics.js`、`src/renderer.js` 和 `src/film.js` 负责水面、光照、倒影和滤镜。
- `tests/` 检查路径连通性、视角、鼠标操作、碰撞及物件交互。鼠标测试在 Node.js 内模拟锁定和移动，不操作系统光标。
- `vendor/` 包含 Three.js r180 和 [MIT 许可](vendor/three.LICENSE.txt)。配乐、环境声与音效由 OpenAI Sound 生成并剪辑。

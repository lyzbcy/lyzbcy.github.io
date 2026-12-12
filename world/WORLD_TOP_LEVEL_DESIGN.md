# 捞鱼星球 · 星海航线

入口为 /world/。主页只加载从 WebGL 画布导出的透明预览 assets/portal/planet.webp，进入星球后才加载 Three.js。运行时无需远程模型、音轨或字体。

## 浏览与飞行

- 拖动旋转、滚轮或双指捏合缩放，也可使用方向键和加减键。地标标签、建筑和岛屿地图都能打开内容。Esc 退出当前面板或飞行。
- B 和 T 分别进入灯塔书屋和软件工坊。星星邮局保存 1440 × 1280 的昼夜明信片。面馆按美食分类筛选，风车营地汇集运动和旅行笔记。
- 骑鲸环游时自动前进，上下滑动或长按升降键调整高度。错过的星星会在下一圈出现。收集七颗后解锁金色明信片。
- 到访和通关状态只保存在浏览器本地。寄语直接绘到图片上。八音盒由 Web Audio 合成，默认关闭，页面不可见时暂停。

## 项目结构

- src/main.js 负责场景、镜头、视口偏移、触控与键盘。src/style.css 和 src/icons.js 定义界面。
- src/kit.js 提供建模函数、材质、固定种子和几何合并。src/sea.js 用球面坐标生成地形、海岸和水面着色器。
- src/village.js 建造五处地标、港口和植被。src/sky.js 绘制天空、鲸鱼和气球。src/tide.js 负责鱼群、尾迹和飞行判定。
- src/explore.js 从 ../_data/software.json 和 src/data/posts.json 读取目录。后者由 Jekyll 在构建后生成，过滤隐藏、加密及未发布内容。不要手工向索引添加私密文章。
- src/postcard.js 在浏览器合成明信片，src/music.js 合成背景音乐和反馈音效。
- 旧版子目录及 public/faces 不参与新入口的构建。Vite 关闭 publicDir，避免复制闲置资源。

## 本地验收

从仓库根目录先运行 bundle exec jekyll build，再进入 world 执行 npm ci 和 npm run build。Vite 只清空 ../_site/world。回到根目录运行 python -m http.server 5174 --bind 127.0.0.1 --directory _site，访问 http://127.0.0.1:5174/world/。仅调场景也可以在 world 下运行 npm run dev。

使用安装了 Playwright Python 和 Edge 的环境运行 python world/check_planet.py。可将已部署的完整 /world/ 地址作为参数。此检查在无头浏览器内运行，测试两个视口、五处地标、软件目录、搜索、昼夜、骑鲸、七星奖励和明信片。线上验收还要确认文章能正常载入、工作室图标返回成功、主页卡片指向星球。

发布链路见 .github/workflows/pages-deploy.yml。要回退整版时请使用 Git revert 保留历史。

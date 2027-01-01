# caolvchong218 的个人主页

[打开主页](https://caolvchong218.github.io/)　·　[拼方块](https://caolvchong218.github.io/#square)　·　[读一段证明](https://caolvchong218.github.io/#proof)

我在南方科技大学读数学。这个页面放了[和 AI 一起抽到的数学题](https://caolvchong218.github.io/#math)、我写的程序、和同学一起做的计算金融课程项目，以及 24 点小花园和鹿了吗。

[![caolvchong218 和 218 个蓝点](docs/share.png)](https://caolvchong218.github.io/)

## 页面上的几个小实验

- **[最小覆盖圆](https://caolvchong218.github.io/#triangles)**　切换三块和四块单位等边三角形，拖动半径滑块观察圆周上的接触点。[三块证明](docs/triangles-3.pdf) · [四块证明](docs/triangles-4.pdf) · [Lean 源码与复验](https://github.com/caolvchong218/triangle-disk-packings)
- **七个人，五个圈子**　点选代表，看哪些极大团已经有人入选。这个例子来自 [Erdős #151 的主页介绍](https://caolvchong218.github.io/#erdos151)。[十六页图解](docs/erdos-151.pdf)和 [Lean 源码](https://github.com/caolvchong218/open-math-agents/tree/13ce2c826a83c412a6301ee6a6d85dfa6416802e)给出了有限范围的结论和复验方法。

- **218 个点**　点图切换圆盘、波浪和数字，左右拖动可以旋转。三种排列用的都是 218 个点。
- **拼方块**　点算式中的奇数可以看到对应的一组方块。点「拼起来」看它们拼成正方形，用加减号调节边长。聚焦图形后可以用方向键操作，按 Home 复位。
- **证明树**　从闭区间上的一致连续性出发，追问为什么能取出收敛子列。可以分享[某一步的链接](https://caolvchong218.github.io/#subsequence)。示例内容预先写在页面中，插件代码在 [dsh-math-proof-tree](https://github.com/caolvchong218/dsh-math-proof-tree)。

## 本地预览

在仓库根目录运行 `python -m http.server 8080 --directory docs --bind 127.0.0.1`，然后打开 [127.0.0.1:8080](http://127.0.0.1:8080/)。

网站通过 GitHub Pages 从 `main` 分支的 `docs/` 发布，无需构建或配置密钥。[art.js](docs/art.js) 计算点阵和方块的投影，[figure.js](docs/figure.js) 处理图形交互，[page.js](docs/page.js) 处理证明导航和邮箱复制。禁用 JavaScript 时仍可阅读内容。鹿岛插画来自我的[鹿了吗网页版](https://github.com/caolvchong218/lulema-web)。

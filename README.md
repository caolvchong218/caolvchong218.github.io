# caolvchong218 的个人主页

**[访问主页](https://caolvchong218.github.io/)**　·　[试读一棵证明树](https://caolvchong218.github.io/#proof)　·　[去试玩](https://caolvchong218.github.io/#play)

我在南方科技大学数学系读书。这个页面收录了我用 AI 辅助学习数学时做的工具、参与的计算金融课程项目和两个可以直接打开的网页作品。

[![个人主页预览，右侧是一个三叶结](docs/share.png)](https://caolvchong218.github.io/)

## 两个可以动手试的地方

- **环面纽结**　拖动图形或用方向键旋转，按 Home 复位。选择 3、5、7 可以切换曲线。展开图下的说明会看到对应的参数方程。
- **证明树**　从闭区间上的一致连续性出发，追问为什么能取到收敛子列，再读闭区间套定理。可直接分享某一步的链接，比如[收敛子列](https://caolvchong218.github.io/#subsequence)。

示例推导预先写在页面中，不会向模型发起请求。完整的证明对话插件在 [dsh-math-proof-tree](https://github.com/caolvchong218/dsh-math-proof-tree) 仓库。

## 本地预览

在仓库根目录运行以下命令，然后打开 [127.0.0.1:8080](http://127.0.0.1:8080/)。

```sh
python -m http.server 8080 --directory docs --bind 127.0.0.1
```

网站直接发布 `main` 分支的 `docs/` 目录，无需构建或配置密钥。[`knot.js`](docs/knot.js) 计算曲面并绘图，[`page.js`](docs/page.js) 处理证明导航和邮箱复制。禁用 JavaScript 时仍可阅读全部内容。鹿岛插画来自我的[鹿了吗网页版](https://github.com/caolvchong218/lulema-web)。

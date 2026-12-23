# 冬日邮局

一个可在手机和桌面浏览器制作、分享和打开的互动电子贺卡网站。选模板，填写收件人、署名和祝福，按需添加照片、年龄或手绘笔迹。可以下载独立 HTML，也可以生成一条短链接。可直接打开贺卡，也可以让收件人先拆树下的礼盒。

[GitHub Pages 在线分享](https://lxt-promise.github.io/card-creator/) · [原站制作与短链接](https://xmaspost.atomicburl3.chatgpt.site/) · [小熊礼盒](https://xmaspost.atomicburl3.chatgpt.site/91nhF49h-7) · [树顶点灯](https://xmaspost.atomicburl3.chatgpt.site/q3eNF16JAq) · [立体生日](https://xmaspost.atomicburl3.chatgpt.site/RJtxWZ-mG9)

![星河圣诞树](docs/assets/night.jpg)

![原有 12 款贺卡插画](docs/assets/covers.webp)

## 圣诞树首页

- 点「制作贺卡」进入编辑器，选好模板，填入收件人和祝福。点「放到树下」保存一份副本，回到首页即可拆开。首页最多同时摆放四份礼物，在礼物列表可以打开或移除全部已保存的礼盒。
- 个人礼物优先存入本浏览器的 IndexedDB。首页心愿及配色使用 localStorage。清除站点数据会移除本地记录。不同网址和浏览器之间不会自动同步。
- 勾选「分享或下载时，先从树下拆礼物」，或在树下拆开自己的礼盒后下载，即可送出单独的礼盒。也可以直接生成分享链接。其他礼盒和首页心愿都会留在本机。
- 点「许愿」或长按星空，可以选用或修改六条常用心愿，也可以直接输入。挂上树后只展示纸条，点纸条查看、修改或摘下心愿。

## 模板与交互

| 分类 | 模板 | 主要玩法 |
| --- | --- | --- |
| 节日 | 星河圣诞树 | 旋转粒子树、展开星云、放烟花、挂星愿、拆信 |
| 节日 | 小熊礼盒、雪夜来信、繁花星窗 | 解开丝带、拆信、打开窗扇 |
| 节日 | 星光圣诞树、星愿连线 | 点击树顶依次点亮六层灯串、连接星点 |
| 节日 | 姜饼相册、星夜相簿 | 翻看照片背面的祝福、翻开相簿 |
| 节日 | 跨年画星、手绘圣诞树、雪中礼物 | 描绘五角星、沿轮廓画树、擦雪开礼物 |
| 生日 | 立体生日、生日吹蜡烛 | 输入年龄，上传人像制作立体卡，或吹灭蛋糕蜡烛 |

**星河圣诞树**也是一款可以独立寄出的贺卡。拖动可旋转，点树顶的星星可切换四种配色。轻点夜空放烟花，双击会飞过一架雪橇。点「星云」让圣诞树散开，再点「聚树」还原。编辑这款贺卡时许下的心愿会随卡寄出。上传的照片会变成树上的挂件，点照片或树下的礼盒即可读信。

立体生日默认使用带蜡烛的蛋糕。上传照片后可在浏览器内自动抠图，或切回原图。吹蜡烛需要麦克风权限，无法使用时可点击熄灭。背景音乐和动作音效由 Web Audio 合成，首次交互后可播放。

## 本地预览和测试

以下命令在本 README 所在目录执行。已用 Node.js 24 验证，构建和测试只依赖 Node.js 内置模块。

```sh
npm run build
node test.mjs
```

测试使用内存对象模拟存储，检查 13 款贺卡的创建、短码读取、数据回传和部分异常响应。成功时输出 `13 cards passed`。修改模板或 Worker 后先重新构建，测试读取的是构建产物。

仅预览前端时，可用浏览器打开 `index.html`，或在安装了 Python 3 的环境中运行以下命令，再访问 [本地编辑器](http://localhost:8000/)。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

静态预览可以体验动画和下载贺卡。分享按钮需要下文的 Worker 服务和存储绑定。真机测试麦克风请使用 HTTPS。

## 技术架构

```mermaid
flowchart LR
  A[制作人浏览器] -->|GET /| W[Worker]
  A -->|POST /api/cards| W
  W -->|写入 JSON| B[(R2 对象存储)]
  W -->|返回短链接| A
  R[收件人浏览器] -->|GET /短码| W
  B -->|读取贺卡| W
  W -->|内嵌贺卡数据的 HTML| R
  W -->|/assets/| S[静态资源]
```

| 文件 | 职责 |
| --- | --- |
| [index.html](index.html) | 原生 HTML、CSS 和 JavaScript。SVG 与 CSS 3D 绘制立体场景，Canvas 和指针事件处理笔迹与擦除，Web Audio 负责配乐、音效和吹气检测 |
| [assets/](docs/assets/) | 插画、默认照片和按需加载的人像抠图组件。约 19 MB 的 `portrait.js` 不需要随首页一起下载 |
| [home.js](docs/assets/home.js) | 管理树下的礼盒与本机存储，使用独立的页面展示拆出的互动贺卡 |
| [sky.js](docs/assets/sky.js) | 计算三维粒子坐标和透视投影，用 Canvas 绘制圣诞树、星云和烟花。构建时内嵌到页面，下载的贺卡可离线播放 |
| [worker.mjs](worker.mjs) | HTTP 路由、输入校验、随机短码生成、对象存储读写及分享页渲染 |
| [build.mjs](build.mjs) | 内嵌默认照片和小熊插画，将页面写入 Worker，复制静态资源并生成 Pages 静态首页 |
| [test.mjs](test.mjs) | 直接调用构建后的 Worker 做接口测试 |
| [docs/](docs/) | GitHub Pages 发布目录。修改根目录源码后执行 npm run build 生成首页，提交到 main 分支 |

### GitHub Pages 分享方式

在 [GitHub Pages](https://lxt-promise.github.io/card-creator/) 点「制作贺卡」，填好内容后点「生成分享链接」，就能复制 `?c=十位短码` 形式的链接。勾选「先从树下拆礼物」可分享礼盒版。在编辑器或导入结果中，可切换同一张卡的原站链接和 GitHub 链接，无需再保存一份。

已有冬日邮局导出的单张 HTML 时，点击「已有贺卡 HTML？转为分享链接」。浏览器仅提取文件中的贺卡数据，核对后点「生成分享链接」才会上传。旧长链接仍可打开。离线使用可以继续下载 HTML。

GitHub Pages 提供页面和动画，照片与祝福存储在冬日邮局原站，不会写入公开 Git 仓库。收件人打开 GitHub 链接时，页面通过 `GET /api/cards/<code>` 从原站加载数据。原站 API 允许来自 `https://lxt-promise.github.io` 的跨域读取和保存。若所在网络拦截原站，GitHub 链接也可能无法加载内容。

### 原站短链接接口

从编辑器所在域名发起 `POST /api/cards`，请求类型为 `application/json`。以下示例生成一张使用默认蛋糕的立体生日卡。

```json
{
  "t": 4,
  "who": "小安",
  "fromName": "朋友",
  "msg": "愿新的一岁，事事如愿。",
  "age": 25,
  "photo": "",
  "cut": false
}
```

成功返回 HTTP 201 和 `{ "code": "aB3k9xY7_q", "url": "https://example.org/aB3k9xY7_q" }`。每次保存生成独立副本。服务端随机生成 10 位短码，按 `cards/v1/<code>.json` 存储，条件写入避免覆盖其他贺卡。访问 `GET /<code>` 时，Worker 读取 JSON、转义并嵌入页面。找不到贺卡时返回 404。

- `t` 是稳定的模板编号，取值 0–12，与编辑器排序无关。旧版 `t=4` 且没有年龄的贺卡仍按立体圣诞展示。
- 每一款都可以使用可选的布尔字段 `wrapped`。值为 `true` 时打开树下礼盒，省略该字段时直接展示贺卡。
- 星河圣诞树使用 `t=12`。可选的 `tone` 为 0–3 的整数，`wish` 最多 24 个字符。收件人临时写下的心愿只在当前页面有效。
- 收件人和署名各最多 12 个字符，祝福最多 64 个字符。生日年龄为 1–120 的整数。
- `photo` 可为空字符串或 JPEG、PNG 的 Base64 Data URL。相册可附带 `photos` 和 `backs`，手绘模板可附带 `ink`。整个 JSON 请求体上限为 8,000,000 字节，包含 Base64 编码开销。
- 抠图在本机完成。生成链接时会上传贺卡内容及选用的图片。持有链接的人都能查看，当前没有收件人登录验证、自动过期或自助删除功能。请勿把用户贺卡数据提交到公开代码仓库。

## 部署和迁移

原站使用 ChatGPT Sites。此仓库的 GitHub Pages 静态版从 main 分支的 /docs 发布，支持制作、预览、HTML 下载和调用原站接口生成链接。要独立部署完整服务，请自行配置存储和运行环境。构建后将 `dist/server/index.js` 作为 Worker 入口，将 `dist/client` 作为静态资源目录。运行环境需要提供 `env.ASSETS.fetch` 和支持读取、条件写入的 `env.BUCKET`。编辑器、API 和短链接共用一个域名。部署后应实测保存、用新浏览器打开短链接、上传照片和播放动画。

### 可以用 GitHub 托管吗？

| 目标 | 可行方案 |
| --- | --- |
| 保存源码和版本历史 | 将本目录作为 GitHub 仓库，忽略生成的 `dist/`，保留第三方许可证 |
| 免费展示静态贺卡 | 用 [GitHub Pages](https://docs.github.com/zh/pages/getting-started-with-github-pages/what-is-github-pages) 发布 `docs/`，支持原站 API 分享和下载 HTML。仅发布 `dist/client` 会缺少首页 |
| 保留在线生成短链接 | 保留现有全栈部署，或从 GitHub 部署到可运行 Worker 并连接对象存储的平台。GitHub Pages 无法直接运行本项目的 API |

更换域名时请同步更新前端的站点和接口地址及 Worker 的跨域白名单。迁移时应保留旧域名入口和对应存储数据，避免旧链接失效。

GitHub Pages 的默认域名为 `github.io`。发布成功无法证明中国大陆各网络及微信内置浏览器都能稳定打开。面向这些用户时，先用目标网络和微信真机验证首页、图片加载、保存及收件人打开链接的完整流程，再决定是否切换。

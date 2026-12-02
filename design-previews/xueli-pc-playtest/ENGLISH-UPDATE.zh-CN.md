# 第一至第三章英文与阅读留白更新

英文来自已合并的 [PR #4](https://github.com/RieyekiWong/123/pull/4)，合并提交为 `758fe06cfd8c46aaec75c4241ca11381622e5381`。在此提交基础上重新构建三个相同入口，统一试玩仍为 `notebook-v1.html`，可连续游玩第1—3章并沿用原存档。

## 文案来源与保留范围

| 章节 | 已重建的英文内容 |
| --- | --- |
| 第一章 | GGbond与？？？聊天、拍照备忘、王楚人日记、旅馆周年新闻、青鸟照相馆新闻、商户目录、邮件与原有界面文案 |
| 第二章 | 安妮与露西相关新闻、招聘广告、寻人启事、人物采访、日常与宗教报道、本地线索和英文消息 |
| 第三章 | 旅馆节目单／八卦／广告、四篇博客及评论、金苹果派大赛、范迪塞尔龙专题、？？？消息 |

五份翻译源文件是 `chapter-data.js`、`chapter-two-data.js`、`chapter-three-data.js`、`intro-note.js`、`messenger-story.js`。从PR合并版本读取，没有另写替换稿。

以更新前的 `788eccc` 为基准，程序逐项移除对象中的 `en` 字段后比较，所有非英文字段完全一致；消息中文、消息键、发送对象和批次也完全一致。人名内部的中点保留，其他位置不使用中点。资料来源、日期、答案、章节门槛、存档键及音频模块均未修改。

博客主页简介和侧栏关于我改为直接读取已审核的双语文章数据，防止页面继续显示旧英文。英文侧栏现在显示PR中的 “I'm a mystery.”，中文仍是“我是神秘人”。

## 贴边位置

浏览器首页、调查笔记快捷入口与检索栏采用24—48px随窗口宽度变化的左右留白。相同处理覆盖文件夹返回入口／标题／列表、邮件列表、章节切换栏、摘录笔记与博客外框。调查笔记侧栏保留20px留白；博客与笔记并排时，博客侧栏移至正文下方，以保留正文阅读空间。

文章正文及原图的既有宽度、内容与放大功能保留。

## 实际验证

- 127项试玩模型、资料、存档、音乐及构建检查通过；156项原项目测试、生产构建及3项1440桌面开场回归通过。
- 30份资料逐一在英文、中文界面打开，核对全部正文、标题、节目单、博客简介、关于我、归档与评论，共60个资料／语言视图。
- 36条GGbond和？？？消息逐一核对两种语言，共72个消息／语言视图。
- 使用真实语言切换按钮往返切换，核对既有阅读、答案、正式核对结果、摘录与音效设置保留。
- 源码和单文件入口、中英文四个完整三章流程通过：包括博客消息只发一次、站内导航、手动比赛搜索、跨来源第四题、刷新／微信重连和未来资料阻断。
- 1280、1440、2048宽度检查浏览器控件留白，并检查文件夹、邮件、章节切换、博客及并排笔记布局。

完整机器结果在 `english-update-checks.json` 和 `chapter-three-checks.json`。

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
node --test design-previews/xueli-21-chapter-01/*test.mjs design-previews/xueli-21-chapter-01/reuse/reuse.test.mjs
SNOWLEY_BASE=http://127.0.0.1:3144 node design-previews/xueli-pc-playtest/english-copy-browser.mjs
SNOWLEY_BASE=http://127.0.0.1:3144 node design-previews/xueli-pc-playtest/chapter-three-browser.mjs
SNOWLEY_BASE=http://127.0.0.1:3144 node design-previews/xueli-pc-playtest/reading-memory-browser.mjs
npm test
npm run build
npx playwright test --project=v2 tests/v2-opening.spec.mjs --grep 1440
```

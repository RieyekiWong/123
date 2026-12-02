# 第三章：静水旅馆／诺拉线

开发基线为 `preview/xueli-pc-playtest` 的 b8a1582。源代码继续使用 `../xueli-21-chapter-01/`，第三章开发分支为 `feature/snowley-chapter-three`；不改 main 或归档游戏。

中文定稿来自 [Issue #2](https://github.com/RieyekiWong/123/issues/2)，完整原稿、来源元数据及核对副本保存在 `handoff/chapter-03/`。程序按原段落呈现，保留原句、名单、时间和评论，英文按段对应翻译。仅在人名内部保留中点。后续作者确认的节目单获奖人、道歉句、目录与采访修改已按最新指示同步。配图采用用户提供的素材，行李新闻使用按要求裁剪的版本。

完整第1—3章共用试玩入口为同目录 `notebook-v1.html`，从第一章到第三章可连续调查；`index.html`、`chapter-03.html` 是构建时同步生成的相同副本。沿用存档；安妮前四题均正式核对后可在调查笔记进入第三章。第三章没有自动新闻列表，？？？提示重新检索后，旅馆全名只返回节目单；读过节目单再搜索诺拉全名，才返回两篇事件报道；初次阅读才归档并提示对应文件夹。

| 资料 | 来源及访问 | 正文用途 |
| --- | --- | --- |
| hotel-open-day | 静水旅馆公开周年活动节目单，浏览器检索 | 五名当日工作人员，名单后列员工周年大奖获得者；名单不附职位，露丝不补全名 |
| hotel-fifth-floor | 读过节目单后，检索诺拉全名 | 开门员工及夜班前台职位 |
| hotel-cleared-room | 读过节目单后，检索诺拉全名 | 男友发现房间被提前清空；与抓奸是不同事件 |
| hotel-free-stay | 河湾公告公开旅游广告，浏览器检索 | 三晚免费住宿活动环境资料 |
| BLOG-01—04 / blog-* | ？？？提供可复制网址；前三题填写正确后自动发来，无需提交；必须先在主检索框搜索完整网址 | 博客首页、归档、关于我、友情链接、四篇全文及全部评论 |
| NEWS-016 | BLOG-04 读后，手动搜索具体比赛名 | 诺尔 帕克、黄色鸭子T恤、半块苹果派、误获第一名 |
| baking-dragon-profile | 河湾周刊公开人物专题，可按完整姓名独立检索 | 作者确认的搞怪支线，不强制解题 |

博客页面属于公开网页，但不参加全局关键词索引。即使提前输入网址、标题、准确比赛名或姓名，也不能绕过阶段限制。网页打开不改变资料来源。私人日记、课程、邮件和内部文件始终不进互联网检索。

## 四题与正式验证

| 题 | 答案 | 可用于推理的资料（不作为核对门槛） |
| --- | --- | --- |
| 01 开门员工 | 诺拉 贝尔，姓／名两个下拉框 | 节目单 + 抓奸新闻 |
| 02 职位 | 夜班前台 | 抓奸新闻 |
| 03 最初的异常 | B. 房间被提前清空 | 男友大闹旅馆报道 |
| 04 博客作者 | 诺尔 帕克，姓／名两个下拉框 | 博客第四篇 + NEWS-016 |

章节开放后，四题立即显示完整固定选项池，包括博客作者姓名。选择只保存草稿，正确答案正式提交即可核对，不要求先阅读表中资料，也不要求先核对其他题。前三题填写正确即自动解锁并发送原博客消息，无需点击提交。消息获得后即保留；正式核对记录和整章完成仍由提交产生。已有核对不因更改语言或切换窗口丢失；旧存档保留有效核对，但不能用章节数字或提前缓存的阅读标记绕过前置章节。

01—03 填写正确后立即登记持久未读提醒，无需提交，由 `xueli.nora-blog` 在真实微信 `wcr_new` 会话逐句送达四条原文，接受好友前保留提醒。队列与每条消息键都持久保存；中途刷新、继续调查和切换语言不重发，不自动退出电脑。微信网址仅为可复制文字，不能点击打开。玩家将完整网址粘贴到旧电脑主检索框，点击搜索结果才首次进入博客；首次访问不能用深链接绕过。已读存档继续兼容新旧地址，.test 始终不产生网络请求。

博客含普通网页导航；首页和归档从旧到新排列，垃圾大赛篇最后，均链接至详情。关于我只有“我是神秘人”。第四篇里的比赛词仅蓝色／加粗标记，没有检索链接和自动搜索按钮。支持“第十二届雪梨镇金苹果派烘焙大赛”“金苹果派烘焙大赛”“雪梨镇 烘焙大赛”等具体查询，泛词“苹果派”“大赛”“静水”“旅馆”和单独名／姓无结果。

四题正式核对后登记第三章完成消息，并首次打开第四章的 VIETY 像素下载窗口。关闭后可从已完成调查笔记里的 VIETY 按钮重新打开，下载进度保留；不擅自添加后续故事或调查题。诺拉05—09及所有人物10—11不开放，也不加入终局人体资源档案。

## 验证命令

从仓库根目录运行静态 HTTP 服务后，设置 `SNOWLEY_BASE` 指向该服务。浏览器检查使用系统 Chromium，默认测试源码入口与打包入口、中英文各一次；`SNOWLEY_TEST_OUTPUT` 可以指定截图与结果目录。

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
node --test design-previews/xueli-21-chapter-01/*test.mjs design-previews/xueli-21-chapter-01/reuse/reuse.test.mjs
SNOWLEY_BASE=http://127.0.0.1:3144 node design-previews/xueli-pc-playtest/chapter-three-browser.mjs
SNOWLEY_BASE=http://127.0.0.1:3144 node design-previews/xueli-pc-playtest/progressive-browser.mjs
SNOWLEY_BASE=http://127.0.0.1:3144 node design-previews/xueli-pc-playtest/reading-memory-browser.mjs
npm test
npm run build
npx playwright test --project=v2 tests/v2-opening.spec.mjs --grep 1440
```

新增实现为 `chapter-three-data.js`、`nora-model.js`、`nora-view.js`、`blog-router.js`、`blog-view.js`，接入既有 `chapter-model.js`、`chapter-app.js`、`chapter-mail.js`、`desktop-shell.js`、`messenger-story.js`、`search-rules.js` 和 `chapter.css`。对应单元测试在 `chapter-three.test.mjs`，完整试玩流程在 `chapter-three-browser.mjs`。

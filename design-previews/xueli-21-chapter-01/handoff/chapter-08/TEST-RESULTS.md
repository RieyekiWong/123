# 第八章验证结果

本次基于 `preview/xueli-pc-playtest` 的 `4a634d65a82b1736e87ae943893dd075f4e51762`，在独立的 `feature/snowley-chapter-eight` 分支实现。没有向主分支或原试玩分支推送。

| 检查 | 实际结果 |
| --- | --- |
| 章节自动化测试 | 443 通过，0 失败 |
| 原项目 `npm test` | 156 通过，0 失败 |
| 原微信 Playwright 回归 | 12 通过，0 失败 |
| 原项目 `npm run build` | 通过 |
| 完整试玩构建 | 通过，保留7首本地音乐和3段已批准语音 |
| 第八章浏览器流程 | 6组通过，无脚本错误 |
| 专项入口及中断交接 | 2组通过，无脚本错误 |
| 中文原文 | 14份、367段，与批准文案逐段一致 |
| 英文显示 | 14份、367段，在实际阅读器逐段核对 |

详细机器记录在 [verification.json](verification.json)。

## 实际走通的流程

1. 第七章恢复控制后逐条发送9条既有微信消息，发送完才允许返回电脑；刷新不重复。
2. 现有检索图标保持金色像素样式及右上四角星。文件程序首先显示「重要文件」，可以重读第七章资料。
3. 第八章检索仅使用本章14份资料。单独的人名、编号、宽泛词、旧新闻和博客网址都不返回结果。完整姓名、姓或名与编号的正反顺序及中英文别名均通过测试。
4. 按线索手动搜索并打开14份资料。四份VT-4-OBS保持独立，四个PD编号碎片及不同正文均保留。
5. 第一条直接成功检索触发8句隐藏夸赞，普通9句教学不会随后补发。获得夸赞后再搜宽泛词并刷新，也不改变已获得的夸赞。
6. 打开信件、检索到信件、停在信件开头时，调查笔记仍然完全没有问题。实际看见信末段后，原有调查笔记面板自动打开，只有身份题。
7. 信件使用现有唯一音乐管理器播放Tired，实际MP3加载和播放通过；切换语言不重播，音量、静音和暂停继续生效。
8. 五个圆形选项独立切换；未选禁用提交。全部31种非空组合均验证：五人全选进入定稿4句对话，其他30种组合进入Bad End 2。
9. Bad End 2先逐条发送18句原文，再显示「连接中断」和黑屏结局。刷新不重播或再次发出结局事件。「返回上一步」恢复身份选择，保留证据及选择，之后可以正常进入正确分支。
10. Bad End 1显示黑屏「新生计划」，返回时恢复邀请按钮和选择前的实际剩余时间，不重新播放第三段语音，也不重新给20分钟。不点击加入，仍可在截止时恢复控制。
11. 第七章乱码尚未输入完成时超时，进入第八章后不会残留检索锁定，第一份档案仍可正常查阅。
12. 实际构建的 `chapter8.html` 可以完成连接、检索和刷新；四个原正式存档键保持原值，专项进度使用独立前缀。

## 文件与入口

- 新增资料、状态、界面和聊天辅助：`chapter-eight-data.js`、`chapter-eight-model.js`、`chapter-eight-view.js`、`chapter-eight-ui.js`、`chapter-eight-chat.js`、`chapter-eight.css`。
- 可编辑消息：`chapter-eight-copy.js`；接入既有的`chapter-mail.js`、`messenger-story.js`和`desktop-shell.js`。
- 现有电脑与存档接入：`chapter-app.js`、`chapter-model.js`、`chapter-data.js`、`chapter-names.js`、`index.html`；原聊天视图仅增加只读快照接口。
- 两个结局返回：`chapter-seven-model.js`与`chapter-seven-invitation-ui.js`中的邀请检查点。
- 构建和验证：`build-playtest.mjs`、`build-chapter-eight-review.mjs`、`chapter-eight.test.mjs`、`chapter-eight.browser.mjs`及固定测试状态。
- 完整1至8章：`design-previews/xueli-pc-playtest/notebook-v1.html`。
- 独立第八章检查点：`design-previews/xueli-pc-playtest/chapter8.html`。

## 基线说明

预览分支的已发布HTML包含最新第七章，而当时对应的可编辑源码仍旧。因此先恢复了与已发布运行时完全一致的源码，再接第八章。`baseline-parity.json`记录了恢复时运行时和CSS均与已发布版一致；这部分单独提交，便于审核。

三段语音均复用此前批准的文件，SHA-256记录在`verification.json`，未重新生成或处理声音。第一至六章新闻、问题与答案文件没有改动。

本次没有为第九章、战斗或其他未定稿结局添加内容。静态前端中的可见性限制仍是玩法规则，不是服务器访问权限或加密。

## 截图

[中文信末与调查笔记](screenshots/letter-and-identity-zh.png)；[英文信末与调查笔记](screenshots/letter-and-identity-en.png)；[Bad End 2](screenshots/bad-end-2.png)；[正确身份后的微信](screenshots/true-ending-dialogue.png)。

## 第七章试玩后续三处修正

- 自动输入「我就是斯蒂芬迪伦！」及对应英文时，先更新当前可见字符，再触发同一个按键声；本段按键声的增益更清楚，普通手动打字的音量与音色不变，仍遵守静音和后台限制。
- 第七章所有包含「黑松」或Black Pine的检索，包括完整新闻标题及组合线索，都只在第七章公开资料中匹配；既有章节和文章解锁条件不变。第六章的黑松公司两篇资料仍按原规则检索。
- 邀请窗口标题去掉中点，显示「位体教 新生计划」，按钮、计时、文章和语音不变。

新一轮章节测试443项全部通过；原项目156项测试与构建通过。实际Chromium记录了中英文逐字输入时的原生AudioBufferSource启动、增益与当时可见字符串，确认每个字符对应一次声音，音乐仍在第七章暂停；静音时字符照常输入而不产生按键声。完整中英文黑松查询及无中点邀请标题也通过实际页面检查。详细记录见`typing-search-invitation-verification.json`。

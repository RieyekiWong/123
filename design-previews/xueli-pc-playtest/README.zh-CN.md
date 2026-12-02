# 雪梨镇 PC 试玩

博客已改名为“隔壁老王 / The Wang Next Door”，新网址为 `http://laowang.blog.test/`。微信网址仅为可复制文字，玩家自行在旧电脑的检索框搜索，再点击结果进入；首次进入前不能用地址栏或深链接绕过检索。旧网址仍能检索，已读旧存档继续使用原阅读编号与位置。博客保持原像素样式，文章与评论原文不改。[改名、网址检索与兼容测试](BLOG-RENAME.zh-CN.md)。

桌面和文件夹使用新的彩色像素图标，调查笔记与笔记本的图案、颜色各不相同。图标显示为 72 像素，无外框或底色块。窗口移除重复英文副标题与装饰分隔符；检索提示简化为“输入完整名称”。[图标来源、许可与本次界面修改](ICONS-UI.zh-CN.md)。

完整第1—3章的英文已同步已合并的 PR #4。中文正文、资料与消息编号、答案、解锁、存档及音频逻辑逐项核对不变。博客简介与侧栏关于我也共用新版正文；浏览器地址栏、文件夹、邮件、章节切换和博客边缘增加留白。[本次英文与留白更新、测试](ENGLISH-UPDATE.zh-CN.md)。

现已包含第三章诺拉调查：四道选择题，前三题正式核对后由真实微信联系人？？？逐条发送博客网址。复制网址并自行检索后，可在旧电脑内打开完整《隔壁老王》网站；玩家自己从博客得出比赛线索并搜索新闻，再交叉核对第四题。[第三章来源、门槛与测试说明](CHAPTER-03.zh-CN.md)。

检索采用完整名称与组合线索：静水旅馆、青鸟照相馆、朱恩沃德等可以检索；静水、旅馆、单独名字或姓氏没有结果。支持空格、标点、大小写、词序及常见写法，不要求逐字输入标题。每份公开资料有独立检索主题，正文偶然提到的词不会把整篇带出来。[检索规则与示例](SEARCH.zh-CN.md)。

开场左下角新增 English / 中文 按钮，可以原地切换语言，保留已出现的段落及音乐播放进度；微信与旧电脑继续沿用所选语言。

调查笔记已移除顶部额外的英文章节行和计划到场说明。保留标题、题目及必要的操作提示。

已接入用户提供的四首原始爵士MP3。每次进入试玩和确认重开都从Tired的0秒开始，开场不等待；歌曲播完后再按100–190秒静默间隔随机播放。[放置路径、播放规则与剧情接口](MUSIC.zh-CN.md)。

第一章《约好的下午》、第二章《安妮 沃克》。本版移除收藏夹，首次阅读公开文章后在右上角显示约3秒归档提示，直接显示对应文件夹的名称。保留章节泄露修复、逐步检索及作者最新的个人回忆 Intro。新闻正文、人物关系、第一章选项、安妮九题选择题及用户原图均保留。

完整第1—3章共用入口 `notebook-v1.html`，可以连续游玩并沿用现有存档；`index.html`、`chapter-03.html` 是完全相同的副本。第二章前四题正式核对后进入第三章。加 `?intro=1` 可重看最新开场，原调查进度保留；播放或跳过后自动移除此参数，刷新不会反复播放。新存档自动播放；确认“重开样本”后也会重新播放完整Intro，再进入微信开场。取消重开保留当前调查，重开保留语言与静音设置。静态包内置字体、代码与原有图片，不依赖素材外链。

第一章三个逻辑答案全部提交核对正确后，玩家自行打开 **文件 → 我的文档 → 未整理 → 留给找人的人.txt**。它是旧电脑里的既存文本，作者未知，只标注署名；不是微信临时发来的附件。阅读后回到桌面，自己打开浏览器输入关键词。没有默认文章列表、预填检索词或三篇文章收藏链接。

搜索池按实际阅读依次开放：线索文件 → 可搜索007；读007 → 可搜索017/018；读018 → 可搜索004/024/034及011/012。允许在当前池里自由调查。空查询无结果，本地备忘、日记和邮件始终不进互联网索引。公开文章读后才归入对应文件夹，并提示“已加入「文件夹名」文件夹”。同一篇重读、刷新或微信重连不重复提示；本地原有文件不触发新增归档提示。

安妮笔记在读过本地线索后才出现。第二章显示01—04四道选择题，共5个选择控件；四题均有已读证据并正式核对正确后，第三章诺拉调查才解锁，同时显示05—09题。第四题为安妮的职业，依赖NEWS-024与NEWS-034的间接推理。01与08各拆分姓和名，全部开放后共11个选择控件。后期题旧草稿保留，未开放时不显示题目、选项或旧文字，10—11及终局档案不提供入口。旧存档只完成前三题时保留原核对记录，回到第二章补答第四题；已核对四题的旧存档保留第三章与既有通知状态。

浏览器、文件和邮件各自记住打开内容及滚动位置。归档网页在文件程序里阅读，仍与浏览器中的原网页分别保存位置。标题栏保留最小化并增加关闭按钮；两者回到桌面后，再打开程序可继续阅读。微信与远程电脑继续自由切换，保留搜索、当前阅读窗口、滚动位置、选项、摘录与草稿；消息不会强制退出电脑。原试玩与正式游戏存档分开，旧存档的提前曝光记录不会被当作新解锁证据；摘录和旧核对记录暂存，实际重访来源后恢复。极早版本错误接受的否定或笼统答案需重新核对，原文字保留。

[本次阅读状态、题目显示与测试](READING-MEMORY.zh-CN.md) / [章节检索修复记录](DISCOVERY-FIX.zh-CN.md) / [资料来源与访问方式](SOURCES.zh-CN.md) / [原图清单](CHAPTER-02-ART.zh-CN.md)

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
node --test design-previews/xueli-21-chapter-01/*test.mjs design-previews/xueli-21-chapter-01/reuse/reuse.test.mjs
node design-previews/xueli-pc-playtest/filing-browser.mjs
node design-previews/xueli-pc-playtest/progressive-browser.mjs
node design-previews/xueli-pc-playtest/intro-browser.mjs
node design-previews/xueli-pc-playtest/restart-intro-browser.mjs
node design-previews/xueli-pc-playtest/chapter-two-browser.mjs
node design-previews/xueli-pc-playtest/reading-memory-browser.mjs
node design-previews/xueli-pc-playtest/chapter-three-browser.mjs
node design-previews/xueli-pc-playtest/english-copy-browser.mjs
node design-previews/xueli-pc-playtest/blog-rename-browser.mjs
```

源目录是 `../xueli-21-chapter-01/`。第三章开发隔离在 `feature/snowley-chapter-three`，发布到 `preview/xueli-pc-playtest`；不修改 main、生产源文件或其他草稿。

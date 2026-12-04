# 第七章本地试玩检查

当前以作者最新完整交付稿及后续“放进文件夹，文件夹只显示一个文件”指示为准。

## 可试玩内容

- 同一游戏从第一章开始，保留第一至第六章现有内容、搜索、调查题、聊天、音乐与音效。
- 第六章局长题正式核对为斯蒂芬·迪伦后进入第七章。九条原文消息依次发送，？？？断开连接，GGbond独立发现倒计时。
- 30分钟绝对倒计时在搜索、切换、语音和刷新后持续。归零仅调用预留事件，不增加未经确认的结局。
- 第七章文件窗口只显示紧急.txt，可关闭阅读、重新打开、刷新恢复。旧文件、阅读标记、草稿、笔记及旧程序的阅读位置保留，访问暂时锁住。
- 检索、调查笔记和笔记本可用，文件是仅供紧急.txt的例外；其他应用及自由微信切换锁住。
- 八篇作者定稿资料A–H按现有浏览器单线衔接。旧的公开结果仍保留，私人资料不会进入互联网索引。
- 双鼠标特殊问答只触发一次，玩家原鼠标可见，第二个原始像素箭头自动选答，可刷新续接。随后正常显示传记。
- 第七章正式题只显示1、2、4，使用完整选择池，答案正确即可正式核对，无隐藏阅读门槛。
- 位铁搜索播放用户提供的原始9.82秒MP3一次，字节未改。没有字幕、额外弹窗、变速或音效加工。背景音乐仍是原有全局管理器。

## 实际检查

- 预览项目自动化检查：381项通过，0失败，包括22项第七章测试及前六章原文、访问、存档、题目、聊天、音乐回归。
- 根项目测试：156项通过，0失败；npm run build通过。
- 浏览器：源码及打包版各中文、英文，4条流程通过。包含实际提交第六章末题、聊天顺序、刷新续接、单文件列表、应用锁、原文比对、8篇检索、双鼠标、3题正式核对、原语音解码与播放、防重复以及倒计时归零钩子。
- 所有资源内嵌的下载网页：另1条第七章中文完整已确认流程通过，未请求外部图片、字体或音频。
- 下载网页新存档：中文、英文2条开场检查通过，Tired正常播放、默认25%、第1章仍只有原4首可随机、进入微信不重启。
- 另3条浏览器语音异常检查通过：拒绝播放、播放器无响应、播放中刷新，均恢复检索且不重复语音或重置倒计时。
- 原MP3大小157220字节，8篇新中文正文与作者交付逐段校验。
- git diff --check通过，没有删除原文件，没有推送、合并、发布或修改GitHub。
- 本环境的浏览器管理策略禁止file网址直接打开；内嵌网页在本地HTTP下完成上述实测。下载包不依赖模块加载或外部媒体资源。

## 保留待定

正式第3、5、6、7题、倒计时归零剧情和章末结局尚未定稿；不补写。没有新增1983年位铁专利、斯蒂芬死亡报道或第八章。

## 打开试玩

解压下载包，在电脑浏览器打开snowley-playtest.html。所有图片、字体、7首原背景音乐和正式语音已内嵌。在线GitHub存档不会自动转移到本地文件。

当前环境没有可用的HTTP试玩映射或SSH转发，所以提供本地下载包，未把旧的线上链接当作新版链接。

## 实际修改文件

- `design-previews/xueli-21-chapter-01/0711-chat-guidance.test.mjs`
- `design-previews/xueli-21-chapter-01/AGENTS.md`
- `design-previews/xueli-21-chapter-01/build-playtest.mjs`
- `design-previews/xueli-21-chapter-01/chapter-app.js`
- `design-previews/xueli-21-chapter-01/chapter-data.js`
- `design-previews/xueli-21-chapter-01/chapter-four-extra.test.mjs`
- `design-previews/xueli-21-chapter-01/chapter-model.js`
- `design-previews/xueli-21-chapter-01/chapter-names.js`
- `design-previews/xueli-21-chapter-01/chapter-six-complete.test.mjs`
- `design-previews/xueli-21-chapter-01/desktop-shell.js`
- `design-previews/xueli-21-chapter-01/index.html`
- `design-previews/xueli-21-chapter-01/investigation-guide-model.js`
- `design-previews/xueli-21-chapter-01/investigation-guide-ui.js`
- `design-previews/xueli-21-chapter-01/messenger-story.js`
- `design-previews/xueli-21-chapter-01/search-rules.js`
- `design-previews/xueli-pc-playtest/README.zh-CN.md`
- `design-previews/xueli-pc-playtest/chapter-03.html`
- `design-previews/xueli-pc-playtest/index.html`
- `design-previews/xueli-pc-playtest/notebook-v1.html`
- `design-previews/xueli-pc-playtest/version.json`
- `design-previews/xueli-21-chapter-01/audio/voice/stephen_vitie_voice.mp3`
- `design-previews/xueli-21-chapter-01/chapter-seven-data.js`
- `design-previews/xueli-21-chapter-01/chapter-seven-model.js`
- `design-previews/xueli-21-chapter-01/chapter-seven-ui.js`
- `design-previews/xueli-21-chapter-01/chapter-seven-voice.js`
- `design-previews/xueli-21-chapter-01/chapter-seven.css`
- `design-previews/xueli-21-chapter-01/chapter-seven.test.mjs`
- `design-previews/xueli-21-chapter-01/desktop-icons/serenity/LICENSE.txt`
- `design-previews/xueli-21-chapter-01/desktop-icons/serenity/SOURCE.json`
- `design-previews/xueli-21-chapter-01/desktop-icons/serenity/arrow.png`
- `design-previews/xueli-21-chapter-01/handoff/chapter-07/approved-copy.zh.json`
- `design-previews/xueli-21-chapter-01/handoff/chapter-07/author-complete-delivery.md`
- `design-previews/xueli-21-chapter-01/handoff/chapter-07/author-emergency.md`
- `design-previews/xueli-21-chapter-01/handoff/chapter-07/author-opening.json`
- `design-previews/xueli-21-chapter-01/handoff/chapter-07/author-timeline-correction.json`
- `design-previews/xueli-21-chapter-01/handoff/chapter-07/new-articles-extracted.json`
- `design-previews/xueli-21-chapter-01/handoff/chapter-07/voice-source.json`
- `design-previews/xueli-pc-playtest/audio/voice/stephen_vitie_voice.mp3`
- `design-previews/xueli-pc-playtest/chapter-seven-browser.mjs`
- `design-previews/xueli-pc-playtest/licenses/serenity/LICENSE.txt`
- `design-previews/xueli-pc-playtest/licenses/serenity/SOURCE.json`

# 警局检索、第四章提示与聊天附件修复

完整第一至第六章仍使用 `notebook-v1.html`，并沿用原有存档。版本为 `chapters-01-06-v35-complete`。

## 实际修改

- `chapter-five-mainline-data.js`：仅修改检索和访问元数据。终端安装完成后，在原“内部邮箱”搜索 `0711` 同时返回 CH5-MAIL-0711 和 CH5-NOTICE-0711，搜索“内部工作通知”或 `internal work notice` 只返回通知。通知不再要求先读完邮件。两份正文完全保留。
- 同一数据文件：给既有 CH5-CASE-0526 和 CH5-CASE-0711 加入马修完整姓名的明确检索别名。“案件档案”支持 `马修里德`、`马修 里德`、`马修·里德`、`Matthew Reed` 和 `Reed Matthew`。原案件编号及其他关键词保留，第六章018人员档案仍按原章节开放。
- `viety-model.js`、`chapter-mail.js`：第四章前四题正式核对后，？？？发送一次作者要求的两句命案提示。旧四题存档补发一次，早已完成五题的旧存档不补发过时提示。仅填对草稿不触发。第五题仍在阅读 CH4-13 命案报道后出现，第五章仍要求五题正式核对。
- `messenger-story.js`：所有？？？原有多段消息按段落拆成逐条消息，文字、标点及顺序不改。旧历史原地迁移，保留原消息ID、发送位置、已读状态和草稿，不作为新到达消息重播。没有台词的程序、邮件和草稿附件使用中性的附件事件，不添加人物对白。
- `desktop-shell.js`、`desktop-shell.css`、共享的 `chat-view.js`：新闻卡片放在“你先看看”下面，内部通知放在“我翻到了一份旧文件”下面。程序、两封第六章邮件和草稿各自留在真实发送事件处；后续收到新话语时，旧附件不会重新排列到聊天底部。其他联系人保持原有显示。
- `matthew-model.js` 仅补充注释，说明读完0711邮件仍是原求救对白及附件的发送条件，不再是通知文件的访问条件。
- 更新相关逻辑测试和浏览器断言；新增 `0711-chat-guidance.test.mjs`、`0711-chat-guidance-browser.mjs` 及冻结基准 `handoff/chapter-05/0711-access-and-chat.json`。维护说明、版本信息及三个构建HTML同步更新。

## 保护范围

对全部88份资料和既有调查题进行修改前哈希校验：仅允许通知访问元数据与两份案件姓名别名的明确差异，所有新闻、邮件、案件正文、题面、选项及答案不变。原有第五章邮件及第六章新增邮箱规则保留。公开浏览器不会搜索到警局资料；仅姓名或姓氏片段仍无结果。

保留第一至第六章剧情、旧电脑像素视觉、原图、七首原始MP3、音乐逻辑、音效、静音和音量设置。没有新增章节剧情或另一套邮箱。

## 测试入口

```sh
node --test design-previews/xueli-21-chapter-01/*test.mjs design-previews/xueli-21-chapter-01/reuse/reuse.test.mjs
npm test
npm run build
npx playwright test --project=v2 tests/v2-chat.spec.mjs
node design-previews/xueli-pc-playtest/0711-chat-guidance-browser.mjs
node design-previews/xueli-pc-playtest/chapter-four-extra-browser.mjs
node design-previews/xueli-pc-playtest/chapter-five-mainline-browser.mjs
```

浏览器脚本默认使用本地3144端口，同时检查源码页与完整试玩包，各自覆盖中文和英文。新增流程检查先读通知、五种马修姓名写法、四题提示、隐藏第五题、五题后安装、第五章六题推进第六章、六种附件固定位置、全部？？？对白分开、刷新/语言/微信切换、现代部分发送进度以及旧聊天迁移幂等性。

## 实际结果

- 试玩逻辑与复用检查：250项全部通过。
- 原项目逻辑检查：156项全部通过；原项目构建通过。
- 原聊天浏览器回归：12项全部通过。
- 新增0711、马修姓名、提示与附件流程：源码及试玩包各中文/英文，共4条通过。
- 第四章原流程、五分钟消息与跨章回填：源码及试玩包各中文/英文，共4条通过。
- 第五章完整六题、检索和第六章推进：源码及试玩包各中文/英文，共4条通过。
- 浏览器流程未出现页面异常或对 `.test` 域名的真实网络请求。
- 重新构建成功，三个完整入口字节一致，内置85份资源并复制七首原始本地MP3。详见 [机器可读测试结果与构建哈希](0711-chat-checks.json)。

# 第一至八章英文发布验收

本次从 `60075b1691ce73dba3a1d22a8a24b7d62fc58eb0` 创建独立分支，逐项移植 PR #8 的英文审校，没有把旧分支的游戏代码或生成页面覆盖到新版。

## 文案与兼容性

- PR #8 的 95 条英文修改均已核对；另接入作者指定的第八章最后一封信的两处英文修正。
- 安妮邮件改为 `Lucy came to Snowley for work`；维拉电影回答使用原作的完整英文名称；找猫新闻修正引号及问句标点。
- 朱恩邮件继续使用已经修正的 `a print and the original negative`，没有恢复旧版的 `the original print`。
- 美式拼写、Viety Church、Vitie、Ascension、The First Meeting Rite、The Confession Rite、New Life Program 及三句祝祷保持统一。旧英文搜索别名仍可使用，迪伦的第一人称 `I wish` 保留。
- 113 份资料的所有中文字段、日期、文件编号及其他非英文元数据与发布前基线一致；原有背景音乐及交互音效逐文件哈希一致。
- 修复英文 White Birch Street 误匹配 Birch Street 商户目录；只排除这一处不同地点的误匹配。原搜索基准中的八个对应案例有单独记录，其他案例不变。
- 修复复制证物编号时使用空格或长短横线造成的查询差异。
- 已完成的第七章鼠标演出在切换语言后刷新时不再重播；未完成输入切换到较短文本后也能继续完成。未修改正式问题、答案、章节条件或存档编号。

## 作者另行要求的双语语音

| 事件 | 英文原始上传 | 游戏资源 |
| --- | --- | --- |
| 第一次搜索 Vitie | 18:00，Oh... you've made it this far | stephen_vitie_voice.en.mp3 |
| 工艺展阅读后 | 18:07，Oh, never mind... | stephen_vitie_second.en.mp3 |
| 最终邀请 | 18:03，Hahahahaha... more... | stephen_vitie_invitation.en.mp3 |

中文模式保留对应中文录音。六段均从保留的原始上传处理为同一电子合成、模糊、滋滋声与远处非语言尖叫效果，没有重新生成对白。原始上传和上一个效果版本保留，文件哈希、时长、效果参数记录在 `handoff/chapter-07/`。现有语音管理器按实际播放时的语言选择资源，播放失败仍能继续剧情。

## 可重现测试

在仓库根目录运行：

```sh
npm test
npm run build
node --test design-previews/xueli-21-chapter-01/*.test.mjs
node design-previews/xueli-21-chapter-01/english-full-run.browser.mjs
```

`english-full-run.browser.mjs` 从全新浏览器的英文开始菜单进行第一至八章的完整操作。它不导入进度夹具、不写入游戏存档，不代填内部状态；搜索、下拉选择、提交、归档、阅读及结局选择均通过实际界面。仅加速允许的动画、微信等待与倒计时，三段英文录音须自然播放结束。

完整流程包含 83 次英文检索、逐章刷新、空调查笔记至最后一封信读完、14 份第八章资料、四份独立观察记录、电影密码、Tired、18 条坏结局对话、两次返回及 True Ending。测试自动保存截图、Playwright trace 和结果 JSON。

公开链接使用完全相同的测试，仅设置 `SNOWLEY_PUBLIC_URL`、`SNOWLEY_TEST_COMMIT` 和 `SNOWLEY_EXPECTED_HTML_SHA256`；校验实际返回的 HTML 与本地测试构建一致，再从全新浏览器通关。

`english-search-performance.browser.mjs` 是另外的性能测试，使用完整通关实际获得的检查点，不能代替新存档验收。覆盖八章中英文，并在第五、六、八章额外测试四倍 CPU 降速，记录输入、搜索和文章打开至下一帧的延迟及语言切换前后的进度。

其余原有浏览器回归继续单独运行：`start-menu.browser.mjs`、`eye-introduction.browser.mjs`、`remote-opening.browser.mjs`、`performance-regression.browser.mjs`、`chapter-eight.browser.mjs`。这些使用旧存档夹具的回归，与上述完整新存档验收分别计数。

验收环境为 Linux Chromium / Playwright；不把实体微信、macOS Safari 或人工试听列作已经完成的测试。最终部署 SHA、公开链接、延迟数据及实际结果见发布验收报告。

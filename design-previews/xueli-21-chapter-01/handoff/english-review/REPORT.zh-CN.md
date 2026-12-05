# 第一至七章英文审校报告

开发分支：`fix/snowley-chapters-1-7-english`

基线：`preview/xueli-pc-playtest` 的 `4a634d65a82b1736e87ae943893dd075f4e51762`

本次只审校第一至七章英文。第八章工作保留在另一工作区，本 PR 没有第八章开发内容。未直接提交至试玩分支或 main，未修改或重新生成任何语音。

## 审校范围与结果

扫描了源文件中的2943条英文显示字面量，以及当前试玩中的3243条英文显示字面量。当前试玩99份资料、1049段正文均执行了中英文结构与保护校验。

15个源文件有119处英文字面量修正，主要为美式拼写和祝祷统一；当前试玩每个入口有122处英文字面量修正。没有大规模重写文章。第一章日记、聊天、邮件和第三章博客中没有发现必须重写的表达，保留原有轻松语气和笑话；第七章的三次“greatest”、自我神化及破碎台词保留。

## 重要前后对照

| 位置 | 修改前 | 修改后 |
| --- | --- | --- |
| CH6-MAIL-ANNIE | In 1996, my younger sister Lucy came through to work in Snowley. | In 1996, my younger sister Lucy came to Snowley for work. |
| 同封邮件 | About six months later, she suddenly lost contact. | About six months later, we suddenly lost all contact with her. |
| CH6-NEWS-03 | Vera: 《菊花侠大战桃花怪》. Its English title is Chrysanthemum Hero and the Peach Blossom Beast. | Vera: My favorite is Chrysanthemum Hero and the Peach Blossom Beast. |
| CH5-05 | ”I finally found my cat, but its markings are wrong, its size is wrong and its sex is wrong. What am I supposed to do about that“ | “I finally found my cat! But the markings are wrong, the size is wrong, and even the sex is wrong! What am I supposed to do about that?” |
| 命案报道 | boot of the car / petrol station / grey coat | trunk of the car / gas station / gray coat |
| 位体教与相关报道 | New Life Programme / organisation / centre | New Life Program / organization / center |
| 迪伦传记 | a...... ordinary event | an...... ordinary event，保留原来的六个点与自夸语气 |

其他修正包括 neighbor、organize、favorite、civilization、color、behavior、traveling、recognized、honors、Mom 和 shopping cart。Grey Crow 的专有名称保留。`中文`、`切换为中文`以及原有用户名`张靓颖666`、`小林鸽子`是有意保留的标识，不当作漏译处理。

## 术语与祝祷

显示文案统一使用 Viety Church、Vitie、Ascension、The First Meeting Rite、The Confession Rite 和 New Life Program。句中冠词按英文语法使用小写。旧搜索别名未改；已有 New Life Programme / New Life Program 和 Centre / Center 等检索方式继续有效。修改过的选项显示名称保留其旧英文别名，选项 ID、答案与保存结构保持。

三句祝祷在当前试玩中分别校验10、11、10处：

- May the Lord ensure that no memory is ever forgotten
- May the Lord grant enlightenment to every fool
- May the Lord grant us eternity within our other selves

统一只对应中文的“主愿”祝祷，没有把迪伦的第一人称台词改成 May the Lord。三段配音及其他音频保持原字节。原作电影名称与私人网站密码仍为 Chrysanthemum Hero and the Peach Blossom Beast / `chrysanthemumheroandthepeachblossombeast`；续作没有替代原作。

## 实际修改文件

以下路径均相对 `design-previews/xueli-21-chapter-01/`：

- `annie-model.js`
- `chapter-five-data.js`
- `chapter-five-mainline-data.js`
- `chapter-five-side-data.js`
- `chapter-four-data.js`
- `chapter-seven-data.js`
- `chapter-seven-model.js`
- `chapter-six-data.js`
- `chapter-three-data.js`
- `chapter-two-data.js`
- `investigation-guide-data.js`
- `investigation-guide-model.js`
- `matthew-model.js`
- `vera-view.js`
- `viety-model.js`

同步英文依赖的四份测试基准，未改其中任何中文：

- `handoff/chapter-05/0711-access-and-chat.json`
- `handoff/chapter-05/annie-unchanged-baseline.json`
- `handoff/chapter-05/approved-evidence.zh.json`
- `handoff/chapter-06/previous-game-data.json`

同步 `design-previews/xueli-pc-playtest/` 的六个现有 HTML：`index.html`、`notebook-v1.html`、`chapter-03.html`、`chapter6-to-7.html`、`chapter7.html`、`chapter7-static.html`。

新增审校工具、测试与报告：

- `english-copy-review.mjs`
- `english-copy-review.test.mjs`
- `handoff/english-review/approved-changes.json`
- `handoff/english-review/protected-baseline.json`
- `handoff/english-review/checks.json`
- `handoff/english-review/REPORT.zh-CN.md`
- `../xueli-pc-playtest/english-review-browser.mjs`

试玩生成页比同分支的可编辑源码更新。为防止旧源码重建导致第七章回退，本次在当前生成页里只替换明确审核过的英文显示字符串并重算脚本 CSP；已有程序、中文、存档命名空间及媒体映射保持。维护工具可用 `node design-previews/xueli-21-chapter-01/english-copy-review.mjs --apply` 重复执行，结果保持不变。

## 测试

- `node --test design-previews/xueli-21-chapter-01/*.test.mjs`：390项通过，0失败，含381项原有测试及9项新增审校测试
- `npm test`：156项通过，0失败
- `npm run build`：通过
- `english-review-browser.mjs`：17篇独立资料英文显示通过，涵盖第一至七章；中英文来回切换、旧笔记与调查进度、刷新、原有英文检索词和美式拼写检索、第七章20分钟倒计时保存通过；0 JavaScript错误
- 99份当前试玩资料的全部中文、日期、编号和非英文元数据保持原校验值
- 公共搜索规则保持原校验值，单一人名片段和私人文件名仍不进入互联网结果
- 57个源码与生成入口的非英文内容和执行逻辑通过保护指纹校验；6个生成入口的 CSP 与全部内嵌媒体映射通过校验
- 19个本地音乐和音效文件逐字节校验通过，未更改任何MP3或WAV

完整机器结果见 `checks.json`，全部审核过的英文替换见 `approved-changes.json`。

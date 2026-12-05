# 操作导航、第一章笔记和桌面修复

本次保留所有新闻、档案、博客和邮件正文；唯一正文差异是此前要求的朱恩邮件英文修正：`I still have a print and the original negative`。未修改题目、选项、答案、搜索关键词、提示树步骤、资料解锁和存档格式。

## 主要文字对照

| 原文 | 现文 |
| --- | --- |
| 你现在去文件夹... | 你现在去「文件」... |
| Go to the folder now... | Open Files now... |
| 旧电脑的「我的文档」里还有几份没整理的文件 ，你去看看哦！ | 打开「文件」，进入「我的文档」里的「未整理」，看看里面有什么吧！ |
| Open the PC’s Mail app and compare the originals Churen wanted with the appointment details. | Open Mail and compare the photo Churen wanted to see with the agreed time and place. |
| 在警局终端的证物记录中查询标签前缀，打开录音机的历史记录。 | 打开「警局内部终端」，进入「证物记录」，查询标签前缀，打开录音机的历史记录。 |
| 内部邮箱 | 内部邮件（仅操作提示，未改文章正文中的邮箱） |
| 在原检索框查询网站 | 在「资料搜索」的检索框查询 |
| 试试把关键词和编号一起输入 | 试试在「无敌搜索」里把关键词和编号一起输入 |
| 根据本地备忘、公开报道与约见邮件，分别选择姓氏、名字、地点和所找资料。选择会自动保存，点击提交后才核对。 | 根据找到的线索，填写王楚人原本的计划。 |
| 四项需要一起核对。未通过时保留当前选择，可以继续检索再提交。 | 确认答案后点击提交，答错了可以重新选择。 |
| 记下这条调查推断了，仍不能证明他实际到访。 | 删除显示，保留「查看消息」按钮 |
| 此前填写的文字（已保留） | 之前填写的答案（仅第一章） |
| 选择自动保存 | 答案会自动保存（仅第一章） |

所有导航片段的精确中英文前后对照见 [changes.json](changes.json)。第一章五处文案记录见 [first-chapter-notes.json](first-chapter-notes.json)。历史对话全文校验只归一化已批准的两项导航差异，其余消息仍按原校验值验证。

## 操作与布局

- 语言切换按钮移到顶部「雪梨镇 试玩版」左侧，微信与旧电脑共用原有语言设置。
- 仅旧电脑工作区禁止外层页面垂直滚动；窗口内部保留原有滚动，并阻止到达边缘后的滚动串到外层。未修改图标坐标、图标顺序、窗口尺寸或原有隐藏规则。
- 正在发送剧情对白、播放 Intro、软件下载和第七至八章流程期间，暂停普通联系人的自动闲聊与待回复计时。保留聊天历史和待回复内容，不妨碍 GGbond 或？？？的剧情消息。

## 验证

- 原有章节自动化测试：452/452。
- 原有根项目测试：156/156；根项目构建通过。
- 浏览器回归：19 组通过，无页面脚本错误。
- 实际验证第一章中英文文案、旧答案、错误提交后保留选项、正确提交后刷新保存、「查看消息」按钮、顶部语言位置。
- 1280×720 下验证桌面滚轮、长文章双向滚动、文章边缘继续滚动和语言切换：桌面图标、页头、小眼睛、顶部栏、任务栏均保持原坐标。
- 验证第三章博客、VIETY 下载、第四至五章推进、EV 证物、0711 两份内部邮件、第五章六题、第六章双线与私人网站、第七章原倒计时衔接。
- 验证第八章十四份资料中英文、重要文件、信件完成前调查笔记为空、Tired 单播放器、两个 Bad Ending 返回和白底真结局。
- 数据逐项比较确认所有原文章、邮件、搜索字段及提示树操作、目标和章节条件保持；五份当前构建入口的脚本和样式 CSP 哈希有效。

详细机器结果见 [results.json](results.json)。

## 实际修改文件

游戏源文件（位于 `design-previews/xueli-21-chapter-01/`）：

- `chapter-app.js`、`chapter-data.js`：第一章五处文案、系统操作提示及上一条朱恩邮件英文修正。
- `chapter-model.js`：仅修改两条桌面调查方向提示的中英文字符串。
- `messenger-story.js`：已指定的导航消息及普通闲聊暂停适配。
- `chapter-seven-data.js`：小眼睛的 Files 导航句。
- `chapter-eight-copy.js`：文件和无敌搜索的操作句。
- `investigation-guide-data.js`、`investigation-guide-model.js`：固定提示和动态三级提示的软件、选项卡名称。
- `matthew-view.js`：英文继续下载按钮使用 Police terminal 的实际名称。
- `desktop-shell.js`、`desktop-shell.css`、`index.html`：顶部语言入口和外层滚动限制。

测试及批准文案记录：

- `0711-chat-guidance.test.mjs`、`chapter-five.test.mjs`、`chapter-six.test.mjs`：此前朱恩英文修正的全文校验归一化。
- `chapter-four-extra.test.mjs`、`chapter-seven.test.mjs`：只同步已批准的导航文字。
- `investigation-guide.test.mjs`、`workspace.test.mjs`：真实提示目标和选项卡名称、关键剧情暂停与保存恢复。
- `start-menu.browser.mjs`、`performance-regression.browser.mjs`、`chapter-eight.browser.mjs`：顶部语言按钮、笔记及滚动回归和已有章节流程。
- `handoff/chapter-01/photo-print-continuity.json`、`handoff/navigation-copy/`：批准差异及测试报告。

生成页面（位于 `design-previews/xueli-pc-playtest/`）：

- `index.html`、`notebook-v1.html`、`chapter-03.html`：同一份第一至八章完整试玩。
- `chapter7-to-8.html`、`chapter8.html`：现有独立检查入口重新构建。
- `chapter6-to-7.html`、`chapter7.html`、`chapter7-static.html`：只同步此前朱恩邮件的一个英文短语及对应 CSP 校验，保留历史检查版本的其余实现。

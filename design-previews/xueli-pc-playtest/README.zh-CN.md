# 雪梨镇两章PC试玩

第一章《约好的下午》与第二章《安妮 沃克》独立试玩。通过微信里的SNOWLEY-PC连接卡片访问GGbond家中的旧电脑；可以随时返回微信、重新连接并保留阅读位置。沿用PC微信、好友申请、旧电脑、本地文件、互联网搜索、摘录来源、音效、像素壁纸及原有三张文章图片。

入口：`notebook-v1.html`，`index.html` 为内容一致的入口。静态包自带代码、字体和已有图片，不依赖素材外链。旧试玩存档和正式游戏存档分别保存；已完成的第一章可以直接继续第二章。

第一章删去扫描收尾，恢复本地邮件。完成原有姓氏、名字、地点、目的核对后，从浏览器收藏夹“旧湖区”进入2007招聘新闻，再调查安妮。第二章可读六篇核心新闻和两篇可选新闻，笔记显示九题；前三题正式核对后可进入第三章“待续”终点，其他记录保留跨章回填。

[资料来源和加载边界](SOURCES.zh-CN.md) / [配图清单](CHAPTER-02-ART.zh-CN.md) / [修改与验收报告](CHAPTER-02-REPORT.zh-CN.md)

源文件在 `../xueli-21-chapter-01/`，构建：

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
node --test design-previews/xueli-21-chapter-01/*test.mjs
node design-previews/xueli-pc-playtest/chapter-two-browser.mjs
```

已有试玩存档继续保留；想体验新的远程连接开场，请使用确认后的“重开样本”。不会自动删除旧进度。

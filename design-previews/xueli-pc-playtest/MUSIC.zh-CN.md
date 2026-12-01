# 全局随机背景音乐

四首 SergeQuadrado 原始MP3已由用户上传并接入。仅按曲库路径重命名，保持原始音频字节；源文件、发布副本与上传文件的SHA-256一致。本版使用真实录音，不再处于待补文件状态。

## 音频放置

四个MP3已放在 `design-previews/xueli-21-chapter-01/audio/music/`：

- `tired.mp3` — Tired — SergeQuadrado，https://pixabay.com/music/modern-jazz-tired-239098/
- `loaded.mp3` — Loaded — SergeQuadrado，https://pixabay.com/music/traditional-jazz-loaded-312667/
- `hope.mp3` — Hope — SergeQuadrado，https://pixabay.com/music/traditional-jazz-hope-312668/
- `twilight-blur.mp3` — Twilight Blur — SergeQuadrado，https://pixabay.com/music/traditional-jazz-twilight-blur-312669/

运行 `node design-previews/xueli-21-chapter-01/build-playtest.mjs`。构建自动检测、复制原始 MP3 到发布目录同名路径，生成可用列表并重建两个试玩入口。`music-library.js` 集中维护曲名、作者、本地路径和来源，后续可继续增加条目。

## 播放规则

首次音乐播放固定为 Tired，在 Intro 第一行开始显现时尝试播放。浏览器拒绝自动播放时，会等待真实点击或按键后重试；不增加启动确认页或改变 Intro 文案和时长。跳过、Intro 结束、微信连接及文件/新闻切换复用同一个播放器，不重新设置音频来源或播放位置。

每首自然结束后随机等待100–190秒，再从实际提供的曲目中选择，排除上一首；Tired 始终保留在后续曲库中。初次 Tired 缺失时保持等待补文件，不用另一首替代首曲。默认全局音量25%，每次开始或恢复播放用约2.5秒柔和淡入。

全局开关和音量控制在 Intro 左下角、其余界面顶部显示。关闭时暂停歌曲和剩余间隔，开启后从原位置或剩余间隔继续；音量设置与音乐开关独立保存。音量为0只降低音量，关闭开关才暂停歌曲与倒计时。音乐状态不依赖窗口重绘，不因切到聊天或返回电脑而停止，也不在页面失去可见性时主动暂停。

音乐存档是独立的 `snowley-music:v1`，与调查及聊天分开。普通刷新会恢复保存的歌曲位置或剩余静默间隔，实际起播仍遵守浏览器自动播放限制。整页重新加载会重新建立媒体元素；同一游戏内切换继续使用原元素。确认重开样本保留全局音乐设置和当前音乐，Intro 重播不创建第二个播放器。

## 剧情接口

管理器全局实例为 `window.SnowleyMusic`：

```js
SnowleyMusic.pauseRandom();      // 暂停随机歌曲或等待计时，并记住位置
SnowleyMusic.playTrack('hope');  // 使用同一个播放器播放指定曲目，一次结束后等待后续指令
SnowleyMusic.resumeRandom();     // 恢复剧情暂停前的歌曲或剩余等待时间
SnowleyMusic.setEnabled(false); // 玩家音乐开关；剧情接口不会越过关闭偏好
SnowleyMusic.setVolume(0.25);    // 0–1，全局音乐音量
SnowleyMusic.getState();        // 当前曲目、状态、位置、剩余间隔等
```

可选曲目ID：`tired`、`loaded`、`hope`、`twilight-blur`。指定曲目不存在或没有提供文件时，`playTrack` 返回 false。剧情暂停、指定曲结束及恢复均不会修改调查、聊天或章节状态。点击、打字与微信消息音效沿用原实现和原有开关。

## 代码与验证

源目录新增 `global-music.js`、`music-library.js`、`music-files.js`、`music-controls.js`；只在 `chapter-app.js` 初始化一次。`opening-intro.js` 仅增加首行显现回调，文字和动画时序不变。构建加入本地音乐复制及媒体CSP规则。没有修改主分支或正式版音乐系统。

15项音乐逻辑测试、94项试玩单元与复用测试、156项正式工程测试及3项1440宽开场检查通过。浏览器同时验证现有Intro、重开、微信及逐步搜索流程。测试包含首曲、随机区间与不连播、Tired 再入池、淡入、暂停/恢复位置与计时、自动播放被拒绝、重复调用、剧情覆盖、存档及缺文件情况。本版还使用上传的真实MP3验证完整解码、浏览器实际播放、自然结束、首曲、曲间等待、暂停恢复、界面切换、单一播放器及四首音频时长。原作时长约为Tired 2:53、Loaded 2:33、Hope 2:40、Twilight Blur 2:48。临时静音文件仅保留为独立测试选项。

```sh
node --test design-previews/xueli-21-chapter-01/global-music.test.mjs
node design-previews/xueli-pc-playtest/music-browser.mjs
```

浏览器检查第二部分需要单独准备临时测试音频及构建，默认测试地址为3141，可用 `SNOWLEY_MUSIC_FIXTURE_URL` 设置。构建的可选 `--music-dir` 参数仅用于测试输入目录，不会把测试音频写入实际曲库或改动源目录可用列表。

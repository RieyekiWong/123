# 第五章起扩充背景音乐

三份上传MP3已原样放入 `design-previews/xueli-21-chapter-01/audio/music/`，并复制进完整试玩包的 `audio/music/`。没有重复注册歌曲或新建播放器。

| 文件 | 时长 | 来源原文件 |
| --- | --- | --- |
| dark-melancholic-atmosphere.mp3 | 120.74秒 | alengoa-dark-melancholic-atmosphere-483440.mp3 |
| atmospheric-mysterious-ambiance.mp3 | 114.60秒 | theojt-atmospheric-mysterious-ambiance-music-131952.mp3 |
| chill-synthwave-1.mp3 | 288.03秒 | foggysunrise-chill-synthwave-1-451092.mp3 |

原始字节、大小及SHA-256见源目录 `CHAPTER-FIVE-SOURCES.json`，`ffprobe` 已确认三份均为可解码音频。发布包副本须与源文件校验值一致。

第一至第四章仍仅随机选择 Tired、Loaded、Hope、Twilight Blur。第五章及以后扩充为七首。门槛依据实际已解锁章节，回看旧笔记不会撤回曲目。章节推进仅更新下一次随机选择，当前歌曲及剩余静默时间不重置。

继续使用原来的单一全局音频元素，100–190秒随机间隔、2.5秒淡入、默认25%音量、音乐开关及音量记忆。切换新闻、文件、微信及章节不打断音乐。网页隐藏或调用原管理器的 `setPaused(true)` 会冻结当前歌曲和间隔，恢复后继续，且不会覆盖玩家手动关闭设置。Hope 的 `pauseRandom`、`playTrack('hope')` 和 `resumeRandom` 剧情接口保留。

构建只注册实际存在的本地音频。单首加载或解码失败时，从本次随机池暂时排除该首，等待正常间隔后继续其他音乐，不反复请求失败文件，不创建另一个播放器；指定剧情音乐失败也不擅自恢复随机播放。

修改文件：`music-library.js`、`global-music.js`、`chapter-app.js`、`music-files.js`、`global-music.test.mjs`、三份源MP3及其构建副本、音乐目录说明和来源校验文件、`chapter-music-browser.mjs`、完整试玩三个相同HTML与版本清单。

实际验证：25项音乐管理器测试通过。源码与试玩包两条浏览器流程均使用真实上传音频，验证第四章排除、第五章及第六章三首均可选择并解码、旧四首保留、实时进章不重启、Hope 指定播放及恢复、100–190秒间隔、非连续重复、淡入、音量、静音暂停恢复、网页隐藏暂停恢复、单个音频元素、单首错误隔离及调查仍可操作。结果见 `CHAPTER-MUSIC-TEST-RESULTS.json`。

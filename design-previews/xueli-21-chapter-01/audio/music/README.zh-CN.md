# 爵士背景音乐文件

四首原始 MP3 已由用户提供并原样接入本目录，仅按播放器路径重命名。源文件与发布副本的SHA-256一致。

| 文件名 | 曲目 | 作者 | 原始页面 |
|---|---|---|---|
| `tired.mp3` | Tired | SergeQuadrado | https://pixabay.com/music/modern-jazz-tired-239098/ |
| `loaded.mp3` | Loaded | SergeQuadrado | https://pixabay.com/music/traditional-jazz-loaded-312667/ |
| `hope.mp3` | Hope | SergeQuadrado | https://pixabay.com/music/traditional-jazz-hope-312668/ |
| `twilight-blur.mp3` | Twilight Blur | SergeQuadrado | https://pixabay.com/music/traditional-jazz-twilight-blur-312669/ |

以后更新音频时，从仓库根目录执行：

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
```

构建会检测曲库中的全部 MP3，将实际存在的文件复制到 `design-previews/xueli-pc-playtest/audio/music/`，并自动更新 `music-files.js` 的可用列表。网页播放器从本地 MP3 加载；这四个 Pixabay 页面是来源记录。

曲库配置：`../../music-library.js`。以后增加音乐时，在曲库加入同结构的条目和对应本地文件，再构建即可。

## 第五章起加入的三首音乐

三份用户上传的原始MP3已放入本目录，仅按要求重命名，未转码、剪辑或替换。校验值见 `CHAPTER-FIVE-SOURCES.json`。

| 本地文件 | 用户上传原文件 | 随机播放范围 |
| --- | --- | --- |
| `dark-melancholic-atmosphere.mp3` | alengoa-dark-melancholic-atmosphere-483440.mp3 | 第五章及以后 |
| `atmospheric-mysterious-ambiance.mp3` | theojt-atmospheric-mysterious-ambiance-music-131952.mp3 | 第五章及以后 |
| `chill-synthwave-1.mp3` | foggysunrise-chill-synthwave-1-451092.mp3 | 第五章及以后 |

原四首继续保留。第五章门槛取已解锁的剧情章节，回看前章笔记不会移除已取得的曲库。章节推进只更新下一次随机选择，不打断当前歌曲或静默倒计时。所有歌曲继续使用100–190秒间隔、柔和淡入及现有音量、音乐开关。切换微信或程序不断歌，实际网页隐藏时暂停并保留位置与剩余间隔。Hope 的指定播放、剧情暂停与恢复随机接口不变。加载失败的单首会从本次播放池中暂时排除，等待正常间隔后继续其余歌曲，不另建播放器或反复请求失败文件。

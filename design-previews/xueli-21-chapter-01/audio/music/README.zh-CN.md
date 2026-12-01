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

构建会检测四个 MP3，将实际存在的文件复制到 `design-previews/xueli-pc-playtest/audio/music/`，并自动更新 `music-files.js` 的可用列表。网页播放器从本地 MP3 加载；这四个 Pixabay 页面是来源记录。

曲库配置：`../../music-library.js`。以后增加音乐时，在曲库加入同结构的条目和对应本地文件，再构建即可。

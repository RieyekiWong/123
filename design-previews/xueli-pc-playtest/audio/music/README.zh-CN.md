# 发布音频目录

本目录由构建流程接收本地 MP3。当前四首作者原始 MP3 尚未提供，音乐播放器保持安静。

请先将 `tired.mp3`、`loaded.mp3`、`hope.mp3`、`twilight-blur.mp3` 放入 `design-previews/xueli-21-chapter-01/audio/music/`，再从仓库根目录运行：

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
```

构建会复制音频至本目录，并把可用曲目纳入播放列表。作者均为 SergeQuadrado；对应来源与开发接口见 [音乐说明](../../MUSIC.zh-CN.md)。

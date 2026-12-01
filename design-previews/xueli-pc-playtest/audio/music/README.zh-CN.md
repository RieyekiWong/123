# 发布音频目录

本目录已包含用户提供的四首 SergeQuadrado 原始MP3，由构建从源目录原样复制。播放器可从本地文件加载全部四首。

以后替换音频时，将 `tired.mp3`、`loaded.mp3`、`hope.mp3`、`twilight-blur.mp3` 放入 `design-previews/xueli-21-chapter-01/audio/music/`，再从仓库根目录运行：

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
```

构建会复制音频至本目录，并把可用曲目纳入播放列表。作者均为 SergeQuadrado；对应来源与开发接口见 [音乐说明](../../MUSIC.zh-CN.md)。

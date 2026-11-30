<div align="center">
  <img src="assets/vidogo-brand-icon.png" alt="VidoGo Basic" width="144">
  <h1>VidoGo Basic</h1>
  <p>A Windows desktop app for discovering, downloading, and recording online video.</p>
  <p><strong>English</strong> · <a href="README.zh-CN.md">中文</a></p>
  <p>
    <img alt="Version" src="https://img.shields.io/badge/version-0.1.10-1688f0">
    <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20x64-0078d4">
    <img alt="License" src="https://img.shields.io/badge/license-MIT-22a06b">
  </p>
</div>

---

## Download

[Download VidoGo Basic 0.1.10 for Windows x64](https://github.com/Imoot-TT/VidoGo-Basic/releases/tag/basic-v0.1.10)

## Features

- Browse video sites inside the app.
- Detect regular video, HLS, and DASH media.
- Discover and download video, MP3, images, and subtitles.
- Choose from available quality and codec options.
- Download with reusable browser login sessions.
- Record clear, non-DRM HTML video.
- Manage downloads, history, and favorites locally.

## Run from Source

```powershell
npm install
python -m pip install -r requirements.txt
npm start
```

## Media organization

All assets from one source share one media-project folder:

```text
VidoGo Basic/YouTube/Title [media ID]/
├─ video/       Video quality variants
├─ audio/       Extracted MP3 files
├─ images/      One shared cover.* plus gallery images
├─ subtitles/   Language-specific subtitles
└─ metadata.json
```

Downloading the same source again reuses its project folder and existing cover.

## License

MIT

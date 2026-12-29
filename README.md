# TEN TO MIDNIGHT — 10 Seconds Runner

A 3D portrait runner built for **Slapjam #4** (theme: **"10 Seconds"**).
Every life lasts exactly **10.0 seconds**. Sprint down a clock-tower avenue,
grab time shards, pass the golden **Midnight Gate** before time rewinds —
then the loop restarts faster, in a new district, with your banked shards kept.

*Tiap nyawa tepat 10,0 detik. Lari menyusuri avenue menara jam, kumpulkan
time shard, lewati Gerbang Tengah Malam sebelum waktu putar balik — loop
berikutnya lebih cepat di distrik baru, shard tersimpan tetap milikmu.*

## Controls / Kontrol
- ◀ ▶ Swipe, tap screen sides, or ←/→ / A/D — switch lane / pindah jalur
- Swipe up, tap center, JUMP button, or Space/W/↑ — jump / lompat
- P pause · M mute · Q quality (Auto/Low/Med/Ultra) · ⛶ fullscreen

## Tech
Three.js WebGL (vendored `vendor/three.module.min.js`, MIT), procedural
canvas PBR textures, ACES tone mapping, soft shadows, instanced buildings/
lamps/shards, procedural 3-layer WebAudio (ambient + clockwork BGM + SFX).
Auto quality: phone Medium (30fps target), desktop Ultra (60fps), FPS-based
fallback to Low. Best score in localStorage (`save_version:1`).

Play test build: https://lalangweb3.github.io/ten-to-midnight/
`ten-to-midnight-itch.zip` is the itch-ready package (index.html top level).
Built with AI tools during the Slapjam #4 window (29–31 Dec 2026).

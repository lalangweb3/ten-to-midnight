# QA — TEN TO MIDNIGHT (29 Des 2026, headless Chromium SwiftShader via CDP)
Harness: qa.mjs + qa2.mjs (window.__QA__ debug hook; debug bar mati default,
hanya ?debug). Hasil mentah: qa-results.json, qa2-results.json.
- Console/runtime error: 0 (qa2: 1 log intervensi vibrate sebelum gestur —
  sudah di-guard, bukan error JS).
- Rewind: timer 10,0 → REWIND → loop 2 dan loop 3 terbukti (state polling).
- Gate: warp QA → gates=1, skor +300 (loop 1). Banking: unbanked 7 →
  banked 7 setelah rewind. Stumble: barrier tinggi sejalur → stumbles=1.
- Pause/resume: PASS. Lane switch + jump: PASS (px/py berubah).
- Metrik q-low worst-case terisi: 18.076 tris (≤30.000 ✓), 71 draw calls
  (≤120 ✓). Build: index.html ~58KB + three vendored 671KB.
- Overlap HUD: 0px di 360x800 / 800x360 / 1280x720; offscreen 0 setelah
  perbaikan CSS max-width 480 (btns sempat keluar di 360).
- Screenshot: screenshots/00-menu, 01-gameplay-portrait (720x1280),
  02-loop2, 03-side, 04-topdown, 05-mobile-800x360, 06-mobile-360x800,
  07-action-loop2.
- Catatan jujur: FPS headless SwiftShader ±21 (CPU render, bukan GPU HP);
  FPS/sentuh/audio HP asli BELUM terbukti — Kunci Manusia menunggu Yoga.

# ROADMAP — TEN TO MIDNIGHT (Slapjam #4, tema "10 Seconds")
- Jenis: Game Website HTML5 / Three.js WebGL. Portrait HP 720x1280, touch + keyboard.
- Jendela jam: 29 Des 2026 22:00 WIB – 31 Des 2026 22:00 WIB. AI diizinkan.
- Core loop: runner 3 jalur, tiap loop TEPAT 10,0 dtk → REWIND → loop lebih
  cepat + layout/distrik berubah; shard ter-bank persisten; gerbang midnight
  sebelum rewind = bonus; tabrak = stumble, shard loop berjalan hilang.
- Bedah tema: waktu = nyawa; jarum menara jam = timer diegetic; shard =
  detik yang diselamatkan; gerbang = tengah malam; distrik = jam-jam malam.
| Mekanik khas | Komponen | HUD | Banner |
|---|---|---|---|
| Loop 10 dtk + rewind | timer+rewind state | cincin jam + angka | ⟲ REWIND / PUTAR BALIK |
| Shard bank persisten | unbanked→banked | ◆ n banked N | BANKED · TERSIMPAN |
| Gerbang midnight | gate spawn 8,1 dtk | — | ✦ MIDNIGHT GATE +N |
| Eskalasi distrik | palette+speed+density | LOOP n · DISTRIK | LOOP n — NAMA |
| Near miss slow-mo | pass detection | floater | NEAR MISS +25 · NYARIS! |
- Tahap (dikompresi 48 jam, plan disetujui Yoga): 1 konsep ✓ 2 kontrol ✓
  3 sistem ✓ 4 visual/audio ✓ 5 QA/polish (berjalan) 6 zip siap, submit
  HANYA izin eksplisit Yoga.
- Budget q-low: tris ≤30k, draw ≤120, build <20MB. Hasil QA: QA.md.

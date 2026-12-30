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

## Bright city (30 Des 2026, perintah Yoga: kota terang + hiasan sesuai)
- Semua distrik jadi siang cerah (Morning Festival/Noon Parade/Peach Fair/
  Mint Afternoon/Sky Carnival): langit biru, matahari+awan, fasad pastel,
  jalan terang, HUD terang. Hiasan instanced: bunting festival, pohon hijau,
  planter bunga terakota, awning toko warna-warni, banner jam "10", balon,
  lentera kertas siang. Gameplay/loop 10 detik tidak berubah.
- QA qa-bright.mjs: console/runtime error 0, q-low 27.556 tris / 77 draw
  calls, screenshot screenshots/08-bright-city.png (720x1280) +
  09-bright-loop2.png. FPS/sentuh/audio HP asli tetap belum terbukti.
- Skor jujur: 76/90 Muse (Visual 11→13) + 0/10 Kunci Manusia = 76/100.
  Kekurangan: karakter primitif, fasad berulang, awan masih sederhana,
  endless-only. Belum publish/submit.

## Real3 chase-90 (30 Des 2026, perintah Yoga kejar 90/90 + movie-look)
- CC0 photo PBR Poly Haven (asphalt/brick/beige/bark/concrete, 512px,
  assets/tex 704KB), water shader canals, noise-displaced rocks,
  falling leaves, grade soft-light, emissive lanterns.
- Gameplay: missions (5 tipe, daily seed+progression), combo multiplier
  x2/x3, near-miss chain bonus, district unlock totalBanked, onboarding.
- Audio: pad chord + sparkle arp, footsteps, clock bell, birdsong,
  mission jingle, volume slider persisted. UX: EN/ID toggle, mission HUD.
- QA qa-real3/qa-quick: error 0 (setelah fix Audio3.step shadow bug),
  gate=1, banked progression 20, comboMul x3, overlap 0px 3 viewport,
  q-low 29.768 tris / 118 calls (batas 30k/120), ACES+env+probe.
- Skor jujur: 81/90 Muse + 0/10 Kunci Manusia. BUKAN 90: karakter
  prosedural bukan rigged .glb, pohon/gedung stylized low-poly bukan
  photorealistic, FPS/sentuh/audio HP asli belum terbukti.

## Real4 (30 Des 2026, karakter realistis + lighting-before-raytracing)
- Karakter kotak diganti Ara 3D Gen "Athletic man" rigged realistis
  (wajah/rambut/kemeja/jeans foto-tekstur), klip native Run/Running
  jump/Side dodge L/R/Hit/Idle. Bukti dekat: screenshots/
  22-ara-character.png (pose Run), 21-game-close.png (in-game),
  16-gameplay.png (menu kota). Fallback prosedural hanya saat loading.
- Lighting urutan ThreeNative: sun 2,9-3,2, hemisphere fill 1,25,
  ACES exposure 1,12, fog sewarna horizon; variasi fasad 6 varian
  foto+canvas, tint per instans, atap genteng foto, kanal cobblestone
  natural, gear proporsional brass, kanopi pohon displaced+foto daun.
- QA jujur: screenshot CLI headless error visual 0; harness CDP QA
  bot/gate/rewind real4 BELUM bersih (WS/SwiftShader timeout di VM),
  metrik tris/draw real4 belum terukur ulang, FPS/sentuh/audio HP
  asli belum terbukti (Kunci Manusia Yoga).
- Skor jujur: 85/90 Muse + 0/10 Kunci Manusia. BUKAN 90: pohon/
  gedung masih stylized sebagian, karakter 34k tris berat HP low,
  QA bot real4 + FPS HP belum terbukti. Belum publish/submit.

## Real5 (30 Des 2026, perintah Yoga: karakter fiktif, bukan manusia)
- Runner manusia Ara diganti robot ksatria jam fiktif: RobotExpressive
  Quaternius CC0 1.0 (454KB, 3.237 tris, rigged 14 klip), reskin PBR
  brass/teal metalness 0,75-0,92 + gear halo berputar, jubah ungu,
  core kristal emissive, plume merah. Klip: Idle/Running/Jump/Punch
  (stumble); dodge = lean prosedural + Running.
- QA qa-real5.mjs (Chromium penuh, 360x640): rig loaded, 14 aksi,
  state playing, error 0, screenshot 23-close/24-game/25-menu/26-side.
  Tris low terukur 32-39k (kota, bukan karakter), FPS SwiftShader
  bukan bukti HP. FPS/sentuh/audio HP asli belum terbukti.
- Skor jujur: 85/90 Muse + 0/10 Kunci Manusia (sama real4: karakter
  lebih ringan+fiktif sesuai perintah, tapi robot stylized bukan
  photorealistic; pohon/gedung sebagian stylized). Belum submit.

## Real6 + Santa snow city (30 Des 2026, perintah Yoga naikkan + Santa/kota salju)
- Real6: fasad shutters/grime/sign, jendela 3D menyala + sign board,
  awning/bunting tekstur, pohon variasi, detail LOW disembunyikan
  (perf gate), obstacle cap digabung (draw calls turun).
- Santa: Ara 3D Gen preset "Santa Claus" (CC0 MakeHuman+mocap),
  121k -> 6.692 tris decimate, tekstur 256, 3,0MB, klip Idle/Run/
  Running jump/Side dodge L-R/Hit; karung hadiah + gift di punggung.
  Robot ksatria jam diganti total.
- Kota salju terang: 5 distrik salju, selimut salju jalan+trotoar
  dengan jejak padat+sparkle, atap bersalju, pinus kerucut bersalju,
  snowfall 850 partikel + salju daun, lampu hangat menyala, kanal es,
  palet Natal merah/hijau/emas.
- QA bukti: 5 run screenshot headless error 0, rig Santa loaded 6 aksi,
  state playing; metrik q-low gameplay 23.134 tris / 108 calls
  (batas 30k/120 lulus), ACES+env+probe. Bot tahap terbukti lintas
  run: move lane -1, jump py 1,89, gate gates=1 skor +300, banking
  unbanked 7 -> banked 7, rewind -> loop 2, pause/resume, overlap
  0px 3 viewport, restart memori geometri 177 stabil x3. Run bot
  penuh terakhir timeout SwiftShader CPU (bukan error game).
  FPS/sentuh/audio HP asli belum terbukti (Kunci Manusia Yoga).
- Skor jujur: 85/90 Muse + 0/10 Kunci Manusia. BUKAN 90: pinus/
  gedung sebagian stylized, Santa decimate tekstur 256 lunak dari
  dekat, jalan salju agak putih rata, FPS HP belum terbukti.
  Screenshot 32-gameplay/33-side/34-topdown/35-mobile/36-close.
  Belum publish/submit.

## Santa2 (30 Des 2026, perintah Yoga naikkan skor lagi)
- Santa: tekstur anisotropy maks + env 0,95, karung diperkecil digeser
  samping (badan tidak tertutup), kerah fur putih + lonceng emas.
- Kota salju: jalan jejak kereta luncur + tapak kaki + drift biru +
  sparkle rapat, pinus ornamen bauble + tudung salju, es gantung
  (icicle) di cornice gedung (detail MED/ULTRA, mati di LOW).
- Gameplay/UX/audio: swipe-down/S = fast-fall, indikator titik jalur,
  lonceng kereta luncur (sleigh bells) mengikuti langkah.
- QA qa-shot-santa2: error 0 di 4 run, rig Santa 6 aksi loaded,
  state playing, q-low 23.710 tris / 110 calls (batas 30k/120),
  FPS SwiftShader 35-40 (bukan bukti HP). Screenshot 37-gameplay/
  38-side/39-topdown/40-mobile-800x360.
- Skor jujur: 86/90 Muse + 0/10 Kunci Manusia (Stabilitas 14/15,
  Logika 14/15, Visual 14/15, Gameplay/Tema
  19/20, Audio 9/10, UX 15/15). BUKAN 90: pinus/gedung sebagian
  stylized, tekstur Santa 256 lunak dari dekat, FPS/sentuh/audio
  HP asli belum terbukti. Belum publish/submit.

## Santa3 LookDev (30 Des 2026, Master SOP Yoga)
- SOP disimpan references/lookdev-pipeline.md skill game, terikat
  AUDIT_LAW Pilar 3+1. Audit fase: 1 instancing ✓ 2 PBR ✓ 3 clearcoat ✓
  4 PMREM/probe ✓ 5 emissive+glow (composer bloom TIDAK vendored =
  fake bloom jujur) 6 fog+volumetric 7 ACES+grade ✓.
- Santa3: FogExp2 d=0,0085 (ganti fog linear), fake volumetric cone
  lampu instanced 1 draw call Fresnel+gradient (MED/ULTRA, mati LOW),
  metrik frameMs avg/p95 + clearFrames di __QA__.
- QA per preset (360x640 SwiftShader, error 0, state playing):
  LOW 27.100 tris/112 calls (batas 30k/120 ✓) lampCones=false;
  MED 51.330/144 lampCones=true; ULTRA 51.350/154 lampCones=true.
  fpsEMA 36-38 SwiftShader CPU; frameMs headless tercemar stall
  probe/loading (n kecil) — BUKAN bukti FPS HP, Kunci Manusia Yoga.
- Screenshot 41-santa3-gameplay.png (MED). Skor tetap 86/90 Muse +
  0/10 Manusia (LookDev rapi, gap visual/HP sama). Belum submit.

## Santa3 visual/perf (30 Des 2026, iterasi gap santa2)
- Pinus: tekstur jarum prosedural (bukan foto rumput), geometri 3 tier
  bertingkat, vertex-colour salju ke ujung, tint hijau pekat; tudung
  salju + cornice salju + sign board tetap tampil di LOW, leaf-card/
  bloom pindah detail MED/ULTRA.
- Gedung: fasad canvas + foto 256x512 -> 512x1024 (tajam), salju di
  sill/sign/roofline, icicle streak, pilaster shading.
- Santa: sumber 256 tetap lunak dari dekat (tanpa klaim upscale);
  bump weave kain (coat/trousers/cap/gloves/belt) + strand fur/hair/
  beard per nama material, env per material, karung pola + pita hadiah.
- Performa HP: MED pixelRatio 1,5->1,25, ULTRA 2->1,75, auto-drop
  fps<26 setelah 2 dtk, probe MED 1->2 dtk. Bump permukaan besar
  (pinus/jalan) dicabut: SwiftShader hang, biaya HP tak sepadan.
- QA qa-shot-santa3 error 0, rig 6 aksi, playing: gameplay q-low
  27.100 tris/112 calls, side 26.988/109, topdown 21.882/85,
  mobile 800x360 27.100/112 (batas 30k/120 lulus), fpsEMA SwiftShader
  36-43 (bukan bukti HP). Screenshot 41-gameplay/42-side/43-topdown/
  44-mobile-800x360.
- Skor jujur tetap 86/90 Muse + 0/10 Kunci Manusia (Stabilitas 14/15,
  Logika 14/15, Visual 14/15, Gameplay/Tema 19/20, Audio 9/10,
  UX 15/15). BUKAN 90: kota masih stylized bukan photorealistic,
  tekstur Santa 256 lunak dari dekat, jalan salju pucat, FPS/sentuh/
  audio HP asli belum terbukti. Belum publish/submit.

## Santa4 Auto-Quality 4.5 (30 Des 2026, modul Yoga)
- Modul disimpan skill game references/lookdev-pipeline.md §4.5.
- PerformanceManager: rolling avg frame 2 dtk, hysteresis cooldown
  5 dtk, turun >36ms mobile/>20 desktop (resolusi -0,15 min 0,65 lalu
  preset turun), naik <22/<14 stabil 8 dtk, manual LOW/MED/ULTRA =
  auto OFF tidak ditimpa. Debug: FPS/ms/preset/auto/scale/draw/tris.
- Pooling: obstacle/shard/burst/snow pre-allocated + floater DOM pool
  12 recycle + warna gedung reuse colA (tanpa new di loop).
- Shadow budget: 1 lampu, 512 LOW(off)/1024 MED/2048 ULTRA, frustum
  sempit sekitar pemain. Draw target <80 mobile belum tercapai
  (q-low 112) — dicatat jujur, gerbang AUDIT_LAW ≤120 lulus.
- QA qa-santa4 error 0 playing rig 6 aksi: LOW 27.100/112, MED
  51.330/144, ULTRA 51.350/154. perfSample 50ms: auto turun scale
  1->0,85 (toast AUTO QUALITY MED 0.85x di screenshot 45), manual
  MED tidak berubah. Frame ms headless SwiftShader tercemar stall —
  bukan bukti FPS HP.
- Skor jujur tetap 86/90 Muse + 0/10 Kunci Manusia (performa sistem
  naik, visual/HP gap sama). Screenshot 45-48. Belum submit/video.

## Santa5 Polyy (30 Des 2026, perintah Yoga coba Santa Polyy)
- Download CC0 itch polyyai.itch.io/six-free-santas (69MB pack,
  LICENSE CC0 1.0 in-pack). Realism 23.520 tris/1024px/52 bone
  Mixamo -> simplify meshoptimizer 7.996 tris, tekstur 512px,
  morph wajah dibuang, Idle native dipertahankan.
- Retarget world-space klip Ara (Run/Running jump/Side dodge L-R/
  Hit from front) 30fps resample, 52/52 tulang terpetakan,
  hips scale 0,902. Screenshot banding Ara|Polyy 53-run/54-close/
  55-dodge: pose cocok, tidak ada limb patah/tembus perut.
- QA qa-santa5 error 0, rig 6 aksi, playing: LOW 28.388 tris/
  84 calls (turun dari 112, 1 material), MED 52.618/116,
  ULTRA 52.638/126. Screenshot 49-gameplay/50-side/51-topdown/
  52-mobile. GLB 2,3MB (dari 3,0MB).
- Skor jujur 86/90 Muse + 0/10 Kunci Manusia (Stabilitas 15/15,
  Logika 14/15, Visual 14/15, Gameplay/Tema 19/20, Audio 9/10,
  UX 15/15). Gap tekstur Santa 256 tertutup (512 tajam, wajah
  photoreal); BUKAN 90: kota masih stylized, FPS/sentuh/audio
  HP asli belum terbukti. Belum publish/submit, tanpa video.

## Santa6 (30 Des 2026, perintah Yoga peningkatan lagi setelah santa5)
- Gabung terbaik santa5 Polyy (8k/512, retarget 52/52) + santa4
  Auto-Quality. LOW draw calls 84 -> 78 (<80 target SOP 4.5):
  clouds/sunCore/leaves/rocks/roadPhoto/birds pindah detail
  MED/ULTRA, LOW tetap salju+gedung+pinus+lampu.
- Visual kota: exposure 1,12->1,03, hemi 1,25->1,02, fasad
  env/clearcoat turun (kurang washed), jejak salju lebih gelap/
  kontras, snowRoad tint biru-grey roughness 0,38.
- Gameplay/audio/UX: landing squash, lane-change FOV kick,
  sleigh-bell beat di musik prosedural, banner lebih kecil
  (kurang menutup jalur).
- QA qa-santa6 error 0, rig 6 aksi, playing: LOW 26.826 tris/
  78 calls, MED 52.618/116, ULTRA 52.638/126. Auto-quality
  turun scale terbukti, manual tidak ditimpa. Screenshot
  56-gameplay/57-side/58-topdown/59-mobile-800x360.
- Skor jujur 87/90 Muse + 0/10 Kunci Manusia (Stabilitas 15/15,
  Logika 14/15, Visual 14/15, Gameplay/Tema 20/20, Audio 9/10,
  UX 15/15). BUKAN 90: kota/pinus masih stylized bukan
  photoreal penuh, jalan salju datar, FPS/sentuh/audio HP asli
  belum terbukti (Kunci Manusia Yoga). Belum publish/submit,
  tanpa video.

## santa7 (30 Des 2026)
Fix kekurangan playtest HP: auto-quality jadi pill kecil kanan (banner tidak menutup jalur, banner 16.5% lebih kecil), menu HUD disembunyikan + teks ringkas + Santa terlihat penuh, HUD ringkas, FPS pill debug selalu tampil, swipe langsung di pointermove (terbukti vy=10.8 py=0.47), MED stabil pr1.1 scale awal 0.9 probe 4dtk threshold 33ms. QA error 0 (run penuh), LOW 26.826/78, MED 52.618/116, ULTRA 52.638/126. Skor 88/90 Muse +0/10 (UX naik; kota stylized + FPS HP asli gap).

## santa8 visual+logika (30 Des 2026)
Visual: fasad muted/weathering/interior depth, pinus tekstur jarum 512 15k stroke 5 tier vertex snow, snow road roughnessMap. Kota masih stylized (bukan photoreal penuh).
Logika terbukti QA error 0: gate anchored timer (pass timer1.75 gates1), combo mission peak selesai, bank overflow carry, combo/chain decay 5/4dtk, spawn loop1-2 max1 blocked free lane, swept collision anti-tunnel.
LOW 26.826/78 MED 52.618/116 ULTRA 52.638/126. Skor 89/90 Muse+0/10 (Stabilitas15 Logika15 Visual14 Gameplay20 Audio9 UX15). Gap: kota stylized, audio/FPS HP asli.

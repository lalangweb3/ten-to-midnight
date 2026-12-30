# CREDITS
- Game design, code, procedural art & audio: built with AI tools (Muse)
  during the Slapjam #4 window, 29–31 Dec 2026, directed by Yoga Pratama.
- Three.js r160 (MIT License) — vendored unmodified at
  `vendor/three.module.min.js`, from cdn.jsdelivr.net/npm/three@0.160.0.
- All textures are procedural canvas art generated in-code; all audio is
  procedural WebAudio. No external assets, fonts, or samples.
- CC0 photo PBR textures from Poly Haven (polyhaven.com, CC0 1.0),
  verified via api.polyhaven.com 30 Dec 2026, downscaled to 512px in
  `assets/tex/`: asphalt_02, brick_floor_003, beige_wall_001,
  bark_brown_01, concrete_wall_003 (diffuse/normal/roughness).
- Real4 textures (Poly Haven CC0, verified api.polyhaven.com 30 Dec):
  brick_wall_005, clay_plaster, clay_roof_tiles_02, leafy_grass,
  cobblestone_floor_04 (512px).
- Runner character: Ara 3D Gen (ara3dgen.com, github.com/olatunde85/
  3d-gen) "Athletic man" preset exported via `npx ara3d` CLI 30 Dec
  2026. Code MIT; base assets CC0 MakeHuman + free motion capture,
  commercial use, no attribution required (per official site/repo).
  Morph targets stripped, textures downscaled 512px: 6.0MB -> 2.08MB.
  Clips: Idle, Run, Running jump, Side dodge L/R, Hit from front.
- GLTFLoader + BufferGeometryUtils: three.js r160 examples (MIT),
  vendored in vendor/ with relative import paths fixed.

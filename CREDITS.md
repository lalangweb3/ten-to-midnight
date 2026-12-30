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
- Runner character (real5): fictional clockwork-knight robot based on
  RobotExpressive by Tomas Laulhe (Quaternius), CC0 1.0, via three.js
  examples (github.com/mrdoob/three.js/examples/models/gltf/
  RobotExpressive), verified 30 Dec 2026. Reskinned in-code brass/teal
  PBR + gear halo/cape/glowing core. Clips: Idle, Running, Jump,
  Punch (stumble), plus 10 unused. 454KB, 3,237 tris.
- GLTFLoader + BufferGeometryUtils: three.js r160 examples (MIT),
  vendored in vendor/ with relative import paths fixed.
- Santa runner (santa1): Ara 3D Gen preset "Santa Claus", CC0
  MakeHuman base + free mocap, commercial export without attribution
  (ara3dgen.com, verified 30 Dec 2026), decimated in-house to
  6,692 tris / 256px textures, assets/runner-santa.glb.
- Santa runner (santa5, current): Polyy.AI "Six Free Santas" Realism
  style, CC0 1.0 (polyyai.itch.io/six-free-santas, license verified
  in-pack 30 Dec 2026), decimated in-house 23,520 -> 7,996 tris,
  textures 1024 -> 512px, facial morphs stripped. Idle native;
  Run/Jump/Dodge/Hit clips retargeted in-house from the Ara CC0
  mocap above (world-space, 52/52 Mixamo bones).

/**
 * Desert Run Multi-Biome Environment Module (Low-Poly, Zero Shadow-Map Overhead)
 * Provides 6 genuinely distinct 3D locations with unique landmarks, flora/structures,
 * lighting mood, fog, sky gradient, clouds, and ambient particle tint:
 *   1. desert          — Пустыня
 *   2. abandoned_city  — Заброшенный город
 *   3. military_base   — Военная база
 *   4. infected_forest — Заражённый лес
 *   5. frozen_zone     — Замёрзшая зона
 *   6. industrial_zone — Промышленная зона
 */
(function (global) {
  const BIOMES = {
    desert: {
      id: "desert",
      name: "Пустыня",
      skyTop: 0x2f79b5,
      skyMid: 0x9fc2d4,
      skyHorizon: 0xf1cf9d,
      fogColor: 0xe9c89b,
      fogNear: 72,
      fogFar: 240,
      sunColor: 0xfff1d6,
      sunIntensity: 1.55,
      hemiSky: 0xd9ebff,
      hemiGround: 0xc99c62,
      hemiIntensity: 0.94,
      rimColor: 0xffcf88,
      rimIntensity: 0.45,
      sunDiskColor: 0xfff2c7,
      cloudColor: 0xfff5e4,
      groundBase: "#D8B077",
      groundLight: "rgba(255,232,188,0.24)",
      groundDark: "rgba(150,104,54,0.22)",
      asphaltBase: "#3D4247",
      shoulderOuter: "#C7A370",
      shoulderInner: "#8D7452",
      curbColor: 0xb79a72,
      edgeLine: "#E8AA3C",
      distantColor: 0xc99c68,
      particleColor: 0xf3d5a5,
      particleMode: "drift",
      zombieTint: null,
      accentTint: null,
    },
    abandoned_city: {
      id: "abandoned_city",
      name: "Заброшенный город",
      skyTop: 0x3b4858,
      skyMid: 0x7c8691,
      skyHorizon: 0xc4b099,
      fogColor: 0x9b958e,
      fogNear: 58,
      fogFar: 205,
      sunColor: 0xffdfb0,
      sunIntensity: 1.28,
      hemiSky: 0xbac7d4,
      hemiGround: 0x5d5852,
      hemiIntensity: 0.88,
      rimColor: 0x99b2cc,
      rimIntensity: 0.42,
      sunDiskColor: 0xffdfab,
      cloudColor: 0xc7c3bd,
      groundBase: "#6B6B68",
      groundLight: "rgba(160,162,158,0.2)",
      groundDark: "rgba(56,54,52,0.28)",
      asphaltBase: "#30343A",
      shoulderOuter: "#73706B",
      shoulderInner: "#4D4E4F",
      curbColor: 0x868582,
      edgeLine: "#D99C3B",
      distantColor: 0x5e6268,
      particleColor: 0xd0cbc2,
      particleMode: "drift",
      zombieTint: 0x7d8c74,
      accentTint: 0x48525d,
    },
    military_base: {
      id: "military_base",
      name: "Военная база",
      skyTop: 0x264b6e,
      skyMid: 0x6f8ea3,
      skyHorizon: 0xd6c7a8,
      fogColor: 0xb8b29d,
      fogNear: 68,
      fogFar: 230,
      sunColor: 0xfff0cc,
      sunIntensity: 1.48,
      hemiSky: 0xc7dff2,
      hemiGround: 0x78735b,
      hemiIntensity: 0.92,
      rimColor: 0x8bb0c7,
      rimIntensity: 0.44,
      sunDiskColor: 0xfff2c2,
      cloudColor: 0xe6e8e3,
      groundBase: "#7B7D68",
      groundLight: "rgba(195,196,170,0.22)",
      groundDark: "rgba(80,82,66,0.24)",
      asphaltBase: "#373C42",
      shoulderOuter: "#8C8A78",
      shoulderInner: "#5F6156",
      curbColor: 0x999582,
      edgeLine: "#F2C144",
      distantColor: 0x6e7366,
      particleColor: 0xddd4b4,
      particleMode: "drift",
      zombieTint: 0x6c8058,
      accentTint: 0x3b4d38,
    },
    infected_forest: {
      id: "infected_forest",
      name: "Заражённый лес",
      skyTop: 0x1d382c,
      skyMid: 0x41684c,
      skyHorizon: 0x89ab72,
      fogColor: 0x5c7d56,
      fogNear: 46,
      fogFar: 170,
      sunColor: 0xcff59b,
      sunIntensity: 1.15,
      hemiSky: 0x90c48d,
      hemiGround: 0x2c3b28,
      hemiIntensity: 0.85,
      rimColor: 0x84cc16,
      rimIntensity: 0.55,
      sunDiskColor: 0xd9f99d,
      cloudColor: 0x9bb58c,
      groundBase: "#3B4A31",
      groundLight: "rgba(122,163,82,0.22)",
      groundDark: "rgba(32,46,28,0.28)",
      asphaltBase: "#2D332E",
      shoulderOuter: "#49593B",
      shoulderInner: "#374231",
      curbColor: 0x5e6b52,
      edgeLine: "#84CC16",
      distantColor: 0x31452d,
      particleColor: 0xa3e635,
      particleMode: "float",
      zombieTint: 0x6ea832,
      accentTint: 0x3f2c4d,
    },
    frozen_zone: {
      id: "frozen_zone",
      name: "Замёрзшая зона",
      skyTop: 0x1f4c7a,
      skyMid: 0x7db3d8,
      skyHorizon: 0xdceefa,
      fogColor: 0xc8e0f0,
      fogNear: 56,
      fogFar: 215,
      sunColor: 0xeef7ff,
      sunIntensity: 1.45,
      hemiSky: 0xdbf0ff,
      hemiGround: 0x8ba7bd,
      hemiIntensity: 1.0,
      rimColor: 0x7dd3fc,
      rimIntensity: 0.62,
      sunDiskColor: 0xf0f9ff,
      cloudColor: 0xf2f8fc,
      groundBase: "#DDEBF4",
      groundLight: "rgba(255,255,255,0.34)",
      groundDark: "rgba(130,164,192,0.24)",
      asphaltBase: "#42515E",
      shoulderOuter: "#CEE2EE",
      shoulderInner: "#8AA5B8",
      curbColor: 0xb9d4e5,
      edgeLine: "#38BDF8",
      distantColor: 0x9fc0d8,
      particleColor: 0xffffff,
      particleMode: "snow",
      zombieTint: 0x6fa8cc,
      accentTint: 0x325878,
    },
    industrial_zone: {
      id: "industrial_zone",
      name: "Промышленная зона",
      skyTop: 0x2d2c36,
      skyMid: 0x69594c,
      skyHorizon: 0xc48b56,
      fogColor: 0x8f6f52,
      fogNear: 52,
      fogFar: 195,
      sunColor: 0xffb870,
      sunIntensity: 1.38,
      hemiSky: 0xd1b194,
      hemiGround: 0x4b4038,
      hemiIntensity: 0.86,
      rimColor: 0xf97316,
      rimIntensity: 0.56,
      sunDiskColor: 0xffcc80,
      cloudColor: 0x8f837a,
      groundBase: "#5A524B",
      groundLight: "rgba(148,128,108,0.2)",
      groundDark: "rgba(44,38,34,0.3)",
      asphaltBase: "#2C2E32",
      shoulderOuter: "#6D5E4F",
      shoulderInner: "#45403B",
      curbColor: 0x736c63,
      edgeLine: "#F97316",
      distantColor: 0x52453b,
      particleColor: 0xfdba74,
      particleMode: "ash",
      zombieTint: 0x8c7054,
      accentTint: 0x57412c,
    },
  };

  function getBiomeConfig(id) {
    return BIOMES[id] || BIOMES.desert;
  }

  function makeRand(seedInit) {
    let seed = seedInit;
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  function createSharedResources() {
    const geos = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(1, 1, 1, 6),
      cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
      cone: new THREE.ConeGeometry(1, 1, 6),
      cone5: new THREE.ConeGeometry(1, 1, 5),
      sphere: new THREE.SphereGeometry(1, 6, 5),
      rock: new THREE.DodecahedronGeometry(0.65, 0),
      bush: new THREE.DodecahedronGeometry(0.55, 0),
      crystal: new THREE.OctahedronGeometry(0.7, 0),
      shadowRect: new THREE.PlaneGeometry(1, 1),
      shadowDisc: new THREE.CircleGeometry(1, 8),
    };
    geos.shadowRect.rotateX(-Math.PI / 2);
    geos.shadowDisc.rotateX(-Math.PI / 2);

    const mats = {
      rustRed: new THREE.MeshStandardMaterial({ color: 0x9b4d3a, roughness: 0.9, metalness: 0.2 }),
      rustBlue: new THREE.MeshStandardMaterial({ color: 0x526b7a, roughness: 0.88, metalness: 0.18 }),
      rustTan: new THREE.MeshStandardMaterial({ color: 0xb38e62, roughness: 0.92, metalness: 0.15 }),
      taxiYellow: new THREE.MeshStandardMaterial({ color: 0xc99c2c, roughness: 0.84, metalness: 0.18 }),
      armyGreen: new THREE.MeshStandardMaterial({ color: 0x4d5c3e, roughness: 0.86, metalness: 0.15 }),
      armyDark: new THREE.MeshStandardMaterial({ color: 0x35402c, roughness: 0.88, metalness: 0.18 }),
      canopy: new THREE.MeshStandardMaterial({ color: 0x7c7154, roughness: 0.95 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x26353d, roughness: 0.35, metalness: 0.6 }),
      tire: new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.94 }),
      concrete: new THREE.MeshStandardMaterial({ color: 0x9e8c75, roughness: 0.96 }),
      concreteDark: new THREE.MeshStandardMaterial({ color: 0x6e604e, roughness: 0.96 }),
      cityWall: new THREE.MeshStandardMaterial({ color: 0x7f8285, roughness: 0.94 }),
      cityWallDark: new THREE.MeshStandardMaterial({ color: 0x54585c, roughness: 0.96 }),
      steel: new THREE.MeshStandardMaterial({ color: 0x5c6773, roughness: 0.55, metalness: 0.55 }),
      steelDark: new THREE.MeshStandardMaterial({ color: 0x343a40, roughness: 0.65, metalness: 0.5 }),
      hazardYellow: new THREE.MeshStandardMaterial({ color: 0xe5a425, roughness: 0.65, metalness: 0.18 }),
      hazardOrange: new THREE.MeshStandardMaterial({ color: 0xd95f1e, roughness: 0.68, metalness: 0.18 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x6b4f34, roughness: 0.94 }),
      cactus: new THREE.MeshStandardMaterial({ color: 0x3b7a44, roughness: 0.88 }),
      cactusDark: new THREE.MeshStandardMaterial({ color: 0x2f6336, roughness: 0.9 }),
      bush: new THREE.MeshStandardMaterial({ color: 0x5c6e3b, roughness: 0.96 }),
      rock: new THREE.MeshStandardMaterial({ color: 0xa87c52, roughness: 0.96 }),
      bark: new THREE.MeshStandardMaterial({ color: 0x3d3026, roughness: 0.96 }),
      toxicLeaf: new THREE.MeshStandardMaterial({ color: 0x456b32, roughness: 0.9 }),
      toxicGlow: new THREE.MeshBasicMaterial({ color: 0x84cc16 }),
      toxicPool: new THREE.MeshBasicMaterial({ color: 0x65a30d, transparent: true, opacity: 0.58, depthWrite: false }),
      snow: new THREE.MeshStandardMaterial({ color: 0xeef6fc, roughness: 0.92 }),
      ice: new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.86 }),
      iceDark: new THREE.MeshStandardMaterial({ color: 0x3b82a6, roughness: 0.3, metalness: 0.25 }),
      snowPine: new THREE.MeshStandardMaterial({ color: 0x2e5854, roughness: 0.9 }),
      brick: new THREE.MeshStandardMaterial({ color: 0x7d4c3b, roughness: 0.92 }),
      smoke: new THREE.MeshBasicMaterial({ color: 0x555250, transparent: true, opacity: 0.45, depthWrite: false }),
      lampGlow: new THREE.MeshBasicMaterial({ color: 0xfde68a }),
      shadow: new THREE.MeshBasicMaterial({ color: 0x241d15, transparent: true, opacity: 0.28, depthWrite: false }),
    };

    return { geos, mats };
  }

  let sharedCache = null;
  function getShared() {
    if (!sharedCache) sharedCache = createSharedResources();
    return sharedCache;
  }

  function clearGroup(g) {
    while (g.children.length > 0) {
      g.remove(g.children[0]);
    }
  }

  function populateEnvironment(parentGroup, totalRoadWidth, locationId) {
    clearGroup(parentGroup);
    const { geos, mats } = getShared();
    const SAFE_MIN_X = totalRoadWidth / 2 + 3.2;
    const biomeId = BIOMES[locationId] ? locationId : "desert";

    function addBox(g, mat, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0) {
      const m = new THREE.Mesh(geos.box, mat);
      m.scale.set(sx, sy, sz);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      g.add(m);
      return m;
    }

    function addWheel(g, x, y, z, r, w) {
      const m = new THREE.Mesh(geos.cyl, mats.tire);
      m.scale.set(r, w, r);
      m.rotation.z = Math.PI / 2;
      m.position.set(x, y, z);
      g.add(m);
    }

    function addShadow(g, sx, sz, disc) {
      const sh = new THREE.Mesh(disc ? geos.shadowDisc : geos.shadowRect, mats.shadow);
      sh.scale.set(sx, 1, sz);
      sh.position.y = 0.04;
      g.add(sh);
    }

    function addAbandonedCar(x, z, yaw, bodyMat, snowCap) {
      const g = new THREE.Group();
      g.position.set(x, -0.04, z);
      g.rotation.y = yaw;
      g.rotation.z = (yaw > 0 ? 1 : -1) * 0.035;
      addShadow(g, 2.8, 5.2, false);
      addBox(g, bodyMat, 2.2, 0.72, 4.6, 0, 0.68, 0);
      addBox(g, bodyMat, 1.95, 0.68, 2.25, 0, 1.32, -0.2);
      addBox(g, mats.glass, 1.82, 0.48, 2.34, 0, 1.32, -0.2);
      if (snowCap) {
        addBox(g, mats.snow, 2.02, 0.16, 2.1, 0, 1.72, -0.2);
        addBox(g, mats.snow, 2.1, 0.12, 1.25, 0, 1.08, 1.55);
      }
      addBox(g, mats.concreteDark, 2.28, 0.2, 0.24, 0, 0.46, 2.34);
      addBox(g, mats.concreteDark, 2.28, 0.2, 0.24, 0, 0.46, -2.34);
      addWheel(g, -1.08, 0.42, 1.4, 0.44, 0.34);
      addWheel(g, 1.08, 0.42, 1.4, 0.44, 0.34);
      addWheel(g, -1.08, 0.42, -1.4, 0.44, 0.34);
      addWheel(g, 1.08, 0.42, -1.4, 0.44, 0.34);
      parentGroup.add(g);
    }

    function addMilitaryTruck(x, z, yaw) {
      const g = new THREE.Group();
      g.position.set(x, -0.04, z);
      g.rotation.y = yaw;
      addShadow(g, 3.6, 8.2, false);
      addBox(g, mats.tire, 2.4, 0.35, 7.2, 0, 0.85, 0);
      addBox(g, mats.armyGreen, 2.55, 1.15, 2.0, 0, 1.48, 2.35);
      addBox(g, mats.armyGreen, 2.65, 1.65, 1.9, 0, 1.85, 1.0);
      addBox(g, mats.glass, 2.3, 0.56, 0.16, 0, 2.15, 1.92);
      addBox(g, mats.armyGreen, 2.85, 0.9, 4.6, 0, 1.42, -1.4);
      addBox(g, mats.canopy, 2.75, 1.55, 4.45, 0, 2.55, -1.4);
      addBox(g, mats.concreteDark, 2.75, 0.34, 0.32, 0, 0.95, 3.45);
      [-1.32, 1.32].forEach((wx) => {
        addWheel(g, wx, 0.62, 2.35, 0.62, 0.45);
        addWheel(g, wx, 0.62, -0.75, 0.62, 0.45);
        addWheel(g, wx, 0.62, -2.25, 0.62, 0.45);
      });
      parentGroup.add(g);
    }

    function addRuinedBuilding(x, z, yaw, scale, wallMat, darkMat) {
      const wMat = wallMat || mats.concrete;
      const dMat = darkMat || mats.concreteDark;
      const g = new THREE.Group();
      g.position.set(x, -0.06, z);
      g.rotation.y = yaw;
      g.scale.set(scale, scale, scale);
      addShadow(g, 9.2, 8.2, false);
      addBox(g, dMat, 8.4, 0.35, 7.2, 0, 0.16, 0);
      addBox(g, wMat, 8.0, 5.2, 0.65, 0, 2.7, -3.2);
      addBox(g, wMat, 3.6, 1.6, 0.65, -2.1, 5.7, -3.2);
      addBox(g, wMat, 0.65, 4.2, 6.8, -3.7, 2.2, 0);
      addBox(g, wMat, 0.65, 2.8, 4.5, 3.7, 1.5, -1.1);
      addBox(g, mats.wood, 7.8, 0.28, 0.34, 0, 4.65, -1.6, 0, 0, -0.08);
      addBox(g, mats.wood, 6.4, 0.28, 0.34, -0.7, 4.15, 0.3, 0, 0.06, -0.14);
      addBox(g, dMat, 1.4, 3.4, 0.7, -3.0, 1.8, 3.2);
      addBox(g, dMat, 1.2, 2.0, 0.7, 3.1, 1.1, 3.2);
      addBox(g, wMat, 1.4, 0.55, 1.1, 1.8, 0.32, 2.2, 0.2, 0.5, 0.1);
      parentGroup.add(g);
    }

    function addCactus(x, z, scale, armStyle, rotY) {
      const g = new THREE.Group();
      g.position.set(x, -0.06, z);
      g.rotation.y = rotY;
      const trunkH = 3.3 * scale;
      const trunkR = 0.28 * scale;
      const trunk = new THREE.Mesh(geos.cyl, mats.cactus);
      trunk.scale.set(trunkR, trunkH, trunkR);
      trunk.position.y = trunkH * 0.5;
      g.add(trunk);
      const cap = new THREE.Mesh(geos.sphere, mats.cactusDark);
      cap.scale.set(trunkR, trunkR, trunkR);
      cap.position.y = trunkH;
      g.add(cap);
      addShadow(g, scale * 1.1, scale * 1.1, true);
      function addArm(side, h, reach, up) {
        const armR = trunkR * 0.72;
        const horiz = new THREE.Mesh(geos.cyl, mats.cactus);
        horiz.scale.set(armR, reach, armR);
        horiz.rotation.z = Math.PI / 2;
        horiz.position.set(side * (trunkR * 0.5 + reach * 0.48), h, 0);
        g.add(horiz);
        const elbow = new THREE.Mesh(geos.sphere, mats.cactusDark);
        elbow.scale.set(armR, armR, armR);
        elbow.position.set(side * (trunkR * 0.5 + reach * 0.92), h, 0);
        g.add(elbow);
        const vert = new THREE.Mesh(geos.cyl, mats.cactus);
        vert.scale.set(armR * 0.96, up, armR * 0.96);
        vert.position.set(side * (trunkR * 0.5 + reach * 0.92), h + up * 0.5, 0);
        g.add(vert);
        const tip = new THREE.Mesh(geos.sphere, mats.cactusDark);
        tip.scale.set(armR * 0.95, armR * 0.95, armR * 0.95);
        tip.position.set(side * (trunkR * 0.5 + reach * 0.92), h + up, 0);
        g.add(tip);
      }
      if (armStyle === 0 || armStyle === 2) addArm(1, trunkH * 0.46, 0.72 * scale, 1.15 * scale);
      if (armStyle === 1 || armStyle === 2) addArm(-1, trunkH * 0.58, 0.65 * scale, 0.95 * scale);
      if (armStyle === 3) {
        addArm(1, trunkH * 0.52, 0.62 * scale, 0.8 * scale);
        addArm(-1, trunkH * 0.36, 0.78 * scale, 1.3 * scale);
      }
      parentGroup.add(g);
    }

    function addSupplyCluster(x, z, mainMat) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      addBox(g, mainMat || mats.wood, 1.3, 1.0, 1.1, 0, 0.5, 0, 0, 0.2, 0);
      addBox(g, mainMat || mats.wood, 0.9, 0.8, 0.9, 1.1, 0.4, 0.35, 0, -0.3, 0);
      const barrel = new THREE.Mesh(geos.cyl, mats.rustRed);
      barrel.scale.set(0.38, 1.25, 0.38);
      barrel.position.set(-0.9, 0.62, 0.45);
      g.add(barrel);
      parentGroup.add(g);
    }

    // ---- BIOME 2: ABANDONED CITY ----
    function addCityApartment(x, z, yaw, hScale, awningMat) {
      const g = new THREE.Group();
      g.position.set(x, -0.05, z);
      g.rotation.y = yaw;
      const floors = Math.max(2, Math.round(2.5 * hScale));
      const h = floors * 3.1;
      addShadow(g, 9.6, 8.2, false);
      addBox(g, mats.cityWall, 8.8, h, 7.2, 0, h * 0.5, 0);
      addBox(g, mats.cityWallDark, 9.1, 0.5, 7.5, 0, h + 0.15, 0);
      // Broken rooftop corner
      addBox(g, mats.cityWallDark, 3.4, 1.8, 3.0, -2.3, h + 0.9, -1.6);
      // Storefront awning facing road
      const side = x < 0 ? 1 : -1;
      addBox(g, awningMat || mats.rustRed, 1.4, 0.24, 5.8, side * 4.9, 2.7, 0, 0, 0, side * -0.18);
      // Dark window grid
      for (let f = 1; f < floors; f++) {
        for (let wz = -2.2; wz <= 2.2; wz += 2.2) {
          addBox(g, mats.glass, 0.18, 1.25, 1.25, side * 4.44, f * 2.9 + 0.8, wz);
        }
      }
      parentGroup.add(g);
    }

    function addStreetLight(x, z, side) {
      const g = new THREE.Group();
      g.position.set(x, -0.04, z);
      const pole = new THREE.Mesh(geos.cyl, mats.steelDark);
      pole.scale.set(0.14, 7.4, 0.14);
      pole.position.y = 3.7;
      g.add(pole);
      addBox(g, mats.steelDark, 2.1, 0.18, 0.18, -side * 0.95, 7.25, 0, 0, 0, side * 0.14);
      addBox(g, mats.lampGlow, 0.65, 0.14, 0.34, -side * 1.75, 7.1, 0);
      parentGroup.add(g);
    }

    function addRoadRubble(x, z, rotY) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      addBox(g, mats.cityWallDark, 2.2, 0.95, 0.65, 0, 0.48, 0, 0, 0, 0.08);
      addBox(g, mats.hazardYellow, 1.9, 0.18, 0.72, 0, 0.72, 0, 0, 0, 0.08);
      addBox(g, mats.cityWall, 0.95, 0.55, 0.85, 1.4, 0.28, 0.4, 0.2, 0.4, 0.15);
      parentGroup.add(g);
    }

    // ---- BIOME 3: MILITARY BASE ----
    function addHangar(x, z, yaw) {
      const g = new THREE.Group();
      g.position.set(x, -0.05, z);
      g.rotation.y = yaw;
      addShadow(g, 13.5, 11.2, false);
      addBox(g, mats.armyDark, 12.6, 3.8, 10.2, 0, 1.9, 0);
      const roof = new THREE.Mesh(geos.cyl8, mats.steel);
      roof.scale.set(5.4, 12.8, 3.1);
      roof.rotation.z = Math.PI / 2;
      roof.position.set(0, 3.7, 0);
      g.add(roof);
      // Striped hangar entrance stripes
      addBox(g, mats.hazardYellow, 0.25, 0.38, 6.2, x < 0 ? 6.38 : -6.38, 3.4, 0);
      parentGroup.add(g);
    }

    function addShippingContainer(x, z, yaw, mat, stacked) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = yaw;
      addShadow(g, 3.4, 7.2, false);
      addBox(g, mat, 2.9, 2.6, 6.6, 0, 1.3, 0);
      if (stacked) {
        addBox(g, mats.armyGreen, 2.9, 2.6, 6.6, 0.12, 3.9, 0.18, 0, 0.08, 0);
      }
      parentGroup.add(g);
    }

    function addCheckpoint(x, z, side) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      // Watchtower stilts & booth
      addBox(g, mats.steelDark, 0.25, 4.8, 0.25, -1.1, 2.4, -1.1);
      addBox(g, mats.steelDark, 0.25, 4.8, 0.25, 1.1, 2.4, -1.1);
      addBox(g, mats.steelDark, 0.25, 4.8, 0.25, -1.1, 2.4, 1.1);
      addBox(g, mats.steelDark, 0.25, 4.8, 0.25, 1.1, 2.4, 1.1);
      addBox(g, mats.armyGreen, 2.9, 2.1, 2.9, 0, 5.7, 0);
      addBox(g, mats.glass, 2.7, 0.72, 2.7, 0, 6.0, 0);
      addBox(g, mats.armyDark, 3.3, 0.28, 3.3, 0, 6.9, 0);
      // Rotating radar dish on top
      const dish = new THREE.Mesh(geos.cyl, mats.steel);
      dish.scale.set(0.95, 0.22, 0.95);
      dish.position.set(0, 7.6, 0);
      dish.rotation.x = 0.7;
      g.add(dish);
      // Striped barrier boom arm
      addBox(g, mats.hazardYellow, 3.2, 0.18, 0.18, -side * 2.1, 1.1, 0);
      parentGroup.add(g);
    }

    // ---- BIOME 4: INFECTED FOREST ----
    function addInfectedTree(x, z, scale, rotY) {
      const g = new THREE.Group();
      g.position.set(x, -0.05, z);
      g.rotation.y = rotY;
      addShadow(g, 2.2 * scale, 2.2 * scale, true);
      const trunk = new THREE.Mesh(geos.cyl, mats.bark);
      trunk.scale.set(0.36 * scale, 5.0 * scale, 0.36 * scale);
      trunk.position.y = 2.5 * scale;
      g.add(trunk);
      const c1 = new THREE.Mesh(geos.cone, mats.toxicLeaf);
      c1.scale.set(2.1 * scale, 4.2 * scale, 2.1 * scale);
      c1.position.y = 5.4 * scale;
      g.add(c1);
      const c2 = new THREE.Mesh(geos.cone, mats.cactusDark);
      c2.scale.set(1.55 * scale, 3.4 * scale, 1.55 * scale);
      c2.position.y = 7.4 * scale;
      g.add(c2);
      // Glowing spore orb
      const spore = new THREE.Mesh(geos.sphere, mats.toxicGlow);
      spore.scale.set(0.24 * scale, 0.24 * scale, 0.24 * scale);
      spore.position.set(0.75 * scale, 3.7 * scale, 0.4 * scale);
      g.add(spore);
      parentGroup.add(g);
    }

    function addMushroomCluster(x, z, scale) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const stem = new THREE.Mesh(geos.cyl, mats.concrete);
      stem.scale.set(0.22 * scale, 1.2 * scale, 0.22 * scale);
      stem.position.y = 0.6 * scale;
      g.add(stem);
      const cap = new THREE.Mesh(geos.sphere, mats.toxicGlow);
      cap.scale.set(0.85 * scale, 0.42 * scale, 0.85 * scale);
      cap.position.y = 1.25 * scale;
      g.add(cap);
      parentGroup.add(g);
    }

    // ---- BIOME 5: FROZEN ZONE ----
    function addSnowPine(x, z, scale, rotY) {
      const g = new THREE.Group();
      g.position.set(x, -0.05, z);
      g.rotation.y = rotY;
      addShadow(g, 2.2 * scale, 2.2 * scale, true);
      const trunk = new THREE.Mesh(geos.cyl, mats.bark);
      trunk.scale.set(0.32 * scale, 2.8 * scale, 0.32 * scale);
      trunk.position.y = 1.4 * scale;
      g.add(trunk);
      const l1 = new THREE.Mesh(geos.cone, mats.snowPine);
      l1.scale.set(2.0 * scale, 3.6 * scale, 2.0 * scale);
      l1.position.y = 3.8 * scale;
      g.add(l1);
      const s1 = new THREE.Mesh(geos.cone, mats.snow);
      s1.scale.set(1.65 * scale, 2.4 * scale, 1.65 * scale);
      s1.position.y = 5.4 * scale;
      g.add(s1);
      const s2 = new THREE.Mesh(geos.cone, mats.snow);
      s2.scale.set(1.1 * scale, 2.0 * scale, 1.1 * scale);
      s2.position.y = 7.0 * scale;
      g.add(s2);
      parentGroup.add(g);
    }

    function addIceSpire(x, z, scale, rotY) {
      const g = new THREE.Group();
      g.position.set(x, -0.08, z);
      g.rotation.y = rotY;
      const main = new THREE.Mesh(geos.cone5, mats.ice);
      main.scale.set(1.6 * scale, 5.2 * scale, 1.4 * scale);
      main.position.y = 2.4 * scale;
      main.rotation.z = 0.09;
      g.add(main);
      const sub = new THREE.Mesh(geos.crystal, mats.iceDark);
      sub.scale.set(1.1 * scale, 2.2 * scale, 1.0 * scale);
      sub.position.set(1.15 * scale, 1.0 * scale, 0.4 * scale);
      sub.rotation.z = -0.3;
      g.add(sub);
      parentGroup.add(g);
    }

    // ---- BIOME 6: INDUSTRIAL ZONE ----
    function addFactoryBuilding(x, z, yaw, scale) {
      const g = new THREE.Group();
      g.position.set(x, -0.05, z);
      g.rotation.y = yaw;
      g.scale.set(scale, scale, scale);
      addShadow(g, 11.2, 9.4, false);
      addBox(g, mats.brick, 10.6, 5.0, 8.6, 0, 2.5, 0);
      addBox(g, mats.steelDark, 10.9, 0.45, 8.9, 0, 5.15, 0);
      // Sawtooth roof ridges
      for (let rz = -2.6; rz <= 2.6; rz += 2.6) {
        addBox(g, mats.steel, 10.2, 1.4, 2.0, 0, 5.9, rz, 0.35, 0, 0);
      }
      // Tall twin smokestacks with rising smoke puffs
      [-3.1, 3.1].forEach((sx) => {
        const stack = new THREE.Mesh(geos.cyl8, mats.steelDark);
        stack.scale.set(0.75, 11.0, 0.75);
        stack.position.set(sx, 8.4, -2.5);
        g.add(stack);
        const stripe = new THREE.Mesh(geos.cyl8, mats.hazardOrange);
        stripe.scale.set(0.8, 1.1, 0.8);
        stripe.position.set(sx, 12.6, -2.5);
        g.add(stripe);
        const puff = new THREE.Mesh(geos.sphere, mats.smoke);
        puff.scale.set(1.6, 1.1, 1.4);
        puff.position.set(sx + 0.5, 14.8, -2.6);
        g.add(puff);
      });
      parentGroup.add(g);
    }

    function addStorageTank(x, z, scale) {
      const g = new THREE.Group();
      g.position.set(x, -0.04, z);
      const tank = new THREE.Mesh(geos.cyl8, mats.steel);
      tank.scale.set(2.2 * scale, 4.8 * scale, 2.2 * scale);
      tank.position.y = 2.4 * scale;
      g.add(tank);
      const cap = new THREE.Mesh(geos.cyl8, mats.hazardOrange);
      cap.scale.set(2.26 * scale, 0.45 * scale, 2.26 * scale);
      cap.position.y = 4.65 * scale;
      g.add(cap);
      parentGroup.add(g);
    }

    const rand = makeRand(
      biomeId === "desert" ? 90210 :
      biomeId === "abandoned_city" ? 11401 :
      biomeId === "military_base" ? 22802 :
      biomeId === "infected_forest" ? 33903 :
      biomeId === "frozen_zone" ? 44104 : 55205
    );

    // ---- POPULATE UNIQUE LANDMARKS PER BIOME ----
    if (biomeId === "desert") {
      addMilitaryTruck(-(SAFE_MIN_X + 3.4), -14, 0.35);
      addAbandonedCar(SAFE_MIN_X + 3.2, -16, -0.45, mats.rustRed, false);
      addAbandonedCar(-(SAFE_MIN_X + 4.8), -36, 0.72, mats.rustBlue, false);
      addMilitaryTruck(SAFE_MIN_X + 4.2, -44, -0.28);
      addRuinedBuilding(-(SAFE_MIN_X + 9.5), -54, 0.18, 1.05);
      addRuinedBuilding(SAFE_MIN_X + 10.5, -66, -0.22, 1.15);
      addAbandonedCar(-(SAFE_MIN_X + 3.6), -78, -0.55, mats.rustTan, false);
      addRuinedBuilding(-(SAFE_MIN_X + 11.5), -104, 0.12, 1.3);
      addMilitaryTruck(SAFE_MIN_X + 5.8, -96, 0.55);
      addSupplyCluster(-(SAFE_MIN_X + 1.8), -25);
      addSupplyCluster(SAFE_MIN_X + 1.9, -29);
      addSupplyCluster(SAFE_MIN_X + 2.2, -56);

      for (let z = 6; z >= -180; z -= 13) {
        [-1, 1].forEach((side) => {
          const cx = side * (SAFE_MIN_X + 1.5 + rand() * 14.5);
          addCactus(cx, z + (rand() - 0.5) * 4.5, 0.78 + rand() * 0.9, Math.floor(rand() * 4), rand() * Math.PI * 2);
          if (rand() > 0.38) {
            const rock = new THREE.Mesh(geos.rock, mats.rock);
            const rs = 0.5 + rand() * 0.95;
            rock.scale.set(rs * 1.25, rs * 0.62, rs);
            rock.position.set(cx + (rand() > 0.5 ? 1.4 : -1.4), 0.12 * rs, z + (rand() - 0.5) * 3.0);
            rock.rotation.y = rand() * Math.PI;
            parentGroup.add(rock);
          }
          if (rand() > 0.45) {
            const bush = new THREE.Mesh(geos.bush, mats.bush);
            const bs = 0.6 + rand() * 0.7;
            bush.scale.set(bs * 1.3, bs * 0.72, bs * 1.1);
            bush.position.set(side * (SAFE_MIN_X + 0.6 + rand() * 8.0), 0.18 * bs, z + (rand() - 0.5) * 5.0);
            parentGroup.add(bush);
          }
        });
      }
    } else if (biomeId === "abandoned_city") {
      addAbandonedCar(-(SAFE_MIN_X + 2.8), -15, 0.42, mats.taxiYellow, false);
      addAbandonedCar(SAFE_MIN_X + 3.1, -22, -0.58, mats.rustBlue, false);
      addCityApartment(-(SAFE_MIN_X + 9.2), -26, 0.05, 1.35, mats.rustRed);
      addCityApartment(SAFE_MIN_X + 9.5, -34, -0.04, 1.65, mats.rustBlue);
      addCityApartment(-(SAFE_MIN_X + 10.2), -56, 0.08, 1.85, mats.taxiYellow);
      addRuinedBuilding(SAFE_MIN_X + 9.6, -64, -0.18, 1.2, mats.cityWall, mats.cityWallDark);
      addCityApartment(-(SAFE_MIN_X + 10.8), -90, 0.04, 2.0, mats.rustTan);
      addCityApartment(SAFE_MIN_X + 10.5, -98, -0.05, 1.6, mats.rustRed);
      addRoadRubble(-(SAFE_MIN_X + 1.2), -10, 0.25);
      addRoadRubble(SAFE_MIN_X + 1.2, -32, -0.35);
      addRoadRubble(-(SAFE_MIN_X + 1.4), -46, 0.18);
      for (let z = 0; z >= -165; z -= 22) {
        addStreetLight(-(SAFE_MIN_X + 0.4), z, -1);
        addStreetLight(SAFE_MIN_X + 0.4, z - 10, 1);
      }
      for (let z = -12; z >= -150; z -= 28) {
        addAbandonedCar((rand() > 0.5 ? 1 : -1) * (SAFE_MIN_X + 3.5), z, (rand() - 0.5) * 1.1, rand() > 0.5 ? mats.taxiYellow : mats.rustRed, false);
      }
    } else if (biomeId === "military_base") {
      addCheckpoint(-(SAFE_MIN_X + 2.8), -18, -1);
      addMilitaryTruck(SAFE_MIN_X + 3.8, -16, -0.22);
      addShippingContainer(-(SAFE_MIN_X + 6.5), -34, 0.12, mats.rustBlue, true);
      addShippingContainer(SAFE_MIN_X + 6.4, -38, -0.08, mats.hazardOrange, false);
      addHangar(-(SAFE_MIN_X + 12.2), -58, 0.0);
      addHangar(SAFE_MIN_X + 12.6, -72, 0.0);
      addMilitaryTruck(-(SAFE_MIN_X + 4.4), -78, 0.35);
      addCheckpoint(SAFE_MIN_X + 3.2, -52, 1);
      addShippingContainer(-(SAFE_MIN_X + 6.8), -100, 0.2, mats.armyGreen, true);
      addShippingContainer(SAFE_MIN_X + 7.2, -112, -0.16, mats.rustRed, true);
      for (let z = -8; z >= -150; z -= 20) {
        addSupplyCluster(-(SAFE_MIN_X + 1.8), z, mats.armyGreen);
        addSupplyCluster(SAFE_MIN_X + 2.0, z - 9, mats.steelDark);
      }
    } else if (biomeId === "infected_forest") {
      for (let z = 6; z >= -185; z -= 11) {
        [-1, 1].forEach((side) => {
          const tx = side * (SAFE_MIN_X + 1.4 + rand() * 14.5);
          addInfectedTree(tx, z + (rand() - 0.5) * 4.0, 0.85 + rand() * 0.9, rand() * Math.PI * 2);
          if (rand() > 0.5) {
            addMushroomCluster(side * (SAFE_MIN_X + 0.9 + rand() * 6.0), z + (rand() - 0.5) * 4.0, 0.7 + rand() * 0.9);
          }
          if (rand() > 0.68) {
            const pool = new THREE.Mesh(geos.shadowDisc, mats.toxicPool);
            const ps = 1.6 + rand() * 1.8;
            pool.scale.set(ps, 1, ps * 0.85);
            pool.position.set(side * (SAFE_MIN_X + 2.5 + rand() * 5.0), 0.03, z + (rand() - 0.5) * 4.0);
            parentGroup.add(pool);
          }
        });
      }
    } else if (biomeId === "frozen_zone") {
      addAbandonedCar(-(SAFE_MIN_X + 3.2), -16, 0.48, mats.rustBlue, true);
      addAbandonedCar(SAFE_MIN_X + 3.6, -34, -0.62, mats.rustRed, true);
      addIceSpire(-(SAFE_MIN_X + 6.5), -26, 1.35, 0.3);
      addIceSpire(SAFE_MIN_X + 7.2, -46, 1.6, 1.2);
      addIceSpire(-(SAFE_MIN_X + 8.8), -74, 1.85, 2.0);
      addIceSpire(SAFE_MIN_X + 9.2, -96, 1.75, 0.8);
      for (let z = 6; z >= -185; z -= 12) {
        [-1, 1].forEach((side) => {
          const px = side * (SAFE_MIN_X + 1.5 + rand() * 15.0);
          addSnowPine(px, z + (rand() - 0.5) * 4.0, 0.82 + rand() * 0.85, rand() * Math.PI * 2);
          if (rand() > 0.56) {
            addIceSpire(side * (SAFE_MIN_X + 2.2 + rand() * 10.0), z + (rand() - 0.5) * 4.5, 0.45 + rand() * 0.65, rand() * Math.PI);
          }
        });
      }
    } else if (biomeId === "industrial_zone") {
      addFactoryBuilding(-(SAFE_MIN_X + 11.4), -32, 0.0, 1.0);
      addFactoryBuilding(SAFE_MIN_X + 12.0, -54, 0.0, 1.15);
      addFactoryBuilding(-(SAFE_MIN_X + 12.2), -88, 0.0, 1.25);
      addStorageTank(-(SAFE_MIN_X + 5.6), -16, 1.0);
      addStorageTank(SAFE_MIN_X + 5.8, -24, 1.15);
      addStorageTank(-(SAFE_MIN_X + 5.8), -62, 0.95);
      addStorageTank(SAFE_MIN_X + 6.4, -84, 1.25);
      addShippingContainer(SAFE_MIN_X + 5.2, -12, 0.08, mats.hazardOrange, false);
      addShippingContainer(-(SAFE_MIN_X + 5.4), -48, -0.05, mats.hazardYellow, true);
      addShippingContainer(SAFE_MIN_X + 5.8, -106, 0.14, mats.steel, true);
      for (let z = -6; z >= -155; z -= 18) {
        addRoadRubble(-(SAFE_MIN_X + 1.0), z, 0.12);
        addRoadRubble(SAFE_MIN_X + 1.0, z - 8, -0.15);
      }
    }
  }

  global.DesertEnvironment = {
    BIOMES,
    getBiomeConfig,
    populateEnvironment,
    populateDesertEnvironment: (p, w) => populateEnvironment(p, w, "desert"),
  };
})(window);

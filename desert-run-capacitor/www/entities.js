/**
 * Desert Run Entities Module — Full Upgraded Combat System (GPU-Memory Safe)
 * Preserves ALL 25 Weapons, ALL 25 Zombie Types, 1.6x zombie speed, ÷2.5 boost damage, ÷2.0 barrel damage.
 * Adds:
 * - Zombie visual variants: normal, fast, big, armored, boss (with separate HUD boss HP bar)
 * - Prominent positive & negative Bonus Gates passing down the LEFT lane
 * - Exploding red barrels in the MIDDLE lane (AoE shockwave blast!)
 * - Shield bonuses, temporary damage multiplier bonuses, critical hits & floating popups
 */
(function (global) {
  const ZOMBIE_SPEED_MULTIPLIER = 1.6;
  const BOOST_DAMAGE_DIVISOR = 2.5;
  const BARREL_DAMAGE_DIVISOR = 2.0;
  const CRIT_CHANCE = 0.2;
  const CRIT_MULTIPLIER = 2.0;
  const MAX_PARTICLES = 42;
  const MAX_TRACERS = 26;
  const MAX_POPUPS = 10;
  const MAX_ACTIVE_ZOMBIES = 26;
  const MAX_WEAPON_PROGRESS = 100000;
  const MAX_BOOST_DAMAGE_BONUS = 450;

  // 3 Zombie Group Varieties (balanced wipe rewards so damage cannot snowball!)
  const GROUP_TYPES = [
    {
      id: 1,
      label: "СТАЯ",
      minCount: 4,
      maxCount: 8,
      hp: 50,
      baseSpeed: 2.25, // Low speed
      scaleMin: 0.72,
      scaleMax: 0.79,
      skin: 0x76915a,
      shirt: 0x525e57,
      hpColor: 0x84cc16,
      rewardDmg: 2,
      multiLaneChance: 0.0,
    },
    {
      id: 2,
      label: "ОТРЯД",
      minCount: 6,
      maxCount: 10,
      hp: 100,
      baseSpeed: 2.65,
      scaleMin: 0.82,
      scaleMax: 0.89,
      skin: 0x678355,
      shirt: 0x3e5866,
      hpColor: 0xf59e0b,
      rewardDmg: 4,
      multiLaneChance: 0.55,
    },
    {
      id: 3,
      label: "ОРДА",
      minCount: 10,
      maxCount: 15,
      hp: 75,
      baseSpeed: 2.45,
      scaleMin: 0.76,
      scaleMax: 0.83,
      skin: 0x7d6b52,
      shirt: 0x613a35,
      hpColor: 0xf97316,
      rewardDmg: 5,
      multiLaneChance: 0.75,
    },
  ];

  // All 25 Weapons (+15% rebalanced base single-shot damage; exact unlock thresholds 0 -> 100 000 preserved!)
  const WEAPONS = [
    { id: 1,  name: "Ranger-9",     unlockHp: 0,      zombieDmg: 29,   color: 0x8b7355, twin: false, scale: 0.00, rateBonus: 0.0 },
    { id: 2,  name: "Viper-12",     unlockHp: 100,    zombieDmg: 44,   color: 0x38bdf8, twin: false, scale: 0.02, rateBonus: 0.12 },
    { id: 3,  name: "Falcon AR",    unlockHp: 250,    zombieDmg: 62,   color: 0x22d3ee, twin: false, scale: 0.04, rateBonus: 0.12 },
    { id: 4,  name: "Cobra-21",     unlockHp: 500,    zombieDmg: 83,   color: 0x4ade80, twin: false, scale: 0.05, rateBonus: 0.14 },
    { id: 5,  name: "Thunder-5",    unlockHp: 900,    zombieDmg: 109,  color: 0xfacc15, twin: false, scale: 0.07, rateBonus: 0.14 },
    { id: 6,  name: "Phantom-47",   unlockHp: 1500,   zombieDmg: 140,  color: 0xf59e0b, twin: true,  scale: 0.08, rateBonus: 0.15 },
    { id: 7,  name: "Scorpion-X",   unlockHp: 2500,   zombieDmg: 178,  color: 0xfb923c, twin: true,  scale: 0.09, rateBonus: 0.15 },
    { id: 8,  name: "Wolfstrike",   unlockHp: 4000,   zombieDmg: 224,  color: 0x60a5fa, twin: true,  scale: 0.10, rateBonus: 0.16 },
    { id: 9,  name: "Titan-762",    unlockHp: 6000,   zombieDmg: 276,  color: 0x818cf8, twin: true,  scale: 0.12, rateBonus: 0.16 },
    { id: 10, name: "Reaper-9",     unlockHp: 8500,   zombieDmg: 339,  color: 0xf43f5e, twin: true,  scale: 0.13, rateBonus: 0.18 },
    { id: 11, name: "Havoc AR",     unlockHp: 12000,  zombieDmg: 414,  color: 0xef4444, twin: true,  scale: 0.14, rateBonus: 0.18 },
    { id: 12, name: "Blackout",     unlockHp: 16000,  zombieDmg: 500,  color: 0x94a3b8, twin: true,  scale: 0.15, rateBonus: 0.18 },
    { id: 13, name: "Predator-50",  unlockHp: 21000,  zombieDmg: 598,  color: 0x10b981, twin: true,  scale: 0.16, rateBonus: 0.20 },
    { id: 14, name: "Ironstorm",    unlockHp: 27000,  zombieDmg: 713,  color: 0x06b6d4, twin: true,  scale: 0.18, rateBonus: 0.20 },
    { id: 15, name: "Deathbringer", unlockHp: 34000,  zombieDmg: 845,  color: 0xa855f7, twin: true,  scale: 0.19, rateBonus: 0.20 },
    { id: 16, name: "Stormbreaker", unlockHp: 42000,  zombieDmg: 995,  color: 0x3b82f6, twin: true,  scale: 0.20, rateBonus: 0.22 },
    { id: 17, name: "Hellfire",     unlockHp: 51000,  zombieDmg: 1162, color: 0xff6b35, twin: true,  scale: 0.21, rateBonus: 0.22 },
    { id: 18, name: "Annihilator",  unlockHp: 61000,  zombieDmg: 1346, color: 0xe11d48, twin: true,  scale: 0.22, rateBonus: 0.22 },
    { id: 19, name: "War Machine",  unlockHp: 72000,  zombieDmg: 1553, color: 0x84cc16, twin: true,  scale: 0.23, rateBonus: 0.24 },
    { id: 20, name: "Obliterator",  unlockHp: 80000,  zombieDmg: 1783, color: 0xd946ef, twin: true,  scale: 0.25, rateBonus: 0.24 },
    { id: 21, name: "Apocalypse",   unlockHp: 86000,  zombieDmg: 2036, color: 0xf97316, twin: true,  scale: 0.26, rateBonus: 0.24 },
    { id: 22, name: "Nemesis-X",    unlockHp: 91000,  zombieDmg: 2312, color: 0x14b8a6, twin: true,  scale: 0.27, rateBonus: 0.26 },
    { id: 23, name: "Oblivion",     unlockHp: 95000,  zombieDmg: 2611, color: 0x6366f1, twin: true,  scale: 0.28, rateBonus: 0.26 },
    { id: 24, name: "Doomsday",     unlockHp: 98000,  zombieDmg: 2933, color: 0xdc2626, twin: true,  scale: 0.30, rateBonus: 0.28 },
    { id: 25, name: "Extinction",   unlockHp: 100000, zombieDmg: 3450, color: 0xfef08a, twin: true,  scale: 0.32, rateBonus: 0.30 },
  ];

  // All 25 Zombies (exact names & HP preserved!) with distinct visual variants & bosses
  const ZOMBIES = [
    { id: 1,  name: "Бродяга",            hp: 50,    skin: 0x6f8c5c, shirt: 0x4b555c, scale: 1.00, kind: "normal" },
    { id: 2,  name: "Заражённый",         hp: 75,    skin: 0x73915a, shirt: 0x525b56, scale: 1.02, kind: "normal" },
    { id: 3,  name: "Гнилой",             hp: 100,   skin: 0x637d4e, shirt: 0x474f48, scale: 1.04, kind: "normal" },
    { id: 4,  name: "Бегун",              hp: 125,   skin: 0x86a868, shirt: 0x3b6378, scale: 0.96, kind: "fast" },
    { id: 5,  name: "Кровавый",           hp: 175,   skin: 0x80564e, shirt: 0x782424, scale: 1.12, kind: "big" },
    { id: 6,  name: "Пожиратель",         hp: 225,   skin: 0x5f754c, shirt: 0x543832, scale: 1.10, kind: "big" },
    { id: 7,  name: "Безликий",           hp: 300,   skin: 0x8f988c, shirt: 0x383e45, scale: 1.08, kind: "fast" },
    { id: 8,  name: "Мясник",             hp: 400,   skin: 0x7a5c52, shirt: 0x822222, scale: 1.18, kind: "big" },
    { id: 9,  name: "Разорванный",        hp: 500,   skin: 0x5d7253, shirt: 0x4e3535, scale: 1.10, kind: "normal" },
    { id: 10, name: "Охотник",            hp: 650,   skin: 0x4e664b, shirt: 0x2f3b32, scale: 1.24, kind: "boss" },
    { id: 11, name: "Броневик",           hp: 800,   skin: 0x59695e, shirt: 0x3d4854, scale: 1.18, kind: "armored" },
    { id: 12, name: "Громила",            hp: 1000,  skin: 0x586b49, shirt: 0x3d332e, scale: 1.24, kind: "big" },
    { id: 13, name: "Мутант",             hp: 1250,  skin: 0x5c8044, shirt: 0x423552, scale: 1.18, kind: "fast" },
    { id: 14, name: "Плевун",             hp: 1500,  skin: 0x79963c, shirt: 0x364d2b, scale: 1.14, kind: "fast" },
    { id: 15, name: "Костолом",           hp: 1800,  skin: 0x697062, shirt: 0x4a2f2f, scale: 1.26, kind: "armored" },
    { id: 16, name: "Титан",              hp: 2200,  skin: 0x4d5e51, shirt: 0x2c3645, scale: 1.36, kind: "boss" },
    { id: 17, name: "Берсерк",            hp: 2700,  skin: 0x825148, shirt: 0x5c1f1f, scale: 1.22, kind: "fast" },
    { id: 18, name: "Палач",              hp: 3200,  skin: 0x525754, shirt: 0x262426, scale: 1.28, kind: "armored" },
    { id: 19, name: "Абоминация",         hp: 4000,  skin: 0x577548, shirt: 0x3b2c40, scale: 1.32, kind: "big" },
    { id: 20, name: "Некроморф",          hp: 5000,  skin: 0x69596b, shirt: 0x2d2433, scale: 1.40, kind: "boss" },
    { id: 21, name: "Разрушитель",        hp: 6500,  skin: 0x705144, shirt: 0x42261e, scale: 1.34, kind: "big" },
    { id: 22, name: "Колосс",             hp: 8000,  skin: 0x4f5c52, shirt: 0x28323d, scale: 1.38, kind: "armored" },
    { id: 23, name: "Мясная гора",        hp: 10000, skin: 0x784440, shirt: 0x4d1d1d, scale: 1.42, kind: "big" },
    { id: 24, name: "Альфа-мутант",       hp: 13000, skin: 0x5a406b, shirt: 0x24172e, scale: 1.42, kind: "armored" },
    { id: 25, name: "Король заражённых",  hp: 20000, skin: 0x3b1f29, shirt: 0x7a1c1c, scale: 1.54, kind: "boss" },
  ];

  function formatNumber(n) {
    const val = Math.max(0, Math.ceil(n));
    return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  let badgeAnisotropy = 4;

  function createTextBadgeTexture(title, subtext, bgRgba, strokeHex, titleColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 224;
    const ctx = canvas.getContext("2d");

    const draw = (newTitle, newSub) => {
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(2, 2);

      const x = 8, y = 8, w = 240, h = 96, r = 18;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      ctx.fillStyle = bgRgba;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = strokeHex;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (newSub) {
        ctx.fillStyle = titleColor || "#FFFFFF";
        ctx.font = "bold 40px sans-serif";
        ctx.fillText(newTitle, 128, 42);
        ctx.fillStyle = strokeHex;
        const subFontSize = newSub.length > 14 ? 19 : newSub.length > 11 ? 21 : 24;
        ctx.font = `bold ${subFontSize}px sans-serif`;
        ctx.fillText(newSub, 128, 81);
      } else {
        ctx.fillStyle = titleColor || "#FFFFFF";
        ctx.font = "bold 46px sans-serif";
        ctx.fillText(newTitle, 128, 58);
      }
      ctx.restore();
    };

    draw(title, subtext);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = badgeAnisotropy;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;

    return {
      tex,
      update: (t, s) => {
        draw(t, s);
        tex.needsUpdate = true;
      },
      dispose: () => tex.dispose(),
    };
  }

  function createFloatingPopupTex(text, colorHex) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 144;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    ctx.font = "bold 46px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "rgba(18, 22, 26, 0.92)";
    ctx.strokeText(text, 128, 38);
    ctx.fillStyle = colorHex;
    ctx.fillText(text, 128, 38);
    const tex = new THREE.CanvasTexture(canvas);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = badgeAnisotropy;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createEntitySystem(scene, lanePositions) {
    const LEFT_X = lanePositions[0];
    const MID_X = lanePositions[1];
    const RIGHT_X = lanePositions[2];

    const boostGroup = new THREE.Group();
    const gateGroup = new THREE.Group();
    const zombieGroup = new THREE.Group();
    const explodeGroup = new THREE.Group();
    const barrelGroup = new THREE.Group();
    const coinGroup = new THREE.Group();
    const hazardGroup = new THREE.Group();
    const pickupGroup = new THREE.Group();
    const eventGroup = new THREE.Group();
    const fxGroup = new THREE.Group();
    scene.add(boostGroup, gateGroup, zombieGroup, explodeGroup, barrelGroup, coinGroup, hazardGroup, pickupGroup, eventGroup, fxGroup);

    let currentLocationId = "desert";
    let combatMissionHint = null;
    let currentZombieTint = null;
    let currentAccentTint = null;
    let showDamagePopups = true;
    let showParticles = true;
    let magnetRadius = 2.6;
    let currentQuality = "high";
    const tacticalStats = {
      armorPierce: 0,
      bossDmgPct: 0,
      slowPct: 0,
      specialAmmo: 0,
      boostEffPct: 0,
    };
    const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 10);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x9a6700,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.78,
    });
    const coins = [];
    const MAX_COINS = 28;

    // Balanced boost crate definitions (fixed modest increments — NO unbounded scaling!)
    const boostDefs = [
      { id: "dmg",    color: 0xf5a623, hex: "#F5A623", bg: "rgba(38, 26, 10, 0.94)", dmgBase: 4, rateAdd: 0.0,  shieldAdd: 0, mult: 0 },
      { id: "shield", color: 0x38bdf8, hex: "#38BDF8", bg: "rgba(10, 32, 48, 0.94)", dmgBase: 0, rateAdd: 0.0,  shieldAdd: 1, mult: 0 },
      { id: "mult",   color: 0xfacc15, hex: "#FACC15", bg: "rgba(42, 34, 8, 0.94)",  dmgBase: 0, rateAdd: 0.0,  shieldAdd: 0, mult: 2 },
      { id: "power",  color: 0x4ade80, hex: "#4ADE80", bg: "rgba(12, 34, 20, 0.94)", dmgBase: 6, rateAdd: 0.12, shieldAdd: 0, mult: 0 },
    ];

    // Balanced positive & negative Bonus Gates passing down LEFT lane!
    const gateDefs = [
      { text: "+6 УРОН", positive: true,  color: 0x22c55e, hex: "#22C55E", bg: "rgba(10, 42, 22, 0.92)", effect: { dmgAdd: 6, rateAdd: 0, shieldAdd: 0, mult: 0 } },
      { text: "-6 УРОН", positive: false, color: 0xef4444, hex: "#EF4444", bg: "rgba(56, 14, 14, 0.92)", effect: { dmgAdd: -6, rateAdd: 0, shieldAdd: 0, mult: 0 } },
      { text: "×2 УРОН", positive: true,  color: 0xfacc15, hex: "#FACC15", bg: "rgba(46, 36, 8, 0.92)",  effect: { dmgAdd: 0, rateAdd: 0, shieldAdd: 0, mult: 2 } },
      { text: "+ЩИТ",    positive: true,  color: 0x38bdf8, hex: "#38BDF8", bg: "rgba(10, 34, 52, 0.92)", effect: { dmgAdd: 0, rateAdd: 0, shieldAdd: 1, mult: 0 } },
      { text: "-ТЕМП",   positive: false, color: 0xf97316, hex: "#F97316", bg: "rgba(56, 20, 10, 0.92)", effect: { dmgAdd: 0, rateAdd: -0.35, shieldAdd: 0, mult: 0 } },
      { text: "+ТЕМП",   positive: true,  color: 0x06b6d4, hex: "#06B6D4", bg: "rgba(10, 38, 44, 0.92)", effect: { dmgAdd: 0, rateAdd: 0.3, shieldAdd: 0, mult: 0 } },
    ];

    // Pooled material caches
    const zombieSkinMatPool = new Map();
    const zombieShirtMatPool = new Map();
    const particleMatPool = new Map();
    const tracerMatPool = new Map();

    function getZombieMats(spec) {
      const key = `${spec.id}_${currentZombieTint || 0}_${currentAccentTint || 0}`;
      if (!zombieSkinMatPool.has(key)) {
        zombieSkinMatPool.set(key, new THREE.MeshStandardMaterial({ color: currentZombieTint || spec.skin, roughness: 0.86 }));
        zombieShirtMatPool.set(key, new THREE.MeshStandardMaterial({ color: currentAccentTint || spec.shirt, roughness: 0.9 }));
      }
      return { skinMat: zombieSkinMatPool.get(key), shirtMat: zombieShirtMatPool.get(key) };
    }

    function applyLocation(locationId) {
      currentLocationId = locationId || "desert";
      const biome = global.DesertEnvironment && global.DesertEnvironment.getBiomeConfig
        ? global.DesertEnvironment.getBiomeConfig(currentLocationId)
        : null;
      currentZombieTint = biome ? biome.zombieTint : null;
      currentAccentTint = biome ? biome.accentTint : null;
      if (currentLocationId === "infected_forest") zEyeMat.color.setHex(0xa3e635);
      else if (currentLocationId === "frozen_zone") zEyeMat.color.setHex(0x7dd3fc);
      else if (currentLocationId === "industrial_zone") zEyeMat.color.setHex(0xfb923c);
      else zEyeMat.color.setHex(0xffe066);
    }

    function setVisualOptions(opts) {
      if (!opts) return;
      if (typeof opts.showDamagePopups === "boolean") showDamagePopups = opts.showDamagePopups;
      if (typeof opts.showParticles === "boolean") showParticles = opts.showParticles;
      if (typeof opts.magnetRadius === "number") magnetRadius = Math.max(2.2, opts.magnetRadius);
    }

    function setTacticalStats(opts) {
      if (!opts || typeof opts !== "object") return;
      if (typeof opts.armorPierce === "number") tacticalStats.armorPierce = Math.max(0, Math.min(0.95, opts.armorPierce));
      if (typeof opts.bossDmgPct === "number") tacticalStats.bossDmgPct = Math.max(0, opts.bossDmgPct);
      if (typeof opts.slowPct === "number") tacticalStats.slowPct = Math.max(0, Math.min(0.35, opts.slowPct));
      if (typeof opts.specialAmmo === "number") tacticalStats.specialAmmo = Math.max(0, opts.specialAmmo);
      if (typeof opts.boostEffPct === "number") tacticalStats.boostEffPct = Math.max(0, opts.boostEffPct);
    }

    function applyZombieShadows(zObj, castOn) {
      if (!zObj || !zObj.root) return;
      if (zObj.torso) zObj.torso.castShadow = castOn;
      if (zObj.head) zObj.head.castShadow = castOn;
    }

    function setGraphicsQuality(quality, maxAnisotropy) {
      const q = quality === "low" || quality === "medium" ? quality : "high";
      const safeMaxAniso = Math.max(1, Number(maxAnisotropy) || 1);
      currentQuality = q;
      badgeAnisotropy = q === "low" ? 1 : q === "medium" ? Math.min(4, safeMaxAniso) : Math.min(16, safeMaxAniso);
      const castOn = q === "high";
      for (let i = 0; i < zombies.length; i++) {
        applyZombieShadows(zombies[i], castOn);
      }
      return { quality: currentQuality, anisotropy: badgeAnisotropy };
    }

    function spawnCoin(x, z, value) {
      if (coins.length >= MAX_COINS) {
        const oldest = coins.shift();
        coinGroup.remove(oldest.mesh);
      }
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.position.set(x, 0.9, z);
      coinGroup.add(mesh);
      coins.push({ mesh, x, y: 0.9, z, value: Math.max(1, value || 5), speed: 6.2, pulled: false });
    }
    function getParticleMat(hex) {
      if (!particleMatPool.has(hex)) particleMatPool.set(hex, new THREE.MeshBasicMaterial({ color: hex }));
      return particleMatPool.get(hex);
    }
    function getTracerMat(hex) {
      const k = hex || 0xffe082;
      if (!tracerMatPool.has(k)) tracerMatPool.set(k, new THREE.MeshBasicMaterial({ color: k }));
      return tracerMatPool.get(k);
    }

    // Shared geometries & materials
    const zPantsMat = new THREE.MeshStandardMaterial({ color: 0x333940, roughness: 0.92 });
    const zArmorMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.35, metalness: 0.78 });
    const zBossAccentMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const zEyeMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    const zFastEyeMat = new THREE.MeshBasicMaterial({ color: 0x38f9ff });
    const zFlashMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

    const zHeadGeo = new THREE.BoxGeometry(0.46, 0.44, 0.44);
    const zEyeGeo = new THREE.BoxGeometry(0.08, 0.06, 0.05);
    const zTorsoGeo = new THREE.BoxGeometry(0.7, 0.74, 0.38);
    const zBigTorsoGeo = new THREE.BoxGeometry(0.92, 0.82, 0.48);
    const zArmGeo = new THREE.BoxGeometry(0.2, 0.2, 0.66);
    const zLegGeo = new THREE.BoxGeometry(0.25, 0.74, 0.26);
    const zHelmetGeo = new THREE.BoxGeometry(0.54, 0.22, 0.52);
    const zShoulderGeo = new THREE.BoxGeometry(0.32, 0.24, 0.36);
    const zHornGeo = new THREE.ConeGeometry(0.09, 0.42, 5);
    const zShadowGeo = new THREE.CircleGeometry(0.76, 10);
    zShadowGeo.rotateX(-Math.PI / 2);
    const zShadowMat = new THREE.MeshBasicMaterial({ color: 0x161412, transparent: true, opacity: 0.45, depthWrite: false });

    const hpBgGeo = new THREE.PlaneGeometry(1.42, 0.18);
    const hpBgMat = new THREE.MeshBasicMaterial({ color: 0x1a1d21, depthWrite: false });
    const hpFillGeo = new THREE.PlaneGeometry(1.3, 0.11);
    const hpFillMat = new THREE.MeshBasicMaterial({ color: 0xe05246, depthWrite: false });
    const zombieBadgeGeo = new THREE.PlaneGeometry(2.25, 0.94);

    const boostCrateGeo = new THREE.BoxGeometry(1.95, 1.62, 1.65);
    const boostTrimGeo = new THREE.BoxGeometry(2.08, 0.24, 1.78);
    const boostTrimMat = new THREE.MeshStandardMaterial({ color: 0x20272d, roughness: 0.6, metalness: 0.5 });
    const boostBadgeGeo = new THREE.PlaneGeometry(3.0, 1.24);

    // Gate geometries scaled proportionally for the 4.3-wide LEFT lane
    const gatePillarGeo = new THREE.BoxGeometry(0.38, 3.8, 0.38);
    const gateHeaderGeo = new THREE.BoxGeometry(3.84, 0.38, 0.42);
    const gateFieldGeo = new THREE.PlaneGeometry(3.2, 3.3);
    const gateBadgeGeo = new THREE.PlaneGeometry(3.4, 1.38);

    const barrelDrumGeo = new THREE.CylinderGeometry(1.05, 1.05, 2.05, 12);
    const barrelBandGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.16, 12);
    const barrelBandMat = new THREE.MeshStandardMaterial({ color: 0x1e2429, roughness: 0.55, metalness: 0.72 });
    const barrelPadGeo = new THREE.CircleGeometry(1.58, 14);
    barrelPadGeo.rotateX(-Math.PI / 2);
    const barrelBadgeGeo = new THREE.PlaneGeometry(3.25, 1.36);

    // Pooled materials for lightweight swarm group zombies (ZERO CanvasTexture redraws!)
    const groupSkinMatPool = new Map();
    const groupShirtMatPool = new Map();
    const groupHpFillMatPool = new Map();
    GROUP_TYPES.forEach((gt) => {
      groupSkinMatPool.set(gt.id, new THREE.MeshStandardMaterial({ color: gt.skin, roughness: 0.88 }));
      groupShirtMatPool.set(gt.id, new THREE.MeshStandardMaterial({ color: gt.shirt, roughness: 0.92 }));
      groupHpFillMatPool.set(gt.id, new THREE.MeshBasicMaterial({ color: gt.hpColor, depthWrite: false }));
    });
    const swarmHpBgGeo = new THREE.PlaneGeometry(0.95, 0.13);
    const swarmHpFillGeo = new THREE.PlaneGeometry(0.86, 0.08);

    const explodeDrumGeo = new THREE.CylinderGeometry(0.7, 0.7, 1.65, 10);
    const explodeDrumMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.32,
      roughness: 0.4,
      metalness: 0.45,
    });
    const explodeStripeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const explodeRingGeo = new THREE.RingGeometry(0.6, 1.1, 18);
    explodeRingGeo.rotateX(-Math.PI / 2);

    const miniGunMetalMat = new THREE.MeshStandardMaterial({ color: 0x22272c, roughness: 0.35, metalness: 0.72 });
    const miniGunBodyGeo = new THREE.BoxGeometry(0.24, 0.34, 1.35);
    const miniGunGuardGeo = new THREE.BoxGeometry(0.28, 0.22, 0.65);
    const miniGunBarrelGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.85, 6);
    const miniGunMagGeo = new THREE.BoxGeometry(0.16, 0.48, 0.24);

    const tracerGeo = new THREE.BoxGeometry(0.14, 0.14, 1.85);
    const critTracerGeo = new THREE.BoxGeometry(0.22, 0.22, 2.35);
    const critTracerMat = new THREE.MeshBasicMaterial({ color: 0xffd60a });
    const particleGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    const popupGeo = new THREE.PlaneGeometry(2.6, 0.74);

    function createMiniWeaponMesh(colorHex) {
      const g = new THREE.Group();
      const accentMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.4,
      });
      g.add(new THREE.Mesh(miniGunBodyGeo, miniGunMetalMat));
      const guard = new THREE.Mesh(miniGunGuardGeo, accentMat);
      guard.position.set(0, 0.04, -0.45);
      g.add(guard);
      const barrel = new THREE.Mesh(miniGunBarrelGeo, miniGunMetalMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.06, -0.95);
      g.add(barrel);
      const mag = new THREE.Mesh(miniGunMagGeo, accentMat);
      mag.position.set(0, -0.34, -0.1);
      mag.rotation.x = 0.22;
      g.add(mag);
      return { group: g, accentMat };
    }

    const boosts = [];
    const gates = [];
    const zombies = [];
    const explodeBarrels = [];
    const tracers = [];
    const particles = [];
    const shockwaves = [];
    const popups = [];
    const hazards = [];
    const pickups = [];
    const eventProps = [];

    const zKingCrownMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x92400e, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.85 });
    const zKingBodyMat = new THREE.MeshStandardMaterial({ color: 0x451a24, roughness: 0.72, metalness: 0.22 });
    const zKingSkinMat = new THREE.MeshStandardMaterial({ color: 0x2f151f, roughness: 0.8 });
    const zShieldBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.75 });
    const zExoPlateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.82 });
    const zArmorBarMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, depthWrite: false });
    const apTracerMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const iceHazardMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.56, side: THREE.DoubleSide, depthWrite: false });
    const toxicHazardMat = new THREE.MeshBasicMaterial({ color: 0x84cc16, transparent: true, opacity: 0.54, side: THREE.DoubleSide, depthWrite: false });
    const rubbleHazardMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
    const hazardPlateGeo = new THREE.PlaneGeometry(3.4, 4.6);
    hazardPlateGeo.rotateX(-Math.PI / 2);
    const pickupGeo = new THREE.OctahedronGeometry(0.62, 0);

    const activeGroups = new Map();
    const claimedBoostIds = new Set();
    const claimedGateIds = new Set();
    let nextBoostId = 1;
    let nextGateId = 1;
    let nextGroupId = 1;
    let activeBarrel = null;
    let nextWeaponIndex = 1;
    let weaponProgress = 0; // Separate monotonic unlock progress (0 -> 100 000)!
    let boostSpawnIndex = 0;
    let gateSpawnIndex = 0;
    let gateTimer = 5.5;
    let zombieSpawnCount = 0;
    let nextBossAtSpawn = 8;
    let bossCycleIndex = 0;
    let groupsSpawned = 0;
    let lastGroupTypeId = 0;
    let soloRemainingBeforeGroup = 2;
    let groupCooldown = 0;
    let zombieSpawnTimer = 0;
    let explodeTimer = 8.0;
    let hazardTimer = 11.0;
    let pickupTimer = 13.0;

    function disposeBoost(b) {
      boostGroup.remove(b.root);
      b.crateMat.dispose();
      b.badgeMat.dispose();
      b.badgeObj.dispose();
    }
    function disposeGate(gt) {
      gateGroup.remove(gt.root);
      gt.pillarMat.dispose();
      gt.fieldMat.dispose();
      gt.badgeMat.dispose();
      gt.badgeObj.dispose();
    }
    function disposeZombie(z) {
      zombieGroup.remove(z.root);
      if (z.hpBadgeMat) z.hpBadgeMat.dispose();
      if (z.hpBadge) z.hpBadge.dispose();
      if (z.ringMesh && z.ringMesh.material) z.ringMesh.material.dispose();
    }
    function disposeBarrel(bar) {
      barrelGroup.remove(bar.root);
      bar.drumMat.dispose();
      bar.padMat.dispose();
      bar.gunAccentMat.dispose();
      bar.badgeMat.dispose();
      bar.badgeObj.dispose();
    }
    function disposePopup(p) {
      fxGroup.remove(p.mesh);
      p.mat.dispose();
      p.tex.dispose();
    }

    function spawnPopup(x, y, z, text, colorHex) {
      if (popups.length >= MAX_POPUPS) {
        const old = popups.shift();
        disposePopup(old);
      }
      const tex = createFloatingPopupTex(text, colorHex);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
      const mesh = new THREE.Mesh(popupGeo, mat);
      mesh.position.set(x, y, z);
      fxGroup.add(mesh);
      popups.push({ mesh, mat, tex, life: 0.78, maxLife: 0.78 });
    }

    function spawnShockwave(x, z, colorHex, maxScale) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(explodeRingGeo, mat);
      mesh.position.set(x, 0.14, z);
      fxGroup.add(mesh);
      shockwaves.push({ mesh, mat, life: 0.45, maxLife: 0.45, maxScale });
    }

    function spawnBoostCrate() {
      const def = boostDefs[boostSpawnIndex % boostDefs.length];
      boostSpawnIndex++;
      const id = nextBoostId++;

      // Scale crate HP with progression so players can't spam-farm crates on LEFT lane
      const hp = Math.round(40 + (boostSpawnIndex - 1) * 55 + Math.pow(boostSpawnIndex, 1.55) * 16);
      // Bounded flat damage reward (capped growth — NEVER exponential!)
      const dmgAdd = def.dmgBase > 0 ? Math.min(12, def.dmgBase + Math.floor((boostSpawnIndex - 1) / 4)) : 0;
      const label =
        def.id === "shield" ? "+1 ЩИТ"
        : def.id === "mult" ? "×2 УРОН"
        : `+${formatNumber(dmgAdd)} УРОН`;

      const root = new THREE.Group();
      const targetZ = -21.5;
      root.position.set(LEFT_X, 0, targetZ - 14);

      const crateMat = new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.36,
        roughness: 0.28,
        metalness: 0.45,
      });

      const crate = new THREE.Mesh(boostCrateGeo, crateMat);
      crate.position.y = 0.85;
      root.add(crate);

      const trim = new THREE.Mesh(boostTrimGeo, boostTrimMat);
      trim.position.y = 0.85;
      root.add(trim);

      const badgeObj = createTextBadgeTexture(formatNumber(hp), label, def.bg, def.hex, "#FFFFFF");
      const badgeMat = new THREE.MeshBasicMaterial({ map: badgeObj.tex, transparent: true, depthWrite: false });
      const badgeMesh = new THREE.Mesh(boostBadgeGeo, badgeMat);
      badgeMesh.position.set(0, 2.55, 0);
      root.add(badgeMesh);

      boostGroup.add(root);
      boosts.push({
        id, collected: false,
        root, crate, crateMat, badgeObj, badgeMat, def,
        dmgAdd, rateAdd: def.rateAdd, shieldAdd: def.shieldAdd, mult: def.mult,
        label, hp, maxHp: hp, z: targetZ - 14, targetZ, flashTimer: 0, shake: 0,
      });
    }

    function spawnBonusGate() {
      const def = gateDefs[gateSpawnIndex % gateDefs.length];
      gateSpawnIndex++;
      const id = nextGateId++;

      const root = new THREE.Group();
      root.position.set(LEFT_X, 0, -58);

      const pillarMat = new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.5,
      });
      const fieldMat = new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const leftPillar = new THREE.Mesh(gatePillarGeo, pillarMat);
      leftPillar.position.set(-1.72, 1.9, 0);
      root.add(leftPillar);

      const rightPillar = new THREE.Mesh(gatePillarGeo, pillarMat);
      rightPillar.position.set(1.72, 1.9, 0);
      root.add(rightPillar);

      const header = new THREE.Mesh(gateHeaderGeo, pillarMat);
      header.position.set(0, 3.85, 0);
      root.add(header);

      const field = new THREE.Mesh(gateFieldGeo, fieldMat);
      field.position.set(0, 1.85, 0);
      root.add(field);

      const badgeObj = createTextBadgeTexture(
        def.text,
        def.positive ? "БОНУС" : "ШТРАФ",
        def.bg,
        def.hex,
        "#FFFFFF"
      );
      const badgeMat = new THREE.MeshBasicMaterial({ map: badgeObj.tex, transparent: true, depthWrite: false });
      const badgeMesh = new THREE.Mesh(gateBadgeGeo, badgeMat);
      badgeMesh.position.set(0, 4.72, 0);
      root.add(badgeMesh);

      gateGroup.add(root);
      gates.push({
        id,
        root, pillarMat, fieldMat, badgeObj, badgeMat, def,
        z: -58, speed: 9.2, triggered: false,
      });
    }

    function spawnExplodingBarrel() {
      const root = new THREE.Group();
      const offsets = [-1.2, 0, 1.2];
      const xOff = offsets[Math.floor(Math.random() * offsets.length)];
      root.position.set(MID_X + xOff, 0, -56);

      const drum = new THREE.Mesh(explodeDrumGeo, explodeDrumMat);
      drum.position.y = 0.85;
      root.add(drum);

      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.73, 0.73, 0.24, 10), explodeStripeMat);
      stripe.position.y = 0.85;
      root.add(stripe);

      const badgeObj = createTextBadgeTexture("!", "ВЗРЫВ", "rgba(56,14,14,0.92)", "#FACC15", "#FACC15");
      const badgeMat = new THREE.MeshBasicMaterial({ map: badgeObj.tex, transparent: true, depthWrite: false });
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.72), badgeMat);
      bm.position.set(0, 2.15, 0);
      root.add(bm);

      explodeGroup.add(root);
      explodeBarrels.push({
        root, x: MID_X + xOff, z: -56, hp: 35, badgeObj, badgeMat, speed: 5.2,
      });
    }

    function spawnWeaponBarrel() {
      if (activeBarrel) {
        disposeBarrel(activeBarrel);
        activeBarrel = null;
      }
      if (nextWeaponIndex >= WEAPONS.length) return;

      const nextWeapon = WEAPONS[nextWeaponIndex];
      const prevUnlock = WEAPONS[nextWeaponIndex - 1].unlockHp;
      const remainingHp = Math.max(1, nextWeapon.unlockHp - weaponProgress);
      const hexStr = "#" + nextWeapon.color.toString(16).padStart(6, "0");

      const root = new THREE.Group();
      root.position.set(RIGHT_X, 3.8, -17.5);

      const drumMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0x7c2d12,
        emissiveIntensity: 0.22,
        roughness: 0.36,
        metalness: 0.58,
      });

      const drum = new THREE.Mesh(barrelDrumGeo, drumMat);
      drum.position.y = 1.0;
      root.add(drum);

      [0.32, 1.0, 1.68].forEach((by) => {
        const ring = new THREE.Mesh(barrelBandGeo, barrelBandMat);
        ring.position.y = by;
        root.add(ring);
      });

      const padMat = new THREE.MeshBasicMaterial({
        color: nextWeapon.color,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      const pad = new THREE.Mesh(barrelPadGeo, padMat);
      pad.position.y = 0.03;
      root.add(pad);

      const miniGun = createMiniWeaponMesh(nextWeapon.color);
      miniGun.group.position.set(0, 2.75, 0);
      miniGun.group.rotation.y = Math.PI * 0.28;
      root.add(miniGun.group);

      const badgeObj = createTextBadgeTexture(
        formatNumber(remainingHp),
        nextWeapon.name,
        "rgba(32, 22, 10, 0.94)",
        hexStr,
        "#FFFFFF"
      );
      const badgeMat = new THREE.MeshBasicMaterial({ map: badgeObj.tex, transparent: true, depthWrite: false });
      const badgeMesh = new THREE.Mesh(barrelBadgeGeo, badgeMat);
      badgeMesh.position.set(0, 4.15, 0);
      root.add(badgeMesh);

      barrelGroup.add(root);
      activeBarrel = {
        root, drum, drumMat, padMat, gunAccentMat: miniGun.accentMat,
        previewGun: miniGun.group, badgeObj, badgeMat,
        nextWeapon, prevUnlock, hp: remainingHp, maxHp: Math.max(1, nextWeapon.unlockHp - prevUnlock),
        unlocked: false, z: -17.5, y: 3.8, flashTimer: 0, shake: 0,
      };
    }

    function spawnZombie(zStart) {
      const zIdx = Math.min(ZOMBIES.length - 1, zombieSpawnCount);
      const spec = ZOMBIES[zIdx];
      zombieSpawnCount++;

      const isBoss = spec.kind === "boss";
      const isBig = spec.kind === "big" || isBoss;
      const isFast = spec.kind === "fast";
      const isArmored = spec.kind === "armored" || isBoss;

      const { skinMat, shirtMat } = getZombieMats(spec);

      const root = new THREE.Group();
      const xOff = isBoss ? 0 : (Math.random() - 0.5) * 1.6;
      const worldX = MID_X + xOff;
      root.position.set(worldX, 0, zStart);

      const shadow = new THREE.Mesh(zShadowGeo, zShadowMat);
      shadow.position.y = 0.025;
      shadow.scale.set(spec.scale, 1, spec.scale);
      root.add(shadow);

      const rig = new THREE.Group();
      root.add(rig);

      const torso = new THREE.Mesh(isBig ? zBigTorsoGeo : zTorsoGeo, shirtMat);
      torso.position.set(0, 1.15, 0);
      torso.rotation.x = isFast ? 0.34 : 0.14;
      rig.add(torso);

      // Armor chest plate & pauldrons for armored / boss zombies
      if (isArmored) {
        const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(isBig ? 0.78 : 0.58, 0.46, 0.5), zArmorMat);
        chestPlate.position.set(0, 1.24, 0.04);
        rig.add(chestPlate);
        [-1, 1].forEach((side) => {
          const pad = new THREE.Mesh(zShoulderGeo, zArmorMat);
          pad.position.set(side * (isBig ? 0.58 : 0.46), 1.48, 0);
          rig.add(pad);
        });
      }

      // Glowing boss chest core
      if (isBoss) {
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), zBossAccentMat);
        core.position.set(0, 1.22, 0.32);
        rig.add(core);
      }

      const head = new THREE.Mesh(zHeadGeo, skinMat);
      head.position.set(0, 1.72, isFast ? 0.18 : 0.08);
      rig.add(head);

      if (isArmored) {
        const helmet = new THREE.Mesh(zHelmetGeo, zArmorMat);
        helmet.position.set(0, 1.88, isFast ? 0.18 : 0.08);
        rig.add(helmet);
      }

      if (isBoss) {
        [-1, 1].forEach((side) => {
          const horn = new THREE.Mesh(zHornGeo, zBossAccentMat);
          horn.position.set(side * 0.24, 2.08, 0.08);
          horn.rotation.z = -side * 0.45;
          rig.add(horn);
        });
      }

      const eyeMatToUse = isFast ? zFastEyeMat : zEyeMat;
      const leftEye = new THREE.Mesh(zEyeGeo, eyeMatToUse);
      leftEye.position.set(-0.1, 1.75, isFast ? 0.4 : 0.3);
      rig.add(leftEye);
      const rightEye = new THREE.Mesh(zEyeGeo, eyeMatToUse);
      rightEye.position.set(0.1, 1.75, isFast ? 0.4 : 0.3);
      rig.add(rightEye);

      const armX = isBig ? 0.56 : 0.45;
      const leftArm = new THREE.Group();
      leftArm.position.set(-armX, 1.38, 0.04);
      const laMesh = new THREE.Mesh(zArmGeo, skinMat);
      laMesh.position.set(0, 0, 0.28);
      leftArm.add(laMesh);
      rig.add(leftArm);

      const rightArm = new THREE.Group();
      rightArm.position.set(armX, 1.38, 0.04);
      const raMesh = new THREE.Mesh(zArmGeo, skinMat);
      raMesh.position.set(0, 0, 0.28);
      rightArm.add(raMesh);
      rig.add(rightArm);

      const leftLeg = new THREE.Group();
      leftLeg.position.set(-0.19, 0.78, 0);
      const llMesh = new THREE.Mesh(zLegGeo, zPantsMat);
      llMesh.position.set(0, -0.36, 0);
      leftLeg.add(llMesh);
      rig.add(leftLeg);

      const rightLeg = new THREE.Group();
      rightLeg.position.set(0.19, 0.78, 0);
      const rlMesh = new THREE.Mesh(zLegGeo, zPantsMat);
      rlMesh.position.set(0, -0.36, 0);
      rightLeg.add(rlMesh);
      rig.add(rightLeg);

      rig.scale.set(spec.scale, spec.scale, spec.scale);

      const badgeY = 2.65 + (spec.scale - 1) * 1.9;
      const barY = 2.15 + (spec.scale - 1) * 1.7;
      const badgeStroke = isBoss ? "#FF3B30" : isArmored ? "#60A5FA" : isFast ? "#38F9FF" : "#E05246";
      const subLabel = isBoss ? `БОСС • ${spec.name}` : spec.name;

      const tierIndex = Math.max(0, nextWeaponIndex - 1);
      const tierRatio = tierIndex / (WEAPONS.length - 1);
      // Scale enemy HP (+15% paired with +15% weapon damage; bosses scale harder so they remain exciting!)
      const scaledHp = Math.round(spec.hp * 1.15 * (1 + tierRatio * (isBoss ? 0.88 : 0.52)));

      const hpBadge = createTextBadgeTexture(
        formatNumber(scaledHp),
        subLabel,
        isBoss ? "rgba(62, 10, 14, 0.95)" : "rgba(42, 14, 14, 0.92)",
        badgeStroke,
        "#FFFFFF"
      );
      const hpBadgeMat = new THREE.MeshBasicMaterial({ map: hpBadge.tex, transparent: true, depthWrite: false });
      const hpNumberMesh = new THREE.Mesh(zombieBadgeGeo, hpBadgeMat);
      hpNumberMesh.position.set(0, badgeY, 0);
      root.add(hpNumberMesh);

      const hpGroup = new THREE.Group();
      hpGroup.position.set(0, barY, 0);
      hpGroup.add(new THREE.Mesh(hpBgGeo, hpBgMat));
      const hpFill = new THREE.Mesh(hpFillGeo, hpFillMat);
      hpFill.position.z = 0.01;
      hpGroup.add(hpFill);
      root.add(hpGroup);

      if (currentQuality === "high") {
        torso.castShadow = true;
        head.castShadow = true;
      }
      zombieGroup.add(root);

      const kindSpeedMult = isFast ? 1.32 : isBoss ? 0.85 : isBig ? 0.92 : 1.0;
      const baseSpeed = 4.6 + Math.min(2.6, zombieSpawnCount * 0.06);
      zombies.push({
        root, rig, torso, head, shirtMat, skinMat, spec, isBoss,
        bossKind: isBoss ? "elite" : null,
        isSwarm: false, groupId: 0, laneIndex: 1,
        leftArm, rightArm, leftLeg, rightLeg, hpFill, hpBarHalf: 0.65,
        hpBadge, hpBadgeMat,
        worldX, xOff, z: zStart, hp: scaledHp, maxHp: scaledHp,
        armor: 0, maxArmor: 0, armorFill: null, shieldMesh: null, ringMesh: null,
        phaseNum: 1, summonCooldown: 0, waveCooldown: 0, slowTimer: 0, stunTimer: 0, extraSlowPct: 0,
        rpReward: isBoss ? 1 : 0,
        flashTimer: 0, hitTilt: 0, phase: Math.random() * Math.PI * 2,
        yawBase: 0,
        walkSpeed: baseSpeed * ZOMBIE_SPEED_MULTIPLIER * kindSpeedMult,
        alive: true,
      });
    }

    // Dedicated Special Bosses for Desert Run 3.0:
    //  - "king"    = Король заражённых (3 phases, spiked crown, summons, rage speed, shockwave!)
    //  - "armored" = Бронированный (riot shield, blue armor bar, 55% dmg reduction until armor broken!)
    function spawnSpecialBoss(kind, zStart) {
      const isKing = kind === "king";
      const tierIndex = Math.max(0, nextWeaponIndex - 1);
      const tierScale = 1 + tierIndex * 0.24;
      const baseHp = isKing ? 2400 : 1100;
      const scaledHp = Math.round(baseHp * tierScale);
      const maxArmor = isKing ? 0 : Math.round(680 * tierScale * (currentLocationId === "military_base" ? 1.2 : 1.0));
      const name = isKing ? "Король заражённых" : "Бронированный";
      const spec = { id: isKing ? 25 : 26, name, hp: scaledHp, kind: isKing ? "boss" : "armored" };

      const root = new THREE.Group();
      root.position.set(MID_X, 0, zStart);

      const shadow = new THREE.Mesh(zShadowGeo, zShadowMat);
      shadow.position.y = 0.03;
      const bossScale = isKing ? 1.72 : 1.48;
      shadow.scale.set(bossScale * 1.1, 1, bossScale * 1.1);
      root.add(shadow);

      // Glowing ground boss ring
      const ringMat = new THREE.MeshBasicMaterial({
        color: isKing ? 0xef4444 : 0x38bdf8,
        transparent: true,
        opacity: 0.58,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(explodeRingGeo, ringMat);
      ringMesh.position.y = 0.06;
      ringMesh.scale.set(isKing ? 2.1 : 1.85, isKing ? 2.1 : 1.85, 1);
      root.add(ringMesh);

      const rig = new THREE.Group();
      root.add(rig);

      const shirtMat = isKing ? zKingBodyMat : zExoPlateMat;
      const skinMat = isKing ? zKingSkinMat : zArmorMat;

      const torso = new THREE.Mesh(zBigTorsoGeo, shirtMat);
      torso.position.set(0, 1.15, 0);
      rig.add(torso);

      const head = new THREE.Mesh(zHeadGeo, skinMat);
      head.position.set(0, 1.74, 0.08);
      rig.add(head);

      let shieldMesh = null;
      if (isKing) {
        // Spiked crimson-gold crown + shoulder spikes + pulsing core
        for (let s = -2; s <= 2; s++) {
          const spike = new THREE.Mesh(zHornGeo, zKingCrownMat);
          spike.position.set(s * 0.11, 2.14, 0.08 + Math.abs(s) * 0.03);
          spike.scale.set(0.85, s === 0 ? 1.35 : 0.95, 0.85);
          rig.add(spike);
        }
        [-1, 1].forEach((side) => {
          const pad = new THREE.Mesh(zShoulderGeo, zKingCrownMat);
          pad.position.set(side * 0.62, 1.52, 0);
          rig.add(pad);
          const shoulderSpike = new THREE.Mesh(zHornGeo, zBossAccentMat);
          shoulderSpike.position.set(side * 0.72, 1.8, 0);
          shoulderSpike.rotation.z = -side * 0.55;
          rig.add(shoulderSpike);
        });
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), zBossAccentMat);
        core.position.set(0, 1.24, 0.36);
        rig.add(core);
      } else {
        // Heavy exo-armor plates + front riot shield slab + armored helmet
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.56), zExoPlateMat);
        plate.position.set(0, 1.24, 0.04);
        rig.add(plate);
        const helmet = new THREE.Mesh(zHelmetGeo, zExoPlateMat);
        helmet.position.set(0, 1.92, 0.08);
        rig.add(helmet);
        [-1, 1].forEach((side) => {
          const pad = new THREE.Mesh(zShoulderGeo, zShieldBlueMat);
          pad.position.set(side * 0.66, 1.5, 0);
          rig.add(pad);
        });
        shieldMesh = new THREE.Group();
        const slab = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.48, 0.16), zExoPlateMat);
        slab.position.set(0, 1.05, 0.58);
        shieldMesh.add(slab);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.22, 0.2), zShieldBlueMat);
        trim.position.set(0, 1.42, 0.6);
        shieldMesh.add(trim);
        rig.add(shieldMesh);
      }

      const eyeMatToUse = isKing ? zBossAccentMat : zFastEyeMat;
      const leftEye = new THREE.Mesh(zEyeGeo, eyeMatToUse);
      leftEye.position.set(-0.1, 1.76, 0.32);
      rig.add(leftEye);
      const rightEye = new THREE.Mesh(zEyeGeo, eyeMatToUse);
      rightEye.position.set(0.1, 1.76, 0.32);
      rig.add(rightEye);

      const leftArm = new THREE.Group();
      leftArm.position.set(-0.6, 1.38, 0.04);
      const laMesh = new THREE.Mesh(zArmGeo, skinMat);
      laMesh.position.set(0, 0, 0.28);
      leftArm.add(laMesh);
      rig.add(leftArm);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.6, 1.38, 0.04);
      const raMesh = new THREE.Mesh(zArmGeo, skinMat);
      raMesh.position.set(0, 0, 0.28);
      rightArm.add(raMesh);
      rig.add(rightArm);

      const leftLeg = new THREE.Group();
      leftLeg.position.set(-0.22, 0.78, 0);
      const llMesh = new THREE.Mesh(zLegGeo, zPantsMat);
      llMesh.position.set(0, -0.36, 0);
      leftLeg.add(llMesh);
      rig.add(leftLeg);

      const rightLeg = new THREE.Group();
      rightLeg.position.set(0.22, 0.78, 0);
      const rlMesh = new THREE.Mesh(zLegGeo, zPantsMat);
      rlMesh.position.set(0, -0.36, 0);
      rightLeg.add(rlMesh);
      rig.add(rightLeg);

      rig.scale.set(bossScale, bossScale, bossScale);

      const badgeY = 2.65 + (bossScale - 1) * 2.15;
      const barY = 2.15 + (bossScale - 1) * 1.9;
      const hpBadge = createTextBadgeTexture(
        formatNumber(scaledHp),
        isKing ? "КОРОЛЬ БОСС" : "БРОНИРОВАННЫЙ",
        isKing ? "rgba(70, 8, 12, 0.96)" : "rgba(10, 32, 52, 0.96)",
        isKing ? "#EF4444" : "#38BDF8",
        "#FFFFFF"
      );
      const hpBadgeMat = new THREE.MeshBasicMaterial({ map: hpBadge.tex, transparent: true, depthWrite: false });
      const hpNumberMesh = new THREE.Mesh(zombieBadgeGeo, hpBadgeMat);
      hpNumberMesh.position.set(0, badgeY, 0);
      hpNumberMesh.scale.set(1.22, 1.22, 1);
      root.add(hpNumberMesh);

      const hpGroup = new THREE.Group();
      hpGroup.position.set(0, barY, 0);
      hpGroup.add(new THREE.Mesh(hpBgGeo, hpBgMat));
      const hpFill = new THREE.Mesh(hpFillGeo, hpFillMat);
      hpFill.position.z = 0.01;
      hpGroup.add(hpFill);

      let armorFill = null;
      if (maxArmor > 0) {
        const armorBg = new THREE.Mesh(hpBgGeo, hpBgMat);
        armorBg.position.set(0, 0.2, 0);
        hpGroup.add(armorBg);
        armorFill = new THREE.Mesh(hpFillGeo, zArmorBarMat);
        armorFill.position.set(0, 0.2, 0.01);
        hpGroup.add(armorFill);
      }
      root.add(hpGroup);

      if (currentQuality === "high") {
        torso.castShadow = true;
        head.castShadow = true;
      }
      zombieGroup.add(root);

      spawnShockwave(MID_X, zStart, isKing ? 0xef4444 : 0x38bdf8, 5.2);
      spawnPopup(MID_X, 3.8, zStart, isKing ? "КОРОЛЬ ЗАРАЖЁННЫХ!" : "БРОНИРОВАННЫЙ!", isKing ? "#EF4444" : "#38BDF8");

      zombies.push({
        root, rig, torso, head, shirtMat, skinMat, spec, isBoss: true,
        bossKind: kind,
        isSwarm: false, groupId: 0, laneIndex: 1,
        leftArm, rightArm, leftLeg, rightLeg, hpFill, hpBarHalf: 0.65,
        hpBadge, hpBadgeMat,
        worldX: MID_X, xOff: 0, z: zStart, hp: scaledHp, maxHp: scaledHp,
        armor: maxArmor, maxArmor, armorFill, shieldMesh, ringMesh,
        phaseNum: 1, summonCooldown: 6.5, waveCooldown: 4.5, slowTimer: 0, stunTimer: 0, extraSlowPct: 0,
        rpReward: isKing ? 4 : 2,
        flashTimer: 0, hitTilt: 0, phase: 0,
        yawBase: 0,
        walkSpeed: (isKing ? 2.55 : 2.15) * ZOMBIE_SPEED_MULTIPLIER,
        alive: true,
      });
    }

    function spawnHazard() {
      if (hazards.length >= 1) return;
      const cond = global.DesertTactics && global.DesertTactics.LOCATION_CONDITIONS
        ? global.DesertTactics.LOCATION_CONDITIONS[currentLocationId]
        : null;
      const type = cond ? cond.hazardType : "none";
      if (type !== "ice" && type !== "toxic" && type !== "rubble") return;
      const laneIdx = Math.floor(Math.random() * 3);
      const x = lanePositions[laneIdx];
      const root = new THREE.Group();
      root.position.set(x, 0.04, -62);
      if (type === "rubble") {
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.9), rubbleHazardMat);
        b1.position.set(-0.6, 0.32, 0);
        b1.rotation.y = 0.25;
        root.add(b1);
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.8), rubbleHazardMat);
        b2.position.set(0.65, 0.25, 0.2);
        b2.rotation.y = -0.35;
        root.add(b2);
      } else {
        const plate = new THREE.Mesh(hazardPlateGeo, type === "ice" ? iceHazardMat : toxicHazardMat);
        root.add(plate);
      }
      hazardGroup.add(root);
      hazards.push({ root, type, laneIdx, x, z: -62, speed: 9.2, hit: false });
    }

    function spawnEnvPickup() {
      if (pickups.length >= 1) return;
      const cond = global.DesertTactics && global.DesertTactics.LOCATION_CONDITIONS
        ? global.DesertTactics.LOCATION_CONDITIONS[currentLocationId]
        : null;
      const label = cond ? cond.pickupLabel : "БОНУС";
      const colorHex = cond ? cond.pickupColor : "#facc15";
      const colorNum = parseInt(colorHex.replace("#", ""), 16) || 0xfacc15;
      const laneIdx = Math.floor(Math.random() * 3);
      const x = lanePositions[laneIdx];
      const root = new THREE.Group();
      root.position.set(x, 0, -56);
      const mat = new THREE.MeshStandardMaterial({ color: colorNum, emissive: colorNum, emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.6 });
      const gem = new THREE.Mesh(pickupGeo, mat);
      gem.position.y = 1.1;
      root.add(gem);
      const badgeObj = createTextBadgeTexture("★", label, "rgba(12, 24, 34, 0.94)", colorHex, colorHex);
      const badgeMat = new THREE.MeshBasicMaterial({ map: badgeObj.tex, transparent: true, depthWrite: false });
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.92), badgeMat);
      bm.position.set(0, 2.35, 0);
      root.add(bm);
      pickupGroup.add(root);
      pickups.push({ root, gem, mat, badgeObj, badgeMat, laneIdx, x, z: -56, speed: 9.4, locId: currentLocationId, label, colorHex, colorNum });
    }

    // Ultra-lightweight pooled swarm zombie (no CanvasTexture badge, zero material cloning!)
    function spawnSwarmZombie(groupDef, groupId, laneIndex, worldX, zStart) {
      const skinMat = groupSkinMatPool.get(groupDef.id);
      const shirtMat = groupShirtMatPool.get(groupDef.id);
      const hpFillMatForGroup = groupHpFillMatPool.get(groupDef.id);
      const scale = groupDef.scaleMin + Math.random() * (groupDef.scaleMax - groupDef.scaleMin);
      const yawBase = (Math.random() - 0.5) * 0.18;

      const root = new THREE.Group();
      root.position.set(worldX, 0, zStart);

      const shadow = new THREE.Mesh(zShadowGeo, zShadowMat);
      shadow.position.y = 0.025;
      shadow.scale.set(scale * 0.9, 1, scale * 0.9);
      root.add(shadow);

      const rig = new THREE.Group();
      rig.rotation.y = yawBase;
      root.add(rig);

      const torso = new THREE.Mesh(zTorsoGeo, shirtMat);
      torso.position.set(0, 1.15, 0);
      torso.rotation.x = 0.16;
      rig.add(torso);

      const head = new THREE.Mesh(zHeadGeo, skinMat);
      head.position.set(0, 1.72, 0.08);
      rig.add(head);

      const leftEye = new THREE.Mesh(zEyeGeo, zEyeMat);
      leftEye.position.set(-0.1, 1.75, 0.3);
      rig.add(leftEye);
      const rightEye = new THREE.Mesh(zEyeGeo, zEyeMat);
      rightEye.position.set(0.1, 1.75, 0.3);
      rig.add(rightEye);

      const leftArm = new THREE.Group();
      leftArm.position.set(-0.45, 1.38, 0.04);
      const laMesh = new THREE.Mesh(zArmGeo, skinMat);
      laMesh.position.set(0, 0, 0.26);
      leftArm.add(laMesh);
      rig.add(leftArm);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.45, 1.38, 0.04);
      const raMesh = new THREE.Mesh(zArmGeo, skinMat);
      raMesh.position.set(0, 0, 0.26);
      rightArm.add(raMesh);
      rig.add(rightArm);

      const leftLeg = new THREE.Group();
      leftLeg.position.set(-0.19, 0.78, 0);
      const llMesh = new THREE.Mesh(zLegGeo, zPantsMat);
      llMesh.position.set(0, -0.36, 0);
      leftLeg.add(llMesh);
      rig.add(leftLeg);

      const rightLeg = new THREE.Group();
      rightLeg.position.set(0.19, 0.78, 0);
      const rlMesh = new THREE.Mesh(zLegGeo, zPantsMat);
      rlMesh.position.set(0, -0.36, 0);
      rightLeg.add(rlMesh);
      rig.add(rightLeg);

      rig.scale.set(scale, scale, scale);

      // Compact slim HP bar (no canvas redraw cost!)
      const hpGroup = new THREE.Group();
      hpGroup.position.set(0, 1.98 * scale + 0.14, 0);
      hpGroup.add(new THREE.Mesh(swarmHpBgGeo, hpBgMat));
      const hpFill = new THREE.Mesh(swarmHpFillGeo, hpFillMatForGroup);
      hpFill.position.z = 0.01;
      hpGroup.add(hpFill);
      root.add(hpGroup);

      if (currentQuality === "high") {
        torso.castShadow = true;
        head.castShadow = true;
      }
      zombieGroup.add(root);

      const tierIndex = Math.max(0, nextWeaponIndex - 1);
      // Swarm zombies scale gently with +15% balanced weapon damage
      const scaledSwarmHp = Math.round(groupDef.hp * 1.15 * (1 + tierIndex * 0.065));
      const speedJitter = 0.92 + Math.random() * 0.16;
      zombies.push({
        root, rig, torso, head, shirtMat, skinMat,
        spec: { id: -groupDef.id, name: groupDef.label, hp: scaledSwarmHp },
        isBoss: false, bossKind: null, isSwarm: true, groupId, laneIndex,
        leftArm, rightArm, leftLeg, rightLeg, hpFill, hpBarHalf: 0.43,
        hpBadge: null, hpBadgeMat: null,
        worldX, xOff: worldX - lanePositions[laneIndex],
        z: zStart, hp: scaledSwarmHp, maxHp: scaledSwarmHp,
        armor: 0, maxArmor: 0, armorFill: null, shieldMesh: null, ringMesh: null,
        phaseNum: 1, summonCooldown: 0, waveCooldown: 0, slowTimer: 0, stunTimer: 0, extraSlowPct: 0,
        rpReward: 0,
        flashTimer: 0, hitTilt: 0, phase: Math.random() * Math.PI * 2,
        yawBase,
        walkSpeed: groupDef.baseSpeed * ZOMBIE_SPEED_MULTIPLIER * speedJitter,
        alive: true,
      });
    }

    function spawnZombieGroup(forcedTypeId, customFrontZ) {
      const availableBudget = MAX_ACTIVE_ZOMBIES - zombies.length;
      if (availableBudget < 4) return false;

      let groupDef;
      if (forcedTypeId) {
        groupDef = GROUP_TYPES.find((g) => g.id === forcedTypeId) || GROUP_TYPES[0];
      } else {
        // Gradual difficulty ramp without spamming giant hordes back-to-back
        const pool = [];
        pool.push(GROUP_TYPES[0]);
        if (groupsSpawned >= 1) pool.push(GROUP_TYPES[1]);
        if (groupsSpawned >= 2 && lastGroupTypeId !== 3) pool.push(GROUP_TYPES[2]);
        groupDef = pool[Math.floor(Math.random() * pool.length)];
      }

      const rawCount = groupDef.minCount + Math.floor(Math.random() * (groupDef.maxCount - groupDef.minCount + 1));
      const count = Math.min(rawCount, availableBudget);
      if (count < 4) return false;

      // Decide 1 lane (middle) vs multiple lanes (middle + flank lane(s))
      const useMultiLane = Math.random() < groupDef.multiLaneChance;
      let lanes;
      if (!useMultiLane) {
        lanes = [1];
      } else if (groupDef.id === 3 && count >= 12 && Math.random() < 0.45) {
        lanes = [0, 1, 2];
      } else {
        lanes = Math.random() < 0.5 ? [0, 1] : [1, 2];
      }

      const groupId = nextGroupId++;
      const frontZ = typeof customFrontZ === "number" ? customFrontZ : -60;
      const colOffsets = [-1.24, 0, 1.24]; // Safe non-overlapping spacing inside 4.3-wide lane
      const rowSpacing = 2.08;

      activeGroups.set(groupId, {
        id: groupId,
        typeId: groupDef.id,
        label: groupDef.label,
        total: count,
        remaining: count,
        rewardDmg: groupDef.rewardDmg,
        hadEscape: false,
      });

      // Distribute zombies evenly across chosen lanes in neat non-overlapping rows
      const laneCounts = new Map();
      lanes.forEach((l) => laneCounts.set(l, 0));

      for (let i = 0; i < count; i++) {
        const laneIndex = lanes[i % lanes.length];
        const idxInLane = laneCounts.get(laneIndex);
        laneCounts.set(laneIndex, idxInLane + 1);

        const row = Math.floor(idxInLane / colOffsets.length);
        const col = idxInLane % colOffsets.length;
        // Center partial last row cleanly for visual balance
        const laneCenter = lanePositions[laneIndex];
        const xJitter = (Math.random() - 0.5) * 0.14;
        const zJitter = (Math.random() - 0.5) * 0.22;
        const flankBackOffset = laneIndex === 1 ? 0 : -5.5; // Keep flank packs behind boost/barrel

        const wx = laneCenter + colOffsets[col] + xJitter;
        const wz = frontZ + flankBackOffset - row * rowSpacing + zJitter;
        spawnSwarmZombie(groupDef, groupId, laneIndex, wx, wz);
      }

      groupsSpawned++;
      lastGroupTypeId = groupDef.id;
      groupCooldown = groupDef.id === 3 ? 11.5 : 8.5;

      const labelColor = "#" + groupDef.hpColor.toString(16).padStart(6, "0");
      spawnPopup(MID_X, 3.0, frontZ, `${groupDef.label} ×${count}`, labelColor);
      return true;
    }

    function spawnBurst(x, y, z, colorHex, count) {
      if (!showParticles) return;
      const mat = getParticleMat(colorHex);
      const allowed = Math.min(count, MAX_PARTICLES - particles.length);
      for (let i = 0; i < allowed; i++) {
        const mesh = new THREE.Mesh(particleGeo, mat);
        mesh.position.set(x, y, z);
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.8 + Math.random() * 5.2;
        fxGroup.add(mesh);
        particles.push({
          mesh,
          vx: Math.cos(angle) * speed,
          vy: 2.4 + Math.random() * 5.0,
          vz: Math.sin(angle) * speed,
          life: 0.4 + Math.random() * 0.24,
          maxLife: 0.64,
        });
      }
    }

    function spawnTracer(startPos, colorHex, isCrit, targetX, laneIndex, opts) {
      if (tracers.length >= MAX_TRACERS) {
        const oldest = tracers.shift();
        fxGroup.remove(oldest.mesh);
      }
      const options = opts || {};
      const isAp = tacticalStats.armorPierce >= 0.24 && !isCrit && !options.customColor;
      const mesh = new THREE.Mesh(
        isCrit ? critTracerGeo : tracerGeo,
        options.customColor ? getTracerMat(options.customColor) : isCrit ? critTracerMat : isAp ? apTracerMat : getTracerMat(colorHex)
      );
      mesh.position.copy(startPos);
      fxGroup.add(mesh);
      tracers.push({
        mesh,
        x: startPos.x,
        y: startPos.y,
        z: startPos.z,
        targetX: typeof targetX === "number" ? targetX : startPos.x,
        laneIndex: typeof laneIndex === "number" ? laneIndex : 1,
        speed: options.speed || (isCrit ? 86 : 76),
        life: 1.4,
        isCrit: !!isCrit,
        customDamage: typeof options.customDamage === "number" ? options.customDamage : null,
      });
    }

    function reset() {
      for (let i = 0; i < boosts.length; i++) disposeBoost(boosts[i]);
      for (let i = 0; i < gates.length; i++) disposeGate(gates[i]);
      for (let i = 0; i < zombies.length; i++) disposeZombie(zombies[i]);
      for (let i = 0; i < explodeBarrels.length; i++) {
        explodeGroup.remove(explodeBarrels[i].root);
        explodeBarrels[i].badgeMat.dispose();
        explodeBarrels[i].badgeObj.dispose();
      }
      for (let i = 0; i < popups.length; i++) disposePopup(popups[i]);
      for (let i = 0; i < shockwaves.length; i++) {
        fxGroup.remove(shockwaves[i].mesh);
        shockwaves[i].mat.dispose();
      }
      for (let i = 0; i < coins.length; i++) {
        coinGroup.remove(coins[i].mesh);
      }
      for (let i = 0; i < hazards.length; i++) {
        hazardGroup.remove(hazards[i].root);
      }
      for (let i = 0; i < pickups.length; i++) {
        pickupGroup.remove(pickups[i].root);
        pickups[i].mat.dispose();
        pickups[i].badgeMat.dispose();
        pickups[i].badgeObj.dispose();
      }
      for (let i = 0; i < eventProps.length; i++) {
        eventGroup.remove(eventProps[i].root);
        eventProps[i].mat.dispose();
        eventProps[i].badgeMat.dispose();
        eventProps[i].badgeObj.dispose();
      }
      if (activeBarrel) disposeBarrel(activeBarrel);
      while (fxGroup.children.length > 0) fxGroup.remove(fxGroup.children[0]);

      boosts.length = 0;
      gates.length = 0;
      zombies.length = 0;
      explodeBarrels.length = 0;
      coins.length = 0;
      hazards.length = 0;
      pickups.length = 0;
      eventProps.length = 0;
      tracers.length = 0;
      particles.length = 0;
      shockwaves.length = 0;
      popups.length = 0;
      activeGroups.clear();
      claimedBoostIds.clear();
      claimedGateIds.clear();

      activeBarrel = null;
      nextBoostId = 1;
      nextGateId = 1;
      nextWeaponIndex = 1;
      weaponProgress = 0;
      boostSpawnIndex = 0;
      gateSpawnIndex = 0;
      gateTimer = 4.2;
      zombieSpawnCount = 0;
      nextBossAtSpawn =
        combatMissionHint === "DEFEAT_ARMORED" || combatMissionHint === "DEFEAT_KING"
          ? 4
          : currentLocationId === "military_base"
            ? 6
            : 8;
      bossCycleIndex = 0;
      groupsSpawned = 0;
      lastGroupTypeId = 0;
      soloRemainingBeforeGroup = 2;
      groupCooldown = 5.0;
      zombieSpawnTimer = 1.6;
      explodeTimer = 7.0;
      hazardTimer = 11.0;
      pickupTimer = 13.0;

      spawnBoostCrate();
      boosts[0].z = -21.5;
      boosts[0].root.position.z = -21.5;

      spawnBonusGate();
      gates[0].z = -38;
      gates[0].root.position.z = -38;

      spawnWeaponBarrel();
      if (activeBarrel) {
        activeBarrel.y = 0;
        activeBarrel.root.position.y = 0;
      }

      // Opening wave: 2 solo zombies followed by a small group (type 1, 50 HP each)
      spawnZombie(-30);
      spawnZombie(-46);
      spawnZombieGroup(1, -56);
    }

    function damageZombie(z, amount, isCrit, callbacks) {
      if (!z.alive) return;
      let finalDmg = amount;
      if (z.isBoss && tacticalStats.bossDmgPct > 0) {
        finalDmg *= 1 + tacticalStats.bossDmgPct;
      }
      if ((z.isBoss || (z.spec && z.spec.kind === "armored")) && tacticalStats.specialAmmo > 0) {
        finalDmg *= 1 + 0.14 * tacticalStats.specialAmmo;
      }

      // Apply Armored boss shield pool (55% damage reduction until armor shatters; armorPierce cuts through!)
      if (z.armor > 0) {
        const effectiveMitigation = 0.55 * (1 - tacticalStats.armorPierce);
        const armorDmg = finalDmg * (1 + tacticalStats.armorPierce * 0.65);
        z.armor = Math.max(0, z.armor - armorDmg);
        finalDmg = finalDmg * (1 - effectiveMitigation);
        if (z.armorFill && z.maxArmor > 0) {
          const arRatio = Math.max(0, z.armor / z.maxArmor);
          z.armorFill.scale.x = Math.max(0.01, arRatio);
          z.armorFill.position.x = -(1 - arRatio) * z.hpBarHalf;
        }
        if (z.armor <= 0.001) {
          if (z.shieldMesh) z.shieldMesh.visible = false;
          if (z.armorFill) z.armorFill.visible = false;
          z.z -= 1.1;
          spawnBurst(z.worldX, 1.5, z.z, 0x38bdf8, 14);
          spawnShockwave(z.worldX, z.z, 0x38bdf8, 4.4);
          if (showDamagePopups) spawnPopup(z.worldX, 3.6, z.z, "БРОНЯ ПРОБИТА!", "#38BDF8");
        }
      }

      // Cryo special mod slows hit enemies temporarily
      if (tacticalStats.slowPct > 0) {
        z.slowTimer = 1.6;
      }

      z.hp -= finalDmg;
      z.flashTimer = 0.08;
      z.hitTilt = z.isSwarm ? 0.24 : 0.32;
      z.torso.material = zFlashMat;
      z.head.material = zFlashMat;
      z.z -= isCrit ? 0.38 : 0.16;

      // King Boss 3-phase transitions
      if (z.bossKind === "king" && z.alive && z.hp > 0) {
        const ratioHp = z.hp / z.maxHp;
        if (z.phaseNum === 1 && ratioHp <= 0.66) {
          z.phaseNum = 2;
          z.walkSpeed *= 1.25;
          spawnShockwave(z.worldX, z.z, 0xf97316, 6.0);
          spawnPopup(z.worldX, 4.0, z.z, "ФАЗА II • ЯРОСТЬ!", "#F97316");
        } else if (z.phaseNum === 2 && ratioHp <= 0.33) {
          z.phaseNum = 3;
          z.waveCooldown = 1.5;
          spawnShockwave(z.worldX, z.z, 0xef4444, 7.2);
          spawnPopup(z.worldX, 4.1, z.z, "ФАЗА III • ВОЛНА!", "#EF4444");
        }
      }

      const ratio = Math.max(0, z.hp / z.maxHp);
      z.hpFill.scale.x = Math.max(0.01, ratio);
      z.hpFill.position.x = -(1 - ratio) * z.hpBarHalf;

      if (isCrit && showDamagePopups && (!z.isSwarm || Math.random() < 0.45)) {
        spawnPopup(z.worldX, z.isSwarm ? 2.2 : 2.8, z.z, `КРИТ ${formatNumber(finalDmg)}`, "#FACC15");
      }

      if (z.hp <= 0.001) {
        z.alive = false;
        const zx = z.worldX;
        const zz = z.z;
        const wasBoss = z.isBoss;
        const wasSwarm = z.isSwarm;
        const bKind = z.bossKind;
        const bName = z.spec ? z.spec.name : "Босс";
        const bRp = z.rpReward || 0;
        spawnBurst(zx, wasSwarm ? 0.95 : 1.2, zz, bKind === "armored" ? 0x38bdf8 : wasBoss ? 0xff3b30 : 0x7ea35b, wasBoss ? 18 : wasSwarm ? 5 : 9);
        if (!wasSwarm) {
          spawnShockwave(zx, zz, bKind === "armored" ? 0x38bdf8 : wasBoss ? 0xff3b30 : 0x7ea35b, wasBoss ? 5.8 : 2.2);
        }

        // Drop spinning gold coins (Special bosses drop generous coin & RP rewards!)
        const coinValue = bKind === "king" ? 30 : bKind === "armored" ? 22 : wasBoss ? 25 : wasSwarm ? 4 : 8 + Math.floor((z.spec.id || 1) * 0.6);
        spawnCoin(zx, zz, coinValue);
        if (wasBoss) {
          spawnCoin(zx - 0.9, zz - 0.5, bKind === "king" ? 25 : 16);
          spawnCoin(zx + 0.9, zz - 0.5, bKind === "king" ? 25 : 16);
        }
        if (bRp > 0 && showDamagePopups) {
          spawnPopup(zx, 3.6, zz, `+${bRp} ОИ!`, "#A78BFA");
        }

        const gid = z.groupId;
        const idx = zombies.indexOf(z);
        if (idx !== -1) {
          disposeZombie(z);
          zombies.splice(idx, 1);
        }

        if (callbacks.onZombieDefeated) callbacks.onZombieDefeated(wasBoss);
        if ((bKind === "king" || bKind === "armored") && callbacks.onBossDefeated) {
          callbacks.onBossDefeated(bKind, bName, bRp, coinValue + (bKind === "king" ? 50 : 32));
        }
        if (z.isEventElite && callbacks.onEventEntityCleared) {
          callbacks.onEventEntityCleared(z.eventId, z.eventTitle, z.eventCoins || 45, z.eventRp || 2);
        }

        // Track group wipe & award bonus damage strictly ONCE per group!
        if (gid > 0 && activeGroups.has(gid)) {
          const grp = activeGroups.get(gid);
          grp.remaining--;
          if (grp.remaining <= 0 && !grp.rewarded) {
            grp.rewarded = true;
            activeGroups.delete(gid);
            if (!grp.hadEscape) {
              spawnShockwave(zx, zz, 0xfacc15, 3.8);
              if (showDamagePopups) spawnPopup(zx, 2.9, zz, `+${grp.rewardDmg} УРОН!`, "#FACC15");
              spawnCoin(zx, zz - 0.8, 12);
              if (callbacks.onGroupCleared) {
                callbacks.onGroupCleared({
                  label: grp.label,
                  count: grp.total,
                  rewardDmg: grp.rewardDmg,
                });
              }
            }
          }
        }
      } else {
        if (!z.isSwarm && z.hpBadge) {
          const subLabel = z.bossKind === "king" ? "КОРОЛЬ БОСС" : z.bossKind === "armored" ? "БРОНИРОВАННЫЙ" : z.isBoss ? `БОСС • ${z.spec.name}` : z.spec.name;
          z.hpBadge.update(formatNumber(z.hp), subLabel);
        }
        spawnBurst(z.worldX, z.isSwarm ? 1.05 : 1.25, z.z + 0.3, z.armor > 0 ? 0x38bdf8 : isCrit ? 0xfacc15 : 0xffe082, isCrit ? 3 : 2);
      }
    }

    function update(dt, baseShotDamage, combatMult, soldierX, callbacks) {
      const nowMs = performance.now();
      const mult = Math.max(1, combatMult || 1);
      const effectiveCombatDamage = baseShotDamage * mult;

      if (boosts.length === 0) spawnBoostCrate();

      // LEFT lane shootable boost crates
      for (let i = boosts.length - 1; i >= 0; i--) {
        const b = boosts[i];
        b.z = THREE.MathUtils.lerp(b.z, b.targetZ, Math.min(1, dt * 6));
        b.shake = Math.max(0, b.shake - dt * 6);
        b.root.position.set(LEFT_X + Math.sin(nowMs * 0.06) * b.shake * 0.18, 0, b.z);
        b.crate.rotation.y = Math.sin(nowMs * 0.002) * 0.18;
        if (b.flashTimer > 0) {
          b.flashTimer -= dt;
          if (b.flashTimer <= 0) {
            b.crateMat.color.setHex(b.def.color);
            b.crateMat.emissive.setHex(b.def.color);
          }
        }
      }

      // LEFT lane Bonus Gates (Positive & Negative!) passing down toward the soldier
      gateTimer -= dt;
      if (gateTimer <= 0 && gates.length < 2) {
        spawnBonusGate();
        gateTimer = 6.8;
      }
      for (let i = gates.length - 1; i >= 0; i--) {
        const gt = gates[i];
        gt.z += gt.speed * dt;
        gt.root.position.z = gt.z;
        gt.fieldMat.opacity = 0.2 + Math.sin(nowMs * 0.008) * 0.07;

        // Instant activation when soldier passes through the widened LEFT lane gate (Magnet expands pickup range!)
        const gateCatchX = Math.max(2.3, magnetRadius * 0.65);
        if (!gt.triggered && !claimedGateIds.has(gt.id) && gt.z >= -1.45 && gt.z <= 1.35 && Math.abs(soldierX - LEFT_X) < gateCatchX) {
          gt.triggered = true;
          claimedGateIds.add(gt.id);
          spawnBurst(LEFT_X, 1.8, 0, gt.def.color, 12);
          spawnShockwave(LEFT_X, 0, gt.def.color, 3.6);
          if (showDamagePopups) spawnPopup(LEFT_X, 3.2, 0, gt.def.text, gt.def.hex);
          if (callbacks.onGateTriggered) callbacks.onGateTriggered(gt.def);
          disposeGate(gt);
          gates.splice(i, 1);
          continue;
        }
        if (gt.z > 5.5) {
          disposeGate(gt);
          gates.splice(i, 1);
        }
      }

      // MIDDLE lane exploding barrels
      explodeTimer -= dt;
      if (explodeTimer <= 0 && explodeBarrels.length === 0) {
        spawnExplodingBarrel();
        explodeTimer = 11.0;
      }
      for (let i = explodeBarrels.length - 1; i >= 0; i--) {
        const eb = explodeBarrels[i];
        eb.z += eb.speed * dt;
        eb.root.position.set(eb.x, 0, eb.z);
        if (eb.z > -1.2) {
          explodeGroup.remove(eb.root);
          eb.badgeMat.dispose();
          eb.badgeObj.dispose();
          explodeBarrels.splice(i, 1);
        }
      }

      // RIGHT lane weapon barrel
      if (!activeBarrel && nextWeaponIndex < WEAPONS.length) spawnWeaponBarrel();
      if (activeBarrel) {
        activeBarrel.y = THREE.MathUtils.lerp(activeBarrel.y, 0, Math.min(1, dt * 10));
        activeBarrel.shake = Math.max(0, activeBarrel.shake - dt * 6);
        activeBarrel.root.position.set(
          RIGHT_X + Math.sin(nowMs * 0.065) * activeBarrel.shake * 0.2,
          activeBarrel.y,
          activeBarrel.z
        );
        activeBarrel.previewGun.rotation.y += dt * 1.45;
        activeBarrel.previewGun.position.y = 2.75 + Math.sin(nowMs * 0.004) * 0.12;
        if (activeBarrel.flashTimer > 0) {
          activeBarrel.flashTimer -= dt;
          if (activeBarrel.flashTimer <= 0) {
            activeBarrel.drumMat.color.setHex(0xd97706);
            activeBarrel.drumMat.emissive.setHex(0x7c2d12);
          }
        }
      }

      // Balanced alternation between solo zombies, groups, and Special Bosses!
      groupCooldown = Math.max(0, groupCooldown - dt);
      zombieSpawnTimer -= dt;
      if (zombieSpawnTimer <= 0 && zombies.length < MAX_ACTIVE_ZOMBIES) {
        const hasSpecialBoss = zombies.some((zz) => zz.bossKind === "king" || zz.bossKind === "armored");
        if (!hasSpecialBoss && zombieSpawnCount >= nextBossAtSpawn) {
          const nextKind =
            combatMissionHint === "DEFEAT_ARMORED"
              ? "armored"
              : combatMissionHint === "DEFEAT_KING"
                ? "king"
                : bossCycleIndex % 2 === 0
                  ? "armored"
                  : "king";
          bossCycleIndex++;
          nextBossAtSpawn = zombieSpawnCount + (currentLocationId === "military_base" ? 9 : 11);
          spawnSpecialBoss(nextKind, -66);
          zombieSpawnTimer = 3.8;
        } else if (soloRemainingBeforeGroup <= 0 && groupCooldown <= 0 && zombies.length <= MAX_ACTIVE_ZOMBIES - 6) {
          const spawned = spawnZombieGroup(0, -64);
          if (spawned) {
            soloRemainingBeforeGroup = 2 + Math.floor(Math.random() * 2); // 2-3 solo zombies between groups
            zombieSpawnTimer = 3.2;
          } else {
            spawnZombie(-68);
            zombieSpawnTimer = 2.2;
          }
        } else {
          spawnZombie(-68);
          soloRemainingBeforeGroup = Math.max(0, soloRemainingBeforeGroup - 1);
          zombieSpawnTimer = Math.max(1.8, 2.75 - zombieSpawnCount * 0.02);
        }
      }

      // Location Hazards (max 1 active — never excessive penalty stacking!)
      hazardTimer -= dt;
      if (hazardTimer <= 0) {
        spawnHazard();
        hazardTimer = 14.0 + Math.random() * 4.0;
      }
      for (let i = hazards.length - 1; i >= 0; i--) {
        const hz = hazards[i];
        hz.z += hz.speed * dt;
        hz.root.position.z = hz.z;
        if (!hz.hit && hz.z >= -1.6 && hz.z <= 1.2 && Math.abs(soldierX - hz.x) < 1.95) {
          hz.hit = true;
          if (callbacks.onHazardHit) callbacks.onHazardHit(hz.type);
        }
        if (hz.z > 6.5) {
          hazardGroup.remove(hz.root);
          hazards.splice(i, 1);
        }
      }

      // Temp Location Supply Pickups
      pickupTimer -= dt;
      if (pickupTimer <= 0) {
        spawnEnvPickup();
        pickupTimer = 17.5 + Math.random() * 5.0;
      }
      for (let i = pickups.length - 1; i >= 0; i--) {
        const pk = pickups[i];
        pk.z += pk.speed * dt;
        pk.root.position.z = pk.z;
        pk.gem.rotation.y += dt * 3.2;
        pk.gem.position.y = 1.1 + Math.sin(nowMs * 0.005) * 0.16;
        if (pk.z >= -1.4 && pk.z <= 1.4 && Math.abs(soldierX - pk.x) < Math.max(2.0, magnetRadius * 0.65)) {
          spawnBurst(pk.x, 1.3, 0, pk.colorNum, 10);
          spawnShockwave(pk.x, 0, pk.colorNum, 3.2);
          if (showDamagePopups) spawnPopup(pk.x, 3.0, 0, pk.label, pk.colorHex);
          if (callbacks.onEnvPickup) callbacks.onEnvPickup(pk.locId, pk.label);
          pickupGroup.remove(pk.root);
          pk.mat.dispose();
          pk.badgeMat.dispose();
          pk.badgeObj.dispose();
          pickups.splice(i, 1);
          continue;
        }
        if (pk.z > 6.5) {
          pickupGroup.remove(pk.root);
          pk.mat.dispose();
          pk.badgeMat.dispose();
          pk.badgeObj.dispose();
          pickups.splice(i, 1);
        }
      }

      // Random Event 3D Collectible Crates / Convoys / Cache Boxes
      for (let i = eventProps.length - 1; i >= 0; i--) {
        const ev = eventProps[i];
        ev.z += ev.speed * dt;
        ev.root.position.z = ev.z;
        ev.mesh.rotation.y += dt * 1.8;
        if (ev.z >= -1.6 && ev.z <= 1.5 && Math.abs(soldierX - ev.x) < Math.max(2.15, magnetRadius * 0.72)) {
          spawnBurst(ev.x, 1.3, 0, ev.colorNum, 14);
          spawnShockwave(ev.x, 0, ev.colorNum, 4.0);
          if (showDamagePopups) spawnPopup(ev.x, 3.2, 0, ev.shortLabel, ev.colorHex);
          if (callbacks.onEventEntityCleared) {
            callbacks.onEventEntityCleared(ev.eventId, ev.title, ev.rewardCoins, ev.rewardRp, ev.rewardShield, ev.rewardHp);
          }
          eventGroup.remove(ev.root);
          ev.mat.dispose();
          ev.badgeMat.dispose();
          ev.badgeObj.dispose();
          eventProps.splice(i, 1);
          continue;
        }
        if (ev.z > 6.5) {
          eventGroup.remove(ev.root);
          ev.mat.dispose();
          ev.badgeMat.dispose();
          ev.badgeObj.dispose();
          eventProps.splice(i, 1);
        }
      }

      // Update zombies & track active boss for dedicated HUD HP/Armor bar
      let activeBossInfo = null;
      for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        let speedMult = 1.0;
        if (z.stunTimer > 0) {
          z.stunTimer = Math.max(0, z.stunTimer - dt);
          speedMult = 0;
        } else if (z.slowTimer > 0) {
          z.slowTimer = Math.max(0, z.slowTimer - dt);
          speedMult = Math.max(0.28, 1 - Math.max(tacticalStats.slowPct || 0, z.extraSlowPct || 0));
          if (z.slowTimer <= 0) z.extraSlowPct = 0;
        }
        z.z += z.walkSpeed * speedMult * dt;
        z.phase += dt * (z.walkSpeed * speedMult * (z.isSwarm ? 2.1 : 1.75));

        // King Boss active phase abilities (summon minions in Phase I, shockwave dash in Phase III)
        if (z.bossKind === "king" && z.alive && z.z > -56 && z.z < -6) {
          if (z.ringMesh) {
            const pulse = 2.0 + Math.sin(nowMs * 0.006) * 0.25;
            z.ringMesh.scale.set(pulse, pulse, 1);
          }
          if (z.phaseNum === 1 && zombies.length < MAX_ACTIVE_ZOMBIES - 2) {
            z.summonCooldown -= dt;
            if (z.summonCooldown <= 0) {
              z.summonCooldown = 9.0;
              spawnSwarmZombie(GROUP_TYPES[0], 0, 0, lanePositions[0], Math.max(-58, z.z - 2.0));
              spawnSwarmZombie(GROUP_TYPES[0], 0, 2, lanePositions[2], Math.max(-58, z.z - 2.0));
              spawnPopup(z.worldX, 3.8, z.z, "ПРИЗЫВ!", "#EF4444");
            }
          } else if (z.phaseNum === 3) {
            z.waveCooldown -= dt;
            if (z.waveCooldown <= 0) {
              z.waveCooldown = 4.6;
              z.z += 2.2;
              spawnShockwave(z.worldX, z.z, 0xef4444, 6.8);
              spawnPopup(z.worldX, 3.9, z.z, "УДАРНАЯ ВОЛНА!", "#EF4444");
            }
          }
        } else if (z.bossKind === "armored" && z.ringMesh) {
          const pulse = 1.75 + Math.sin(nowMs * 0.004) * 0.14;
          z.ringMesh.scale.set(pulse, pulse, 1);
        }

        const swing = Math.sin(z.phase);
        z.root.position.set(z.worldX, 0, z.z);
        z.leftLeg.rotation.x = swing * 0.62;
        z.rightLeg.rotation.x = -swing * 0.62;
        z.leftArm.rotation.x = -0.25 + Math.sin(z.phase * 0.7) * 0.18;
        z.rightArm.rotation.x = -0.25 - Math.sin(z.phase * 0.7) * 0.18;
        z.rig.position.y = Math.abs(swing) * (z.isSwarm ? 0.065 : 0.09);
        z.hitTilt = Math.max(0, z.hitTilt - dt * 2.8);
        z.rig.rotation.x = -z.hitTilt;
        z.rig.rotation.z = swing * 0.05;

        if (z.flashTimer > 0) {
          z.flashTimer -= dt;
          if (z.flashTimer <= 0) {
            z.torso.material = z.shirtMat;
            z.head.material = z.skinMat;
          }
        }

        if (z.isBoss && z.alive && (!activeBossInfo || z.z > activeBossInfo.z)) {
          activeBossInfo = {
            name: z.spec.name,
            kind: z.bossKind || "elite",
            phase: z.phaseNum || 1,
            hp: Math.ceil(z.hp),
            maxHp: z.maxHp,
            armor: Math.ceil(z.armor || 0),
            maxArmor: z.maxArmor || 0,
            statusText: z.bossKind === "king" ? `ФАЗА ${z.phaseNum}` : z.armor > 0 ? "ЩИТ АКТИВЕН" : "БРОНЯ ПРОБИТА",
            z: z.z,
          };
        }

        if (z.z > -1.35) {
          spawnBurst(z.worldX, 1.0, z.z, 0xe05246, z.isSwarm ? 4 : 9);
          const breachInfo = {
            name: z.spec.name,
            lane: z.laneIndex + 1,
            isBoss: z.isBoss,
          };
          const gid = z.groupId;
          if (gid > 0 && activeGroups.has(gid)) {
            const grp = activeGroups.get(gid);
            grp.hadEscape = true;
            grp.remaining--;
            if (grp.remaining <= 0) activeGroups.delete(gid);
          }
          disposeZombie(z);
          zombies.splice(i, 1);
          // Trigger impact/death REGARDLESS of which lane the soldier stands in!
          if (callbacks.onZombieImpact) callbacks.onZombieImpact(breachInfo);
        }
      }
      if (callbacks.onBossUpdate) callbacks.onBossUpdate(activeBossInfo);

      // Separated hit calculations:
      // - Zombies & exploding barrels receive real combat damage (base × combatMult × crit)
      // - Boost crates receive base / 2.5 (NO mult/crit farm inflation!)
      // - Weapon barrel advances dedicated weaponProgress by base / (2 + gentle tier scaling) (NO mult/crit inflation!)
      const boostShotBase = baseShotDamage / BOOST_DAMAGE_DIVISOR;
      const tierProgressDivisor = BARREL_DAMAGE_DIVISOR + Math.max(0, nextWeaponIndex - 1) * 0.08;
      const barrelProgressGain = Math.max(1, Math.round(baseShotDamage / tierProgressDivisor));

      for (let i = tracers.length - 1; i >= 0; i--) {
        const t = tracers[i];
        t.z -= t.speed * dt;
        t.x = THREE.MathUtils.lerp(t.x, t.targetX, Math.min(1, dt * 16));
        t.life -= dt;
        t.mesh.position.set(t.x, t.y, t.z);

        let hit = false;
        const critMult = t.isCrit ? CRIT_MULTIPLIER : 1.0;
        const shotDmg = typeof t.customDamage === "number" ? t.customDamage : effectiveCombatDamage * critMult;

        // Priority 1: Living zombies in the tracer's lane (supports both solo & multi-lane groups!)
        for (let j = zombies.length - 1; j >= 0; j--) {
          const z = zombies[j];
          if (!z.alive || z.laneIndex !== t.laneIndex) continue;
          if (t.laneIndex === 0 && boosts.length > 0 && z.z < -23.5) continue;
          if (t.laneIndex === 2 && activeBarrel && z.z < -19.5) continue;
          const hitRx = z.isSwarm ? 0.95 : 1.35;
          if (Math.abs(t.x - z.worldX) < hitRx && Math.abs(t.z - z.z) < 1.35) {
            hit = true;
            damageZombie(z, shotDmg, t.isCrit, callbacks);
            break;
          }
        }

        // Priority 2: LEFT lane Boost Crates (÷ 2.5, NO mult/crit farm inflation, strictly ONCE per crate!)
        if (!hit && t.laneIndex === 0 && Math.abs(t.x - LEFT_X) < 2.2) {
          for (let j = boosts.length - 1; j >= 0; j--) {
            const b = boosts[j];
            if (b.collected || claimedBoostIds.has(b.id)) continue;
            if (Math.abs(t.z - b.z) < 1.35) {
              hit = true;
              b.hp -= boostShotBase;
              b.flashTimer = 0.08;
              b.shake = 1.0;
              b.crateMat.color.setHex(0xffffff);
              b.crateMat.emissive.setHex(0xffffff);

              if (b.hp <= 0.001) {
                b.collected = true;
                claimedBoostIds.add(b.id);
                spawnBurst(LEFT_X, 1.2, b.z, b.def.color, 12);
                spawnShockwave(LEFT_X, b.z, b.def.color, 3.0);
                spawnPopup(LEFT_X, 2.8, b.z, b.label, b.def.hex);
                const payload = {
                  color: b.def.color, dmgAdd: b.dmgAdd, rateAdd: b.rateAdd,
                  shieldAdd: b.shieldAdd, mult: b.mult,
                };
                disposeBoost(b);
                boosts.splice(j, 1);
                if (callbacks.onBoostCollected) callbacks.onBoostCollected(payload);
              } else {
                b.badgeObj.update(formatNumber(b.hp), b.label);
                spawnBurst(t.x, t.y, b.z + 0.65, b.def.color, 2);
              }
              break;
            }
          }
        }

        // Priority 3: MIDDLE lane Exploding Barrels (AoE blast hits entire nearby group!)
        if (!hit && t.laneIndex === 1 && Math.abs(t.x - MID_X) < 2.25) {
          for (let j = explodeBarrels.length - 1; j >= 0; j--) {
            const eb = explodeBarrels[j];
            if (Math.abs(t.x - eb.x) < 1.15 && Math.abs(t.z - eb.z) < 1.25) {
              hit = true;
              eb.hp -= effectiveCombatDamage * critMult;
              if (eb.hp <= 0.001) {
                const bx = eb.x, bz = eb.z;
                explodeGroup.remove(eb.root);
                eb.badgeMat.dispose();
                eb.badgeObj.dispose();
                explodeBarrels.splice(j, 1);

                spawnBurst(bx, 1.4, bz, 0xff6b35, 16);
                spawnShockwave(bx, bz, 0xf97316, 8.2);
                spawnPopup(bx, 2.8, bz, "БУМ!", "#F97316");
                if (callbacks.onExplosion) callbacks.onExplosion();

                // AoE damage to nearby zombies in middle lane & adjacent flanks
                const aoeDmg = effectiveCombatDamage * 3.0;
                for (let k = zombies.length - 1; k >= 0; k--) {
                  const tz = zombies[k];
                  if (tz.alive && Math.abs(tz.z - bz) < 18 && Math.abs(tz.worldX - bx) < 6.0) {
                    damageZombie(tz, aoeDmg, true, callbacks);
                  }
                }
              } else {
                spawnBurst(t.x, t.y, eb.z + 0.5, 0xf97316, 3);
              }
              break;
            }
          }
        }

        // Priority 4: Any surviving zombie further back in LEFT/RIGHT lane (when crate/barrel cleared)
        if (!hit && t.laneIndex !== 1) {
          for (let j = zombies.length - 1; j >= 0; j--) {
            const z = zombies[j];
            if (!z.alive || z.laneIndex !== t.laneIndex) continue;
            if (Math.abs(t.x - z.worldX) < 1.05 && Math.abs(t.z - z.z) < 1.35) {
              hit = true;
              damageZombie(z, shotDmg, t.isCrit, callbacks);
              break;
            }
          }
        }

        // Priority 5: RIGHT lane Weapon Barrel advances dedicated weaponProgress (0 -> 100 000)!
        if (!hit && t.laneIndex === 2 && activeBarrel && !activeBarrel.unlocked && Math.abs(t.x - RIGHT_X) < 2.2) {
          if (Math.abs(t.z - activeBarrel.z) < 1.45) {
            hit = true;
            weaponProgress = Math.min(MAX_WEAPON_PROGRESS, weaponProgress + barrelProgressGain);
            activeBarrel.hp = Math.max(0, activeBarrel.nextWeapon.unlockHp - weaponProgress);
            activeBarrel.flashTimer = 0.08;
            activeBarrel.shake = 1.0;
            activeBarrel.drumMat.color.setHex(0xfff3c4);
            activeBarrel.drumMat.emissive.setHex(0xf59e0b);

            if (weaponProgress >= activeBarrel.nextWeapon.unlockHp) {
              activeBarrel.unlocked = true;
              const unlocked = activeBarrel.nextWeapon;
              spawnBurst(RIGHT_X, 1.5, activeBarrel.z, unlocked.color, 14);
              spawnShockwave(RIGHT_X, activeBarrel.z, unlocked.color, 4.2);
              spawnPopup(RIGHT_X, 3.6, activeBarrel.z, unlocked.name, "#FACC15");
              disposeBarrel(activeBarrel);
              activeBarrel = null;
              nextWeaponIndex++;
              if (callbacks.onWeaponUpgraded) callbacks.onWeaponUpgraded(unlocked);
              spawnWeaponBarrel();
            } else {
              activeBarrel.badgeObj.update(formatNumber(activeBarrel.hp), activeBarrel.nextWeapon.name);
              spawnBurst(t.x, t.y, activeBarrel.z + 0.9, 0xfbbf24, 2);
            }
          }
        }

        if (hit || t.life <= 0 || t.z < -120) {
          fxGroup.remove(t.mesh);
          tracers.splice(i, 1);
        }
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vy -= 12 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y = Math.max(0.08, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += dt * 7;
        p.mesh.rotation.y += dt * 7;
        const s = Math.max(0.01, p.life / p.maxLife);
        p.mesh.scale.set(s, s, s);
        if (p.life <= 0) {
          fxGroup.remove(p.mesh);
          particles.splice(i, 1);
        }
      }

      // Shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        const p = 1 - Math.max(0, sw.life) / sw.maxLife;
        const s = 0.6 + p * sw.maxScale;
        sw.mesh.scale.set(s, s, 1);
        sw.mat.opacity = (1 - p) * 0.85;
        if (sw.life <= 0) {
          fxGroup.remove(sw.mesh);
          sw.mat.dispose();
          shockwaves.splice(i, 1);
        }
      }

      // Floating Popups
      for (let i = popups.length - 1; i >= 0; i--) {
        const pp = popups[i];
        pp.life -= dt;
        pp.mesh.position.y += dt * 2.2;
        pp.mat.opacity = Math.max(0, pp.life / pp.maxLife);
        if (pp.life <= 0) {
          disposePopup(pp);
          popups.splice(i, 1);
        }
      }

      // Collectible 3D Spinning Gold Coins with Magnet Auto-Pull
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.mesh.rotation.y += dt * 5.2;
        const dx = soldierX - c.x;
        const dz = 0 - c.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= magnetRadius) {
          c.pulled = true;
        }

        if (c.pulled) {
          const pullSpeed = 24.0 * dt;
          const inv = dist > 0.01 ? 1 / dist : 0;
          c.x += dx * inv * Math.min(dist, pullSpeed);
          c.z += dz * inv * Math.min(dist, pullSpeed);
          c.y = THREE.MathUtils.lerp(c.y, 1.15, Math.min(1, dt * 10));
        } else {
          c.z += c.speed * dt;
          c.y = 0.85 + Math.sin(nowMs * 0.006 + i) * 0.16;
        }
        c.mesh.position.set(c.x, c.y, c.z);

        if (dist < 1.35 || (c.z >= -1.2 && c.z <= 1.2 && Math.abs(c.x - soldierX) < 1.65)) {
          coinGroup.remove(c.mesh);
          coins.splice(i, 1);
          if (callbacks.onCoinCollected) callbacks.onCoinCollected(c.value);
          continue;
        }
        if (c.z > 6.5) {
          // Even missed coins drift out without leaking memory
          coinGroup.remove(c.mesh);
          coins.splice(i, 1);
        }
      }
    }

    function getBestTargetInLane(laneIndex) {
      let nearestZombie = null;
      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z.alive || z.laneIndex !== laneIndex) continue;
        if (z.z >= -1.3 || z.z <= -98) continue;
        if (!nearestZombie || z.z > nearestZombie.z) {
          nearestZombie = z;
        }
      }

      if (laneIndex === 0) {
        if (nearestZombie && nearestZombie.z > -23.5) {
          return { x: nearestZombie.worldX, z: nearestZombie.z, isZombie: true };
        }
        if (boosts.length > 0) {
          return { x: LEFT_X, z: boosts[0].z, isZombie: false };
        }
        if (nearestZombie) {
          return { x: nearestZombie.worldX, z: nearestZombie.z, isZombie: true };
        }
        return null;
      }

      if (laneIndex === 1) {
        let nearestBarrel = null;
        for (let i = 0; i < explodeBarrels.length; i++) {
          const eb = explodeBarrels[i];
          if (eb.z < -1.3 && eb.z > -95) {
            if (!nearestBarrel || eb.z > nearestBarrel.z) nearestBarrel = eb;
          }
        }
        if (nearestBarrel && (!nearestZombie || nearestBarrel.z > nearestZombie.z - 2.0)) {
          return { x: nearestBarrel.x, z: nearestBarrel.z, isZombie: false };
        }
        if (nearestZombie) {
          return { x: nearestZombie.worldX, z: nearestZombie.z, isZombie: true };
        }
        return null;
      }

      if (laneIndex === 2) {
        if (nearestZombie && nearestZombie.z > -19.5) {
          return { x: nearestZombie.worldX, z: nearestZombie.z, isZombie: true };
        }
        if (activeBarrel) {
          return { x: RIGHT_X, z: activeBarrel.z, isZombie: false };
        }
        if (nearestZombie) {
          return { x: nearestZombie.worldX, z: nearestZombie.z, isZombie: true };
        }
        return null;
      }

      return null;
    }

    function hasTargetInLane(laneIndex) {
      return getBestTargetInLane(laneIndex) !== null;
    }

    function getBarrelProgress() {
      if (!activeBarrel) {
        return {
          hp: 0,
          maxHp: 0,
          nextName: "МАКС",
          progress: weaponProgress,
          nextUnlockHp: MAX_WEAPON_PROGRESS,
        };
      }
      return {
        hp: Math.max(0, Math.ceil(activeBarrel.nextWeapon.unlockHp - weaponProgress)),
        maxHp: activeBarrel.maxHp,
        nextName: activeBarrel.nextWeapon.name,
        progress: weaponProgress,
        nextUnlockHp: activeBarrel.nextWeapon.unlockHp,
      };
    }

    function setCombatMode(mode, mission) {
      combatMissionHint = mission && mission.objectiveType ? String(mission.objectiveType) : null;
    }

    function triggerFragGrenade(damage, laneX, callbacks) {
      const targetZ = -18;
      const cx = typeof laneX === "number" ? laneX : MID_X;
      spawnBurst(cx, 1.5, targetZ, 0xf97316, 18);
      spawnShockwave(cx, targetZ, 0xf97316, 9.6);
      spawnPopup(cx, 3.2, targetZ, "ГРАНАТА!", "#F97316");
      for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        if (z.alive && z.z <= -1 && z.z >= -44 && Math.abs(z.worldX - cx) < 7.5) {
          z.z -= 2.0;
          damageZombie(z, damage, true, callbacks || {});
        }
      }
      if (callbacks && callbacks.onExplosion) callbacks.onExplosion();
    }

    function triggerEmpPulse() {
      spawnShockwave(MID_X, -14, 0x38bdf8, 11.5);
      spawnBurst(MID_X, 1.5, -12, 0x38bdf8, 16);
      spawnPopup(MID_X, 3.4, -12, "ЭМИ-ИМПУЛЬС!", "#38BDF8");
      for (let i = hazards.length - 1; i >= 0; i--) {
        hazardGroup.remove(hazards[i].root);
      }
      hazards.length = 0;
      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z.alive) continue;
        z.stunTimer = Math.max(z.stunTimer || 0, 4.5);
        if (z.armor > 0) {
          z.armor = Math.max(0, z.armor - z.maxArmor * 0.35);
          if (z.armorFill && z.maxArmor > 0) {
            const arRatio = Math.max(0, z.armor / z.maxArmor);
            z.armorFill.scale.x = Math.max(0.01, arRatio);
            z.armorFill.position.x = -(1 - arRatio) * z.hpBarHalf;
          }
          if (z.armor <= 0.001 && z.shieldMesh) {
            z.shieldMesh.visible = false;
            if (z.armorFill) z.armorFill.visible = false;
          }
        }
      }
    }

    function triggerFreezeMine(durationSec) {
      const dur = Math.max(2.0, durationSec || 5.0);
      spawnShockwave(MID_X, -14, 0x7dd3fc, 11.0);
      spawnBurst(MID_X, 1.3, -12, 0x7dd3fc, 14);
      spawnPopup(MID_X, 3.4, -12, "ЗАМОРОЗКА!", "#7DD3FC");
      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (!z.alive) continue;
        z.slowTimer = Math.max(z.slowTimer || 0, dur);
        z.extraSlowPct = 0.65;
      }
    }

    function pushBackZombies(dist) {
      const push = dist || 4.0;
      spawnShockwave(MID_X, -5, 0xfacc15, 8.2);
      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (z.alive && z.z > -38) {
          z.z -= push;
        }
      }
    }

    function spawnEventProp(eventDef, scaleMult) {
      if (!eventDef || typeof eventDef !== "object") return false;
      const mult = Math.max(1.0, scaleMult || 1.0);
      if (eventDef.id === "zombie_horde") {
        spawnZombieGroup(3, -64);
        return true;
      }
      if (eventDef.id === "elite_enemy") {
        const laneIdx = 1;
        spawnZombie(-64);
        const last = zombies[zombies.length - 1];
        if (last) {
          last.isEventElite = true;
          last.eventId = eventDef.id;
          last.eventTitle = eventDef.title;
          last.eventCoins = Math.round(45 * mult);
          last.eventRp = 2;
          last.hp = Math.round(last.hp * 1.45 * mult);
          last.maxHp = last.hp;
          last.armor = Math.round(280 * mult);
          last.maxArmor = last.armor;
          last.walkSpeed *= 0.88;
          if (last.hpBadge) last.hpBadge.update(formatNumber(last.hp), "ЭЛИТА СОБЫТИЯ");
          spawnShockwave(last.worldX, last.z, 0xef4444, 4.8);
          spawnPopup(last.worldX, 3.6, last.z, "ЭЛИТНЫЙ ОФИЦЕР!", "#EF4444");
        }
        return true;
      }
      // Collectible 3D crates: military_drop, military_convoy, cache_box
      if (eventProps.length >= 2) return false;
      const laneIdx = Math.floor(Math.random() * 3);
      const x = lanePositions[laneIdx];
      const colorHex = eventDef.id === "military_drop" ? "#FACC15" : eventDef.id === "military_convoy" ? "#4ADE80" : "#38BDF8";
      const colorNum = parseInt(colorHex.replace("#", ""), 16);
      const root = new THREE.Group();
      root.position.set(x, 0, -58);

      const mat = new THREE.MeshStandardMaterial({
        color: colorNum,
        emissive: colorNum,
        emissiveIntensity: 0.42,
        roughness: 0.3,
        metalness: 0.55,
      });
      const boxGeo = eventDef.id === "military_convoy"
        ? new THREE.BoxGeometry(2.1, 1.4, 2.5)
        : new THREE.BoxGeometry(1.6, 1.35, 1.6);
      const mesh = new THREE.Mesh(boxGeo, mat);
      mesh.position.y = 0.8;
      root.add(mesh);

      const shortLabel = eventDef.id === "military_drop" ? "ГРУЗ" : eventDef.id === "military_convoy" ? "КОНВОЙ" : "ТАЙНИК";
      const badgeObj = createTextBadgeTexture("★", shortLabel, "rgba(12, 22, 34, 0.94)", colorHex, colorHex);
      const badgeMat = new THREE.MeshBasicMaterial({ map: badgeObj.tex, transparent: true, depthWrite: false });
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.96), badgeMat);
      bm.position.set(0, 2.45, 0);
      root.add(bm);

      eventGroup.add(root);
      eventProps.push({
        root, mesh, mat, badgeObj, badgeMat,
        eventId: eventDef.id,
        title: eventDef.title,
        shortLabel,
        colorHex,
        colorNum,
        x, z: -58, speed: 8.6,
        rewardCoins: Math.round((eventDef.id === "military_convoy" ? 65 : eventDef.id === "military_drop" ? 50 : 40) * mult),
        rewardRp: eventDef.id === "military_drop" ? 2 : 1,
        rewardShield: eventDef.id === "military_drop" ? 1 : 0,
        rewardHp: eventDef.id === "military_convoy" ? 1 : 0,
      });
      return true;
    }

    reset();

    return {
      update,
      spawnTracer,
      applyLocation,
      setCombatMode,
      setVisualOptions,
      setTacticalStats,
      setGraphicsQuality,
      spawnSpecialBoss,
      triggerFragGrenade,
      triggerEmpPulse,
      triggerFreezeMine,
      pushBackZombies,
      spawnEventProp,
      getBestTargetInLane,
      hasTargetInLane,
      getBarrelProgress,
      getWeaponProgress: () => weaponProgress,
      getCurrentBarrelHp: () => (activeBarrel ? Math.max(0, Math.ceil(activeBarrel.nextWeapon.unlockHp - weaponProgress)) : 0),
      getActiveZombieCount: () => zombies.length,
      reset,
    };
  }

  global.DesertEntities = {
    createEntitySystem,
    WEAPONS,
    ZOMBIES,
    GROUP_TYPES,
    ZOMBIE_SPEED_MULTIPLIER,
    BOOST_DAMAGE_DIVISOR,
    BARREL_DAMAGE_DIVISOR,
    CRIT_CHANCE,
    CRIT_MULTIPLIER,
    MAX_WEAPON_PROGRESS,
    MAX_BOOST_DAMAGE_BONUS,
  };
})(window);

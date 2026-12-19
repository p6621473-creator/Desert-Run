/**
 * Desert Run — Multi-Biome 3-Lane Defense Shooter (Three.js + WebGL)
 * Supports:
 * - 6 unique 3D Low-Poly locations with dynamic sky, fog, lighting & particles
 * - Live 3D background preview in Main Menu mode
 * - Player upgrades: Damage, Fire Rate, Health, Shield, Magnet, Crit Chance
 * - Spinning 3D gold coins dropped by zombies & bosses with magnet pull
 * - Separated weapon unlock progress (0 -> 100 000), real shot damage, and kills
 * - Death when HP reaches 0 from ANY lane breach
 */
(function () {
  const BRIDGE = window.AndroidBridge || null;

  function notifyBridge(method, ...args) {
    if (BRIDGE && typeof BRIDGE[method] === "function") {
      try {
        BRIDGE[method](...args);
      } catch (_) {
        // Ignore bridge errors in standalone browsers
      }
    }
  }

  const canvas = document.getElementById("game-canvas");

  if (typeof THREE === "undefined") {
    notifyBridge("onError", "Three.js library failed to load.");
    return;
  }

  let isSoftwareRenderer = false;
  let gpuRendererName = "";
  let antialiasEnabled = false;
  let renderer;
  try {
    const baseAttrs = {
      stencil: false,
      alpha: false,
      depth: true,
      preserveDrawingBuffer: false,
    };
    let probeCtx =
      canvas.getContext("webgl2", Object.assign({ antialias: true, powerPreference: "high-performance" }, baseAttrs)) ||
      canvas.getContext("webgl", Object.assign({ antialias: true, powerPreference: "high-performance" }, baseAttrs)) ||
      canvas.getContext("webgl2", Object.assign({ antialias: false, powerPreference: "default" }, baseAttrs)) ||
      canvas.getContext("webgl", Object.assign({ antialias: false, powerPreference: "default" }, baseAttrs));

    if (probeCtx) {
      const dbg = probeCtx.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        gpuRendererName = String(probeCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
        // Match only true CPU software rasterizers — NEVER match "ANGLE" (real Adreno/Mali/Apple GPUs report ANGLE!)
        isSoftwareRenderer = /swiftshader|llvmpipe|software rasterizer|subzero/i.test(gpuRendererName);
      }
      const attrs = typeof probeCtx.getContextAttributes === "function" ? probeCtx.getContextAttributes() : null;
      antialiasEnabled = !!(attrs && attrs.antialias);
    }

    renderer = new THREE.WebGLRenderer({
      canvas,
      context: probeCtx || undefined,
      antialias: true,
      powerPreference: isSoftwareRenderer ? "default" : "high-performance",
      alpha: false,
      depth: true,
      stencil: false,
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false,
    });
  } catch (err) {
    notifyBridge("onError", String(err && err.message ? err.message : "WebGL init failed"));
    return;
  }

  const maxAnisotropy = Math.max(
    1,
    renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === "function"
      ? renderer.capabilities.getMaxAnisotropy()
      : 1
  );

  function buildQualityProfile(q) {
    const mode = q === "low" || q === "medium" ? q : "high";
    if (mode === "low") {
      return {
        quality: "low",
        maxPixelRatio: 1.0,
        shadowEnabled: false,
        shadowMapSize: 0,
        shadowRadius: 1.0,
        toneMapping: false,
        rimEnabled: false,
        textureSize: 256,
        anisotropy: 1,
      };
    }
    if (mode === "medium") {
      return {
        quality: "medium",
        maxPixelRatio: 2.0,
        shadowEnabled: true,
        shadowMapSize: 1024,
        shadowRadius: 1.2,
        toneMapping: false,
        rimEnabled: true,
        textureSize: 512,
        anisotropy: Math.min(4, maxAnisotropy),
      };
    }
    return {
      quality: "high",
      maxPixelRatio: isSoftwareRenderer ? 2.0 : 4.0,
      shadowEnabled: true,
      shadowMapSize: isSoftwareRenderer ? 1024 : 2048,
      shadowRadius: 2.0,
      toneMapping: true,
      rimEnabled: true,
      textureSize: 1024,
      anisotropy: Math.min(16, maxAnisotropy),
    };
  }

  let currentQuality = "high";
  let currentProfile = buildQualityProfile(currentQuality);

  renderer.shadowMap.enabled = currentProfile.shadowEnabled;
  if (THREE.PCFSoftShadowMap !== undefined) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  } else {
    renderer.shadowMap.type = THREE.PCFShadowMap;
  }
  if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }

  const scene = new THREE.Scene();
  const initBiome = window.DesertEnvironment.getBiomeConfig("desert");
  scene.background = new THREE.Color(initBiome.fogColor);
  scene.fog = new THREE.Fog(initBiome.fogColor, initBiome.fogNear, initBiome.fogFar);

  // Sky Dome gradient shader (updated live per biome!)
  const skyGeo = new THREE.SphereGeometry(280, 20, 14);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(initBiome.skyTop) },
      midColor: { value: new THREE.Color(initBiome.skyMid) },
      horizonColor: { value: new THREE.Color(initBiome.skyHorizon) },
    },
    vertexShader: [
      "varying vec3 vWorldPos;",
      "void main() {",
      "  vec4 worldPosition = modelMatrix * vec4(position, 1.0);",
      "  vWorldPos = worldPosition.xyz;",
      "  gl_Position = projectionMatrix * viewMatrix * worldPosition;",
      "}",
    ].join("\n"),
    fragmentShader: [
      "uniform vec3 topColor;",
      "uniform vec3 midColor;",
      "uniform vec3 horizonColor;",
      "varying vec3 vWorldPos;",
      "void main() {",
      "  float h = normalize(vWorldPos).y;",
      "  vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.25, h));",
      "  col = mix(col, topColor, smoothstep(0.22, 0.72, h));",
      "  gl_FragColor = vec4(col, 1.0);",
      "}",
    ].join("\n"),
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  const sunDiskMat = new THREE.MeshBasicMaterial({ color: initBiome.sunDiskColor, fog: false });
  const sunDisk = new THREE.Mesh(new THREE.CircleGeometry(18, 24), sunDiskMat);
  sunDisk.position.set(-28, 44, -240);
  scene.add(sunDisk);

  const camera = new THREE.PerspectiveCamera(
    62,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.5,
    340
  );
  const CAM_BASE_POS = new THREE.Vector3(0, 10.6, 15.2);
  const CAM_LOOK_AHEAD = new THREE.Vector3(0, 1.2, -19.5);
  camera.position.copy(CAM_BASE_POS);
  camera.lookAt(CAM_LOOK_AHEAD);

  // Dynamic Biome Lighting
  const hemiLight = new THREE.HemisphereLight(initBiome.hemiSky, initBiome.hemiGround, initBiome.hemiIntensity);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(initBiome.sunColor, initBiome.sunIntensity);
  sunLight.position.set(-20, 30, 14);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 76;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 28;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(initBiome.rimColor, initBiome.rimIntensity);
  rimLight.position.set(12, 10, -18);
  scene.add(rimLight);

  // Build world modules
  const road = window.DesertRoad.createRoadSystem(scene);
  const soldier = window.DesertSoldier.createSoldier(scene);
  const entities = window.DesertEntities.createEntitySystem(scene, road.LANE_POSITIONS);

  const muzzleVec = new THREE.Vector3();
  const INITIAL_WEAPON = window.DesertEntities.WEAPONS[0];

  // Permanent player upgrade + HOI4 Tech Tree + Weapon Mods config
  const config = {
    locationId: "desert",
    graphicsQuality: "high",
    damageBonusPct: 0,
    fireRateBonus: 0,
    fireRatePct: 0,
    maxHp: 1,
    startingShield: 0,
    maxShield: 3,
    shieldStrength: 0,
    dmgReduction: 0,
    regenSec: 0,
    magnetRadius: 2.6,
    critChance: 0.15,
    critMult: 1.75,
    armorPierce: 0,
    bossDmgPct: 0,
    slowPct: 0,
    specialAmmo: 0,
    magSize: 28,
    reloadSec: 0.72,
    coinPct: 0,
    killRewardPct: 0,
    boostEffPct: 0,
    streakBonusPct: 0,
    rpBonus: 0,
    bonusDurationPct: 0,
    hazardResist: 0,
    speedMod: 1.0,
    gearCdMult: 1.0,
    eventRewardMult: 1.0,
    selectedClassId: "assault",
    classLevel: 1,
    selectedSecondaryId: "none",
    selectedTacticalId: "none",
    selectedArmorId: "none",
    selectedSpecialId: "none",
    gameMode: "campaign",
    activeMission: null,
    selectedSkinId: "default",
    modVisuals: {},
    equippedModsByWeapon: {},
    showParticles: true,
    showDamagePopups: true,
    _rawProgress: null,
  };

  // Core game state
  const state = {
    menuMode: true, // Starts in live 3D Main Menu preview!
    laneIndex: 1,
    currentX: 0,
    lateralVelocity: 0,
    baseWeaponDamage: INITIAL_WEAPON.zombieDmg,
    boostDamageBonus: 0,
    damage: INITIAL_WEAPON.zombieDmg,
    fireRate: 3.8,
    fireCooldown: 0,
    ammo: 28,
    maxAmmo: 28,
    reloadTimer: 0,
    streak: 0,
    regenTimer: 0,
    boostsCollected: 0,
    zombiesDefeated: 0,
    runCoins: 0,
    distanceMeters: 0,
    runElapsedSec: 0,
    hp: 1,
    maxHp: 1,
    weaponTierIndex: 0,
    weaponColor: 0x8b7355,
    weaponName: INITIAL_WEAPON.name,
    shieldCharges: 0,
    damageMult: 1,
    multTimer: 0,
    bossInfo: null,
    // Class active ability & Combat Gear 4.0 state
    abilityCooldown: 0,
    abilityMaxCooldown: 18,
    abilityActiveTimer: 0,
    abilityName: "Боевой раж",
    abilityDmgBoost: 0,
    abilityRateBoost: 0,
    abilityCritBoost: 0,
    invulnTimer: 0,
    secondaryId: "none",
    secondaryAmmo: 0,
    secondaryMaxAmmo: 0,
    secondaryCooldown: 0,
    tacticalId: "none",
    tacticalUses: 0,
    tacticalMaxUses: 0,
    tacticalCooldown: 0,
    stimCooldown: 0,
    // Random Events 4.0 state
    randomEventCycleTimer: 15.0,
    activeRandomEvent: null,
    // Environmental condition & temp pickup timers
    envCycleTimer: 16.0,
    envEventTimer: 0,
    envEventActive: false,
    envEventLabel: "",
    tempSpeedBonus: 0,
    tempSpeedTimer: 0,
    tempDmgBonus: 0,
    tempDmgTimer: 0,
    tempProtectTimer: 0,
    tempMagnetTimer: 0,
    hazardSlowTimer: 0,
    hazardIceTimer: 0,
    baseFogNear: initBiome.fogNear,
    baseFogFar: initBiome.fogFar,
    paused: false,
    gameOver: false,
    deathBy: "",
    cameraShake: 0,
    contextLost: false,
    menuOrbitTime: 0,
  };

  let lastFrameTime = performance.now();
  let lastHudEmit = 0;
  let rafId = null;

  function computeSingleShotDamage() {
    const raw = Math.max(10, state.baseWeaponDamage + state.boostDamageBonus);
    const streakTiers = Math.min(5, Math.floor((state.streak || 0) / 5));
    const streakMult = 1 + streakTiers * (config.streakBonusPct || 0);
    const tempMult = 1 + (state.tempDmgTimer > 0 ? state.tempDmgBonus : 0) + (state.abilityActiveTimer > 0 ? state.abilityDmgBoost : 0);
    return Math.round(raw * (1 + config.damageBonusPct) * streakMult * tempMult);
  }

  function refreshWeaponModStats() {
    if (!window.DesertTactics || !config._rawProgress) return;
    const weaponId = state.weaponTierIndex + 1;
    const st = window.DesertTactics.computePlayerStats(config._rawProgress, weaponId);
    config.damageBonusPct = st.dmgPct;
    config.fireRateBonus = st.fireRateBonus;
    config.fireRatePct = st.fireRatePct;
    config.critChance = st.critChance;
    config.critMult = st.critMult;
    config.armorPierce = st.armorPierce;
    config.bossDmgPct = st.bossDmgPct;
    config.slowPct = st.slowPct;
    config.specialAmmo = st.specialAmmo;
    config.maxHp = st.maxHp;
    config.startingShield = st.startingShield;
    config.maxShield = st.maxShield;
    config.shieldStrength = st.shieldStrength;
    config.dmgReduction = st.dmgReduction;
    config.regenSec = st.regenSec;
    config.magnetRadius = st.magnetRadius;
    config.magSize = st.magSize;
    config.reloadSec = st.reloadSec;
    config.coinPct = st.coinPct;
    config.killRewardPct = st.killRewardPct;
    config.boostEffPct = st.boostEffPct;
    config.streakBonusPct = st.streakBonusPct;
    config.rpBonus = st.rpBonus;
    config.bonusDurationPct = st.bonusDurationPct;
    config.hazardResist = st.hazardResist;
    config.speedMod = st.speedMod || 1.0;
    config.gearCdMult = st.gearCdMult || 1.0;
    config.eventRewardMult = st.eventRewardMult || 1.0;
    config.modVisuals = st.modVisuals || {};

    if (typeof soldier.applyWeaponMods === "function") {
      soldier.applyWeaponMods(config.modVisuals);
    }
    if (typeof entities.setTacticalStats === "function") {
      entities.setTacticalStats({
        armorPierce: config.armorPierce,
        bossDmgPct: config.bossDmgPct,
        slowPct: config.slowPct,
        specialAmmo: config.specialAmmo,
        boostEffPct: config.boostEffPct,
      });
    }
  }

  function applyLocation(locationId) {
    const biome = road.applyLocation(locationId);
    config.locationId = biome.id;
    state.baseFogNear = biome.fogNear;
    state.baseFogFar = biome.fogFar;
    scene.background.setHex(biome.fogColor);
    scene.fog.color.setHex(biome.fogColor);
    scene.fog.near = biome.fogNear;
    scene.fog.far = biome.fogFar;

    skyMat.uniforms.topColor.value.setHex(biome.skyTop);
    skyMat.uniforms.midColor.value.setHex(biome.skyMid);
    skyMat.uniforms.horizonColor.value.setHex(biome.skyHorizon);
    sunDiskMat.color.setHex(biome.sunDiskColor);

    hemiLight.color.setHex(biome.hemiSky);
    hemiLight.groundColor.setHex(biome.hemiGround);
    hemiLight.intensity = biome.hemiIntensity;
    sunLight.color.setHex(biome.sunColor);
    sunLight.intensity = biome.sunIntensity;
    rimLight.color.setHex(biome.rimColor);
    rimLight.intensity = biome.rimIntensity;

    entities.applyLocation(biome.id);
    if (state.menuMode) {
      entities.reset();
    }
    try {
      renderer.render(scene, camera);
    } catch (_) {}
  }

  function applyConfig(rawConfig) {
    let parsed = rawConfig;
    if (typeof rawConfig === "string") {
      try {
        parsed = JSON.parse(rawConfig);
      } catch (_) {
        return;
      }
    }
    if (!parsed || typeof parsed !== "object") return;

    config._rawProgress = parsed;
    config.selectedClassId = String(parsed.selectedClassId || "assault");
    config.classLevel = Math.max(1, Math.min(5, Number(parsed.classLevel) || 1));
    config.selectedSecondaryId = String(parsed.selectedSecondaryId || "none");
    config.selectedTacticalId = String(parsed.selectedTacticalId || "none");
    config.selectedArmorId = String(parsed.selectedArmorId || "none");
    config.selectedSpecialId = String(parsed.selectedSpecialId || "none");
    config.gameMode = String(parsed.gameMode || "campaign");
    config.activeMission = parsed.activeMission || null;
    if (typeof entities.setCombatMode === "function") {
      entities.setCombatMode(config.gameMode, config.activeMission);
    }

    if (window.DesertTactics) {
      refreshWeaponModStats();
      const skinDef = window.DesertTactics.getSkinById(parsed.selectedSkinId || "default");
      config.selectedSkinId = skinDef.id;
      if (typeof soldier.applySoldierSkin === "function") soldier.applySoldierSkin(skinDef);
    } else {
      const dmgLvl = Math.max(0, Math.min(20, Number(parsed.damageLevel) || 0));
      const rateLvl = Math.max(0, Math.min(15, Number(parsed.fireRateLevel) || 0));
      const hpLvl = Math.max(0, Math.min(10, Number(parsed.healthLevel) || 0));
      const shieldLvl = Math.max(0, Math.min(10, Number(parsed.shieldLevel) || 0));
      const magnetLvl = Math.max(0, Math.min(10, Number(parsed.magnetLevel) || 0));
      const critLvl = Math.max(0, Math.min(10, Number(parsed.critLevel) || 0));
      config.damageBonusPct = dmgLvl * 0.06;
      config.fireRateBonus = rateLvl * 0.28;
      config.maxHp = 1 + hpLvl;
      config.startingShield = Math.floor((shieldLvl + 1) / 2);
      config.maxShield = Math.max(3, 3 + Math.floor(shieldLvl / 2));
      config.magnetRadius = 2.6 + magnetLvl * 0.7;
      config.critChance = 0.15 + critLvl * 0.04;
    }

    config.showParticles = parsed.showParticles !== false;
    config.showDamagePopups = parsed.showDamagePopups !== false;

    entities.setVisualOptions({
      showParticles: config.showParticles,
      showDamagePopups: config.showDamagePopups,
      magnetRadius: config.magnetRadius,
    });

    if (parsed.graphicsQuality) {
      const nextQ = String(parsed.graphicsQuality).toLowerCase();
      const normalizedQ = nextQ === "low" || nextQ === "medium" ? nextQ : "high";
      if (normalizedQ !== config.graphicsQuality) {
        setGraphicsQuality(normalizedQ);
      }
    }

    // Never revert location mid-run unless explicitly forced on launch/reset
    if (parsed.locationId && parsed.locationId !== config.locationId && (state.menuMode || parsed.forceLocation === true)) {
      applyLocation(String(parsed.locationId));
    }

    state.damage = computeSingleShotDamage();
    state.maxHp = config.maxHp;
    state.maxAmmo = config.magSize;
    if (state.menuMode) {
      state.hp = config.maxHp;
      state.shieldCharges = config.startingShield;
      state.ammo = state.maxAmmo;
      soldier.setShieldActive(state.shieldCharges > 0);
    }
    emitState(true);
  }

  let appliedPixelRatio = 1;
  let lastCssWidth = 0;
  let lastCssHeight = 0;

  function getGraphicsInfo() {
    const dpr = Math.max(1, Number(window.devicePixelRatio) || 1);
    return {
      quality: currentProfile.quality,
      cssWidth: lastCssWidth || canvas.clientWidth || window.innerWidth || 0,
      cssHeight: lastCssHeight || canvas.clientHeight || window.innerHeight || 0,
      bufferWidth: canvas.width || 0,
      bufferHeight: canvas.height || 0,
      dpr: Number(dpr.toFixed(2)),
      appliedPixelRatio: Number(appliedPixelRatio.toFixed(2)),
      antialias: antialiasEnabled,
      shadowEnabled: currentProfile.shadowEnabled,
      shadowMapSize: currentProfile.shadowMapSize,
      textureSize: currentProfile.textureSize,
      anisotropy: currentProfile.anisotropy,
      maxAnisotropy,
      toneMapping: currentProfile.toneMapping ? "ACESFilmic" : "Linear",
      isSoftwareRenderer,
      rendererName: gpuRendererName,
    };
  }

  function emitGraphicsInfo() {
    notifyBridge("onGraphicsInfo", JSON.stringify(getGraphicsInfo()));
  }

  function updateSize() {
    const rect = typeof canvas.getBoundingClientRect === "function" ? canvas.getBoundingClientRect() : null;
    const rawW = (rect && rect.width) || canvas.clientWidth || window.innerWidth || document.documentElement.clientWidth || 360;
    const rawH = (rect && rect.height) || canvas.clientHeight || window.innerHeight || document.documentElement.clientHeight || 640;
    const w = Math.max(1, Math.round(rawW));
    const h = Math.max(1, Math.round(rawH));
    const dpr = Math.max(1, Number(window.devicePixelRatio) || 1);
    appliedPixelRatio = Math.max(1, Math.min(dpr, currentProfile.maxPixelRatio));
    lastCssWidth = w;
    lastCssHeight = h;

    renderer.setPixelRatio(appliedPixelRatio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.56 ? 69 : 62;
    camera.updateProjectionMatrix();
    emitGraphicsInfo();
  }

  function setGraphicsQuality(quality) {
    const profile = buildQualityProfile(String(quality || "high").toLowerCase());
    currentQuality = profile.quality;
    currentProfile = profile;
    config.graphicsQuality = profile.quality;

    // Shadows (safe disposal before changing mapSize)
    renderer.shadowMap.enabled = profile.shadowEnabled;
    sunLight.castShadow = profile.shadowEnabled;
    if (profile.shadowEnabled) {
      if (sunLight.shadow.mapSize.x !== profile.shadowMapSize || sunLight.shadow.mapSize.y !== profile.shadowMapSize) {
        if (sunLight.shadow.map && typeof sunLight.shadow.map.dispose === "function") {
          sunLight.shadow.map.dispose();
        }
        sunLight.shadow.map = null;
        sunLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
      }
      sunLight.shadow.radius = profile.shadowRadius;
    }
    renderer.shadowMap.needsUpdate = true;

    // Lighting & ACES tone mapping for rich crisp sunlit contrast in HIGH
    rimLight.visible = profile.rimEnabled;
    if (profile.toneMapping && THREE.ACESFilmicToneMapping !== undefined) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
    } else {
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.toneMappingExposure = 1.0;
    }

    // Textures, anisotropy, environment shadows & particles
    if (typeof road.setGraphicsQuality === "function") {
      road.setGraphicsQuality(profile.quality, maxAnisotropy);
    }
    if (typeof entities.setGraphicsQuality === "function") {
      entities.setGraphicsQuality(profile.quality, maxAnisotropy);
    }

    updateSize();
    try {
      renderer.render(scene, camera);
    } catch (_) {}
    return getGraphicsInfo();
  }

  function emitState(force) {
    const now = performance.now();
    if (!force && now - lastHudEmit < 110) return;
    lastHudEmit = now;
    const bp = entities.getBarrelProgress();
    const boss = state.bossInfo;
    notifyBridge(
      "onStateChanged",
      state.laneIndex + 1,
      bp.hp,
      bp.maxHp,
      bp.nextName,
      bp.progress,
      bp.nextUnlockHp,
      state.zombiesDefeated,
      state.boostsCollected,
      Math.round(state.damage),
      state.damageMult,
      state.multTimer > 0 ? Math.ceil(state.multTimer) : 0,
      state.shieldCharges,
      state.weaponName,
      boss ? boss.name : "",
      boss ? boss.hp : 0,
      boss ? boss.maxHp : 0,
      state.hp,
      state.maxHp,
      state.runCoins
    );
    notifyBridge("onBossStatus", JSON.stringify(boss || null));
    notifyBridge("onAmmoChanged", state.ammo, state.maxAmmo, state.reloadTimer > 0, state.streak);
    const activeEv = state.activeRandomEvent;
    notifyBridge(
      "onCombatHud",
      JSON.stringify({
        distanceMeters: Math.floor(state.distanceMeters),
        runElapsedSec: Math.floor(state.runElapsedSec),
        abilityCd: Math.ceil(state.abilityCooldown),
        abilityMaxCd: Math.ceil(state.abilityMaxCooldown),
        abilityActiveSec: Math.ceil(state.abilityActiveTimer),
        abilityName: state.abilityName,
        secId: state.secondaryId,
        secAmmo: state.secondaryAmmo,
        secMaxAmmo: state.secondaryMaxAmmo,
        secCd: Math.ceil(state.secondaryCooldown),
        tacId: state.tacticalId,
        tacUses: state.tacticalUses,
        tacMaxUses: state.tacticalMaxUses,
        tacCd: Math.ceil(state.tacticalCooldown),
        eventId: activeEv ? activeEv.id : "",
        eventTitle: activeEv ? activeEv.title : "",
        eventDesc: activeEv ? activeEv.desc : "",
        eventIsHazard: activeEv ? !!activeEv.isHazard : false,
        eventSecLeft: activeEv ? Math.ceil(activeEv.timer) : 0,
      })
    );
  }

  function switchLane(delta) {
    if (state.menuMode || state.paused || state.gameOver) return false;
    const next = Math.max(0, Math.min(road.LANE_COUNT - 1, state.laneIndex + delta));
    if (next !== state.laneIndex) {
      state.laneIndex = next;
      state.cameraShake = 0.08;
      notifyBridge("onLaneSwitched", state.laneIndex + 1);
      emitState(true);
      return true;
    }
    return false;
  }

  function setPaused(paused) {
    if (state.menuMode || state.gameOver) return;
    state.paused = !!paused;
    if (!state.paused) {
      lastFrameTime = performance.now();
      ensureLoop();
    }
    emitState(true);
  }

  function reset() {
    state.laneIndex = 1;
    state.currentX = 0;
    state.lateralVelocity = 0;
    state.weaponTierIndex = 0;
    if (window.DesertTactics && config._rawProgress) refreshWeaponModStats();
    state.baseWeaponDamage = INITIAL_WEAPON.zombieDmg;
    state.boostDamageBonus = 0;
    state.damage = computeSingleShotDamage();
    state.fireRate = Math.min(12.5, (3.8 + config.fireRateBonus) * (1 + config.fireRatePct));
    state.fireCooldown = 0;
    state.maxAmmo = config.magSize;
    state.ammo = state.maxAmmo;
    state.reloadTimer = 0;
    state.streak = 0;
    state.regenTimer = 0;
    state.boostsCollected = 0;
    state.zombiesDefeated = 0;
    state.runCoins = 0;
    state.distanceMeters = 0;
    state.runElapsedSec = 0;
    state.maxHp = config.maxHp;
    state.hp = config.maxHp;
    state.weaponColor = INITIAL_WEAPON.color;
    state.weaponName = INITIAL_WEAPON.name;
    state.shieldCharges = Math.min(config.maxShield, config.startingShield);
    state.damageMult = 1;
    state.multTimer = 0;
    state.bossInfo = null;

    // Reset Class Ability, Secondary, Tactical, and Random Events for Desert Run 4.0
    const clsMap = window.DesertTactics ? window.DesertTactics.CHARACTER_CLASSES : null;
    const clsDef = (clsMap && clsMap[config.selectedClassId]) || { abilityName: "Боевой раж", abilityCd: 24 };
    const lvlReduce = Math.max(0, (config.classLevel || 1) - 1) * 2;
    state.abilityName = clsDef.abilityName || (config.selectedClassId === "medic" ? "Полевой стимулятор" : config.selectedClassId === "engineer" ? "Защитный купол" : config.selectedClassId === "scout" ? "Форсаж" : config.selectedClassId === "heavy" ? "Титан" : "Боевой раж");
    state.abilityMaxCooldown = Math.max(10, (clsDef.abilityCd || clsDef.abilityCooldown || 24) - lvlReduce);
    state.abilityCooldown = 0;
    state.abilityActiveTimer = 0;
    state.abilityDmgBoost = 0;
    state.abilityRateBoost = 0;
    state.abilityCritBoost = 0;
    state.invulnTimer = 0;

    const secMap = window.DesertTactics ? window.DesertTactics.SECONDARY_WEAPONS : null;
    const secDef = Array.isArray(secMap)
      ? secMap.find((w) => w.id === config.selectedSecondaryId)
      : (secMap && secMap[config.selectedSecondaryId]);
    state.secondaryId = secDef && secDef.id !== "none" ? secDef.id : "none";
    state.secondaryMaxAmmo = secDef ? secDef.maxAmmo || 0 : 0;
    state.secondaryAmmo = state.secondaryMaxAmmo;
    state.secondaryCooldown = 0;

    const tacMap = window.DesertTactics ? window.DesertTactics.TACTICAL_DEVICES : null;
    const tacDef = Array.isArray(tacMap)
      ? tacMap.find((t) => t.id === config.selectedTacticalId)
      : (tacMap && tacMap[config.selectedTacticalId]);
    state.tacticalId = tacDef && tacDef.id !== "none" ? tacDef.id : "none";
    state.tacticalMaxUses = tacDef ? (tacDef.uses ?? tacDef.maxUses ?? 0) : 0;
    state.tacticalUses = state.tacticalMaxUses;
    state.tacticalCooldown = 0;
    state.stimCooldown = 0;

    state.randomEventCycleTimer = 14.0;
    state.activeRandomEvent = null;

    state.envCycleTimer = 15.0;
    state.envEventTimer = 0;
    state.envEventActive = false;
    state.envEventLabel = "";
    state.tempSpeedBonus = 0;
    state.tempSpeedTimer = 0;
    state.tempDmgBonus = 0;
    state.tempDmgTimer = 0;
    state.tempProtectTimer = 0;
    state.tempMagnetTimer = 0;
    state.hazardSlowTimer = 0;
    state.hazardIceTimer = 0;
    scene.fog.near = state.baseFogNear;
    scene.fog.far = state.baseFogFar;
    state.cameraShake = 0;
    state.paused = false;
    state.gameOver = false;
    state.deathBy = "";

    road.reset();
    soldier.reset();
    if (window.DesertTactics) {
      soldier.applyWeaponMods(config.modVisuals);
      soldier.applySoldierSkin(window.DesertTactics.getSkinById(config.selectedSkinId));
    }
    soldier.setShieldActive(state.shieldCharges > 0);
    entities.reset();
    notifyBridge("onEnvEvent", "", false, "");
    camera.position.copy(CAM_BASE_POS);
    camera.lookAt(CAM_LOOK_AHEAD);
    lastFrameTime = performance.now();
    ensureLoop();
    emitState(true);
  }

  function startGame() {
    state.menuMode = false;
    reset();
  }

  function returnToMenu() {
    state.menuMode = true;
    state.paused = false;
    state.gameOver = false;
    reset();
    lastFrameTime = performance.now();
    ensureLoop();
  }

  // Gesture handling
  let activePointerId = null;
  let startX = 0;
  let startY = 0;
  let gestureHandled = false;
  const SWIPE_THRESHOLD_PX = 28;

  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (state.menuMode || state.paused || state.gameOver) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      gestureHandled = false;
    },
    { passive: true }
  );

  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (state.menuMode || state.paused || state.gameOver || activePointerId !== e.pointerId || gestureHandled) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 0.85) {
        gestureHandled = true;
        switchLane(dx > 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  function endPointer(e) {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    gestureHandled = false;
  }

  canvas.addEventListener("pointerup", endPointer, { passive: true });
  canvas.addEventListener("pointercancel", endPointer, { passive: true });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      switchLane(-1);
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      switchLane(1);
    } else if (e.key === " " || e.key === "Escape") {
      if (!state.menuMode && !state.gameOver) setPaused(!state.paused);
    }
  });

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    state.contextLost = true;
    notifyBridge("onError", "WebGL graphics context was lost.");
  });

  canvas.addEventListener("webglcontextrestored", () => {
    state.contextLost = false;
    lastFrameTime = performance.now();
    ensureLoop();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (!state.paused && !state.gameOver && !state.contextLost) {
      lastFrameTime = performance.now();
      ensureLoop();
    }
  });

  window.addEventListener("resize", updateSize);
  if (typeof ResizeObserver === "function") {
    try {
      const resizeObserver = new ResizeObserver(() => updateSize());
      resizeObserver.observe(canvas);
    } catch (_) {}
  }

  const entityCallbacks = {
    onBoostCollected: (boost) => {
      if (state.gameOver) return;
      const maxBonus = window.DesertEntities.MAX_BOOST_DAMAGE_BONUS;
      const minBonus = -(state.baseWeaponDamage - 10);
      const effMult = 1 + (config.boostEffPct || 0);
      const durMult = 1 + (config.bonusDurationPct || 0);
      state.boostsCollected += 1;
      if (boost.dmgAdd) {
        state.boostDamageBonus = Math.max(minBonus, Math.min(maxBonus, state.boostDamageBonus + Math.round(boost.dmgAdd * effMult)));
        state.damage = computeSingleShotDamage();
      }
      if (boost.rateAdd) {
        state.fireRate = Math.max(2.0, Math.min(12.5, state.fireRate + boost.rateAdd * effMult));
      }
      if (boost.shieldAdd) {
        state.shieldCharges = Math.min(config.maxShield, state.shieldCharges + boost.shieldAdd);
        soldier.setShieldActive(state.shieldCharges > 0);
      }
      if (boost.mult && boost.mult > 1) {
        state.damageMult = Math.min(2, boost.mult);
        state.multTimer = 6.0 * durMult;
      }
      soldier.pulseBoostAura(boost.color);
      state.cameraShake = 0.14;
      emitState(true);
    },
    onGateTriggered: (gateDef) => {
      if (state.gameOver) return;
      const maxBonus = window.DesertEntities.MAX_BOOST_DAMAGE_BONUS;
      const minBonus = -(state.baseWeaponDamage - 10);
      const effMult = gateDef.positive ? (1 + (config.boostEffPct || 0)) : 1;
      const durMult = 1 + (config.bonusDurationPct || 0);
      const fx = gateDef.effect || {};
      if (gateDef.positive) state.boostsCollected += 1;
      if (fx.dmgAdd) {
        state.boostDamageBonus = Math.max(minBonus, Math.min(maxBonus, state.boostDamageBonus + Math.round(fx.dmgAdd * effMult)));
        state.damage = computeSingleShotDamage();
      }
      if (fx.rateAdd) {
        state.fireRate = Math.max(2.0, Math.min(12.5, state.fireRate + fx.rateAdd * effMult));
      }
      if (fx.shieldAdd) {
        state.shieldCharges = Math.min(config.maxShield, state.shieldCharges + fx.shieldAdd);
        soldier.setShieldActive(state.shieldCharges > 0);
      }
      if (fx.mult && fx.mult > 1) {
        state.damageMult = Math.min(2, fx.mult);
        state.multTimer = 6.0 * durMult;
      }
      soldier.pulseBoostAura(gateDef.color);
      state.cameraShake = gateDef.positive ? 0.18 : 0.3;
      emitState(true);
    },
    onWeaponUpgraded: (weapon) => {
      if (state.gameOver) return;
      state.weaponTierIndex = weapon.id - 1;
      state.weaponName = weapon.name;
      state.weaponColor = weapon.color;
      state.baseWeaponDamage = weapon.zombieDmg;
      if (window.DesertTactics && config._rawProgress) refreshWeaponModStats();
      state.damage = computeSingleShotDamage();
      state.maxAmmo = config.magSize;
      state.ammo = state.maxAmmo;
      state.reloadTimer = 0;
      state.fireRate = Math.min(12.5, (state.fireRate + weapon.rateBonus) * (1 + config.fireRatePct * 0.15));
      soldier.applyWeaponTier(weapon.color, weapon.twin, weapon.scale, weapon.id);
      soldier.applyWeaponMods(config.modVisuals);
      soldier.pulseBoostAura(weapon.color);
      state.cameraShake = 0.28;
      notifyBridge("onWeaponUnlocked", weapon.id, weapon.name, state.damage);
      emitState(true);
    },
    onZombieDefeated: (isBoss) => {
      if (state.gameOver) return;
      state.zombiesDefeated += 1;
      state.streak += 1;
      state.damage = computeSingleShotDamage();
      if (isBoss) {
        state.cameraShake = 0.42;
        soldier.pulseBoostAura(0xfacc15);
      }
      notifyBridge("onKillScored", isBoss ? 1 : 0);
      emitState(true);
    },
    onBossDefeated: (bossKind, bossName, rpReward, coinReward) => {
      if (state.gameOver) return;
      const totalRp = Math.max(1, (rpReward || 2) + (config.rpBonus || 0));
      const bonusCoins = Math.round((coinReward || 30) * (1 + (config.coinPct || 0) + (config.killRewardPct || 0)));
      state.runCoins += bonusCoins;
      notifyBridge("onCoinsEarned", bonusCoins);
      notifyBridge("onBossDefeated", bossKind, bossName, totalRp, bonusCoins);
      emitState(true);
    },
    onCoinCollected: (amount) => {
      if (state.gameOver) return;
      const streakMult = 1 + Math.min(5, Math.floor((state.streak || 0) / 5)) * (config.streakBonusPct || 0);
      const safeAmount = Math.max(1, Math.round((amount || 1) * (1 + (config.coinPct || 0)) * streakMult));
      state.runCoins += safeAmount;
      notifyBridge("onCoinsEarned", safeAmount);
      emitState(false);
    },
    onGroupCleared: (grp) => {
      if (state.gameOver) return;
      const maxBonus = window.DesertEntities.MAX_BOOST_DAMAGE_BONUS;
      const minBonus = -(state.baseWeaponDamage - 10);
      state.boostsCollected += 1;
      state.boostDamageBonus = Math.max(minBonus, Math.min(maxBonus, state.boostDamageBonus + grp.rewardDmg));
      state.damage = computeSingleShotDamage();
      soldier.pulseBoostAura(0xfacc15);
      state.cameraShake = 0.24;
      emitState(true);
    },
    onHazardHit: (type) => {
      if (state.gameOver) return;
      const resist = 1 - (config.hazardResist || 0);
      if (type === "ice") {
        state.hazardIceTimer = 3.5 * resist;
        state.hazardSlowTimer = 2.0 * resist;
        notifyBridge("onEnvEvent", "ГОЛОЛЁД — СКОЛЬЗКО!", true, "");
      } else if (type === "toxic") {
        state.hazardSlowTimer = 2.6 * resist;
        if (state.shieldCharges > 0 && Math.random() < 0.45 * resist) {
          state.shieldCharges -= 1;
          soldier.setShieldActive(state.shieldCharges > 0);
        }
        soldier.triggerDamageHit();
        notifyBridge("onEnvEvent", "ТОКСИЧНАЯ ЗОНА!", true, "");
      } else if (type === "rubble") {
        state.hazardSlowTimer = 1.6 * resist;
        state.cameraShake = 0.24;
        notifyBridge("onEnvEvent", "ЗАВАЛ НА ПОЛОСЕ!", true, "");
      }
      emitState(true);
    },
    onEnvPickup: (locId, label) => {
      if (state.gameOver) return;
      const dur = 8.0 * (1 + (config.bonusDurationPct || 0));
      if (locId === "desert") {
        state.tempSpeedBonus = 0.22;
        state.tempSpeedTimer = dur;
      } else if (locId === "abandoned_city") {
        state.maxAmmo = Math.min(99, Math.round(config.magSize * 1.35));
        state.ammo = state.maxAmmo;
        state.reloadTimer = 0;
      } else if (locId === "military_base") {
        state.shieldCharges = Math.min(config.maxShield, state.shieldCharges + 1);
        soldier.setShieldActive(true);
      } else if (locId === "infected_forest") {
        state.tempMagnetTimer = dur;
        entities.setVisualOptions({ magnetRadius: config.magnetRadius * 1.4 });
      } else if (locId === "frozen_zone") {
        state.tempProtectTimer = dur;
      } else if (locId === "industrial_zone") {
        state.tempDmgBonus = 0.25;
        state.tempDmgTimer = dur;
        state.damage = computeSingleShotDamage();
      }
      soldier.pulseBoostAura(0x4ade80);
      notifyBridge("onEnvEvent", `БОНУС: ${label}`, false, label);
      emitState(true);
    },
    onZombieImpact: (info) => {
      if (state.gameOver) return;
      state.streak = 0;
      state.damage = computeSingleShotDamage();
      // Engineer Energy Dome / Heavy Titan invulnerability
      if (state.invulnTimer > 0) {
        soldier.pulseBoostAura(0x38bdf8);
        state.cameraShake = 0.14;
        emitState(true);
        return;
      }
      // Temporary freeze-protection or tech/armor damage-reduction dodge
      const blockChance = Math.min(0.68, (config.dmgReduction || 0) + (state.tempProtectTimer > 0 ? 0.20 : 0));
      if (blockChance > 0 && Math.random() < blockChance) {
        soldier.pulseBoostAura(0x38bdf8);
        state.cameraShake = 0.16;
        emitState(true);
        return;
      }
      if (state.shieldCharges > 0) {
        if (!(config.shieldStrength > 0 && Math.random() < config.shieldStrength)) {
          state.shieldCharges -= 1;
        }
        soldier.setShieldActive(state.shieldCharges > 0);
        soldier.pulseBoostAura(0x38bdf8);
        soldier.triggerDamageHit();
        state.cameraShake = 0.26;
        emitState(true);
      } else if (state.hp > 1) {
        state.hp -= 1;
        // Recovery Stim auto-heal on drop if special item equipped & off cooldown
        if (config.selectedSpecialId === "recovery_stim" && state.stimCooldown <= 0 && state.hp <= Math.max(1, Math.floor(state.maxHp * 0.5))) {
          state.stimCooldown = 22.0;
          state.hp = Math.min(state.maxHp, state.hp + 1);
          soldier.pulseBoostAura(0x4ade80);
          notifyBridge("onEnvEvent", "СТИМУЛЯТОР: +1 HP!", false, "АВТОЛЕЧЕНИЕ");
        } else {
          soldier.pulseBoostAura(0xe05246);
        }
        soldier.triggerDamageHit();
        state.cameraShake = 0.42;
        emitState(true);
      } else {
        // Last-stand Recovery Stim save if fatal blow hits with full stim off cooldown!
        if (config.selectedSpecialId === "recovery_stim" && state.stimCooldown <= 0) {
          state.stimCooldown = 24.0;
          state.hp = 1;
          soldier.pulseBoostAura(0x4ade80);
          soldier.triggerDamageHit();
          notifyBridge("onEnvEvent", "СТИМУЛЯТОР СПАС БОЙЦА!", false, "+1 HP");
          emitState(true);
          return;
        }
        state.hp = 0;
        state.gameOver = true;
        state.paused = true;
        state.deathBy = (info && info.name) ? String(info.name) : "Зомби";
        soldier.pulseBoostAura(0xe05246);
        soldier.triggerDamageHit();
        state.cameraShake = 0.55;
        emitState(true);
        notifyBridge("onGameOver", state.deathBy);
      }
    },
    onEventEntityCleared: (eventId, title, coins, rp, shieldAdd, hpAdd) => {
      if (state.gameOver) return;
      const mult = config.eventRewardMult || 1.0;
      const earnedCoins = Math.max(5, Math.round((coins || 40) * mult));
      const earnedRp = Math.max(1, Math.round((rp || 1) * mult));
      state.runCoins += earnedCoins;
      if (shieldAdd > 0) {
        state.shieldCharges = Math.min(config.maxShield, state.shieldCharges + shieldAdd);
        soldier.setShieldActive(state.shieldCharges > 0);
      }
      if (hpAdd > 0 && state.hp < state.maxHp) {
        state.hp = Math.min(state.maxHp, state.hp + hpAdd);
      }
      soldier.pulseBoostAura(0xfacc15);
      notifyBridge("onCombatEventReward", String(eventId || ""), String(title || "Событие"), earnedCoins, earnedRp);
      emitState(true);
    },
    onExplosion: () => {
      if (state.gameOver) return;
      state.cameraShake = 0.55;
      emitState(true);
    },
    onBossUpdate: (bossInfo) => {
      state.bossInfo = bossInfo || null;
    },
  };

  function activateClassAbility() {
    if (state.menuMode || state.paused || state.gameOver) return false;
    if (state.abilityCooldown > 0) return false;
    const cid = config.selectedClassId || "assault";
    const lvlBonus = Math.max(0, (config.classLevel || 1) - 1);
    state.abilityCooldown = state.abilityMaxCooldown;
    state.abilityDmgBoost = 0;
    state.abilityRateBoost = 0;
    state.abilityCritBoost = 0;

    if (cid === "assault") {
      state.abilityActiveTimer = 6.0 + lvlBonus * 0.5;
      state.abilityDmgBoost = 0.50 + lvlBonus * 0.08;
      state.abilityRateBoost = 0.25;
      state.damage = computeSingleShotDamage();
      soldier.pulseBoostAura(0xf97316);
      notifyBridge("onEnvEvent", "БОЕВОЙ РАЖ! (+УРОН)", false, "СПОСОБНОСТЬ");
    } else if (cid === "medic") {
      const healAmt = 2 + (lvlBonus >= 3 ? 1 : 0);
      state.hp = Math.min(state.maxHp, state.hp + healAmt);
      state.shieldCharges = Math.min(config.maxShield, state.shieldCharges + 1);
      soldier.setShieldActive(state.shieldCharges > 0);
      state.abilityActiveTimer = 4.0;
      soldier.pulseBoostAura(0x4ade80);
      notifyBridge("onEnvEvent", `МЕДПАКЕТ: +${healAmt} HP И +1 ЩИТ`, false, "СПОСОБНОСТЬ");
    } else if (cid === "engineer") {
      state.invulnTimer = 4.0 + lvlBonus * 0.4;
      state.abilityActiveTimer = state.invulnTimer;
      state.shieldCharges = Math.min(config.maxShield, state.shieldCharges + 2);
      soldier.setShieldActive(true);
      entities.triggerEmpPulse();
      soldier.pulseBoostAura(0x38bdf8);
      notifyBridge("onEnvEvent", "ЭНЕРГОКУПОЛ АКТИВЕН!", false, "НЕУЯЗВИМОСТЬ");
    } else if (cid === "scout") {
      state.ammo = state.maxAmmo;
      state.reloadTimer = 0;
      state.abilityActiveTimer = 5.5 + lvlBonus * 0.4;
      state.abilityRateBoost = 0.45 + lvlBonus * 0.05;
      state.abilityCritBoost = 0.18;
      soldier.pulseBoostAura(0xfacc15);
      notifyBridge("onEnvEvent", "РЫВОК: +45% ТЕМП И КРИТЫ!", false, "СПОСОБНОСТЬ");
    } else if (cid === "heavy") {
      state.invulnTimer = 4.0 + lvlBonus * 0.35;
      state.abilityActiveTimer = 5.0;
      state.abilityDmgBoost = 0.35 + lvlBonus * 0.06;
      state.damage = computeSingleShotDamage();
      entities.pushBackZombies(4.5);
      soldier.pulseBoostAura(0xa78bfa);
      notifyBridge("onEnvEvent", "ТИТАН: ВОЛНА ОТБРАСЫВАНИЯ!", false, "СПОСОБНОСТЬ");
    }
    state.cameraShake = 0.32;
    notifyBridge("onGearUsed");
    emitState(true);
    return true;
  }

  function fireSecondary() {
    if (state.menuMode || state.paused || state.gameOver) return false;
    if (state.secondaryId === "none" || state.secondaryAmmo <= 0 || state.secondaryCooldown > 0) return false;
    const secMap = window.DesertTactics ? window.DesertTactics.SECONDARY_WEAPONS : null;
    const secDef = Array.isArray(secMap)
      ? secMap.find((w) => w.id === state.secondaryId)
      : (secMap && secMap[state.secondaryId]);
    if (!secDef) return false;

    state.secondaryAmmo -= 1;
    state.secondaryCooldown = (secDef.cd || secDef.cooldownSec || 6) * (config.gearCdMult || 1.0);
    soldier.triggerMuzzleFlash();
    soldier.getMuzzleWorldPosition(muzzleVec);

    const baseDmg = Math.round((secDef.damage || 60) * (1 + (config.damageBonusPct || 0) * 0.45));
    const lane = state.laneIndex;

    if (secDef.id === "sawed_off") {
      const lanes = [Math.max(0, lane - 1), lane, Math.min(2, lane + 1)];
      lanes.forEach((l) => {
        const tgt = entities.getBestTargetInLane(l);
        const tx = tgt ? tgt.x : road.LANE_POSITIONS[l];
        entities.spawnTracer(muzzleVec, 0xf97316, true, tx, l, { customDamage: Math.round(baseDmg * 0.6), customColor: 0xf97316, speed: 92 });
      });
    } else if (secDef.id === "micro_uzi") {
      const tgt = entities.getBestTargetInLane(lane);
      const tx = tgt ? tgt.x : road.LANE_POSITIONS[lane];
      for (let i = 0; i < 3; i++) {
        const offPos = muzzleVec.clone();
        offPos.z -= i * 0.7;
        entities.spawnTracer(offPos, 0x38bdf8, false, tx, lane, { customDamage: Math.round(baseDmg * 0.48), customColor: 0x38bdf8, speed: 95 });
      }
    } else if (secDef.id === "revolver_44") {
      const tgt = entities.getBestTargetInLane(lane);
      const tx = tgt ? tgt.x : road.LANE_POSITIONS[lane];
      entities.spawnTracer(muzzleVec, 0xfacc15, true, tx, lane, { customDamage: Math.round(baseDmg * 1.2), customColor: 0xfacc15, speed: 105 });
    } else {
      const tgt = entities.getBestTargetInLane(lane);
      const tx = tgt ? tgt.x : road.LANE_POSITIONS[lane];
      for (let i = 0; i < 2; i++) {
        const offPos = muzzleVec.clone();
        offPos.z -= i * 0.5;
        entities.spawnTracer(offPos, 0x93c5fd, i === 0, tx, lane, { customDamage: Math.round(baseDmg * 0.65), customColor: 0x93c5fd, speed: 88 });
      }
    }

    state.cameraShake = 0.24;
    notifyBridge("onGearUsed");
    emitState(true);
    return true;
  }

  function activateTactical() {
    if (state.menuMode || state.paused || state.gameOver) return false;
    if (state.tacticalId === "none" || state.tacticalUses <= 0 || state.tacticalCooldown > 0) return false;
    const tacMap = window.DesertTactics ? window.DesertTactics.TACTICAL_DEVICES : null;
    const tacDef = Array.isArray(tacMap)
      ? tacMap.find((t) => t.id === state.tacticalId)
      : (tacMap && tacMap[state.tacticalId]);
    if (!tacDef) return false;

    state.tacticalUses -= 1;
    state.tacticalCooldown = (tacDef.cd || tacDef.cooldownSec || 12) * (config.gearCdMult || 1.0);

    if (tacDef.id === "frag_grenade") {
      const nadeDmg = Math.round(320 * (1 + (config.damageBonusPct || 0)));
      entities.triggerFragGrenade(nadeDmg, road.LANE_POSITIONS[state.laneIndex], entityCallbacks);
      notifyBridge("onEnvEvent", "ОСКОЛОЧНАЯ ГРАНАТА!", false, "УСТРОЙСТВО");
    } else if (tacDef.id === "emp_pulse") {
      entities.triggerEmpPulse();
      notifyBridge("onEnvEvent", "ЭМИ-ИМПУЛЬС: ОГЛУШЕНИЕ!", false, "УСТРОЙСТВО");
    } else if (tacDef.id === "freeze_mine") {
      entities.triggerFreezeMine(5.5);
      notifyBridge("onEnvEvent", "КРИО-МИНА: ЗАМОРОЗКА!", false, "УСТРОЙСТВО");
    }

    state.cameraShake = 0.35;
    notifyBridge("onGearUsed");
    emitState(true);
    return true;
  }

  function pickAndTriggerRandomEvent() {
    if (!window.DesertTactics || !Array.isArray(window.DesertTactics.RANDOM_EVENTS)) return;
    const pool = window.DesertTactics.RANDOM_EVENTS.filter((ev) => {
      const allowed = ev.locations || ev.allowedLocations;
      if (!allowed || allowed.length === 0) return true;
      return allowed.indexOf(config.locationId) !== -1;
    });
    if (pool.length === 0) return;
    const ev = pool[Math.floor(Math.random() * pool.length)];
    const waveScale = 1 + Math.floor(state.runElapsedSec / 35) * 0.25;
    const dur = ev.duration || ev.durationSec || 12.0;

    state.activeRandomEvent = {
      id: ev.id,
      title: ev.title,
      desc: ev.desc,
      isHazard: !!ev.isHazard,
      timer: dur,
      maxTimer: dur,
    };

    if (ev.id === "military_drop" || ev.id === "military_convoy" || ev.id === "cache_box" || ev.id === "zombie_horde" || ev.id === "elite_enemy") {
      entities.spawnEventProp(ev, waveScale * (config.eventRewardMult || 1.0));
    }
    notifyBridge("onEnvEvent", `СОБЫТИЕ: ${ev.title}`, !!ev.isHazard, ev.desc);
    emitState(true);
  }

  function tick(now) {
    rafId = null;
    if (state.contextLost) return;

    const rawDt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (state.menuMode) {
      // Live scenic 3D camera drift behind soldier on the selected location!
      state.menuOrbitTime += dt * 0.42;
      soldier.update(dt, 0, 0, true);
      road.update(0, 1, dt, config.showParticles);
      camera.position.x = Math.sin(state.menuOrbitTime) * 3.8;
      camera.position.y = 8.4 + Math.cos(state.menuOrbitTime * 0.8) * 0.45;
      camera.position.z = 11.4;
      camera.lookAt(0, 1.8, -14.0);
    } else if (!state.paused && !state.gameOver) {
      state.runElapsedSec += dt;
      state.distanceMeters += dt * 9.5 * (config.speedMod || 1.0);

      if (state.abilityCooldown > 0) state.abilityCooldown = Math.max(0, state.abilityCooldown - dt);
      if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
      if (state.secondaryCooldown > 0) state.secondaryCooldown = Math.max(0, state.secondaryCooldown - dt);
      if (state.tacticalCooldown > 0) state.tacticalCooldown = Math.max(0, state.tacticalCooldown - dt);
      if (state.stimCooldown > 0) state.stimCooldown = Math.max(0, state.stimCooldown - dt);
      if (state.abilityActiveTimer > 0) {
        state.abilityActiveTimer = Math.max(0, state.abilityActiveTimer - dt);
        if (state.abilityActiveTimer <= 0) {
          state.abilityDmgBoost = 0;
          state.abilityRateBoost = 0;
          state.abilityCritBoost = 0;
          state.damage = computeSingleShotDamage();
        }
      }

      if (state.multTimer > 0) {
        state.multTimer = Math.max(0, state.multTimer - dt);
        if (state.multTimer <= 0) {
          state.damageMult = 1;
          emitState(true);
        }
      }

      // Passive HP regen from «Медкомплекс» fork
      if (config.regenSec > 0 && state.hp < state.maxHp) {
        state.regenTimer += dt;
        if (state.regenTimer >= config.regenSec) {
          state.regenTimer = 0;
          state.hp = Math.min(state.maxHp, state.hp + 1);
          soldier.pulseBoostAura(0x4ade80);
          emitState(true);
        }
      }

      // Temp pickup & hazard timers
      if (state.tempSpeedTimer > 0) state.tempSpeedTimer = Math.max(0, state.tempSpeedTimer - dt);
      if (state.tempDmgTimer > 0) {
        state.tempDmgTimer = Math.max(0, state.tempDmgTimer - dt);
        if (state.tempDmgTimer <= 0) state.damage = computeSingleShotDamage();
      }
      if (state.tempProtectTimer > 0) state.tempProtectTimer = Math.max(0, state.tempProtectTimer - dt);
      if (state.tempMagnetTimer > 0) {
        state.tempMagnetTimer = Math.max(0, state.tempMagnetTimer - dt);
        if (state.tempMagnetTimer <= 0) entities.setVisualOptions({ magnetRadius: config.magnetRadius });
      }
      if (state.hazardSlowTimer > 0) state.hazardSlowTimer = Math.max(0, state.hazardSlowTimer - dt);
      if (state.hazardIceTimer > 0) state.hazardIceTimer = Math.max(0, state.hazardIceTimer - dt);

      // Random Events 4.0 cycle (max 1 active event, 18-26s cooldown)
      if (state.activeRandomEvent) {
        state.activeRandomEvent.timer -= dt;
        if (state.activeRandomEvent.timer <= 0) {
          const finished = state.activeRandomEvent;
          state.activeRandomEvent = null;
          state.randomEventCycleTimer = 18.0 + Math.random() * 8.0;
          if (finished.id === "sandstorm" || finished.id === "emergency_alert" || finished.id === "zombie_horde") {
            const mult = config.eventRewardMult || 1.0;
            const c = Math.round(35 * mult);
            const r = Math.max(1, Math.round(1 * mult));
            state.runCoins += c;
            notifyBridge("onCombatEventReward", finished.id, finished.title, c, r);
          }
          notifyBridge("onEnvEvent", "", false, "");
          emitState(true);
        }
      } else {
        state.randomEventCycleTimer -= dt;
        if (state.randomEventCycleTimer <= 0) {
          pickAndTriggerRandomEvent();
        }
      }

      // Periodic Location Environmental Event (dynamic fog visibility + warning banner)
      const locCond = window.DesertTactics ? window.DesertTactics.LOCATION_CONDITIONS[config.locationId] : null;
      if (locCond) {
        if (state.envEventActive) {
          state.envEventTimer -= dt;
          if (state.envEventTimer <= 0) {
            state.envEventActive = false;
            state.envCycleTimer = 20.0 + Math.random() * 8.0;
            notifyBridge("onEnvEvent", "", false, "");
          }
        } else {
          state.envCycleTimer -= dt;
          if (state.envCycleTimer <= 0) {
            state.envEventActive = true;
            state.envEventTimer = 7.5;
            state.envEventLabel = locCond.eventTitle;
            notifyBridge("onEnvEvent", locCond.eventTitle, true, locCond.buff);
          }
        }
        const resistFactor = 1 - (config.hazardResist || 0) * 0.55;
        const sandstormDense = state.activeRandomEvent && state.activeRandomEvent.id === "sandstorm";
        const targetNear = sandstormDense
          ? Math.min(state.baseFogNear, 12)
          : state.envEventActive
            ? THREE.MathUtils.lerp(state.baseFogNear, locCond.fogEventNear, resistFactor)
            : state.baseFogNear;
        const targetFar = sandstormDense
          ? Math.min(state.baseFogFar, 42)
          : state.envEventActive
            ? THREE.MathUtils.lerp(state.baseFogFar, locCond.fogEventFar, resistFactor)
            : state.baseFogFar;
        scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, targetNear, Math.min(1, dt * 1.4));
        scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, targetFar, Math.min(1, dt * 1.4));
      }

      const targetX = road.LANE_POSITIONS[state.laneIndex];
      const prevX = state.currentX;

      const laneMoveSpeed =
        16.0 *
        (config.speedMod || 1.0) *
        (1 + (state.tempSpeedTimer > 0 ? state.tempSpeedBonus : 0)) *
        (state.hazardIceTimer > 0 ? 0.58 : state.hazardSlowTimer > 0 ? 0.80 : 1.0);
      const lerpAlpha = 1 - Math.exp(-laneMoveSpeed * dt);
      state.currentX = THREE.MathUtils.lerp(state.currentX, targetX, lerpAlpha);
      if (Math.abs(targetX - state.currentX) < 0.004) state.currentX = targetX;
      state.lateralVelocity = (state.currentX - prevX) / dt;

      road.update(state.currentX, state.laneIndex, dt, config.showParticles);
      soldier.update(dt, state.lateralVelocity, state.currentX, false);

      // Magazine & Auto-Reload + Heat penalty (scaled by hazardResist!)
      if (state.reloadTimer > 0) {
        state.reloadTimer = Math.max(0, state.reloadTimer - dt);
        if (state.reloadTimer <= 0) {
          state.ammo = state.maxAmmo;
          emitState(true);
        }
      } else {
        state.fireCooldown = Math.max(0, state.fireCooldown - dt);
        if (state.fireCooldown <= 0) {
          const target = entities.getBestTargetInLane(state.laneIndex);
          if (target) {
            const heatPenalty =
              state.envEventActive && locCond && locCond.hazardType === "heat"
                ? 1 - 0.15 * (1 - (config.hazardResist || 0))
                : 1.0;
            const alertBoost = state.activeRandomEvent && state.activeRandomEvent.id === "emergency_alert" ? 1.25 : 1.0;
            const abilityRateMult = 1 + (state.abilityActiveTimer > 0 ? state.abilityRateBoost : 0);
            const effRate = Math.max(1.8, state.fireRate * heatPenalty * alertBoost * abilityRateMult);
            state.fireCooldown = 1 / effRate;
            soldier.triggerMuzzleFlash();
            soldier.getMuzzleWorldPosition(muzzleVec);
            const isCrit = Math.random() < Math.min(0.85, config.critChance + (state.abilityActiveTimer > 0 ? state.abilityCritBoost : 0));
            entities.spawnTracer(muzzleVec, state.weaponColor, isCrit, target.x, state.laneIndex);
            state.ammo = Math.max(0, state.ammo - 1);
            if (state.ammo <= 0) {
              state.reloadTimer = config.reloadSec;
              emitState(true);
            }
          }
        }
      }

      entities.update(dt, state.damage, state.damageMult, state.currentX, entityCallbacks);

      const desiredCamX = state.currentX * 0.30;
      state.cameraShake = Math.max(0, state.cameraShake - dt * 1.2);
      const shakeX = state.cameraShake > 0 ? Math.sin(now * 0.055) * state.cameraShake * 0.45 : 0;

      camera.position.x = THREE.MathUtils.lerp(
        camera.position.x,
        desiredCamX + shakeX,
        1 - Math.exp(-7.5 * dt)
      );
      camera.position.y = CAM_BASE_POS.y;
      camera.position.z = CAM_BASE_POS.z;
      camera.lookAt(state.currentX * 0.28, CAM_LOOK_AHEAD.y, CAM_LOOK_AHEAD.z);

      emitState(false);
    }

    try {
      renderer.render(scene, camera);
    } catch (err) {
      state.contextLost = true;
      notifyBridge("onError", String(err && err.message ? err.message : "WebGL render failed"));
      return;
    }

    if ((state.menuMode || (!state.paused && !state.gameOver)) && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ensureLoop() {
    if (rafId === null && !state.contextLost && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  }

  window.GameAPI = {
    startGame,
    returnToMenu,
    setPaused,
    reset,
    switchLane,
    activateClassAbility,
    fireSecondary,
    activateTactical,
    setLocation: applyLocation,
    setGraphicsQuality,
    getGraphicsInfo,
    applyConfig,
    getState: () => {
      const bp = entities.getBarrelProgress();
      return {
        menuMode: state.menuMode,
        locationId: config.locationId,
        graphicsQuality: config.graphicsQuality,
        lane: state.laneIndex + 1,
        hp: state.hp,
        maxHp: state.maxHp,
        runCoins: state.runCoins,
        barrelHp: bp.hp,
        barrelMaxHp: bp.maxHp,
        nextWeapon: bp.nextName,
        weaponProgress: bp.progress,
        nextWeaponUnlockHp: bp.nextUnlockHp,
        kills: state.zombiesDefeated,
        boosts: state.boostsCollected,
        damage: Math.round(state.damage),
        damageMult: state.damageMult,
        multSecondsLeft: state.multTimer > 0 ? Math.ceil(state.multTimer) : 0,
        shieldCharges: state.shieldCharges,
        weapon: state.weaponName,
        boss: state.bossInfo,
        ammo: state.ammo,
        maxAmmo: state.maxAmmo,
        reloading: state.reloadTimer > 0,
        streak: state.streak,
        envEvent: state.envEventActive ? state.envEventLabel : "",
        paused: state.paused,
        gameOver: state.gameOver,
        deathBy: state.deathBy,
      };
    },
  };

  setGraphicsQuality(currentQuality);
  notifyBridge("onReady");
  emitState(true);
  ensureLoop();
})();

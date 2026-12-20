/**
 * Desert Run 4.0 — Combat Operations UI, Persistence, Bridge & Multi-Platform Runtime
 * Works seamlessly in:
 *  1. Standard mobile & desktop browsers (100% standalone)
 *  2. Telegram Mini App (auto-detected Telegram.WebApp SDK integration)
 *  3. Capacitor 6 Android APK (100% offline-ready, hardware BackButton support)
 */
(function () {
  const STORAGE_KEY = "desert_run_progress_v1";
  const T = window.DesertTactics;

  const UPGRADES = [
    { key: "damage", field: "damageLevel", title: "Урон оружия", desc: "+6% к урону каждого выстрела", max: 20, baseCost: 40, growth: 1.38, accent: "#f5a623", stat: (l) => `+${l * 6}%` },
    { key: "fireRate", field: "fireRateLevel", title: "Скорость стрельбы", desc: "Уменьшает паузу между выстрелами", max: 15, baseCost: 45, growth: 1.42, accent: "#38bdf8", stat: (l) => `+${(Math.round(l * 0.28 * 10) / 10)} в/с` },
    { key: "health", field: "healthLevel", title: "Здоровье", desc: "+1 единица здоровья бойца", max: 10, baseCost: 60, growth: 1.5, accent: "#ef4444", stat: (l) => `${1 + l} HP` },
    { key: "shield", field: "shieldLevel", title: "Щит", desc: "Увеличивает стартовый и макс. щит", max: 10, baseCost: 55, growth: 1.48, accent: "#0ea5e9", stat: (l) => `${Math.floor((l + 1) / 2)} старт / ${Math.max(3, 3 + Math.floor(l / 2))} макс` },
    { key: "magnet", field: "magnetLevel", title: "Магнит", desc: "Расширяет радиус подбора монет и ворот", max: 10, baseCost: 35, growth: 1.42, accent: "#a855f7", stat: (l) => `${(Math.round((2.6 + l * 0.7) * 10) / 10)} м` },
    { key: "crit", field: "critLevel", title: "Критический урон", desc: "+4% к шансу критического выстрела", max: 10, baseCost: 50, growth: 1.46, accent: "#facc15", stat: (l) => `${15 + l * 4}%` },
  ];

  const RANKS = [
    { id: 0, title: "Новобранец", req: 0, color: "#94a3b8" },
    { id: 1, title: "Рядовой", req: 50, color: "#78909c" },
    { id: 2, title: "Ефрейтор", req: 150, color: "#4ade80" },
    { id: 3, title: "Сержант", req: 400, color: "#22c55e" },
    { id: 4, title: "Старший сержант", req: 800, color: "#38bdf8" },
    { id: 5, title: "Лейтенант", req: 1500, color: "#60a5fa" },
    { id: 6, title: "Капитан", req: 3000, color: "#a78bfa" },
    { id: 7, title: "Майор", req: 5000, color: "#f59e0b" },
    { id: 8, title: "Полковник", req: 10000, color: "#fb923c" },
    { id: 9, title: "Генерал", req: 25000, color: "#facc15" },
  ];

  const LOCATIONS = [
    { id: "desert", title: "Пустыня", sub: "Кактусы, военные грузовики, руины и пыльная буря", req: 0, accent: "#f5a623", bg: "#3a2a16", badge: "ПУСТЫНЯ" },
    { id: "abandoned_city", title: "Заброшенный город", sub: "Разрушенные магазины, фонари, завалы и такси", req: 75, accent: "#94a3b8", bg: "#262b31", badge: "ГОРОД" },
    { id: "military_base", title: "Военная база", sub: "Ангары, блокпосты, контейнеры и радары", req: 250, accent: "#84cc16", bg: "#232c1e", badge: "БАЗА" },
    { id: "infected_forest", title: "Заражённый лес", sub: "Высокие деревья, токсичный туман и мутанты", req: 600, accent: "#a3e635", bg: "#1a2d1e", badge: "ЛЕС" },
    { id: "frozen_zone", title: "Замёрзшая зона", sub: "Снег, ледяные шпили и обледенелые противники", req: 1200, accent: "#38bdf8", bg: "#162c3d", badge: "СЕВЕР" },
    { id: "industrial_zone", title: "Промышленная зона", sub: "Заводы, дымовые трубы, цистерны и краны", req: 2500, accent: "#f97316", bg: "#302018", badge: "ПРОМЗОНА" },
  ];

  const WEAPONS = [
    [1, "Ranger-9", 0, 29, "#8b7355"], [2, "Viper-12", 100, 44, "#38bdf8"], [3, "Falcon AR", 250, 62, "#22d3ee"],
    [4, "Cobra-21", 500, 83, "#4ade80"], [5, "Thunder-5", 900, 109, "#facc15"], [6, "Phantom-47", 1500, 140, "#f59e0b"],
    [7, "Scorpion-X", 2500, 178, "#fb923c"], [8, "Wolfstrike", 4000, 224, "#60a5fa"], [9, "Titan-762", 6000, 276, "#818cf8"],
    [10, "Reaper-9", 8500, 339, "#f43f5e"], [11, "Havoc AR", 12000, 414, "#ef4444"], [12, "Blackout", 16000, 500, "#94a3b8"],
    [13, "Predator-50", 21000, 598, "#10b981"], [14, "Ironstorm", 27000, 713, "#06b6d4"], [15, "Deathbringer", 34000, 845, "#a855f7"],
    [16, "Stormbreaker", 42000, 995, "#3b82f6"], [17, "Hellfire", 51000, 1162, "#ff6b35"], [18, "Annihilator", 61000, 1346, "#e11d48"],
    [19, "War Machine", 72000, 1553, "#84cc16"], [20, "Obliterator", 80000, 1783, "#d946ef"], [21, "Apocalypse", 86000, 2036, "#f97316"],
    [22, "Nemesis-X", 91000, 2312, "#14b8a6"], [23, "Oblivion", 95000, 2611, "#6366f1"], [24, "Doomsday", 98000, 2933, "#dc2626"],
    [25, "Extinction", 100000, 3450, "#fef08a"],
  ];

  // 4.0 Campaign Chapters & 15 Missions (matches CampaignCatalog.kt)
  const OBJECTIVE_LABELS = {
    KILLS: "Уничтожить зомби",
    SURVIVE_SEC: "Выжить (сек)",
    DISTANCE: "Дистанция (м)",
    DEFEAT_ARMORED: "Победить бронированных",
    DEFEAT_KING: "Победить Короля босса",
  };

  const CAMPAIGN_CHAPTERS = [
    {
      id: "ch_1",
      title: "Глава 1: Начало Пустоши",
      subtitle: "Первые столкновения с заражёнными в песках",
      locationId: "desert",
      accent: "#f5a623",
      missions: [
        { id: "m_1_1", chapterId: "ch_1", title: "Первые шаги", desc: "Уничтожьте 15 зомби на полосах", locationId: "desert", objectiveType: "KILLS", targetValue: 15, rewardCoins: 50, rewardRp: 1 },
        { id: "m_1_2", chapterId: "ch_1", title: "Оборона заставы", desc: "Выживите в течение 45 секунд", locationId: "desert", objectiveType: "SURVIVE_SEC", targetValue: 45, rewardCoins: 70, rewardRp: 1 },
        { id: "m_1_3", chapterId: "ch_1", title: "Прорыв к шоссе", desc: "Пройдите 120 метров дистанции", locationId: "desert", objectiveType: "DISTANCE", targetValue: 120, rewardCoins: 90, rewardRp: 2 },
        { id: "m_1_4", chapterId: "ch_1", title: "Первый элитный", desc: "Победите 1 Бронированного зомби", locationId: "desert", objectiveType: "DEFEAT_ARMORED", targetValue: 1, rewardCoins: 120, rewardRp: 3 },
      ],
    },
    {
      id: "ch_2",
      title: "Глава 2: Город Призраков",
      subtitle: "Заброшенные улицы, завалы и опасные мутанты",
      locationId: "abandoned_city",
      accent: "#38bdf8",
      missions: [
        { id: "m_2_1", chapterId: "ch_2", title: "Уличные бои", desc: "Уничтожьте 30 зомби в городе", locationId: "abandoned_city", objectiveType: "KILLS", targetValue: 30, rewardCoins: 150, rewardRp: 3 },
        { id: "m_2_2", chapterId: "ch_2", title: "Токсичный туман", desc: "Выживите 60 секунд в пыли завалов", locationId: "abandoned_city", objectiveType: "SURVIVE_SEC", targetValue: 60, rewardCoins: 190, rewardRp: 4 },
        { id: "m_2_3", chapterId: "ch_2", title: "Бронированный патруль", desc: "Победите 2 Бронированных зомби", locationId: "abandoned_city", objectiveType: "DEFEAT_ARMORED", targetValue: 2, rewardCoins: 240, rewardRp: 5 },
        { id: "m_2_4", chapterId: "ch_2", title: "Король Заброшенного", desc: "Одолейте Короля заражённых", locationId: "abandoned_city", objectiveType: "DEFEAT_KING", targetValue: 1, rewardCoins: 350, rewardRp: 6 },
      ],
    },
    {
      id: "ch_3",
      title: "Глава 3: Военный Периметр",
      subtitle: "Ангары, блокпосты и армейское снабжение",
      locationId: "military_base",
      accent: "#84cc16",
      missions: [
        { id: "m_3_1", chapterId: "ch_3", title: "Оружейный склад", desc: "Уничтожьте 45 зомби на базе", locationId: "military_base", objectiveType: "KILLS", targetValue: 45, rewardCoins: 300, rewardRp: 5 },
        { id: "m_3_2", chapterId: "ch_3", title: "Штурм блокпоста", desc: "Выживите 75 секунд под сильным натиском", locationId: "military_base", objectiveType: "SURVIVE_SEC", targetValue: 75, rewardCoins: 380, rewardRp: 6 },
        { id: "m_3_3", chapterId: "ch_3", title: "Рейд на периметр", desc: "Пройдите 250 метров дистанции", locationId: "military_base", objectiveType: "DISTANCE", targetValue: 250, rewardCoins: 460, rewardRp: 7 },
        { id: "m_3_4", chapterId: "ch_3", title: "Ярость Короля", desc: "Победите Короля заражённых (Фаза 3)", locationId: "military_base", objectiveType: "DEFEAT_KING", targetValue: 1, rewardCoins: 600, rewardRp: 9 },
      ],
    },
    {
      id: "ch_4",
      title: "Глава 4: Финал Апокалипсиса",
      subtitle: "Промышленная зона и решающая битва за выживание",
      locationId: "industrial_zone",
      accent: "#ef4444",
      missions: [
        { id: "m_4_1", chapterId: "ch_4", title: "Последний рубеж", desc: "Уничтожьте 60 зомби в промзоне", locationId: "industrial_zone", objectiveType: "KILLS", targetValue: 60, rewardCoins: 700, rewardRp: 10 },
        { id: "m_4_2", chapterId: "ch_4", title: "Орда мутантов", desc: "Выживите 90 секунд в токсичном выбросе", locationId: "industrial_zone", objectiveType: "SURVIVE_SEC", targetValue: 90, rewardCoins: 850, rewardRp: 12 },
        { id: "m_4_3", chapterId: "ch_4", title: "Судный День", desc: "Победите Короля и элитную орду боссов", locationId: "industrial_zone", objectiveType: "DEFEAT_KING", targetValue: 2, rewardCoins: 1200, rewardRp: 15 },
      ],
    },
  ];
  const ALL_MISSIONS = CAMPAIGN_CHAPTERS.flatMap((c) => c.missions);

  // 4.0 Class & Gear Metadata (matches CombatOperationsCatalog.kt)
  const CLASS_META = {
    assault: {
      specialization: "Нанесение урона",
      description: "Агрессивный боец переднего края. Наносит повышенный урон и чаще совершает критические попадания.",
      pros: ["+25% базовый урон", "+15% шанс крита", "Боевой раж (+50% урон и +25% темп на 6с)"],
      cons: ["Ослабленная защита (без бонуса брони)"],
      abilityDesc: "+50% к урону и +25% к темпу стрельбы на 6+ сек",
      accent: "#f5a623",
      unlockCost: 0,
    },
    medic: {
      specialization: "Выживание",
      description: "Полевой врач. Эффективно исцеляет раны, регенерирует HP и поддерживает боеспособность.",
      pros: ["+2 макс. HP", "Авто-лечение каждые 20с", "Стимулятор (+2 HP и +1 щит)"],
      cons: ["Сниженный базовый урон (-12%)"],
      abilityDesc: "Мгновенно восстанавливает 2 HP и +1 щит (+3 HP с 4 ур.)",
      accent: "#4ade80",
      unlockCost: 500,
    },
    engineer: {
      specialization: "Технологии и защита",
      description: "Мастер укреплений и тактических систем. Усиливает щиты, турели и защитные устройства.",
      pros: ["+1 стартовый и +1 макс. щит", "+15% прочность щитов", "Защитный купол + ЭМИ"],
      cons: ["Немного ниже скорость смены полос (-8%)"],
      abilityDesc: "+2 щита, неуязвимость 4с и ЭМИ-оглушение врагов",
      accent: "#38bdf8",
      unlockCost: 800,
    },
    scout: {
      specialization: "Скорость и сбор",
      description: "Сверхбыстрый боец разведки. Мгновенно меняет полосы и притягивает ресурсы издалека.",
      pros: ["+18% скорость манёвра", "+35% радиус магнита", "+10% крит • Форсаж"],
      cons: ["Сниженный базовый урон (-8%)"],
      abilityDesc: "Мгновенная перезарядка, +45% темп огня и +18% крита на 5.5с",
      accent: "#a78bfa",
      unlockCost: 1000,
    },
    heavy: {
      specialization: "Броня и стойкость",
      description: "Ходячая крепость. Обладает мощной бронёй и снижает входящий урон.",
      pros: ["+3 макс. HP", "+15% снижение урона", "Титан (неуязвимость + отброс)"],
      cons: ["Медленное перемещение (-15% скорости)"],
      abilityDesc: "Неуязвимость, +35% урона и отбрасывание зомби на 4+ сек",
      accent: "#ef4444",
      unlockCost: 1500,
    },
  };

  const SECONDARY_META = {
    none:        { desc: "Дополнительное оружие не экипировано", unlockCoins: 0 },
    pistol_m9:   { desc: "Точная очередь по полосе", unlockCoins: 0 },
    sawed_off:   { desc: "Мощный залп дробью по всем 3 полосам вблизи", unlockCoins: 400 },
    micro_uzi:   { desc: "Скоростной шквал выстрелов по цели", unlockCoins: 850 },
    revolver_44: { desc: "Бронебойный выстрел сквозь щиты с критом", unlockCoins: 1400 },
  };

  const TACTICAL_META = {
    none:         { desc: "Тактическое устройство не выбрано", unlockCoins: 0, accent: "#64748b" },
    frag_grenade: { desc: "Мощный взрыв по площади перед бойцом", unlockCoins: 0, accent: "#ef4444" },
    emp_pulse:    { desc: "Оглушает всех врагов на 4.5с и снимает опасности", unlockCoins: 600, accent: "#38bdf8" },
    freeze_mine:  { desc: "Замораживает всю орду на 5.5с", unlockCoins: 950, accent: "#a78bfa" },
  };

  function defaultProgress() {
    if (T && typeof T.defaultProgress === "function") return T.defaultProgress();
    return {
      schemaVersion: 4,
      coins: 120,
      researchPoints: 3,
      damageLevel: 0,
      fireRateLevel: 0,
      healthLevel: 0,
      shieldLevel: 0,
      magnetLevel: 0,
      critLevel: 0,
      totalKills: 0,
      bossKills: 0,
      kingKills: 0,
      armoredKills: 0,
      bestKillsInRun: 0,
      bestCoinsInRun: 0,
      bestWeaponProgress: 0,
      totalRuns: 0,
      unlockedWeaponIds: [1],
      unlockedLocationIds: ["desert"],
      selectedLocationId: "desert",
      lastRankId: 0,
      soundEnabled: true,
      vibrationEnabled: true,
      showParticles: true,
      showDamagePopups: true,
      graphicsQuality: "high",
      techLevels: {},
      forkChoices: {},
      unlockedModIds: [],
      equippedModsByWeapon: {},
      claimedAchievements: [],
      unlockedSkins: ["default"],
      selectedSkinId: "default",
      completedCampaignMissions: [],
      activeCampaignMissionId: "m_1_1",
      endlessBestWave: 0,
      endlessBestDurationSec: 0,
      endlessBestKills: 0,
      endlessBestBosses: 0,
      unlockedClassIds: ["assault"],
      selectedClassId: "assault",
      classLevels: { assault: 1 },
      classLevel: 1,
      unlockedSecondaryIds: ["none", "pistol_m9"],
      selectedSecondaryId: "none",
      unlockedTacticalIds: ["none", "frag_grenade"],
      selectedTacticalId: "none",
      unlockedArmorIds: ["none", "light_vest"],
      selectedArmorId: "light_vest",
      unlockedSpecialIds: ["none"],
      selectedSpecialId: "none",
      totalEventsCompleted: 0,
      eventRewardsEarned: 0,
      gearUsesCount: 0,
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      const base = T && typeof T.migrateProgress === "function"
        ? T.migrateProgress(parsed)
        : Object.assign(defaultProgress(), parsed || {});
      LOCATIONS.forEach((loc) => {
        if (base.totalKills >= loc.req && !base.unlockedLocationIds.includes(loc.id)) {
          base.unlockedLocationIds.push(loc.id);
        }
      });
      if (!base.unlockedLocationIds.includes(base.selectedLocationId)) base.selectedLocationId = "desert";
      return base;
    } catch (_) {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function fmt(n) {
    return Math.max(0, Math.floor(Number(n) || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function pctTxt(v) {
    return `${Math.round((Number(v) || 0) * 100)}%`;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    if (s < 60) return `${s}с`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}м ${rem}с`;
  }

  function costForUpgrade(u, lvl) {
    if (lvl >= u.max) return 0;
    return Math.max(u.baseCost, Math.round((u.baseCost * Math.pow(u.growth, lvl)) / 5) * 5);
  }

  function rankForKills(kills) {
    let cur = RANKS[0];
    for (const r of RANKS) if (kills >= r.req) cur = r;
    return cur;
  }

  function nextRankAfter(kills) {
    return RANKS.find((r) => r.req > kills) || null;
  }

  function locationById(id) {
    return LOCATIONS.find((l) => l.id === id) || LOCATIONS[0];
  }

  function missionById(id) {
    return ALL_MISSIONS.find((m) => m.id === id) || null;
  }

  function nextMissionAfter(id) {
    const idx = ALL_MISSIONS.findIndex((m) => m.id === id);
    return idx >= 0 && idx < ALL_MISSIONS.length - 1 ? ALL_MISSIONS[idx + 1] : null;
  }

  function isMissionUnlocked(idx) {
    if (idx === 0) return true;
    const prev = ALL_MISSIONS[idx - 1];
    return !!(prev && progress.completedCampaignMissions.includes(prev.id));
  }

  let progress = loadProgress();
  let currentScreen = "main";
  let navHistory = [];
  let isPaused = false;
  let isGameOver = false;
  let hasSwiped = false;
  let graphicsInfoText = "";
  let weaponToastTimer = null;
  let rankToastTimer = null;
  let achToastTimer = null;

  // 4.0 Run state
  let runMode = "endless"; // "campaign" | "endless"
  let activeMission = null;
  let runLocationId = progress.selectedLocationId;
  let runStartMs = 0;
  let runElapsedSec = 0;
  let distanceMeters = 0;
  let runArmoredKills = 0;
  let runKingKills = 0;
  let runBossesDefeatedCount = 0;
  let campaignCompletedThisRun = false;
  let lastRun = { weapon: "Ranger-9", progress: 0, damage: 29, kills: 0, coins: 0 };

  // UI view state
  let selectedTechId = "fp_base";
  let selectedModWeaponId = 1;
  let selectedModSlot = "scope";
  let selectedAchCat = "all";
  let selectedGearTab = "secondary";

  // Platform detection (Standard Browser vs Telegram Mini App vs Capacitor Android)
  function getTgWebApp() {
    const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
    if (!tg) return null;
    const active = (typeof tg.initData === "string" && tg.initData.length > 0) || (tg.platform && tg.platform !== "unknown");
    return active ? tg : null;
  }

  function syncViewportMetrics() {
    const tg = getTgWebApp();
    const rootStyle = document.documentElement.style;
    const vv = window.visualViewport;
    const fallbackH = (vv && vv.height) || window.innerHeight || 640;
    const tgH = tg && Number(tg.viewportStableHeight || tg.viewportHeight);
    const heightPx = tgH && tgH > 120 ? tgH : fallbackH;
    rootStyle.setProperty("--app-height", `${Math.round(heightPx)}px`);

    if (tg) {
      const sa = tg.safeAreaInset || {};
      const csa = tg.contentSafeAreaInset || {};
      const topPad = Math.max(Number(sa.top) || 0, Number(csa.top) || 0);
      const botPad = Math.max(Number(sa.bottom) || 0, Number(csa.bottom) || 0);
      if (topPad > 0) rootStyle.setProperty("--tg-safe-top", `${topPad}px`);
      if (botPad > 0) rootStyle.setProperty("--tg-safe-bottom", `${botPad}px`);
    }
  }

  function syncPlatformChrome() {
    const tg = getTgWebApp();
    if (!tg) return;
    try {
      const confirmResetOpen = $("confirm-reset-overlay") && !$("confirm-reset-overlay").classList.contains("hidden");
      if (tg.BackButton) {
        if (currentScreen !== "main" || confirmResetOpen) {
          tg.BackButton.show();
        } else {
          tg.BackButton.hide();
        }
      }
      if (currentScreen === "playing" && !isGameOver) {
        if (typeof tg.enableClosingConfirmation === "function") tg.enableClosingConfirmation();
      } else {
        if (typeof tg.disableClosingConfirmation === "function") tg.disableClosingConfirmation();
      }
    } catch (_) {}
  }

  // Offline Web Audio synthesizer for crisp SFX
  let audioCtx = null;
  function beep(freq, dur, type, vol) {
    if (!progress.soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol || 0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function vibrate(ms) {
    if (!progress.vibrationEnabled) return;
    try {
      const tg = getTgWebApp();
      if (tg && tg.HapticFeedback && typeof tg.HapticFeedback.impactOccurred === "function") {
        tg.HapticFeedback.impactOccurred(Array.isArray(ms) || ms >= 40 ? "medium" : "light");
      }
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) {}
  }

  const $ = (id) => document.getElementById(id);

  function show(id, visible) {
    const el = $(id);
    if (el) el.classList.toggle("hidden", !visible);
  }

  function syncEngineConfig(forceLocation) {
    if (window.GameAPI && typeof window.GameAPI.applyConfig === "function") {
      const activeClsId = progress.selectedClassId || "assault";
      const clsLvl = (progress.classLevels && progress.classLevels[activeClsId]) || progress.classLevel || 1;
      const payload = Object.assign({}, progress, {
        classLevel: clsLvl,
        locationId: forceLocation ? runLocationId : progress.selectedLocationId,
        forceLocation: !!forceLocation,
        gameMode: runMode,
        activeMission: activeMission
          ? {
              id: activeMission.id,
              title: activeMission.title,
              objectiveType: activeMission.objectiveType,
              targetValue: activeMission.targetValue,
              locationId: activeMission.locationId,
            }
          : null,
      });
      window.GameAPI.applyConfig(JSON.stringify(payload));
    }
  }

  function showToast(id, bodyId, text, duration, kind) {
    const body = $(bodyId);
    if (body) body.textContent = text;
    show(id, true);
    if (kind === "rank") {
      clearTimeout(rankToastTimer);
      rankToastTimer = setTimeout(() => show(id, false), duration);
    } else if (kind === "ach") {
      clearTimeout(achToastTimer);
      achToastTimer = setTimeout(() => show(id, false), duration);
    } else {
      clearTimeout(weaponToastTimer);
      weaponToastTimer = setTimeout(() => show(id, false), duration);
    }
  }

  function showAchToast(kicker, body, duration) {
    const kEl = $("toast-achievement-kicker");
    if (kEl) kEl.textContent = kicker;
    showToast("toast-achievement", "toast-achievement-body", body, duration || 3000, "ach");
  }

  function checkAchievements(silent) {
    if (!T || !Array.isArray(T.ACHIEVEMENTS)) return false;
    let newlyUnlocked = 0;
    for (const ach of T.ACHIEVEMENTS) {
      if (progress.claimedAchievements.includes(ach.id)) continue;
      const curVal = T.getAchievementMetric(ach.metric, progress);
      if (curVal >= ach.target) {
        progress.claimedAchievements.push(ach.id);
        progress.coins += ach.coins || 0;
        progress.researchPoints += ach.rp || 0;
        if (ach.skin && !progress.unlockedSkins.includes(ach.skin)) {
          progress.unlockedSkins.push(ach.skin);
        }
        newlyUnlocked++;
        if (!silent) {
          const skinNote = ach.skin ? " + Скин!" : "";
          showAchToast("ДОСТИЖЕНИЕ!", `${ach.title} (+${ach.coins}● +${ach.rp}◆${skinNote})`, 3400);
          beep(940, 0.14, "triangle", 0.07);
          vibrate(50);
        }
      }
    }
    if (newlyUnlocked > 0) {
      saveProgress();
      updateMainMenuHeader();
      return true;
    }
    return false;
  }

  function updateMainMenuHeader() {
    const rank = rankForKills(progress.totalKills);
    const loc = locationById(progress.selectedLocationId);
    const clsId = progress.selectedClassId || "assault";
    const cls = T && T.CHARACTER_CLASSES ? (T.CHARACTER_CLASSES[clsId] || T.CHARACTER_CLASSES.assault) : null;
    const clsLvl = (progress.classLevels && progress.classLevels[clsId]) || 1;
    const clsMeta = CLASS_META[clsId] || CLASS_META.assault;

    if ($("menu-rank-text")) $("menu-rank-text").textContent = rank.title;
    if ($("menu-coins-text")) $("menu-coins-text").textContent = fmt(progress.coins);
    if ($("submenu-coins-text")) $("submenu-coins-text").textContent = fmt(progress.coins);
    if ($("menu-rp-text")) $("menu-rp-text").textContent = fmt(progress.researchPoints);
    if ($("submenu-rp-text")) $("submenu-rp-text").textContent = fmt(progress.researchPoints);

    const badge = $("menu-location-badge");
    if (badge) {
      badge.textContent = loc.title.toUpperCase();
      badge.style.color = loc.accent;
      badge.style.borderColor = loc.accent;
      badge.style.background = loc.accent + "33";
    }

    const clsBadge = $("menu-class-badge");
    if (clsBadge && cls) {
      clsBadge.textContent = `${cls.title.toUpperCase()} • УР.${clsLvl}`;
      clsBadge.style.color = clsMeta.accent;
      clsBadge.style.borderColor = clsMeta.accent;
      clsBadge.style.background = clsMeta.accent + "28";
    }

    const campBadge = $("menu-campaign-badge");
    if (campBadge) {
      campBadge.textContent = `${progress.completedCampaignMissions.length}/${ALL_MISSIONS.length}`;
    }
    const endBadge = $("menu-endless-badge");
    if (endBadge) {
      endBadge.textContent = `Волна ${progress.endlessBestWave || 0}`;
    }
  }

  function openScreen(screen, pushHistory) {
    if (pushHistory && currentScreen !== screen && currentScreen !== "playing" && screen !== "playing") {
      if (currentScreen !== "main") navHistory.push(currentScreen);
      else navHistory = [];
    } else if (screen === "main") {
      navHistory = [];
    }
    currentScreen = screen;
    updateMainMenuHeader();
    show("menu-main", screen === "main");
    show("hud-overlay", screen === "playing");
    const isSub = !["main", "playing"].includes(screen);
    show("submenu-screen", isSub);
    if (screen !== "playing") {
      show("pause-overlay", false);
      show("gameover-overlay", false);
      show("campaign-results-overlay", false);
      show("endless-results-overlay", false);
      show("hud-env-banner", false);
      show("hud-event-card", false);
    }
    if (isSub) renderSubmenu(screen);
    syncPlatformChrome();
  }

  function navigateBack() {
    if (navHistory.length > 0) {
      const prev = navHistory.pop();
      openScreen(prev, false);
    } else {
      openScreen("main", false);
    }
  }

  function renderLoadoutPrepStrip() {
    const clsId = progress.selectedClassId || "assault";
    const cls = T && T.CHARACTER_CLASSES ? (T.CHARACTER_CLASSES[clsId] || T.CHARACTER_CLASSES.assault) : { title: "Штурмовик" };
    const clsLvl = (progress.classLevels && progress.classLevels[clsId]) || 1;
    const sec = T && T.SECONDARY_WEAPONS ? (T.SECONDARY_WEAPONS[progress.selectedSecondaryId] || T.SECONDARY_WEAPONS.none) : { name: "Нет" };
    const tac = T && T.TACTICAL_DEVICES ? (T.TACTICAL_DEVICES[progress.selectedTacticalId] || T.TACTICAL_DEVICES.none) : { name: "Нет" };
    const arm = T && T.ARMORS ? (T.ARMORS[progress.selectedArmorId] || T.ARMORS.none) : { name: "Нет" };
    const spc = T && T.SPECIAL_ITEMS ? (T.SPECIAL_ITEMS[progress.selectedSpecialId] || T.SPECIAL_ITEMS.none) : { name: "Нет" };
    const syn = T && typeof T.activeSynergyFor === "function" ? T.activeSynergyFor(progress) : null;

    return `
      <div class="prep-strip">
        <div class="card-row">
          <div class="card-sub" style="color:#7dd3fc;font-weight:900">БОЕВАЯ ЭКИПИРОВКА</div>
          <span class="card-badge" style="color:#fde68a">${cls.title} Ур.${clsLvl}</span>
        </div>
        <div class="class-stat-row">
          <span class="class-stat-chip">🔫 ${sec.name}</span>
          <span class="class-stat-chip">💣 ${tac.name}</span>
          <span class="class-stat-chip">🦺 ${arm.name}</span>
          <span class="class-stat-chip">⚡ ${spc.name}</span>
        </div>
        ${syn ? `<div class="synergy-box"><strong>Синергия «${syn.title}»:</strong> ${syn.description}</div>` : ""}
        <div class="prep-actions">
          <button class="prep-link-btn" data-subnav="classes">🪖 Сменить класс</button>
          <button class="prep-link-btn" data-subnav="gear">🎒 Снаряжение</button>
        </div>
      </div>`;
  }

  function wireSubnavButtons(container) {
    container.querySelectorAll("[data-subnav]").forEach((btn) => {
      btn.addEventListener("click", () => openScreen(btn.dataset.subnav, true));
    });
  }

  function renderCampaignScreen(content) {
    const completedCount = progress.completedCampaignMissions.length;
    const totalCount = ALL_MISSIONS.length;
    let html = `
      ${renderLoadoutPrepStrip()}
      <div class="card" style="border-color:rgba(245,166,35,0.45)">
        <div class="card-row">
          <div class="card-title">Прогресс кампании</div>
          <div class="card-badge" style="color:#f5a623">${completedCount} / ${totalCount}</div>
        </div>
        <div class="bar-track"><div class="bar-fill amber-fill" style="width:${Math.round((completedCount / Math.max(1, totalCount)) * 100)}%"></div></div>
      </div>`;

    let globalIdx = 0;
    for (const ch of CAMPAIGN_CHAPTERS) {
      const chDone = ch.missions.filter((m) => progress.completedCampaignMissions.includes(m.id)).length;
      html += `
        <div class="chapter-header" style="border-left-color:${ch.accent}">
          <div class="card-row">
            <div class="card-title" style="color:${ch.accent}">${ch.title}</div>
            <span class="card-badge">${chDone}/${ch.missions.length}</span>
          </div>
          <div class="card-sub">${ch.subtitle}</div>
        </div>`;

      for (const m of ch.missions) {
        const idx = globalIdx++;
        const unlocked = isMissionUnlocked(idx);
        const done = progress.completedCampaignMissions.includes(m.id);
        const loc = locationById(m.locationId);
        const objLabel = OBJECTIVE_LABELS[m.objectiveType] || m.objectiveType;
        html += `
          <div class="card" style="border-color:${done ? "#4ade8099" : unlocked ? ch.accent + "88" : "rgba(255,255,255,0.08)"};opacity:${unlocked ? "1" : "0.62"}">
            <div class="card-row">
              <div>
                <div class="card-title">${done ? "✓ " : unlocked ? "" : "🔒 "}${m.title}</div>
                <div class="card-sub">${m.desc}</div>
              </div>
              <span class="card-badge" style="color:${done ? "#4ade80" : loc.accent}">${done ? "ПРОЙДЕНО" : loc.badge}</span>
            </div>
            <div class="class-stat-row">
              <span class="class-stat-chip">🎯 ${objLabel}: ${fmt(m.targetValue)}</span>
              <span class="class-stat-chip" style="color:#fef08a">+${m.rewardCoins}●</span>
              <span class="class-stat-chip" style="color:#ddd6fe">+${m.rewardRp}◆</span>
            </div>
            <div style="display:flex;justify-content:flex-end">
              <button class="btn-action" data-launch-mission="${m.id}" style="background:${unlocked ? ch.accent : "#334155"}" ${unlocked ? "" : "disabled"}>
                ${done ? "ПЕРЕИГРАТЬ" : unlocked ? "НАЧАТЬ МИССИЮ" : "ЗАКРЫТО"}
              </button>
            </div>
          </div>`;
      }
    }

    content.innerHTML = html;
    wireSubnavButtons(content);
    content.querySelectorAll("[data-launch-mission]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = missionById(btn.dataset.launchMission);
        if (m) startCampaignMission(m);
      });
    });
  }

  function renderEndlessScreen(content) {
    const selLoc = locationById(progress.selectedLocationId);
    const unlockedLocs = LOCATIONS.filter((l) => progress.unlockedLocationIds.includes(l.id));
    const locChips = unlockedLocs.map((l) =>
      `<button class="filter-chip ${l.id === progress.selectedLocationId ? "active" : ""}" data-endless-loc="${l.id}" style="border-color:${l.accent}88">${l.title}</button>`
    ).join("");

    content.innerHTML = `
      <div class="card" style="border-color:rgba(248,113,113,0.65);background:linear-gradient(155deg,#2a161b 0%,#16212c 100%)">
        <div class="card-row">
          <div class="card-title" style="font-size:18px;color:#fecaca">БЕСКОНЕЧНЫЙ НАТИСК</div>
          <span class="card-badge" style="color:#facc15">Волна ${progress.endlessBestWave || 0}</span>
        </div>
        <div class="card-sub" style="color:#e2e8f0">Волны врагов постоянно усиливаются. Каждые 12 убийств повышают волну. Выживайте как можно дольше ради монет и ОИ!</div>
        <div class="stat-grid">
          <div class="stat-line"><span>Лучшая волна</span><strong style="color:#facc15">${progress.endlessBestWave || 0}</strong></div>
          <div class="stat-line"><span>Лучшее время</span><strong>${formatDuration(progress.endlessBestDurationSec)}</strong></div>
          <div class="stat-line"><span>Рекорд убийств</span><strong>${fmt(progress.endlessBestKills)}</strong></div>
          <div class="stat-line"><span>Боссов за один натиск</span><strong>${fmt(progress.endlessBestBosses)}</strong></div>
        </div>
      </div>
      <div class="card" style="border-color:${selLoc.accent}88">
        <div class="card-row">
          <div class="card-title">Локация боя: ${selLoc.title}</div>
          <span class="card-badge" style="color:${selLoc.accent}">${selLoc.badge}</span>
        </div>
        <div class="card-sub">${selLoc.sub}</div>
        <div class="chip-strip">${locChips}</div>
      </div>
      ${renderLoadoutPrepStrip()}
      <button id="btn-launch-endless" class="btn-play">▶ В БЕСКОНЕЧНЫЙ БОЙ</button>`;

    wireSubnavButtons(content);
    content.querySelectorAll("[data-endless-loc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.endlessLoc;
        if (!progress.unlockedLocationIds.includes(id)) return;
        progress.selectedLocationId = id;
        saveProgress();
        if (window.GameAPI && window.GameAPI.setLocation) window.GameAPI.setLocation(id);
        updateMainMenuHeader();
        beep(520, 0.08, "sine", 0.05);
        renderEndlessScreen(content);
      });
    });
    $("btn-launch-endless").addEventListener("click", startEndlessRun);
  }

  function renderClassesScreen(content) {
    if (!T || !T.CHARACTER_CLASSES) return;
    const classes = Object.values(T.CHARACTER_CLASSES);
    content.innerHTML = classes.map((cls) => {
      const meta = CLASS_META[cls.id] || CLASS_META.assault;
      const unlocked = progress.unlockedClassIds.includes(cls.id);
      const selected = progress.selectedClassId === cls.id;
      const lvl = (progress.classLevels && progress.classLevels[cls.id]) || 1;
      const maxLvl = 5;
      const isMax = lvl >= maxLvl;
      const upgCost = isMax ? 0 : 280 * lvl;
      const effDmg = Math.round((cls.damageMod + (lvl - 1) * 0.05) * 100);
      const effCd = Math.max(10, cls.abilityCd - (lvl - 1) * 2);
      const effHp = cls.maxHpBonus + (lvl >= 4 ? 1 : 0);
      const canBuy = !unlocked && progress.coins >= meta.unlockCost;
      const canUpg = unlocked && !isMax && progress.coins >= upgCost;

      return `
        <div class="card" style="border:${selected ? "2px" : "1px"} solid ${selected ? meta.accent : unlocked ? meta.accent + "66" : "rgba(255,255,255,0.12)"}">
          <div class="card-row">
            <div>
              <div class="card-title" style="font-size:17px">${cls.title} ${selected ? "✓" : ""}</div>
              <div class="card-sub" style="color:${meta.accent};font-weight:800">${meta.specialization}</div>
            </div>
            <span class="card-badge" style="color:${selected ? "#4ade80" : unlocked ? "#fde68a" : "#94a3b8"}">
              ${unlocked ? `УР. ${lvl}/${maxLvl}` : `🔒 ${fmt(meta.unlockCost)}●`}
            </span>
          </div>
          <div class="card-sub">${meta.description}</div>
          <div class="class-stat-row">
            <span class="class-stat-chip">💥 Урон: ${effDmg}%</span>
            <span class="class-stat-chip">❤ +${effHp} HP</span>
            <span class="class-stat-chip">👟 ${Math.round(cls.speedMod * 100)}%</span>
            <span class="class-stat-chip">⏱ КД ${effCd}с</span>
          </div>
          <div class="pros-cons-list">
            ${meta.pros.map((p) => `<div class="pro-line">+ ${p}</div>`).join("")}
            ${meta.cons.map((c) => `<div class="con-line">− ${c}</div>`).join("")}
          </div>
          <div class="ability-box">
            <strong>Способность «${cls.abilityName}»:</strong> ${meta.abilityDesc}
          </div>
          <div class="card-row" style="justify-content:flex-end;gap:8px">
            ${unlocked ? `
              <button class="btn-action" data-cls-upg="${cls.id}" style="background:${canUpg ? "#38bdf8" : "#28343f"}" ${canUpg ? "" : "disabled"}>
                ${isMax ? "МАКС УР." : `УЛУЧШИТЬ • ${fmt(upgCost)}●`}
              </button>
              <button class="btn-action" data-cls-sel="${cls.id}" style="background:${selected ? "#4ade80" : meta.accent}" ${selected ? "disabled" : ""}>
                ${selected ? "ВЫБРАН" : "ВЫБРАТЬ"}
              </button>
            ` : `
              <button class="btn-action" data-cls-unlock="${cls.id}" style="background:${meta.accent}" ${canBuy ? "" : "disabled"}>
                ОТКРЫТЬ • ${fmt(meta.unlockCost)}●
              </button>
            `}
          </div>
        </div>`;
    }).join("");

    content.querySelectorAll("[data-cls-sel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.clsSel;
        if (!progress.unlockedClassIds.includes(id)) return;
        progress.selectedClassId = id;
        progress.classLevel = (progress.classLevels && progress.classLevels[id]) || 1;
        saveProgress();
        syncEngineConfig(false);
        updateMainMenuHeader();
        beep(640, 0.08, "triangle", 0.05);
        renderClassesScreen(content);
      });
    });

    content.querySelectorAll("[data-cls-unlock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.clsUnlock;
        const meta = CLASS_META[id];
        if (!meta || progress.unlockedClassIds.includes(id) || progress.coins < meta.unlockCost) return;
        progress.coins -= meta.unlockCost;
        progress.unlockedClassIds.push(id);
        progress.classLevels[id] = 1;
        progress.selectedClassId = id;
        progress.classLevel = 1;
        saveProgress();
        syncEngineConfig(false);
        updateMainMenuHeader();
        beep(840, 0.12, "triangle", 0.07);
        vibrate(35);
        renderClassesScreen(content);
      });
    });

    content.querySelectorAll("[data-cls-upg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.clsUpg;
        if (!progress.unlockedClassIds.includes(id)) return;
        const curLvl = (progress.classLevels && progress.classLevels[id]) || 1;
        const cost = 280 * curLvl;
        if (curLvl >= 5 || progress.coins < cost) return;
        progress.coins -= cost;
        progress.classLevels[id] = curLvl + 1;
        if (progress.selectedClassId === id) progress.classLevel = curLvl + 1;
        saveProgress();
        syncEngineConfig(false);
        updateMainMenuHeader();
        beep(780, 0.12, "triangle", 0.07);
        vibrate(30);
        renderClassesScreen(content);
      });
    });
  }

  function renderGearScreen(content) {
    if (!T) return;
    const stats = T.computePlayerStats(progress, 1);
    const syn = T.activeSynergyFor(progress);
    const cls = T.CHARACTER_CLASSES[progress.selectedClassId || "assault"] || T.CHARACTER_CLASSES.assault;
    const sec = T.SECONDARY_WEAPONS[progress.selectedSecondaryId || "none"] || T.SECONDARY_WEAPONS.none;
    const tac = T.TACTICAL_DEVICES[progress.selectedTacticalId || "none"] || T.TACTICAL_DEVICES.none;
    const arm = T.ARMORS[progress.selectedArmorId || "none"] || T.ARMORS.none;
    const spc = T.SPECIAL_ITEMS[progress.selectedSpecialId || "none"] || T.SPECIAL_ITEMS.none;

    const tabs = [
      { id: "secondary", title: "🔫 Оружие 2" },
      { id: "tactical",  title: "💣 Устройства" },
      { id: "armor",     title: "🦺 Броня" },
      { id: "special",   title: "⚡ Спецпредметы" },
    ];
    const tabsHtml = tabs.map((tb) =>
      `<button class="filter-chip ${tb.id === selectedGearTab ? "active" : ""}" data-gear-tab="${tb.id}">${tb.title}</button>`
    ).join("");

    let itemsHtml = "";
    if (selectedGearTab === "secondary") {
      itemsHtml = Object.values(T.SECONDARY_WEAPONS).map((item) => {
        const meta = SECONDARY_META[item.id] || { desc: "", unlockCoins: 0 };
        const unlocked = progress.unlockedSecondaryIds.includes(item.id);
        const selected = progress.selectedSecondaryId === item.id;
        const canBuy = !unlocked && progress.coins >= meta.unlockCoins;
        return `
          <div class="card" style="border-color:${selected ? "#38bdf8" : "rgba(255,255,255,0.12)"}">
            <div class="card-row">
              <div>
                <div class="card-title">${item.name} ${selected ? "✓" : ""}</div>
                <div class="card-sub">${meta.desc}</div>
              </div>
              <button class="btn-action" data-gear-act="secondary:${item.id}:${meta.unlockCoins}" style="background:${selected ? "#4ade80" : unlocked ? "#38bdf8" : "#f5a623"}" ${selected || (!unlocked && !canBuy) ? "disabled" : ""}>
                ${selected ? "НАДЕТО" : unlocked ? "ВЫБРАТЬ" : `КУПИТЬ • ${fmt(meta.unlockCoins)}●`}
              </button>
            </div>
            ${item.id !== "none" ? `<div class="class-stat-row"><span class="class-stat-chip">Урон: ${item.damage}</span><span class="class-stat-chip">Боезапас: ${item.maxAmmo}</span><span class="class-stat-chip">КД: ${item.cd}с</span></div>` : ""}
          </div>`;
      }).join("");
    } else if (selectedGearTab === "tactical") {
      itemsHtml = Object.values(T.TACTICAL_DEVICES).map((item) => {
        const meta = TACTICAL_META[item.id] || { desc: "", unlockCoins: 0, accent: "#a78bfa" };
        const unlocked = progress.unlockedTacticalIds.includes(item.id);
        const selected = progress.selectedTacticalId === item.id;
        const canBuy = !unlocked && progress.coins >= meta.unlockCoins;
        return `
          <div class="card" style="border-color:${selected ? meta.accent : "rgba(255,255,255,0.12)"}">
            <div class="card-row">
              <div>
                <div class="card-title">${item.name} ${selected ? "✓" : ""}</div>
                <div class="card-sub">${meta.desc}</div>
              </div>
              <button class="btn-action" data-gear-act="tactical:${item.id}:${meta.unlockCoins}" style="background:${selected ? "#4ade80" : unlocked ? meta.accent : "#f5a623"}" ${selected || (!unlocked && !canBuy) ? "disabled" : ""}>
                ${selected ? "НАДЕТО" : unlocked ? "ВЫБРАТЬ" : `КУПИТЬ • ${fmt(meta.unlockCoins)}●`}
              </button>
            </div>
            ${item.id !== "none" ? `<div class="class-stat-row"><span class="class-stat-chip">Заряды: ${item.uses}</span><span class="class-stat-chip">КД: ${item.cd}с</span></div>` : ""}
          </div>`;
      }).join("");
    } else if (selectedGearTab === "armor") {
      itemsHtml = Object.values(T.ARMORS).map((item) => {
        const unlocked = progress.unlockedArmorIds.includes(item.id);
        const selected = progress.selectedArmorId === item.id;
        const cost = item.unlockCoins || 0;
        const canBuy = !unlocked && progress.coins >= cost;
        return `
          <div class="card" style="border-color:${selected ? "#4ade80" : "rgba(255,255,255,0.12)"}">
            <div class="card-row">
              <div>
                <div class="card-title">${item.name} ${selected ? "✓" : ""}</div>
                <div class="card-sub">+${item.defenseBonus} к макс. HP • ${pctTxt(item.damageReduction)} шанс блока удара</div>
              </div>
              <button class="btn-action" data-gear-act="armor:${item.id}:${cost}" style="background:${selected ? "#4ade80" : unlocked ? "#38bdf8" : "#f5a623"}" ${selected || (!unlocked && !canBuy) ? "disabled" : ""}>
                ${selected ? "НАДЕТО" : unlocked ? "ВЫБРАТЬ" : `КУПИТЬ • ${fmt(cost)}●`}
              </button>
            </div>
          </div>`;
      }).join("");
    } else {
      itemsHtml = Object.values(T.SPECIAL_ITEMS).map((item) => {
        const unlocked = progress.unlockedSpecialIds.includes(item.id);
        const selected = progress.selectedSpecialId === item.id;
        const cost = item.unlockCoins || 0;
        const canBuy = !unlocked && progress.coins >= cost;
        return `
          <div class="card" style="border-color:${selected ? "#facc15" : "rgba(255,255,255,0.12)"}">
            <div class="card-row">
              <div>
                <div class="card-title">${item.name} ${selected ? "✓" : ""}</div>
                <div class="card-sub">${item.desc}</div>
              </div>
              <button class="btn-action" data-gear-act="special:${item.id}:${cost}" style="background:${selected ? "#4ade80" : unlocked ? "#a78bfa" : "#f5a623"}" ${selected || (!unlocked && !canBuy) ? "disabled" : ""}>
                ${selected ? "НАДЕТО" : unlocked ? "ВЫБРАТЬ" : `КУПИТЬ • ${fmt(cost)}●`}
              </button>
            </div>
          </div>`;
      }).join("");
    }

    content.innerHTML = `
      <div class="card" style="border-color:rgba(56,189,248,0.45)">
        <div class="card-row">
          <div class="card-sub" style="color:#7dd3fc;font-weight:900">СВОДКА СБОРКИ (5 СЛОТОВ)</div>
          <span class="card-badge">${cls.title}</span>
        </div>
        <div class="class-stat-row">
          <span class="class-stat-chip">🔫 ${sec.name}</span>
          <span class="class-stat-chip">💣 ${tac.name}</span>
          <span class="class-stat-chip">🦺 ${arm.name}</span>
          <span class="class-stat-chip">⚡ ${spc.name}</span>
        </div>
        <div class="mod-diff-grid">
          <div class="mod-diff-item"><span>Бонус урона</span><strong>+${pctTxt(stats.dmgPct)}</strong></div>
          <div class="mod-diff-item"><span>Здоровье</span><strong>${stats.maxHp} HP</strong></div>
          <div class="mod-diff-item"><span>Щит</span><strong>${stats.startingShield}/${stats.maxShield}</strong></div>
          <div class="mod-diff-item"><span>Блок урона</span><strong>${pctTxt(stats.dmgReduction)}</strong></div>
          <div class="mod-diff-item"><span>Крит</span><strong>${pctTxt(stats.critChance)}</strong></div>
          <div class="mod-diff-item"><span>Магнит</span><strong>${stats.magnetRadius.toFixed(1)} м</strong></div>
        </div>
        ${syn ? `<div class="synergy-box"><strong>Синергия «${syn.title}»:</strong> ${syn.description}</div>` : ""}
        <div class="prep-actions">
          <button class="prep-link-btn" data-subnav="classes">🪖 Классы</button>
          <button class="prep-link-btn" data-subnav="mods">⚙ Моды оружия</button>
        </div>
      </div>
      <div class="chip-strip">${tabsHtml}</div>
      ${itemsHtml}`;

    wireSubnavButtons(content);
    content.querySelectorAll("[data-gear-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedGearTab = btn.dataset.gearTab;
        renderGearScreen(content);
      });
    });

    content.querySelectorAll("[data-gear-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [kind, id, rawCost] = btn.dataset.gearAct.split(":");
        const cost = Number(rawCost) || 0;
        const map = {
          secondary: ["unlockedSecondaryIds", "selectedSecondaryId"],
          tactical:  ["unlockedTacticalIds",  "selectedTacticalId"],
          armor:     ["unlockedArmorIds",     "selectedArmorId"],
          special:   ["unlockedSpecialIds",   "selectedSpecialId"],
        }[kind];
        if (!map) return;
        const [unlockedKey, selectedKey] = map;
        if (!progress[unlockedKey].includes(id)) {
          if (progress.coins < cost) return;
          progress.coins -= cost;
          progress[unlockedKey].push(id);
          beep(820, 0.12, "triangle", 0.07);
          vibrate(30);
        } else {
          beep(600, 0.08, "triangle", 0.05);
        }
        progress[selectedKey] = id;
        saveProgress();
        syncEngineConfig(false);
        updateMainMenuHeader();
        renderGearScreen(content);
      });
    });
  }

  // Exact HOI4 node coordinates
  const NODE_W = 146;
  const NODE_H = 76;
  const ROW_Y = [46, 148, 250, 352, 454];
  function getNodePos(node) {
    let x = 16;
    if (node.col === 0) x = 16;
    else if (node.col === 1) x = 182;
    else if (node.col === 2) {
      if (node.id === "df_fork_armor") x = 348;
      else if (node.id === "df_fork_regen") x = 512;
      else x = 430;
    } else if (node.col === 3) x = 678;
    else if (node.col === 4) x = 844;
    return { x, y: ROW_Y[node.row] || 46 };
  }

  function branchHeaderX(branchId) {
    if (branchId === "firepower") return 16;
    if (branchId === "weaponry") return 182;
    if (branchId === "defense") return 430;
    if (branchId === "tactics") return 678;
    return 844;
  }

  function renderTechScreen(content) {
    if (!T) {
      content.innerHTML = `<div class="card"><div class="card-sub">Модуль технологий недоступен.</div></div>`;
      return;
    }
    const selNode = T.getTechNode(selectedTechId) || T.TECH_NODES[0];
    const selState = T.getTechState(selNode, progress);
    const selLvl = (progress.techLevels && progress.techLevels[selNode.id]) || 0;
    const isMax = selLvl >= selNode.maxLevel;
    const cost = isMax ? 0 : T.getTechCost(selNode, selLvl);
    const canBuy = (selState === "available" || selState === "researching") && !isMax && progress.researchPoints >= cost;

    const canvasW = 1008;
    const canvasH = 556;

    const lines = [];
    for (const node of T.TECH_NODES) {
      const to = getNodePos(node);
      const st = T.getTechState(node, progress);
      for (const reqId of node.requires || []) {
        const reqNode = T.getTechNode(reqId);
        if (!reqNode) continue;
        const from = getNodePos(reqNode);
        const x1 = from.x + NODE_W / 2;
        const y1 = from.y + NODE_H;
        const x2 = to.x + NODE_W / 2;
        const y2 = to.y;
        const midY = (y1 + y2) / 2;
        const stroke =
          st === "unlocked" ? "#4ade80"
          : st === "researching" ? "#38bdf8"
          : st === "available" ? "#facc15"
          : st === "fork_locked" ? "#ef4444"
          : "#334155";
        const dash = st === "fork_locked" ? "6,4" : st === "available" ? "5,3" : "";
        const opacity = st === "locked" ? 0.45 : 0.9;
        lines.push(
          `<path d="M${x1},${y1} L${x1},${midY} L${x2},${midY} L${x2},${y2}" fill="none" stroke="${stroke}" stroke-width="${st === "unlocked" ? 3 : 2.2}" ${dash ? `stroke-dasharray="${dash}"` : ""} opacity="${opacity}"/>`
        );
      }
    }

    const stateLabels = {
      unlocked: "ИЗУЧЕНА",
      researching: "В ПРОЦЕССЕ",
      available: "ДОСТУПНА",
      fork_locked: "БЛОК РАЗВИЛКИ",
      locked: "ЗАКРЫТА",
    };

    const headersHtml = T.TECH_BRANCHES.map((b) =>
      `<div class="tech-col-header" style="left:${branchHeaderX(b.id)}px;color:${b.color};border-color:${b.color}66">${b.title.toUpperCase()}</div>`
    ).join("");

    const nodesHtml = T.TECH_NODES.map((n) => {
      const pos = getNodePos(n);
      const st = T.getTechState(n, progress);
      const lvl = (progress.techLevels && progress.techLevels[n.id]) || 0;
      const c = lvl >= n.maxLevel ? "МАКС" : `◆ ${T.getTechCost(n, lvl)}`;
      const forkTag = n.exclusiveGroup ? `<span class="tn-fork">РАЗВИЛКА</span>` : "";
      return `
        <button class="tech-node state-${st} ${n.id === selNode.id ? "selected" : ""}" data-tech="${n.id}" style="left:${pos.x}px;top:${pos.y}px">
          <div class="tn-top"><span>${n.icon} ${lvl}/${n.maxLevel}</span><span>${c}</span></div>
          <div class="tn-title">${n.title}</div>
          <div class="tn-meta"><span>${stateLabels[st]}</span>${forkTag}</div>
        </button>`;
    }).join("");

    const reqText = (selNode.requires || []).length
      ? selNode.requires.map((id) => {
          const rn = T.getTechNode(id);
          return rn ? rn.title : id;
        }).join(selNode.requireAny ? " ИЛИ " : " + ")
      : "Нет (стартовая технология)";

    const branchChips = T.TECH_BRANCHES.map((b) =>
      `<button class="filter-chip" data-jump-branch="${b.id}" style="border-color:${b.color}66;color:${b.color}">${b.title}</button>`
    ).join("");

    content.innerHTML = `
      <div class="chip-strip">${branchChips}</div>
      <div id="tech-graph-wrap" class="tech-graph-wrap">
        <div class="tech-canvas" style="width:${canvasW}px;height:${canvasH}px">
          <svg class="tech-svg" width="${canvasW}" height="${canvasH}">${lines.join("")}</svg>
          ${headersHtml}
          ${nodesHtml}
        </div>
      </div>
      <div class="tech-detail-card">
        <div class="card-row">
          <div>
            <div class="card-title">${selNode.icon} ${selNode.title}</div>
            <div class="card-sub" style="color:#c4b5fd;font-weight:800">${stateLabels[selState]} • Ур. ${selLvl}/${selNode.maxLevel}</div>
          </div>
          <button id="btn-research-tech" class="btn-action" style="background:${canBuy ? "#a78bfa" : "#334155"};color:${canBuy ? "#110a24" : "#94a3b8"}" ${canBuy ? "" : "disabled"}>
            ${isMax ? "МАКС" : selState === "fork_locked" ? "ЗАБЛОК." : `ИЗУЧИТЬ • ◆${cost}`}
          </button>
        </div>
        <div class="card-sub" style="color:#e2e8f0">${selNode.desc}</div>
        <div class="card-sub" style="font-size:10px;color:#94a3b8">Требуется: ${reqText}</div>
      </div>`;

    const wrap = $("tech-graph-wrap");
    content.querySelectorAll("[data-jump-branch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (wrap && typeof wrap.scrollTo === "function") {
          wrap.scrollTo({ left: Math.max(0, branchHeaderX(btn.dataset.jumpBranch) - 24), behavior: "smooth" });
        }
      });
    });
    content.querySelectorAll("[data-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scrollL = wrap ? wrap.scrollLeft : 0;
        const scrollT = wrap ? wrap.scrollTop : 0;
        selectedTechId = btn.dataset.tech;
        renderTechScreen(content);
        const newWrap = $("tech-graph-wrap");
        if (newWrap) {
          newWrap.scrollLeft = scrollL;
          newWrap.scrollTop = scrollT;
        }
      });
    });
    const resBtn = $("btn-research-tech");
    if (resBtn) {
      resBtn.addEventListener("click", () => {
        const scrollL = wrap ? wrap.scrollLeft : 0;
        const scrollT = wrap ? wrap.scrollTop : 0;
        const node = T.getTechNode(selectedTechId);
        if (!node) return;
        const st = T.getTechState(node, progress);
        const lvl = (progress.techLevels && progress.techLevels[node.id]) || 0;
        const c = T.getTechCost(node, lvl);
        if ((st !== "available" && st !== "researching") || lvl >= node.maxLevel || progress.researchPoints < c) return;
        progress.researchPoints -= c;
        progress.techLevels[node.id] = lvl + 1;
        if (node.exclusiveGroup && !progress.forkChoices[node.exclusiveGroup]) {
          progress.forkChoices[node.exclusiveGroup] = node.id;
        }
        checkAchievements(false);
        saveProgress();
        syncEngineConfig(false);
        updateMainMenuHeader();
        beep(760, 0.12, "triangle", 0.07);
        vibrate(30);
        renderTechScreen(content);
        const newWrap = $("tech-graph-wrap");
        if (newWrap) {
          newWrap.scrollLeft = scrollL;
          newWrap.scrollTop = scrollT;
        }
      });
    }
  }

  function renderModsScreen(content) {
    if (!T) return;
    if (!progress.unlockedWeaponIds.includes(selectedModWeaponId)) {
      selectedModWeaponId = progress.unlockedWeaponIds[0] || 1;
    }
    const weaponRow = WEAPONS.find((w) => w[0] === selectedModWeaponId) || WEAPONS[0];
    const baseDmg = weaponRow[3];
    const equipped = T.getEquippedModsForWeapon(progress, selectedModWeaponId);
    const curStats = T.computePlayerStats(progress, selectedModWeaponId);
    const curShotDmg = Math.round(baseDmg * (1 + curStats.dmgPct));

    const weaponChips = progress.unlockedWeaponIds.slice().sort((a, b) => a - b).map((id) => {
      const w = WEAPONS.find((x) => x[0] === id);
      if (!w) return "";
      return `<button class="filter-chip ${id === selectedModWeaponId ? "active" : ""}" data-mod-w="${id}">${w[1]}</button>`;
    }).join("");

    const slotTabs = T.MOD_SLOTS.map((sl) => {
      const hasEq = !!equipped[sl.id];
      return `<button class="filter-chip ${sl.id === selectedModSlot ? "active" : ""}" data-mod-slot="${sl.id}">${sl.icon} ${sl.title}${hasEq ? " •" : ""}</button>`;
    }).join("");

    const modsInSlot = T.WEAPON_MODS.filter((m) => m.slot === selectedModSlot);
    const modsHtml = modsInSlot.map((m) => {
      const unlocked = progress.unlockedModIds.includes(m.id);
      const isEq = equipped[m.slot] === m.id;
      const canBuy = !unlocked && progress.coins >= m.coins && progress.researchPoints >= m.rp;

      const previewEq = Object.assign({}, equipped, { [m.slot]: isEq ? null : m.id });
      const nextStats = T.computePlayerStats(progress, selectedModWeaponId, previewEq);
      const nextDmg = Math.round(baseDmg * (1 + nextStats.dmgPct));
      const dmgDiffCls = nextDmg > curShotDmg ? "mod-diff-up" : "";
      const apDiffCls = nextStats.armorPierce > curStats.armorPierce ? "mod-diff-up" : "";
      const magDiffCls = nextStats.magSize > curStats.magSize ? "mod-diff-up" : "";
      const critDiffCls = nextStats.critChance > curStats.critChance ? "mod-diff-up" : "";

      const costLabel = m.rp > 0 ? `${fmt(m.coins)}● + ${m.rp}◆` : `${fmt(m.coins)}●`;
      const btnText = isEq ? "СНЯТЬ" : unlocked ? "УСТАНОВИТЬ" : `КУПИТЬ • ${costLabel}`;
      const btnColor = isEq ? "#475569" : unlocked ? "#4ade80" : "#f5a623";

      return `
        <div class="card" style="border-color:${isEq ? "#4ade80" : unlocked ? "rgba(56,189,248,0.45)" : "rgba(255,255,255,0.12)"}">
          <div class="card-row">
            <div>
              <div class="card-title">${m.title} ${isEq ? "✓" : ""}</div>
              <div class="card-sub">${m.desc}</div>
            </div>
            <button class="btn-action" data-mod-action="${m.id}" style="background:${btnColor};color:${isEq ? "#fff" : "#10161c"}" ${unlocked || canBuy ? "" : "disabled"}>
              ${btnText}
            </button>
          </div>
          <div class="mod-diff-grid">
            <div class="mod-diff-item"><span>Урон</span><strong class="${dmgDiffCls}">${curShotDmg} → ${nextDmg}</strong></div>
            <div class="mod-diff-item"><span>Пробитие</span><strong class="${apDiffCls}">${pctTxt(curStats.armorPierce)} → ${pctTxt(nextStats.armorPierce)}</strong></div>
            <div class="mod-diff-item"><span>Магазин</span><strong class="${magDiffCls}">${curStats.magSize} → ${nextStats.magSize}</strong></div>
            <div class="mod-diff-item"><span>Крит</span><strong class="${critDiffCls}">${pctTxt(curStats.critChance)} → ${pctTxt(nextStats.critChance)}</strong></div>
          </div>
        </div>`;
    }).join("");

    content.innerHTML = `
      <div class="card" style="padding:10px 12px;border-color:rgba(245,166,35,0.45)">
        <div class="card-sub" style="font-weight:800;color:#fde68a">ТЕКУЩИЕ ХАРАКТЕРИСТИКИ • ${weaponRow[1]}</div>
        <div class="mod-diff-grid">
          <div class="mod-diff-item"><span>Урон выстр.</span><strong>${fmt(curShotDmg)}</strong></div>
          <div class="mod-diff-item"><span>Пробитие брони</span><strong>${pctTxt(curStats.armorPierce)}</strong></div>
          <div class="mod-diff-item"><span>Урон боссам</span><strong>+${pctTxt(curStats.bossDmgPct)}</strong></div>
          <div class="mod-diff-item"><span>Перезарядка</span><strong>${curStats.reloadSec.toFixed(2)}с</strong></div>
        </div>
      </div>
      <div class="chip-strip">${weaponChips}</div>
      <div class="chip-strip">${slotTabs}</div>
      ${modsHtml}`;

    content.querySelectorAll("[data-mod-w]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedModWeaponId = Number(btn.dataset.modW);
        renderModsScreen(content);
      });
    });
    content.querySelectorAll("[data-mod-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedModSlot = btn.dataset.modSlot;
        renderModsScreen(content);
      });
    });
    content.querySelectorAll("[data-mod-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mod = T.getModById(btn.dataset.modAction);
        if (!mod) return;
        const wKey = String(selectedModWeaponId);
        if (!progress.equippedModsByWeapon[wKey]) progress.equippedModsByWeapon[wKey] = {};
        const eq = progress.equippedModsByWeapon[wKey];

        if (progress.unlockedModIds.includes(mod.id)) {
          eq[mod.slot] = eq[mod.slot] === mod.id ? null : mod.id;
          beep(600, 0.08, "triangle", 0.05);
        } else {
          if (progress.coins < mod.coins || progress.researchPoints < mod.rp) return;
          progress.coins -= mod.coins;
          progress.researchPoints -= mod.rp;
          progress.unlockedModIds.push(mod.id);
          eq[mod.slot] = mod.id;
          beep(820, 0.12, "triangle", 0.07);
          vibrate(30);
          checkAchievements(false);
        }
        saveProgress();
        syncEngineConfig(false);
        updateMainMenuHeader();
        renderModsScreen(content);
      });
    });
  }

  function renderBossesScreen(content) {
    if (!T) return;
    content.innerHTML = T.BOSS_CODEX.map((b) => {
      const kills = b.id === "king" ? progress.kingKills : progress.armoredKills;
      return `
        <div class="card" style="border-color:${b.accent}88">
          <div class="card-row">
            <span class="card-badge" style="color:${b.accent};background:${b.accent}26">${b.badge}</span>
            <span class="card-badge" style="color:#fef08a">Побеждено: ${fmt(kills)}</span>
          </div>
          <div class="card-title" style="font-size:19px">${b.name}</div>
          <div class="card-sub" style="color:${b.accent};font-weight:800">${b.hpLabel}</div>
          <div class="boss-ability-list">
            ${b.abilities.map((a) => `<div class="boss-ability">• ${a}</div>`).join("")}
          </div>
          <div class="cond-box">
            <div><strong style="color:#fde68a">Награда:</strong> ${b.reward}</div>
            <div><strong style="color:#7dd3fc">Тактика:</strong> ${b.tip}</div>
          </div>
        </div>`;
    }).join("") + `
      <div class="card">
        <div class="card-title">Общая статистика боссов</div>
        <div class="stat-line"><span>Всего побеждено боссов</span><strong>${fmt(progress.bossKills)}</strong></div>
        <div class="stat-line"><span>Король заражённых</span><strong>${fmt(progress.kingKills)}</strong></div>
        <div class="stat-line"><span>Бронированный</span><strong>${fmt(progress.armoredKills)}</strong></div>
      </div>`;
  }

  function renderAchievementsScreen(content) {
    if (!T) return;
    const skinsHtml = T.SKINS.map((sk) => {
      const unlocked = progress.unlockedSkins.includes(sk.id);
      const active = progress.selectedSkinId === sk.id;
      return `
        <button class="skin-chip ${active ? "active" : ""}" data-skin="${sk.id}" ${unlocked ? "" : "disabled"}>
          <span class="skin-dot" style="background:${sk.accent}"></span>
          <span>${unlocked ? sk.title : "🔒 " + sk.title}</span>
        </button>`;
    }).join("");

    const catChips = T.ACH_CATEGORIES.map((c) =>
      `<button class="filter-chip ${c.id === selectedAchCat ? "active" : ""}" data-ach-cat="${c.id}">${c.title}</button>`
    ).join("");

    const list = selectedAchCat === "all"
      ? T.ACHIEVEMENTS
      : T.ACHIEVEMENTS.filter((a) => a.cat === selectedAchCat);

    const achHtml = list.map((a) => {
      const done = progress.claimedAchievements.includes(a.id);
      const cur = Math.min(a.target, T.getAchievementMetric(a.metric, progress));
      const pct = Math.min(100, (cur / Math.max(1, a.target)) * 100);
      const skinInfo = a.skin ? ` • +Скин` : "";
      return `
        <div class="card" style="border-color:${done ? "#4ade8099" : "rgba(255,255,255,0.12)"};background:${done ? "#13261d" : "#17232e"}">
          <div class="card-row">
            <div>
              <div class="card-title">${done ? "🏆 " : ""}${a.title}</div>
              <div class="card-sub">${a.desc}</div>
            </div>
            <div class="card-badge" style="color:${done ? "#4ade80" : "#fde68a"}">${done ? "ПОЛУЧЕНО" : `+${a.coins}● +${a.rp}◆${skinInfo}`}</div>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${done ? "#4ade80" : "#a78bfa"}"></div></div>
          <div class="card-sub" style="text-align:right;font-weight:700">${fmt(cur)} / ${fmt(a.target)}</div>
        </div>`;
    }).join("");

    content.innerHTML = `
      <div class="card" style="padding:10px 12px;border-color:rgba(250,204,21,0.45)">
        <div class="card-sub" style="color:#fde68a;font-weight:800">СКИН БОЙЦА (открываются за достижения)</div>
        <div class="chip-strip">${skinsHtml}</div>
      </div>
      <div class="chip-strip">${catChips}</div>
      ${achHtml}`;

    content.querySelectorAll("[data-skin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.skin;
        if (!progress.unlockedSkins.includes(id)) return;
        progress.selectedSkinId = id;
        saveProgress();
        syncEngineConfig(false);
        beep(640, 0.08, "sine", 0.05);
        renderAchievementsScreen(content);
      });
    });
    content.querySelectorAll("[data-ach-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedAchCat = btn.dataset.achCat;
        renderAchievementsScreen(content);
      });
    });
  }

  function renderSubmenu(screen) {
    const content = $("submenu-content");
    const titles = {
      campaign: `КАМПАНИЯ (${progress.completedCampaignMissions.length}/${ALL_MISSIONS.length})`,
      endless: "БЕСКОНЕЧНЫЙ НАТИСК",
      classes: "КЛАССЫ ПЕРСОНАЖЕЙ",
      gear: "СНАРЯЖЕНИЕ",
      upgrades: "ПРОКАЧКА",
      weapons: `ОРУЖИЕ (${progress.unlockedWeaponIds.length}/25)`,
      locations: "ЛОКАЦИИ",
      bosses: "БОССЫ",
      tech: "ТЕХНОЛОГИИ (HOI4)",
      mods: "МОДИФИКАЦИИ",
      achievements: `НАГРАДЫ (${progress.claimedAchievements.length}/${T ? T.ACHIEVEMENTS.length : 18})`,
      profile: "ПРОФИЛЬ БОЙЦА",
      ranks: "ВОИНСКИЕ ЗВАНИЯ",
      settings: "НАСТРОЙКИ",
    };
    $("submenu-title").textContent = titles[screen] || "МЕНЮ";
    $("submenu-coins-text").textContent = fmt(progress.coins);
    if ($("submenu-rp-text")) $("submenu-rp-text").textContent = fmt(progress.researchPoints);

    if (screen === "campaign") { renderCampaignScreen(content); return; }
    if (screen === "endless") { renderEndlessScreen(content); return; }
    if (screen === "classes") { renderClassesScreen(content); return; }
    if (screen === "gear") { renderGearScreen(content); return; }
    if (screen === "tech") { renderTechScreen(content); return; }
    if (screen === "mods") { renderModsScreen(content); return; }
    if (screen === "bosses") { renderBossesScreen(content); return; }
    if (screen === "achievements") { renderAchievementsScreen(content); return; }

    if (screen === "upgrades") {
      content.innerHTML = UPGRADES.map((u) => {
        const lvl = progress[u.field] || 0;
        const isMax = lvl >= u.max;
        const cost = costForUpgrade(u, lvl);
        const canBuy = !isMax && progress.coins >= cost;
        const pct = Math.min(100, (lvl / u.max) * 100);
        return `
          <div class="card" style="border-color:${u.accent}66">
            <div class="card-row">
              <div>
                <div class="card-title">${u.title}</div>
                <div class="card-sub">${u.desc}</div>
              </div>
              <div class="card-badge" style="color:${u.accent}">Ур. ${lvl} / ${u.max}</div>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${u.accent}"></div></div>
            <div class="card-row">
              <div class="card-sub" style="color:#dde5ec;font-weight:700">${isMax ? `Сейчас: ${u.stat(lvl)} (МАКС)` : `${u.stat(lvl)} → ${u.stat(lvl + 1)}`}</div>
              <button class="btn-action" data-upgrade="${u.key}" style="background:${u.accent}" ${canBuy ? "" : "disabled"}>
                ${isMax ? "МАКС" : `Улучшить • ${fmt(cost)}`}
              </button>
            </div>
          </div>`;
      }).join("");
      content.querySelectorAll("[data-upgrade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const u = UPGRADES.find((x) => x.key === btn.dataset.upgrade);
          if (!u) return;
          const lvl = progress[u.field] || 0;
          const cost = costForUpgrade(u, lvl);
          if (lvl >= u.max || progress.coins < cost) return;
          progress.coins -= cost;
          progress[u.field] = lvl + 1;
          saveProgress();
          syncEngineConfig(false);
          beep(680, 0.1, "triangle", 0.06);
          vibrate(25);
          renderSubmenu("upgrades");
          updateMainMenuHeader();
        });
      });
    } else if (screen === "weapons") {
      content.innerHTML = WEAPONS.map(([id, name, unlockHp, baseDmg, color]) => {
        const unlocked = progress.unlockedWeaponIds.includes(id) || progress.bestWeaponProgress >= unlockHp;
        const st = T ? T.computePlayerStats(progress, id) : { dmgPct: (progress.damageLevel || 0) * 0.06 };
        const dmg = Math.round(baseDmg * (1 + st.dmgPct));
        return `
          <div class="card" style="border-color:${unlocked ? color + "99" : "rgba(255,255,255,0.08)"};background:${unlocked ? "#1a2835" : "#131d25"}">
            <div class="card-row">
              <div>
                <div class="card-title" style="color:${unlocked ? "#fff" : "#8c9ba8"}">${id}. ${name}</div>
                <div class="card-sub" style="color:${unlocked ? "#ffe599" : "#6c7b88"}">Урон: ${dmg} (база ${baseDmg})</div>
              </div>
              <div style="text-align:right">
                <div style="color:${unlocked ? "#4ade80" : "#64748b"};font-weight:900">${unlocked ? "✓" : "🔒"}</div>
                <div class="card-sub">${unlockHp === 0 ? "Старт" : fmt(unlockHp)}</div>
              </div>
            </div>
          </div>`;
      }).join("");
    } else if (screen === "locations") {
      content.innerHTML = LOCATIONS.map((loc) => {
        const unlocked = progress.unlockedLocationIds.includes(loc.id) || progress.totalKills >= loc.req;
        const selected = progress.selectedLocationId === loc.id;
        const pct = loc.req > 0 ? Math.min(100, (progress.totalKills / loc.req) * 100) : 100;
        const cond = T && T.LOCATION_CONDITIONS ? T.LOCATION_CONDITIONS[loc.id] : null;
        const condHtml = cond
          ? `<div class="cond-box">
              <div><strong style="color:#fca5a5">Условия:</strong> ${cond.hazards.join(", ")}</div>
              <div><strong style="color:#86efac">Бонус:</strong> ${cond.buff}</div>
            </div>`
          : "";
        return `
          <div class="card" style="background:${loc.bg};border:${selected ? "2px" : "1px"} solid ${loc.accent}${selected ? "" : "66"}">
            <div class="card-row">
              <span class="card-badge" style="color:${loc.accent};background:${loc.accent}33">${loc.badge}</span>
              <span style="font-size:11px;font-weight:900;color:${selected ? "#4ade80" : unlocked ? "#dde5ec" : "#cbd5e1"}">
                ${selected ? "АКТИВНА" : unlocked ? "ДОСТУПНА" : `🔒 ${fmt(progress.totalKills)} / ${fmt(loc.req)}`}
              </span>
            </div>
            <div class="card-title" style="font-size:18px">${loc.title}</div>
            <div class="card-sub" style="color:#d6dee6">${loc.sub}</div>
            ${condHtml}
            ${!unlocked ? `<div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${loc.accent}"></div></div>` : ""}
            <div style="display:flex;justify-content:flex-end">
              <button class="btn-action" data-loc="${loc.id}" style="background:${loc.accent}" ${unlocked && !selected ? "" : "disabled"}>
                ${selected ? "Выбрано" : unlocked ? "Выбрать" : "Закрыто"}
              </button>
            </div>
          </div>`;
      }).join("");
      content.querySelectorAll("[data-loc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.loc;
          if (!progress.unlockedLocationIds.includes(id)) return;
          progress.selectedLocationId = id;
          saveProgress();
          if (window.GameAPI && window.GameAPI.setLocation) window.GameAPI.setLocation(id);
          beep(520, 0.08, "sine", 0.05);
          renderSubmenu("locations");
          updateMainMenuHeader();
        });
      });
    } else if (screen === "profile") {
      const rank = rankForKills(progress.totalKills);
      const next = nextRankAfter(progress.totalKills);
      const pct = next ? Math.min(100, ((progress.totalKills - rank.req) / Math.max(1, next.req - rank.req)) * 100) : 100;
      const clsId = progress.selectedClassId || "assault";
      const cls = T && T.CHARACTER_CLASSES ? (T.CHARACTER_CLASSES[clsId] || T.CHARACTER_CLASSES.assault) : { title: "Штурмовик" };
      const clsLvl = (progress.classLevels && progress.classLevels[clsId]) || 1;
      content.innerHTML = `
        <div class="card" style="align-items:center;border-color:${rank.color}99;padding:20px">
          <div style="font-size:36px;color:${rank.color}">★</div>
          <div class="card-title" style="font-size:22px">${rank.title}</div>
          <div class="card-sub" style="color:${rank.color};font-weight:700">${next ? `До «${next.title}»: ${fmt(next.req - progress.totalKills)} убийств` : "Максимальное воинское звание!"}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${rank.color}"></div></div>
          <button id="btn-profile-ranks" class="btn-outline" style="margin-top:4px">Все звания</button>
        </div>
        <div class="card">
          <div style="color:#f5a623;font-size:12px;font-weight:900;letter-spacing:0.8px">БОЕВЫЕ ОПЕРАЦИИ 4.0</div>
          <div class="stat-line"><span>Активный класс</span><strong>${cls.title} (Ур. ${clsLvl})</strong></div>
          <div class="stat-line"><span>Пройдено миссий кампании</span><strong>${progress.completedCampaignMissions.length} / ${ALL_MISSIONS.length}</strong></div>
          <div class="stat-line"><span>Натиск (лучшая волна)</span><strong style="color:#facc15">${progress.endlessBestWave || 0}</strong></div>
          <div class="stat-line"><span>Натиск (рекорд убийств)</span><strong>${fmt(progress.endlessBestKills)}</strong></div>
          <div class="stat-line"><span>Завершено случайных событий</span><strong>${fmt(progress.totalEventsCompleted)}</strong></div>
          <div class="stat-line"><span>Применено способностей / снаряжения</span><strong>${fmt(progress.gearUsesCount)}</strong></div>
        </div>
        <div class="card">
          <div style="color:#f5a623;font-size:12px;font-weight:900;letter-spacing:0.8px">РЕКОРДЫ И СТАТИСТИКА</div>
          <div class="stat-line"><span>Всего уничтожено зомби</span><strong>${fmt(progress.totalKills)}</strong></div>
          <div class="stat-line"><span>Побеждено боссов</span><strong>${fmt(progress.bossKills)}</strong></div>
          <div class="stat-line"><span>Очки исследований (ОИ)</span><strong style="color:#c4b5fd">◆ ${fmt(progress.researchPoints)}</strong></div>
          <div class="stat-line"><span>Изучено технологий</span><strong>${T ? T.countTechLevels(progress) : 0}</strong></div>
          <div class="stat-line"><span>Открыто модификаций</span><strong>${progress.unlockedModIds.length} / ${T ? T.WEAPON_MODS.length : 15}</strong></div>
          <div class="stat-line"><span>Достижения</span><strong>${progress.claimedAchievements.length} / ${T ? T.ACHIEVEMENTS.length : 18}</strong></div>
          <div class="stat-line"><span>Лучший забег (убийств)</span><strong>${fmt(progress.bestKillsInRun)}</strong></div>
          <div class="stat-line"><span>Лучший забег (монет)</span><strong>${fmt(progress.bestCoinsInRun)}</strong></div>
          <div class="stat-line"><span>Рекорд прогресса оружия</span><strong>${fmt(progress.bestWeaponProgress)}</strong></div>
          <div class="stat-line"><span>Всего вылазок</span><strong>${fmt(progress.totalRuns)}</strong></div>
          <div class="stat-line"><span>Открыто оружия</span><strong>${progress.unlockedWeaponIds.length} / 25</strong></div>
          <div class="stat-line"><span>Открыто локаций</span><strong>${progress.unlockedLocationIds.length} / 6</strong></div>
        </div>`;
      $("btn-profile-ranks").addEventListener("click", () => openScreen("ranks", true));
    } else if (screen === "ranks") {
      const cur = rankForKills(progress.totalKills);
      content.innerHTML = RANKS.map((r) => {
        const achieved = progress.totalKills >= r.req;
        const isCurrent = r.id === cur.id;
        return `
          <div class="card" style="background:${isCurrent ? "#262010" : "#16212c"};border-color:${achieved ? r.color + "99" : "rgba(255,255,255,0.08)"}">
            <div class="card-row">
              <div>
                <div class="card-title" style="color:${achieved ? "#fff" : "#8c9ba8"}">★ ${r.title}</div>
                <div class="card-sub" style="color:${achieved ? r.color : "#6b7c8a"}">${fmt(r.req)} убийств</div>
              </div>
              <div style="font-size:11px;font-weight:900;color:${isCurrent ? "#facc15" : achieved ? "#4ade80" : "#64748b"}">
                ${isCurrent ? "ТЕКУЩЕЕ" : achieved ? "✓" : "🔒"}
              </div>
            </div>
          </div>`;
      }).join("");
    } else if (screen === "settings") {
      const q = progress.graphicsQuality;
      const desc = q === "low"
        ? "1.0× разрешение, тени выкл., текстуры 256px — максимум FPS"
        : q === "medium"
        ? "До 2.0× разрешение, мягкие тени 1024px, текстуры 512px"
        : "Полное разрешение экрана, тени 2048px, AA, ACES свет, текстуры 1024px";
      content.innerHTML = `
        <div class="card" style="border-color:rgba(245,166,35,0.38)">
          <div style="color:#f5a623;font-size:12px;font-weight:900;letter-spacing:0.8px">КАЧЕСТВО ГРАФИКИ</div>
          <div class="quality-row">
            <button class="quality-btn ${q === "low" ? "active-low" : ""}" data-gfx="low">LOW</button>
            <button class="quality-btn ${q === "medium" ? "active-medium" : ""}" data-gfx="medium">MEDIUM</button>
            <button class="quality-btn ${q === "high" ? "active-high" : ""}" data-gfx="high">HIGH</button>
          </div>
          <div class="card-sub" style="color:#d6dee6">${desc}</div>
          ${graphicsInfoText ? `<div class="gfx-readout">Буфер: ${graphicsInfoText}</div>` : ""}
        </div>
        ${toggleHtml("soundEnabled", "Звуковые эффекты")}
        ${toggleHtml("vibrationEnabled", "Вибрация при ударах")}
        ${toggleHtml("showParticles", "Частицы и погода (FPS)")}
        ${toggleHtml("showDamagePopups", "Всплывающие цифры урона")}
        <button id="btn-open-reset" class="btn-outline" style="border-color:rgba(255,69,58,0.65);color:#ff8f8a;margin-top:8px">Сбросить весь прогресс</button>
      `;
      content.querySelectorAll("[data-gfx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          progress.graphicsQuality = btn.dataset.gfx;
          saveProgress();
          if (window.GameAPI && window.GameAPI.setGraphicsQuality) {
            window.GameAPI.setGraphicsQuality(progress.graphicsQuality);
          }
          renderSubmenu("settings");
        });
      });
      content.querySelectorAll("[data-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const field = btn.dataset.toggle;
          progress[field] = !progress[field];
          saveProgress();
          syncEngineConfig(false);
          renderSubmenu("settings");
        });
      });
      $("btn-open-reset").addEventListener("click", () => {
        show("confirm-reset-overlay", true);
        syncPlatformChrome();
      });
    }
  }

  function toggleHtml(field, label) {
    const on = !!progress[field];
    return `
      <div class="toggle-row">
        <span>${label}</span>
        <button class="toggle-switch ${on ? "on" : ""}" data-toggle="${field}" aria-label="${label}"></button>
      </div>`;
  }

  function updateMissionHudPill() {
    const pill = $("hud-mission-pill");
    if (!pill) return;
    if (runMode === "campaign" && activeMission) {
      let cur = 0;
      if (activeMission.objectiveType === "KILLS") cur = lastRun.kills;
      else if (activeMission.objectiveType === "SURVIVE_SEC") cur = runElapsedSec;
      else if (activeMission.objectiveType === "DISTANCE") cur = distanceMeters;
      else if (activeMission.objectiveType === "DEFEAT_ARMORED") cur = runArmoredKills;
      else if (activeMission.objectiveType === "DEFEAT_KING") cur = runKingKills;
      pill.textContent = `🎯 ${cur}/${activeMission.targetValue}`;
    } else {
      const wave = Math.floor((lastRun.kills || 0) / 12) + 1;
      pill.textContent = `Волна ${wave} • ${fmt(distanceMeters)}м`;
    }
  }

  function updateCombatActionBar(hud) {
    const clsId = progress.selectedClassId || "assault";
    const cls = T && T.CHARACTER_CLASSES ? (T.CHARACTER_CLASSES[clsId] || T.CHARACTER_CLASSES.assault) : { abilityName: "Способность" };
    const sec = T && T.SECONDARY_WEAPONS ? (T.SECONDARY_WEAPONS[progress.selectedSecondaryId || "none"] || T.SECONDARY_WEAPONS.none) : { id: "none", name: "Нет", maxAmmo: 0 };
    const tac = T && T.TACTICAL_DEVICES ? (T.TACTICAL_DEVICES[progress.selectedTacticalId || "none"] || T.TACTICAL_DEVICES.none) : { id: "none", name: "Нет", uses: 0 };

    const abBtn = $("btn-ability");
    if (abBtn) {
      const abCd = hud ? hud.abilityCd : 0;
      const abActive = hud ? hud.abilityActiveSec : 0;
      $("btn-ability-title").textContent = (hud && hud.abilityName) || cls.abilityName;
      $("btn-ability-sub").textContent = abActive > 0 ? `АКТИВНО ${abActive}с` : abCd > 0 ? `КД ${abCd}с` : "ГОТОВО";
      abBtn.classList.toggle("is-active", abActive > 0);
      abBtn.classList.toggle("on-cooldown", abCd > 0 && abActive <= 0);
    }

    const secBtn = $("btn-secondary");
    if (secBtn) {
      const secId = (hud && hud.secId) || sec.id;
      const showSec = secId && secId !== "none";
      secBtn.classList.toggle("hidden", !showSec);
      if (showSec) {
        const ammo = hud ? hud.secAmmo : sec.maxAmmo;
        const maxAmmo = hud ? hud.secMaxAmmo : sec.maxAmmo;
        const cd = hud ? hud.secCd : 0;
        $("btn-secondary-title").textContent = sec.name;
        $("btn-secondary-sub").textContent = ammo <= 0 ? "ПУСТО" : cd > 0 ? `КД ${cd}с` : `${ammo}/${maxAmmo}`;
        secBtn.classList.toggle("on-cooldown", cd > 0 || ammo <= 0);
      }
    }

    const tacBtn = $("btn-tactical");
    if (tacBtn) {
      const tacId = (hud && hud.tacId) || tac.id;
      const showTac = tacId && tacId !== "none";
      tacBtn.classList.toggle("hidden", !showTac);
      if (showTac) {
        const uses = hud ? hud.tacUses : tac.uses;
        const cd = hud ? hud.tacCd : 0;
        $("btn-tactical-title").textContent = tac.name;
        $("btn-tactical-sub").textContent = uses <= 0 ? "НЕТ ЗАР." : cd > 0 ? `КД ${cd}с` : `×${uses}`;
        tacBtn.classList.toggle("on-cooldown", cd > 0 || uses <= 0);
      }
    }
  }

  function checkCampaignObjectiveMet() {
    if (runMode !== "campaign" || !activeMission || isGameOver || campaignCompletedThisRun) return false;
    const elapsed = Math.max(runElapsedSec, Math.floor((Date.now() - runStartMs) / 1000));
    switch (activeMission.objectiveType) {
      case "KILLS": return lastRun.kills >= activeMission.targetValue;
      case "SURVIVE_SEC": return elapsed >= activeMission.targetValue;
      case "DISTANCE": return distanceMeters >= activeMission.targetValue;
      case "DEFEAT_ARMORED": return runArmoredKills >= activeMission.targetValue;
      case "DEFEAT_KING": return runKingKills >= activeMission.targetValue;
      default: return false;
    }
  }

  function showCampaignResultsModal(success, coinsEarned, rpEarned) {
    const mission = activeMission;
    if (!mission) return;
    const titleEl = $("camp-res-title");
    titleEl.textContent = success ? "МИССИЯ ВЫПОЛНЕНА!" : "ПРОВАЛ МИССИИ";
    titleEl.className = `modal-title ${success ? "success" : "danger"}`;
    $("camp-res-sub").textContent = success ? "Тактическая задача успешно выполнена!" : "Боец пал до выполнения задания";
    $("camp-res-mission").textContent = mission.title;
    $("camp-res-kills").textContent = fmt(lastRun.kills);
    $("camp-res-coins").textContent = `+${fmt(coinsEarned)}`;
    $("camp-res-rp").textContent = `+${fmt(rpEarned)}`;

    const nextM = nextMissionAfter(mission.id);
    const nextUnlocked = !!nextM && progress.completedCampaignMissions.includes(mission.id);
    const nextBtn = $("btn-camp-next");
    if (nextBtn) nextBtn.classList.toggle("hidden", !nextUnlocked);
    show("campaign-results-overlay", true);
    syncPlatformChrome();
  }

  function completeCampaignVictory() {
    if (!activeMission || campaignCompletedThisRun || isGameOver) return;
    campaignCompletedThisRun = true;
    isGameOver = true;
    isPaused = true;
    if (window.GameAPI && typeof window.GameAPI.setPaused === "function") {
      window.GameAPI.setPaused(true);
    }

    const coinsEarned = activeMission.rewardCoins;
    const rpEarned = activeMission.rewardRp;
    progress.coins += coinsEarned;
    progress.researchPoints += rpEarned;
    if (!progress.completedCampaignMissions.includes(activeMission.id)) {
      progress.completedCampaignMissions.push(activeMission.id);
    }
    const nextM = nextMissionAfter(activeMission.id);
    if (nextM) progress.activeCampaignMissionId = nextM.id;
    checkAchievements(false);
    saveProgress();
    updateMainMenuHeader();

    beep(920, 0.2, "triangle", 0.08);
    vibrate([45, 30, 65]);
    showCampaignResultsModal(true, coinsEarned, rpEarned);
  }

  function startRun() {
    progress.totalRuns += 1;
    checkAchievements(true);
    saveProgress();
    isPaused = false;
    isGameOver = false;
    campaignCompletedThisRun = false;
    hasSwiped = false;
    runStartMs = Date.now();
    runElapsedSec = 0;
    distanceMeters = 0;
    runArmoredKills = 0;
    runKingKills = 0;
    runBossesDefeatedCount = 0;
    lastRun = { weapon: "Ranger-9", progress: 0, damage: 29, kills: 0, coins: 0 };

    show("hud-swipe-hint", true);
    show("hud-env-banner", false);
    show("hud-event-card", false);
    show("hud-boss-card", false);
    show("pause-overlay", false);
    show("gameover-overlay", false);
    show("campaign-results-overlay", false);
    show("endless-results-overlay", false);

    syncEngineConfig(true);
    updateMissionHudPill();
    updateCombatActionBar(null);
    openScreen("playing", false);
    if (window.GameAPI) window.GameAPI.startGame();
  }

  function startCampaignMission(mission) {
    runMode = "campaign";
    activeMission = mission;
    runLocationId = mission.locationId || "desert";
    progress.activeCampaignMissionId = mission.id;
    saveProgress();
    startRun();
  }

  function startEndlessRun() {
    runMode = "endless";
    activeMission = null;
    runLocationId = progress.selectedLocationId || "desert";
    startRun();
  }

  function returnToMenu(targetScreen) {
    isPaused = false;
    isGameOver = false;
    campaignCompletedThisRun = false;
    show("pause-overlay", false);
    show("gameover-overlay", false);
    show("campaign-results-overlay", false);
    show("endless-results-overlay", false);
    show("hud-env-banner", false);
    show("hud-event-card", false);
    if (window.GameAPI) {
      window.GameAPI.returnToMenu();
      if (window.GameAPI.setLocation) window.GameAPI.setLocation(progress.selectedLocationId);
    }
    openScreen(targetScreen || "main", false);
  }

  function togglePause(forcePause) {
    if (currentScreen !== "playing" || isGameOver) return;
    isPaused = typeof forcePause === "boolean" ? forcePause : !isPaused;
    show("pause-overlay", isPaused);
    if (window.GameAPI) window.GameAPI.setPaused(isPaused);
  }

  // Expose AndroidBridge BEFORE game.js executes!
  window.AndroidBridge = {
    onReady: () => {
      show("loading-overlay", false);
      show("error-overlay", false);
      syncViewportMetrics();
      syncEngineConfig(false);
      openScreen("main", false);
    },
    onError: (msg) => {
      show("loading-overlay", false);
      $("error-message").textContent = msg || "Ошибка инициализации WebGL.";
      show("error-overlay", true);
    },
    onGraphicsInfo: (rawJson) => {
      try {
        const obj = JSON.parse(rawJson);
        const aa = obj.antialias ? "AA" : "без AA";
        const sh = obj.shadowEnabled ? `Тени ${obj.shadowMapSize}` : "Тени выкл.";
        graphicsInfoText = `${obj.bufferWidth}×${obj.bufferHeight} • ${Number(obj.appliedPixelRatio).toFixed(2)}x • ${aa} • ${sh} • Текст. ${obj.textureSize}px / ${obj.anisotropy}x`;
        if (currentScreen === "settings") renderSubmenu("settings");
      } catch (_) {}
    },
    onStateChanged: (
      lane, barrelHp, barrelMaxHp, nextWeaponName, weaponProgress, nextWeaponUnlockHp,
      zombiesDefeated, boostsCollected, damage, damageMult, multSecondsLeft,
      shieldCharges, weaponName, bossName, bossHp, bossMaxHp,
      playerHp, playerMaxHp, runCoins
    ) => {
      lastRun = { weapon: weaponName, progress: weaponProgress, damage, kills: zombiesDefeated, coins: runCoins };
      let changed = false;
      if (weaponProgress > progress.bestWeaponProgress) { progress.bestWeaponProgress = weaponProgress; changed = true; }
      if (zombiesDefeated > progress.bestKillsInRun) { progress.bestKillsInRun = zombiesDefeated; changed = true; }
      if (runCoins > progress.bestCoinsInRun) { progress.bestCoinsInRun = runCoins; changed = true; }
      if (changed) saveProgress();

      if (currentScreen !== "playing") return;
      $("hud-hp-pill").textContent = `❤ ${playerHp}/${playerMaxHp}`;
      const shieldEl = $("hud-shield-pill");
      shieldEl.textContent = `🛡 ${shieldCharges}`;
      shieldEl.classList.toggle("hidden", shieldCharges <= 0);
      $("hud-coins-pill").textContent = `● ${fmt(runCoins)}`;
      $("hud-dmg-pill").textContent = `УРОН: ${fmt(damage)}`;
      const multEl = $("hud-mult-pill");
      multEl.textContent = `×${damageMult} • ${multSecondsLeft}с`;
      multEl.classList.toggle("hidden", damageMult <= 1);
      $("hud-kills-pill").textContent = `☠ ${fmt(zombiesDefeated)}`;
      $("hud-weapon-name").textContent = weaponName;
      $("hud-barrel-text").textContent = barrelHp > 0 ? `Бочка ${fmt(barrelHp)} → ${nextWeaponName}` : "МАКС ОРУЖИЕ";
      const pct = nextWeaponUnlockHp > 0 ? Math.min(100, (weaponProgress / nextWeaponUnlockHp) * 100) : 100;
      $("hud-barrel-fill").style.width = `${pct}%`;
      $("hud-progress-ratio").textContent = `${fmt(weaponProgress)} / ${fmt(nextWeaponUnlockHp)}`;

      updateMissionHudPill();

      const showBoss = bossName && bossMaxHp > 0;
      show("hud-boss-card", !!showBoss);
      if (showBoss) {
        $("hud-boss-name").textContent = bossName;
        $("hud-boss-hp").textContent = `${fmt(bossHp)} / ${fmt(bossMaxHp)}`;
        $("hud-boss-fill").style.width = `${Math.max(0, Math.min(100, (bossHp / bossMaxHp) * 100))}%`;
      }

      if (checkCampaignObjectiveMet()) completeCampaignVictory();
    },
    onCombatHud: (hudJson) => {
      if (currentScreen !== "playing") return;
      try {
        const hud = JSON.parse(hudJson);
        distanceMeters = Math.max(distanceMeters, Number(hud.distanceMeters) || 0);
        runElapsedSec = Math.max(runElapsedSec, Number(hud.runElapsedSec) || 0);
        updateMissionHudPill();
        updateCombatActionBar(hud);

        const evCard = $("hud-event-card");
        if (evCard) {
          const hasEv = !!hud.eventTitle;
          evCard.classList.toggle("hidden", !hasEv);
          if (hasEv) {
            evCard.classList.toggle("hazard", !!hud.eventIsHazard);
            $("hud-event-title").textContent = hud.eventTitle;
            $("hud-event-desc").textContent = hud.eventDesc || "";
            $("hud-event-timer").textContent = `${hud.eventSecLeft || 0}с`;
          }
        }
        if (checkCampaignObjectiveMet()) completeCampaignVictory();
      } catch (_) {}
    },
    onCombatEventReward: (eventId, title, coins, rp) => {
      const safeCoins = Math.max(0, Number(coins) || 0);
      const safeRp = Math.max(0, Number(rp) || 0);
      progress.coins += safeCoins;
      progress.researchPoints += safeRp;
      progress.totalEventsCompleted += 1;
      progress.eventRewardsEarned += safeCoins;
      checkAchievements(false);
      saveProgress();
      updateMainMenuHeader();
      beep(860, 0.14, "triangle", 0.07);
      vibrate(35);
      showAchToast(title || "СОБЫТИЕ ЗАВЕРШЕНО", `+${fmt(safeCoins)}● +${safeRp}◆`, 3000);
    },
    onGearUsed: () => {
      progress.gearUsesCount += 1;
      saveProgress();
      beep(700, 0.09, "triangle", 0.06);
      vibrate(25);
    },
    onBossStatus: (rawJson) => {
      if (currentScreen !== "playing") return;
      try {
        const b = rawJson ? JSON.parse(rawJson) : null;
        if (!b) return;
        const phaseEl = $("hud-boss-phase");
        if (phaseEl) phaseEl.textContent = b.statusText || `ФАЗА ${b.phase || 1}`;
        const armorWrap = $("hud-boss-armor-wrap");
        const hasArmor = b.maxArmor > 0 && b.armor > 0;
        if (armorWrap) armorWrap.classList.toggle("hidden", !hasArmor);
        if (hasArmor) {
          $("hud-boss-armor-fill").style.width = `${Math.max(0, Math.min(100, (b.armor / b.maxArmor) * 100))}%`;
          $("hud-boss-armor-text").textContent = `БРОНЯ ${fmt(b.armor)}/${fmt(b.maxArmor)}`;
        }
      } catch (_) {}
    },
    onBossDefeated: (kind, name, rpReward, coinReward) => {
      runBossesDefeatedCount += 1;
      if (kind === "king") {
        runKingKills += 1;
        progress.kingKills += 1;
      } else if (kind === "armored") {
        runArmoredKills += 1;
        progress.armoredKills += 1;
      }
      progress.bossKills += 1;
      progress.researchPoints += Math.max(1, Number(rpReward) || 2);
      saveProgress();
      updateMainMenuHeader();
      beep(520, 0.22, "triangle", 0.08);
      vibrate([45, 30, 60]);
      showAchToast("БОСС ПОВЕРЖЕН!", `${name} • +${rpReward}◆ +${fmt(coinReward)}●`, 3400);
      checkAchievements(false);
      if (checkCampaignObjectiveMet()) completeCampaignVictory();
    },
    onAmmoChanged: (ammo, maxAmmo, reloading, streak) => {
      if (currentScreen !== "playing") return;
      const aEl = $("hud-ammo-text");
      const fEl = $("hud-ammo-fill");
      if (aEl && fEl) {
        if (reloading) {
          aEl.textContent = "ПЕРЕЗАРЯДКА...";
          fEl.style.width = "100%";
        } else {
          aEl.textContent = `${ammo} / ${maxAmmo}`;
          fEl.style.width = `${maxAmmo > 0 ? Math.max(0, Math.min(100, (ammo / maxAmmo) * 100)) : 100}%`;
        }
      }
      const sEl = $("hud-streak-pill");
      if (sEl) {
        sEl.textContent = `🔥 ×${streak}`;
        sEl.classList.toggle("hidden", (streak || 0) < 5);
      }
    },
    onEnvEvent: (title, isHazard, sub) => {
      if (currentScreen !== "playing") return;
      const banner = $("hud-env-banner");
      if (!banner) return;
      if (!title) {
        banner.classList.add("hidden");
        return;
      }
      banner.classList.remove("hidden", "hazard", "buff");
      banner.classList.add(isHazard ? "hazard" : "buff");
      $("hud-env-text").textContent = title;
      $("hud-env-sub").textContent = sub || "";
    },
    onWeaponUnlocked: (weaponId, weaponName, dmg) => {
      if (!progress.unlockedWeaponIds.includes(weaponId)) {
        progress.unlockedWeaponIds.push(weaponId);
        saveProgress();
        checkAchievements(false);
      }
      beep(880, 0.16, "triangle", 0.08);
      vibrate(40);
      showToast("toast-weapon", "toast-weapon-body", `${weaponName} • ${fmt(dmg)} урона`, 2400, "weapon");
    },
    onKillScored: (isBoss) => {
      progress.totalKills += 1;
      LOCATIONS.forEach((loc) => {
        if (progress.totalKills >= loc.req && !progress.unlockedLocationIds.includes(loc.id)) {
          progress.unlockedLocationIds.push(loc.id);
        }
      });
      const r = rankForKills(progress.totalKills);
      const rankedUp = r.id > progress.lastRankId;
      if (rankedUp) progress.lastRankId = r.id;
      saveProgress();
      beep(isBoss ? 220 : 420, isBoss ? 0.2 : 0.06, isBoss ? "sawtooth" : "triangle", 0.045);
      if (rankedUp) {
        vibrate(70);
        showToast("toast-rank", "toast-rank-body", r.title, 3200, "rank");
      }
      if (progress.totalKills % 5 === 0 || progress.totalKills === 1) {
        checkAchievements(false);
      }
    },
    onCoinsEarned: (amount) => {
      progress.coins += Math.max(1, amount || 1);
      saveProgress();
      beep(1040, 0.06, "sine", 0.035);
    },
    onLaneSwitched: () => {
      if (!hasSwiped) {
        hasSwiped = true;
        show("hud-swipe-hint", false);
      }
      vibrate(12);
    },
    onGameOver: (killerName) => {
      if (isGameOver) return;
      isGameOver = true;
      isPaused = true;
      const durationSec = Math.max(1, runElapsedSec, Math.floor((Date.now() - runStartMs) / 1000));
      checkAchievements(false);
      vibrate([80, 40, 120]);
      beep(160, 0.35, "sawtooth", 0.08);

      if (runMode === "campaign" && activeMission) {
        let met = false;
        if (activeMission.objectiveType === "KILLS") met = lastRun.kills >= activeMission.targetValue;
        else if (activeMission.objectiveType === "SURVIVE_SEC") met = durationSec >= activeMission.targetValue;
        else if (activeMission.objectiveType === "DISTANCE") met = distanceMeters >= activeMission.targetValue;
        else if (activeMission.objectiveType === "DEFEAT_ARMORED") met = runArmoredKills >= activeMission.targetValue;
        else if (activeMission.objectiveType === "DEFEAT_KING") met = runKingKills >= activeMission.targetValue;

        let coinsEarned = 0;
        let rpEarned = 0;
        if (met) {
          coinsEarned = activeMission.rewardCoins;
          rpEarned = activeMission.rewardRp;
          progress.coins += coinsEarned;
          progress.researchPoints += rpEarned;
          if (!progress.completedCampaignMissions.includes(activeMission.id)) {
            progress.completedCampaignMissions.push(activeMission.id);
          }
          const nextM = nextMissionAfter(activeMission.id);
          if (nextM) progress.activeCampaignMissionId = nextM.id;
        }
        saveProgress();
        updateMainMenuHeader();
        showCampaignResultsModal(met, coinsEarned, rpEarned);
      } else {
        const wave = Math.floor(lastRun.kills / 12) + 1;
        const coinsEarned = lastRun.kills * 3 + wave * 12;
        const rpEarned = Math.floor(wave / 2) + 1;
        const isNewRecord = wave > progress.endlessBestWave ||
          (wave === progress.endlessBestWave && durationSec > progress.endlessBestDurationSec);

        progress.coins += coinsEarned;
        progress.researchPoints += rpEarned;
        progress.endlessBestWave = Math.max(progress.endlessBestWave, wave);
        progress.endlessBestDurationSec = Math.max(progress.endlessBestDurationSec, durationSec);
        progress.endlessBestKills = Math.max(progress.endlessBestKills, lastRun.kills);
        progress.endlessBestBosses = Math.max(progress.endlessBestBosses, runBossesDefeatedCount);
        saveProgress();
        updateMainMenuHeader();

        $("end-res-sub").textContent = `До вас добрался: ${killerName || "Зомби"}`;
        show("end-res-record", isNewRecord);
        $("end-res-wave").textContent = fmt(wave);
        $("end-res-time").textContent = formatDuration(durationSec);
        $("end-res-kills").textContent = fmt(lastRun.kills);
        $("end-res-bosses").textContent = fmt(runBossesDefeatedCount);
        $("end-res-coins").textContent = `+${fmt(coinsEarned)}`;
        $("end-res-rp").textContent = `+${fmt(rpEarned)}`;
        show("endless-results-overlay", true);
        syncPlatformChrome();
      }
    },
  };

  // Wire Combat Action Bar buttons
  $("btn-ability").addEventListener("click", () => {
    if (window.GameAPI && typeof window.GameAPI.activateClassAbility === "function") {
      window.GameAPI.activateClassAbility();
    }
  });
  $("btn-secondary").addEventListener("click", () => {
    if (window.GameAPI && typeof window.GameAPI.fireSecondary === "function") {
      window.GameAPI.fireSecondary();
    }
  });
  $("btn-tactical").addEventListener("click", () => {
    if (window.GameAPI && typeof window.GameAPI.activateTactical === "function") {
      window.GameAPI.activateTactical();
    }
  });

  // Wire Navigation & Modal Buttons
  $("btn-rank-pill").addEventListener("click", () => openScreen("ranks", true));
  $("btn-settings-top").addEventListener("click", () => openScreen("settings", true));
  $("btn-submenu-back").addEventListener("click", navigateBack);
  $("btn-pause").addEventListener("click", () => togglePause());
  $("btn-resume").addEventListener("click", () => togglePause(false));
  $("btn-restart-pause").addEventListener("click", startRun);
  $("btn-menu-pause").addEventListener("click", () => returnToMenu("main"));
  $("btn-play-again").addEventListener("click", startRun);
  $("btn-menu-gameover").addEventListener("click", () => returnToMenu("main"));
  $("btn-camp-next").addEventListener("click", () => {
    if (!activeMission) return;
    const nextM = nextMissionAfter(activeMission.id);
    if (nextM) startCampaignMission(nextM);
    else returnToMenu("campaign");
  });
  $("btn-camp-retry").addEventListener("click", () => {
    if (activeMission) startCampaignMission(activeMission);
    else startRun();
  });
  $("btn-camp-menu").addEventListener("click", () => returnToMenu("campaign"));
  $("btn-end-again").addEventListener("click", startEndlessRun);
  $("btn-end-menu").addEventListener("click", () => returnToMenu("main"));
  $("btn-retry-load").addEventListener("click", () => location.reload());
  $("btn-confirm-reset-no").addEventListener("click", () => {
    show("confirm-reset-overlay", false);
    syncPlatformChrome();
  });
  $("btn-confirm-reset-yes").addEventListener("click", () => {
    progress = defaultProgress();
    saveProgress();
    syncEngineConfig(false);
    if (window.GameAPI && window.GameAPI.setGraphicsQuality) {
      window.GameAPI.setGraphicsQuality(progress.graphicsQuality);
    }
    if (window.GameAPI && window.GameAPI.setLocation) {
      window.GameAPI.setLocation(progress.selectedLocationId);
    }
    show("confirm-reset-overlay", false);
    openScreen("main", false);
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => openScreen(btn.dataset.nav, true));
  });

  // Keyboard shortcuts for desktop browsers
  window.addEventListener("keydown", (e) => {
    if (currentScreen !== "playing" || isPaused || isGameOver) return;
    if (e.key === "1" || e.key === "q" || e.key === "Q") {
      if (window.GameAPI && window.GameAPI.activateClassAbility) window.GameAPI.activateClassAbility();
    } else if (e.key === "2" || e.key === "e" || e.key === "E") {
      if (window.GameAPI && window.GameAPI.fireSecondary) window.GameAPI.fireSecondary();
    } else if (e.key === "3" || e.key === "r" || e.key === "R") {
      if (window.GameAPI && window.GameAPI.activateTactical) window.GameAPI.activateTactical();
    }
  });

  // Unified Hardware / Telegram / Browser Back Handler
  window.DesertRunBackHandler = function () {
    const resetEl = $("confirm-reset-overlay");
    if (resetEl && !resetEl.classList.contains("hidden")) {
      show("confirm-reset-overlay", false);
      syncPlatformChrome();
      return true;
    }
    if (currentScreen === "playing" && !isGameOver) {
      togglePause();
      return true;
    }
    if (currentScreen !== "main" && currentScreen !== "playing") {
      navigateBack();
      return true;
    }
    return false;
  };
  document.addEventListener("backbutton", (e) => {
    if (window.DesertRunBackHandler()) e.preventDefault();
  });

  // Auto-pause on tab hide / Telegram Mini App deactivation + safe persistence flush
  function pauseIfActiveRun() {
    if (currentScreen === "playing" && !isPaused && !isGameOver) {
      togglePause(true);
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      saveProgress();
      pauseIfActiveRun();
    }
  });
  window.addEventListener("pagehide", saveProgress);
  window.addEventListener("beforeunload", saveProgress);

  // Telegram WebApp SDK initialization (optional; never blocks browsers or offline Capacitor)
  function initTelegramMiniApp() {
    syncViewportMetrics();
    const tg = getTgWebApp();
    if (!tg) return;
    try {
      tg.ready();
      if (typeof tg.expand === "function") tg.expand();
      if (typeof tg.disableVerticalSwipes === "function") tg.disableVerticalSwipes();
      if (typeof tg.setHeaderColor === "function") tg.setHeaderColor("#192730");
      if (typeof tg.setBackgroundColor === "function") tg.setBackgroundColor("#192730");
      if (tg.BackButton && typeof tg.BackButton.onClick === "function") {
        tg.BackButton.onClick(() => window.DesertRunBackHandler());
      }
      if (typeof tg.onEvent === "function") {
        const onViewportChange = () => {
          syncViewportMetrics();
          window.dispatchEvent(new Event("resize"));
        };
        tg.onEvent("viewportChanged", onViewportChange);
        tg.onEvent("safeAreaChanged", syncViewportMetrics);
        tg.onEvent("contentSafeAreaChanged", syncViewportMetrics);
        tg.onEvent("deactivated", () => {
          saveProgress();
          pauseIfActiveRun();
        });
      }
      syncViewportMetrics();
      syncPlatformChrome();
    } catch (_) {}
  }

  window.addEventListener("resize", syncViewportMetrics);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportMetrics);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTelegramMiniApp);
  } else {
    initTelegramMiniApp();
  }
  window.addEventListener("load", initTelegramMiniApp);
})();

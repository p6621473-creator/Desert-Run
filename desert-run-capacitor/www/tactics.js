/**
 * Desert Run 3.0 — Tactical Evolution Core Data & Progression Engine
 * Single source of truth for:
 *  - HOI4-style 5-branch Technology Tree with mutually-exclusive forks
 *  - Weapon Modification System (5 slots, 15 modules, anti-armor stats)
 *  - Boss Codex (Король заражённых & Бронированный)
 *  - Location Environmental Conditions & Weather Events
 *  - Achievements (6 categories, Research Points & Cosmetic Skins)
 *  - Safe LocalStorage schema v3 migration & stat calculation
 */
(function (global) {
  const SCHEMA_VERSION = 3;

  const TECH_BRANCHES = [
    { id: "firepower", title: "Огневая мощь", color: "#f97316", col: 0 },
    { id: "weaponry",  title: "Вооружение",   color: "#facc15", col: 1 },
    { id: "defense",   title: "Защита",       color: "#38bdf8", col: 2 },
    { id: "tactics",   title: "Тактика",      color: "#4ade80", col: 3 },
    { id: "tech",      title: "Технологии",   color: "#a78bfa", col: 4 },
  ];

  // Strategic connected tech tree (row 0 -> 4, plus mutually-exclusive forks!)
  const TECH_NODES = [
    // Branch 1: Огневая мощь (col 0)
    { id: "fp_base", branch: "firepower", col: 0, row: 0, title: "Крупный калибр", icon: "🔥", maxLevel: 3, costBase: 2, costStep: 1, requires: [], effects: { dmgPct: 0.08 }, desc: "+8% базового урона за уровень." },
    { id: "fp_crit_c", branch: "firepower", col: 0, row: 1, title: "Точная наводка", icon: "🎯", maxLevel: 3, costBase: 3, costStep: 1, requires: ["fp_base"], effects: { critChance: 0.04 }, desc: "+4% к шансу критического выстрела за уровень." },
    { id: "fp_fork_dmg", branch: "firepower", col: 0, row: 2, title: "Тяжёлые пули", icon: "💥", maxLevel: 2, costBase: 4, costStep: 2, requires: ["fp_crit_c"], exclusiveGroup: "fp_fork", effects: { dmgPct: 0.14, critMult: 0.15 }, desc: "РАЗВИЛКА: +14% урона и +15% крит. урона (блокирует «Шквал огня»)." },
    { id: "fp_ap", branch: "firepower", col: 0, row: 3, title: "Бронебойные", icon: "🔩", maxLevel: 3, costBase: 4, costStep: 2, requires: ["fp_fork_dmg", "wp_fork_rof"], requireAny: true, effects: { armorPierce: 0.16 }, desc: "+16% пробивания брони (очень эффективно против Бронированного и боссов)." },
    { id: "fp_spec", branch: "firepower", col: 0, row: 4, title: "Спецбоеприпасы", icon: "☢", maxLevel: 2, costBase: 6, costStep: 3, requires: ["fp_ap"], effects: { dmgPct: 0.12, armorPierce: 0.14, specialAmmo: 1 }, desc: "Разрывные БП-патроны: +12% урона, +14% пробития и бонус по элитным врагам." },

    // Branch 2: Вооружение (col 1)
    { id: "wp_rof", branch: "weaponry", col: 1, row: 0, title: "Ускоренный затвор", icon: "⚡", maxLevel: 3, costBase: 2, costStep: 1, requires: [], effects: { fireRatePct: 0.07 }, desc: "+7% скорострельности за уровень." },
    { id: "wp_reload", branch: "weaponry", col: 1, row: 1, title: "Быстрая смена", icon: "🔄", maxLevel: 3, costBase: 3, costStep: 1, requires: ["wp_rof"], effects: { reloadPct: 0.12, magSizePct: 0.10 }, desc: "-12% время перезарядки и +10% размер магазина за уровень." },
    { id: "wp_fork_rof", branch: "weaponry", col: 1, row: 2, title: "Шквал огня", icon: "🚀", maxLevel: 2, costBase: 4, costStep: 2, requires: ["wp_reload"], exclusiveGroup: "fp_fork", effects: { fireRatePct: 0.13, magSizePct: 0.22 }, desc: "РАЗВИЛКА: +13% скорострельности и +22% магазин (блокирует «Тяжёлые пули»)." },
    { id: "wp_mods", branch: "weaponry", col: 1, row: 3, title: "Точная сборка", icon: "🔧", maxLevel: 2, costBase: 5, costStep: 2, requires: ["wp_fork_rof", "fp_fork_dmg"], requireAny: true, effects: { modEffPct: 0.22 }, desc: "+22% к эффективности всех установленных модификаций оружия." },
    { id: "wp_adv", branch: "weaponry", col: 1, row: 4, title: "Оружейная элита", icon: "⚙", maxLevel: 2, costBase: 6, costStep: 3, requires: ["wp_mods"], effects: { fireRatePct: 0.10, critMult: 0.20, reloadPct: 0.10 }, desc: "+10% скорострельности, +20% крит. урона и -10% перезарядки." },

    // Branch 3: Защита (col 2)
    { id: "df_hp", branch: "defense", col: 2, row: 0, title: "Кевларовый слой", icon: "❤", maxLevel: 3, costBase: 2, costStep: 1, requires: [], effects: { maxHpAdd: 1 }, desc: "+1 к максимальному здоровью бойца за уровень." },
    { id: "df_shield", branch: "defense", col: 2, row: 1, title: "Усиленный барьер", icon: "🛡", maxLevel: 3, costBase: 3, costStep: 1, requires: ["df_hp"], effects: { shieldMaxAdd: 1 }, desc: "+1 к максимальной прочности щита за уровень." },
    { id: "df_fork_armor", branch: "defense", col: 2, row: 2, title: "Тяжёлая броня", icon: "🦺", maxLevel: 2, costBase: 4, costStep: 2, requires: ["df_shield"], exclusiveGroup: "df_fork", effects: { dmgReduction: 0.20, startShieldAdd: 1 }, desc: "РАЗВИЛКА: шанс блока удара +20% и +1 стартовый щит (блокирует «Регенерацию»)." },
    { id: "df_fork_regen", branch: "defense", col: 2, row: 2, title: "Медкомплекс", icon: "💉", maxLevel: 2, costBase: 4, costStep: 2, requires: ["df_shield"], exclusiveGroup: "df_fork", effects: { regenSec: 18, maxHpAdd: 1 }, desc: "РАЗВИЛКА: восстановление 1 HP раз в 18/14 сек и +1 макс HP (блокирует «Тяжёлую броню»)." },
    { id: "df_bastion", branch: "defense", col: 2, row: 3, title: "Экзоскелет", icon: "🦾", maxLevel: 2, costBase: 5, costStep: 2, requires: ["df_fork_armor", "df_fork_regen"], requireAny: true, effects: { maxHpAdd: 1, dmgReduction: 0.12 }, desc: "+1 HP и дополнительная защита от прорыва зомби." },

    // Branch 4: Тактика (col 3)
    { id: "tc_coins", branch: "tactics", col: 3, row: 0, title: "Трофеи", icon: "🪙", maxLevel: 3, costBase: 2, costStep: 1, requires: [], effects: { coinPct: 0.15 }, desc: "+15% к получаемым монетам за уровень." },
    { id: "tc_kill", branch: "tactics", col: 3, row: 1, title: "Охота за головами", icon: "💀", maxLevel: 3, costBase: 3, costStep: 1, requires: ["tc_coins"], effects: { killRewardPct: 0.12 }, desc: "+12% к награде за убийства и боссов за уровень." },
    { id: "tc_boost", branch: "tactics", col: 3, row: 2, title: "Усиление бустов", icon: "📦", maxLevel: 2, costBase: 4, costStep: 2, requires: ["tc_kill"], effects: { boostEffPct: 0.25 }, desc: "+25% к эффективности подбираемых бонусов и ящиков." },
    { id: "tc_streak", branch: "tactics", col: 3, row: 3, title: "Боевой кураж", icon: "🔥", maxLevel: 3, costBase: 4, costStep: 2, requires: ["tc_boost"], effects: { streakBonusPct: 0.06 }, desc: "Серия убийств даёт до +6% бонусного урона и монет за каждые 5 фрагов." },
    { id: "tc_cmd", branch: "tactics", col: 3, row: 4, title: "Штабной план", icon: "🎖", maxLevel: 2, costBase: 6, costStep: 2, requires: ["tc_streak"], effects: { coinPct: 0.20, rpBonus: 1 }, desc: "+20% монет и +1 дополнительное очко исследований за каждого босса." },

    // Branch 5: Технологии (col 4)
    { id: "th_mag", branch: "tech", col: 4, row: 0, title: "Неодимовый магнит", icon: "🧲", maxLevel: 3, costBase: 2, costStep: 1, requires: [], effects: { magnetPct: 0.22 }, desc: "+22% радиуса магнита за уровень." },
    { id: "th_dur", branch: "tech", col: 4, row: 1, title: "Конденсаторы", icon: "🔋", maxLevel: 3, costBase: 3, costStep: 1, requires: ["th_mag"], effects: { bonusDurationPct: 0.20 }, desc: "+20% к длительности множителей и погодных баффов." },
    { id: "th_shield_eco", branch: "tech", col: 4, row: 2, title: "Энергощит v2", icon: "💎", maxLevel: 2, costBase: 4, costStep: 2, requires: ["th_dur"], effects: { startShieldAdd: 1, shieldStrength: 0.25 }, desc: "+1 стартовый щит и 25% шанс не потерять заряд щита при ударе." },
    { id: "th_surv", branch: "tech", col: 4, row: 3, title: "Адаптация среды", icon: "🌪", maxLevel: 2, costBase: 5, costStep: 2, requires: ["th_shield_eco"], effects: { hazardResist: 0.35 }, desc: "-35% к негативным эффектам локаций (песчаная буря, лёд, токсины, перегрев)." },
    { id: "th_apex", branch: "tech", col: 4, row: 4, title: "Ядро выживания", icon: "⚛", maxLevel: 1, costBase: 8, costStep: 0, requires: ["th_surv"], effects: { dmgPct: 0.15, fireRatePct: 0.10, maxHpAdd: 2, armorPierce: 0.20 }, desc: "Финальная технология: +15% урон, +10% темп, +2 HP и +20% пробитие брони." },
  ];

  const MOD_SLOTS = [
    { id: "scope",     title: "Прицел",      icon: "🔭" },
    { id: "barrel",    title: "Ствол",       icon: "🔫" },
    { id: "mag",       title: "Магазин",     icon: "🧰" },
    { id: "mechanism", title: "Механизм",    icon: "⚙" },
    { id: "special",   title: "Спецмодуль",  icon: "✨" },
  ];

  const WEAPON_MODS = [
    // Scope
    { id: "scope_red",     slot: "scope", title: "Коллиматор",      desc: "+6% крит. шанс",                        coins: 90,  rp: 0, visual: "reddot",   stats: { critChance: 0.06 } },
    { id: "scope_acog",    slot: "scope", title: "Тактический 4×",  desc: "+10% крит. шанс, +18% крит. урон",      coins: 220, rp: 2, visual: "acog",     stats: { critChance: 0.10, critMult: 0.18 } },
    { id: "scope_thermal", slot: "scope", title: "Тепловизор",      desc: "+14% крит. шанс, +28% крит. урон",      coins: 420, rp: 4, visual: "thermal",  stats: { critChance: 0.14, critMult: 0.28 } },
    // Barrel
    { id: "barrel_comp",   slot: "barrel", title: "Компенсатор",    desc: "+10% урон",                             coins: 110, rp: 0, visual: "comp",     stats: { dmgPct: 0.10 } },
    { id: "barrel_heavy",  slot: "barrel", title: "Усиленный ствол",desc: "+16% урон, +18% пробитие брони",        coins: 260, rp: 2, visual: "heavy",    stats: { dmgPct: 0.16, armorPierce: 0.18 } },
    { id: "barrel_ap",     slot: "barrel", title: "БП-рельса",      desc: "+22% урон, +36% пробитие брони",        coins: 480, rp: 4, visual: "ap_rail",  stats: { dmgPct: 0.22, armorPierce: 0.36 } },
    // Magazine
    { id: "mag_ext",       slot: "mag", title: "Увелич. магазин",   desc: "+28% патронов, -8% перезарядка",        coins: 85,  rp: 0, visual: "ext",      stats: { magSizePct: 0.28, reloadPct: 0.08 } },
    { id: "mag_drum",      slot: "mag", title: "Барабанный диск",   desc: "+55% патронов",                         coins: 210, rp: 2, visual: "drum",     stats: { magSizePct: 0.55 } },
    { id: "mag_apcell",    slot: "mag", title: "БП-кассета",        desc: "+45% патронов, +14% пробитие брони",    coins: 400, rp: 3, visual: "energy",   stats: { magSizePct: 0.45, armorPierce: 0.14 } },
    // Mechanism
    { id: "mech_spring",   slot: "mechanism", title: "Лёгкий спуск", desc: "+9% скорострельность",                 coins: 100, rp: 0, visual: "damper",   stats: { fireRatePct: 0.09 } },
    { id: "mech_gas",      slot: "mechanism", title: "Газ-поршень",  desc: "+16% скорострельность, -12% перез.",   coins: 250, rp: 2, visual: "goldbolt", stats: { fireRatePct: 0.16, reloadPct: 0.12 } },
    { id: "mech_over",     slot: "mechanism", title: "Оверклок",     desc: "+24% скорострельность, -18% перез.",   coins: 460, rp: 4, visual: "over",     stats: { fireRatePct: 0.24, reloadPct: 0.18 } },
    // Special
    { id: "spec_incen",    slot: "special", title: "Зажигательный", desc: "+12% урон по боссам",                   coins: 160, rp: 2, visual: "fire",     stats: { bossDmgPct: 0.12, dmgPct: 0.05 } },
    { id: "spec_cryo",     slot: "special", title: "Крио-ядро",     desc: "Замедляет врагов на 15%, +10% пробитие",coins: 320, rp: 3, visual: "cryo",     stats: { slowPct: 0.15, armorPierce: 0.10 } },
    { id: "spec_plasma",   slot: "special", title: "Плазма-узел",   desc: "+15% урон, +24% пробитие, +15% крит",   coins: 560, rp: 5, visual: "plasma",   stats: { dmgPct: 0.15, armorPierce: 0.24, critMult: 0.15 } },
  ];

  const SKINS = [
    { id: "default",     title: "Стандартный олива", uniform: 0x566b46, dark: 0x37442d, helmet: 0x46593a, visor: 0xf4a938, accent: "#4ade80" },
    { id: "desert_gold", title: "Пустынный шакал",   uniform: 0xc29b61, dark: 0x7d6138, helmet: 0xa6824b, visor: 0xfacc15, accent: "#facc15" },
    { id: "arctic_wolf", title: "Арктический волк",  uniform: 0xbcd4e6, dark: 0x628099, helmet: 0xe2eef7, visor: 0x38bdf8, accent: "#38bdf8" },
    { id: "toxic_neon",  title: "Био-спецназ",       uniform: 0x2f4533, dark: 0x1b291e, helmet: 0x3b593f, visor: 0xa3e635, accent: "#a3e635" },
    { id: "crimson_war", title: "Штурмовой алый",    uniform: 0x5e2329, dark: 0x301216, helmet: 0x752c33, visor: 0xff6b35, accent: "#ef4444" },
  ];

  const ACHIEVEMENTS = [
    // Kills
    { id: "k_1",    cat: "kills",     title: "Первое убийство",        desc: "Уничтожьте 1 зомби",                  target: 1,     metric: "totalKills",       coins: 40,   rp: 1, skin: null },
    { id: "k_100",  cat: "kills",     title: "Чистильщик",             desc: "Уничтожьте 100 зомби",                target: 100,   metric: "totalKills",       coins: 150,  rp: 3, skin: null },
    { id: "k_1000", cat: "kills",     title: "Легенда пустоши",        desc: "Уничтожьте 1 000 зомби",              target: 1000,  metric: "totalKills",       coins: 600,  rp: 8, skin: "crimson_war" },
    // Bosses
    { id: "b_arm",  cat: "bosses",    title: "Взломщик брони",         desc: "Победите 1 Бронированного",           target: 1,     metric: "armoredKills",     coins: 140,  rp: 3, skin: null },
    { id: "b_king", cat: "bosses",    title: "Убийца Короля",          desc: "Победите Короля заражённых",          target: 1,     metric: "kingKills",        coins: 350,  rp: 6, skin: "desert_gold" },
    { id: "b_10",   cat: "bosses",    title: "Охотник на боссов",      desc: "Победите 10 боссов любого типа",      target: 10,    metric: "bossKills",        coins: 700,  rp: 10, skin: null },
    // Weapons
    { id: "w_5",    cat: "weapons",   title: "Полевой арсенал",        desc: "Откройте 5 видов оружия",             target: 5,     metric: "unlockedWeapons",  coins: 100,  rp: 2, skin: null },
    { id: "w_10",   cat: "weapons",   title: "Оружейный магнат",       desc: "Откройте 10 видов оружия",            target: 10,    metric: "unlockedWeapons",  coins: 280,  rp: 4, skin: null },
    { id: "w_mod3", cat: "weapons",   title: "Инженер",                desc: "Установите 3 модификации",            target: 3,     metric: "unlockedMods",     coins: 180,  rp: 3, skin: null },
    // Tech
    { id: "t_3",    cat: "tech",      title: "Первые исследования",    desc: "Изучите 3 уровня технологий",         target: 3,     metric: "techLevelsTotal",  coins: 120,  rp: 2, skin: null },
    { id: "t_10",   cat: "tech",      title: "Главный конструктор",    desc: "Изучите 10 уровней технологий",       target: 10,    metric: "techLevelsTotal",  coins: 350,  rp: 6, skin: "arctic_wolf" },
    { id: "t_20",   cat: "tech",      title: "Тактическая эволюция",   desc: "Изучите 20 уровней технологий",       target: 20,    metric: "techLevelsTotal",  coins: 800,  rp: 12, skin: null },
    // Locations
    { id: "l_3",    cat: "locations", title: "Разведчик",              desc: "Откройте 3 локации",                  target: 3,     metric: "unlockedLocations",coins: 180,  rp: 3, skin: null },
    { id: "l_6",    cat: "locations", title: "Покоритель мира",        desc: "Откройте все 6 локаций",              target: 6,     metric: "unlockedLocations",coins: 650,  rp: 9, skin: "toxic_neon" },
    // Records
    { id: "r_c250", cat: "records",   title: "Золотая лихорадка",      desc: "Соберите 250 монет за один забег",    target: 250,   metric: "bestCoinsInRun",   coins: 200,  rp: 3, skin: null },
    { id: "r_k50",  cat: "records",   title: "Марафонец",              desc: "Убейте 50 зомби за один забег",       target: 50,    metric: "bestKillsInRun",   coins: 220,  rp: 3, skin: null },
    { id: "r_p10k", cat: "records",   title: "Тяжёлая артиллерия",     desc: "Достигните 10 000 прогресса оружия",  target: 10000, metric: "bestWeaponProgress",coins: 400, rp: 5, skin: null },
    { id: "r_run5", cat: "records",   title: "Ветеран вылазок",        desc: "Проведите 5 забегов",                 target: 5,     metric: "totalRuns",        coins: 100,  rp: 2, skin: null },
  ];

  const ACH_CATEGORIES = [
    { id: "all",       title: "Все" },
    { id: "kills",     title: "Убийства" },
    { id: "bosses",    title: "Боссы" },
    { id: "weapons",   title: "Оружие" },
    { id: "tech",      title: "Технологии" },
    { id: "locations", title: "Локации" },
    { id: "records",   title: "Рекорды" },
  ];

  const BOSS_CODEX = [
    {
      id: "king",
      name: "Король заражённых",
      badge: "ГЛАВНЫЙ БОСС",
      accent: "#ef4444",
      hpLabel: "Очень высокий HP • 3 фазы боя",
      abilities: [
        "Фаза I (100–66%): Призыв 2 миньонов на соседние полосы",
        "Фаза II (66–33%): Ярость — рост скорости на +25% и аура",
        "Фаза III (<33%): Ударная волна по дороге + рывок",
      ],
      reward: "Монеты (65+) и +4 ОИ",
      tip: "Используйте бронебойные патроны, щиты и взрывные бочки по центру.",
    },
    {
      id: "armored",
      name: "Бронированный",
      badge: "ТЯЖЁЛЫЙ БОСС",
      accent: "#38bdf8",
      hpLabel: "Снижение входящего урона на 55%",
      abilities: [
        "Отдельная синяя шкала брони поверх HP",
        "Медленное тяжёлое продвижение с ростовым щитом",
        "При разрушении брони получает полный урон + стан",
      ],
      reward: "Монеты (45+) и +2 ОИ",
      tip: "Пробитие брони из ветки «Огневая мощь» и модуль «БП-рельса» быстро ломают щит.",
    },
  ];

  const LOCATION_CONDITIONS = {
    desert: {
      name: "Пустыня",
      hazards: ["Песчаная буря (ухудшение видимости)", "Перегрев (снижает скорострельность на 15%)"],
      buff: "Порыв ветра: +20% скорость манёвра",
      pickupLabel: "СКОРОСТЬ +20%",
      pickupColor: "#facc15",
      fogEventNear: 20,
      fogEventFar: 62,
      eventTitle: "ПЕСЧАНАЯ БУРЯ",
      eventType: "sandstorm",
      hazardType: "heat",
    },
    abandoned_city: {
      name: "Заброшенный город",
      hazards: ["Завалы и разрушенные участки на полосах", "Ограниченная видимость"],
      buff: "Схрон: +35% боеприпасы и быстрая перезарядка",
      pickupLabel: "БОЕПРИПАСЫ",
      pickupColor: "#38bdf8",
      fogEventNear: 24,
      fogEventFar: 74,
      eventTitle: "ПЫЛЬ ЗАВАЛОВ",
      eventType: "dust",
      hazardType: "rubble",
    },
    military_base: {
      name: "Военная база",
      hazards: ["Сильные отряды и усиленные Бронированные"],
      buff: "Снабжение базы: +10% пробития брони и +1 щит",
      pickupLabel: "ЩИТ +1",
      pickupColor: "#84cc16",
      fogEventNear: 40,
      fogEventFar: 130,
      eventTitle: "ТРЕВОГА БАЗЫ",
      eventType: "alarm",
      hazardType: "none",
    },
    infected_forest: {
      name: "Заражённый лес",
      hazards: ["Густой токсичный туман", "Плохая видимость"],
      buff: "Аномалия: усиленный магнит (+40%)",
      pickupLabel: "МАГНИТ +40%",
      pickupColor: "#a3e635",
      fogEventNear: 18,
      fogEventFar: 56,
      eventTitle: "ГУСТОЙ ТУМАН",
      eventType: "fog",
      hazardType: "none",
    },
    frozen_zone: {
      name: "Замёрзшая зона",
      hazards: ["Ледяные участки (скользкое управление)", "Замедление бойца"],
      buff: "Ледяная корка: временная защита от урона",
      pickupLabel: "ЗАЩИТА +20%",
      pickupColor: "#7dd3fc",
      fogEventNear: 26,
      fogEventFar: 78,
      eventTitle: "ГОЛОЛЁД",
      eventType: "blizzard",
      hazardType: "ice",
    },
    industrial_zone: {
      name: "Промышленная зона",
      hazards: ["Токсичные зоны на дороге (замедляют и бьют по щиту)", "Выброс смога"],
      buff: "Перегрузка реактора: +25% к урону",
      pickupLabel: "УРОН +25%",
      pickupColor: "#f97316",
      fogEventNear: 24,
      fogEventFar: 72,
      eventTitle: "ТОКСИЧНЫЙ ВЫБРОС",
      eventType: "toxic",
      hazardType: "toxic",
    },
  };

  const CHARACTER_CLASSES = {
    assault:  { id: "assault",  title: "Штурмовик",  damageMod: 1.25, speedMod: 1.0,  maxHpBonus: 0, startShieldBonus: 0, critChanceBonus: 0.15, dmgReductionBonus: 0,    magnetBonusPct: 0,    abilityName: "Боевой раж",         abilityCd: 24 },
    medic:    { id: "medic",    title: "Медик",      damageMod: 0.88, speedMod: 1.0,  maxHpBonus: 2, startShieldBonus: 0, critChanceBonus: 0,    dmgReductionBonus: 0,    magnetBonusPct: 0,    abilityName: "Полевой стимулятор", abilityCd: 26 },
    engineer: { id: "engineer", title: "Инженер",    damageMod: 0.95, speedMod: 0.92, maxHpBonus: 1, startShieldBonus: 1, critChanceBonus: 0.05, dmgReductionBonus: 0.05, magnetBonusPct: 0,    abilityName: "Защитный купол",     abilityCd: 28 },
    scout:    { id: "scout",    title: "Разведчик",  damageMod: 0.92, speedMod: 1.18, maxHpBonus: 0, startShieldBonus: 0, critChanceBonus: 0.10, dmgReductionBonus: 0,    magnetBonusPct: 0.35, abilityName: "Форсаж",             abilityCd: 22 },
    heavy:    { id: "heavy",    title: "Тяжеловес",  damageMod: 1.10, speedMod: 0.85, maxHpBonus: 3, startShieldBonus: 0, critChanceBonus: 0.05, dmgReductionBonus: 0.15, magnetBonusPct: 0,    abilityName: "Титан",              abilityCd: 30 },
  };

  const SECONDARY_WEAPONS = {
    none:       { id: "none",       name: "Без дополнительного", damage: 0,   maxAmmo: 0,  cd: 0, burst: 0 },
    pistol_m9:  { id: "pistol_m9",  name: "Пистолет M9",         damage: 34,  maxAmmo: 12, cd: 6, burst: 3 },
    sawed_off:  { id: "sawed_off",  name: "Обрез 12К",           damage: 88,  maxAmmo: 6,  cd: 8, burst: 1 },
    micro_uzi:  { id: "micro_uzi",  name: "Micro Uzi",           damage: 30,  maxAmmo: 30, cd: 7, burst: 8 },
    revolver_44:{ id: "revolver_44",name: "Револьвер .44",       damage: 135, maxAmmo: 6,  cd: 9, burst: 1 },
  };

  const TACTICAL_DEVICES = {
    none:         { id: "none",         name: "Без устройства",      uses: 0, cd: 0 },
    frag_grenade: { id: "frag_grenade", name: "Осколочная граната",  uses: 3, cd: 16 },
    emp_pulse:    { id: "emp_pulse",    name: "ЭМИ-устройство",      uses: 2, cd: 22 },
    freeze_mine:  { id: "freeze_mine",  name: "Замораживающая мина", uses: 2, cd: 18 },
  };

  const ARMORS = {
    none:             { id: "none",             name: "Без брони",             defenseBonus: 0, damageReduction: 0.0,  unlockCoins: 0 },
    light_vest:       { id: "light_vest",       name: "Лёгкий бронежилет",     defenseBonus: 1, damageReduction: 0.05, unlockCoins: 0 },
    standard_vest:    { id: "standard_vest",    name: "Стандартный бронежилет",defenseBonus: 2, damageReduction: 0.12, unlockCoins: 500 },
    heavy_armor:      { id: "heavy_armor",      name: "Тяжёлая броня",         defenseBonus: 4, damageReduction: 0.22, unlockCoins: 1200 },
    experimental_rig: { id: "experimental_rig", name: "Усиленная эксп. броня", defenseBonus: 6, damageReduction: 0.32, unlockCoins: 2500 },
  };

  const SPECIAL_ITEMS = {
    none:            { id: "none",            name: "Без спецпредмета",    desc: "Отсутствует", unlockCoins: 0 },
    energy_shield:   { id: "energy_shield",   name: "Энергетический щит",  desc: "Даёт +1 стартовый и +1 максимальный щит", unlockCoins: 350 },
    resource_magnet: { id: "resource_magnet", name: "Магнит ресурсов",     desc: "Увеличивает радиус притяжения монет и бонусов на 45%", unlockCoins: 500 },
    recovery_stim:   { id: "recovery_stim",   name: "Набор восстановления",desc: "Автоматически лечит 1 HP при критическом уроне (КД 22с)", unlockCoins: 700 },
  };

  const RANDOM_EVENTS = [
    { id: "military_drop",   title: "ВОЕННЫЙ СБРОС",      desc: "Контейнер с припасами на дороге!",     isHazard: false, duration: 12, rewardCoins: 120, rewardRp: 2, locations: null },
    { id: "zombie_horde",    title: "ОРДА ЗАРАЖЕННЫХ",    desc: "Крупная волна мутантов наступает!",    isHazard: true,  duration: 15, rewardCoins: 180, rewardRp: 3, locations: null },
    { id: "military_convoy", title: "ВОЕННЫЙ КОНВОЙ",     desc: "Бронеконтейнер с боеприпасами.",       isHazard: false, duration: 12, rewardCoins: 150, rewardRp: 2, locations: null },
    { id: "sandstorm",       title: "ПЕСЧАНАЯ БУРЯ",      desc: "Видимость снижена! Выживите до стихания.", isHazard: true, duration: 14, rewardCoins: 130, rewardRp: 2, locations: ["desert", "abandoned_city"] },
    { id: "elite_enemy",     title: "ЭЛИТНЫЙ ПРОТИВНИК",  desc: "На дороге бронированный офицер!",      isHazard: true,  duration: 18, rewardCoins: 220, rewardRp: 4, locations: null },
    { id: "cache_box",       title: "СЕКРЕТНЫЙ ТАЙНИК",   desc: "Редкий контейнер на полосе!",          isHazard: false, duration: 10, rewardCoins: 160, rewardRp: 2, locations: null },
    { id: "emergency_alert", title: "АВАРИЙНЫЙ СИГНАЛ",   desc: "Тревога! Темп атак врагов повышен.",   isHazard: true,  duration: 16, rewardCoins: 260, rewardRp: 5, locations: null },
  ];

  function defaultProgress() {
    return {
      schemaVersion: 4,
      coins: 120,
      researchPoints: 3, // Starting Research Points so players can immediately explore the tree!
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
      // 3.0 Tactical Evolution fields
      techLevels: {},           // { [nodeId]: level }
      forkChoices: {},          // { [exclusiveGroup]: nodeId }
      unlockedModIds: [],       // ["scope_red", ...]
      equippedModsByWeapon: {}, // { [weaponId]: { scope, barrel, mag, mechanism, special } }
      claimedAchievements: [],  // [achId, ...]
      unlockedSkins: ["default"],
      selectedSkinId: "default",
      // 4.0 Combat Operations & Game Modes fields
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

  function migrateProgress(raw) {
    const base = defaultProgress();
    if (!raw || typeof raw !== "object") return base;
    const merged = Object.assign({}, base, raw);

    // Preserve all old collections safely
    merged.coins = Math.max(0, Number(merged.coins) || 0);
    merged.researchPoints = Math.max(0, Number(merged.researchPoints ?? base.researchPoints));
    merged.totalKills = Math.max(0, Number(merged.totalKills) || 0);
    merged.bossKills = Math.max(0, Number(merged.bossKills) || 0);
    merged.kingKills = Math.max(0, Number(merged.kingKills) || 0);
    merged.armoredKills = Math.max(0, Number(merged.armoredKills) || 0);
    merged.unlockedWeaponIds = Array.isArray(merged.unlockedWeaponIds) && merged.unlockedWeaponIds.length
      ? Array.from(new Set([1, ...merged.unlockedWeaponIds.map(Number)]))
      : [1];
    merged.unlockedLocationIds = Array.isArray(merged.unlockedLocationIds) && merged.unlockedLocationIds.length
      ? Array.from(new Set(["desert", ...merged.unlockedLocationIds]))
      : ["desert"];
    merged.techLevels = (merged.techLevels && typeof merged.techLevels === "object") ? merged.techLevels : {};
    merged.forkChoices = (merged.forkChoices && typeof merged.forkChoices === "object") ? merged.forkChoices : {};
    merged.unlockedModIds = Array.isArray(merged.unlockedModIds) ? Array.from(new Set(merged.unlockedModIds)) : [];
    merged.equippedModsByWeapon = (merged.equippedModsByWeapon && typeof merged.equippedModsByWeapon === "object")
      ? merged.equippedModsByWeapon
      : {};
    merged.claimedAchievements = Array.isArray(merged.claimedAchievements) ? Array.from(new Set(merged.claimedAchievements)) : [];
    merged.unlockedSkins = Array.isArray(merged.unlockedSkins) ? Array.from(new Set(["default", ...merged.unlockedSkins])) : ["default"];
    if (!merged.unlockedSkins.includes(merged.selectedSkinId)) merged.selectedSkinId = "default";
    if (!["low", "medium", "high"].includes(merged.graphicsQuality)) merged.graphicsQuality = "high";

    // Migrate 4.0 collections safely
    merged.completedCampaignMissions = Array.isArray(merged.completedCampaignMissions)
      ? Array.from(new Set(merged.completedCampaignMissions))
      : [];
    merged.activeCampaignMissionId = typeof merged.activeCampaignMissionId === "string" && merged.activeCampaignMissionId
      ? merged.activeCampaignMissionId
      : "m_1_1";
    merged.endlessBestWave = Math.max(0, Number(merged.endlessBestWave) || 0);
    merged.endlessBestDurationSec = Math.max(0, Number(merged.endlessBestDurationSec) || 0);
    merged.endlessBestKills = Math.max(0, Number(merged.endlessBestKills) || 0);
    merged.endlessBestBosses = Math.max(0, Number(merged.endlessBestBosses) || 0);

    merged.unlockedClassIds = Array.isArray(merged.unlockedClassIds)
      ? Array.from(new Set(["assault", ...merged.unlockedClassIds]))
      : ["assault"];
    if (!merged.unlockedClassIds.includes(merged.selectedClassId)) merged.selectedClassId = "assault";
    merged.classLevels = (merged.classLevels && typeof merged.classLevels === "object") ? merged.classLevels : {};
    merged.unlockedClassIds.forEach((cid) => {
      merged.classLevels[cid] = Math.max(1, Math.min(5, Number(merged.classLevels[cid]) || 1));
    });
    merged.classLevel = merged.classLevels[merged.selectedClassId] || 1;

    merged.unlockedSecondaryIds = Array.isArray(merged.unlockedSecondaryIds)
      ? Array.from(new Set(["none", "pistol_m9", ...merged.unlockedSecondaryIds]))
      : ["none", "pistol_m9"];
    if (!merged.unlockedSecondaryIds.includes(merged.selectedSecondaryId)) merged.selectedSecondaryId = "none";

    merged.unlockedTacticalIds = Array.isArray(merged.unlockedTacticalIds)
      ? Array.from(new Set(["none", "frag_grenade", ...merged.unlockedTacticalIds]))
      : ["none", "frag_grenade"];
    if (!merged.unlockedTacticalIds.includes(merged.selectedTacticalId)) merged.selectedTacticalId = "none";

    merged.unlockedArmorIds = Array.isArray(merged.unlockedArmorIds)
      ? Array.from(new Set(["none", "light_vest", ...merged.unlockedArmorIds]))
      : ["none", "light_vest"];
    if (!merged.unlockedArmorIds.includes(merged.selectedArmorId)) merged.selectedArmorId = "light_vest";

    merged.unlockedSpecialIds = Array.isArray(merged.unlockedSpecialIds)
      ? Array.from(new Set(["none", ...merged.unlockedSpecialIds]))
      : ["none"];
    if (!merged.unlockedSpecialIds.includes(merged.selectedSpecialId)) merged.selectedSpecialId = "none";

    merged.totalEventsCompleted = Math.max(0, Number(merged.totalEventsCompleted) || 0);
    merged.eventRewardsEarned = Math.max(0, Number(merged.eventRewardsEarned) || 0);
    merged.gearUsesCount = Math.max(0, Number(merged.gearUsesCount) || 0);

    merged.schemaVersion = 4;
    return merged;
  }

  function getTechNode(id) {
    return TECH_NODES.find((n) => n.id === id) || null;
  }

  function getTechCost(node, currentLevel) {
    return node.costBase + node.costStep * currentLevel;
  }

  function getTechState(node, progress) {
    const lvl = (progress.techLevels && progress.techLevels[node.id]) || 0;
    if (lvl >= node.maxLevel) return "unlocked";
    if (node.exclusiveGroup && progress.forkChoices && progress.forkChoices[node.exclusiveGroup] && progress.forkChoices[node.exclusiveGroup] !== node.id) {
      return "fork_locked";
    }
    if (node.requires && node.requires.length > 0) {
      const check = node.requireAny ? node.requires.some : node.requires.every;
      const met = check.call(node.requires, (reqId) => ((progress.techLevels && progress.techLevels[reqId]) || 0) >= 1);
      if (!met) return "locked";
    }
    if (lvl > 0) return "researching";
    return "available";
  }

  function getModById(id) {
    return WEAPON_MODS.find((m) => m.id === id) || null;
  }

  function getEquippedModsForWeapon(progress, weaponId) {
    const map = (progress.equippedModsByWeapon && progress.equippedModsByWeapon[String(weaponId)]) || {};
    return {
      scope: map.scope || null,
      barrel: map.barrel || null,
      mag: map.mag || null,
      mechanism: map.mechanism || null,
      special: map.special || null,
    };
  }

  function getSkinById(id) {
    return SKINS.find((s) => s.id === id) || SKINS[0];
  }

  function countTechLevels(progress) {
    return Object.values(progress.techLevels || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
  }

  function getAchievementMetric(metric, progress) {
    switch (metric) {
      case "totalKills": return progress.totalKills || 0;
      case "bossKills": return progress.bossKills || 0;
      case "kingKills": return progress.kingKills || 0;
      case "armoredKills": return progress.armoredKills || 0;
      case "unlockedWeapons": return (progress.unlockedWeaponIds || []).length;
      case "unlockedMods": return (progress.unlockedModIds || []).length;
      case "techLevelsTotal": return countTechLevels(progress);
      case "unlockedLocations": return (progress.unlockedLocationIds || []).length;
      case "bestCoinsInRun": return progress.bestCoinsInRun || 0;
      case "bestKillsInRun": return progress.bestKillsInRun || 0;
      case "bestWeaponProgress": return progress.bestWeaponProgress || 0;
      case "totalRuns": return progress.totalRuns || 0;
      default: return 0;
    }
  }

  function computePlayerStats(progress, weaponId, extraModOverride) {
    const s = {
      dmgPct: (progress.damageLevel || 0) * 0.06,
      fireRateBonus: (progress.fireRateLevel || 0) * 0.28,
      fireRatePct: 0,
      critChance: 0.15 + (progress.critLevel || 0) * 0.04,
      critMult: 1.75,
      armorPierce: 0,
      bossDmgPct: 0,
      slowPct: 0,
      maxHp: 1 + (progress.healthLevel || 0),
      startingShield: Math.floor(((progress.shieldLevel || 0) + 1) / 2),
      maxShield: Math.max(3, 3 + Math.floor((progress.shieldLevel || 0) / 2)),
      shieldStrength: 0,
      dmgReduction: 0,
      regenSec: 0,
      magnetRadius: 2.6 + (progress.magnetLevel || 0) * 0.7,
      magnetPct: 0,
      magSize: 28,
      magSizePct: 0,
      reloadSec: 0.72,
      reloadPct: 0,
      modEffPct: 0,
      coinPct: 0,
      killRewardPct: 0,
      boostEffPct: 0,
      streakBonusPct: 0,
      rpBonus: 0,
      bonusDurationPct: 0,
      hazardResist: 0,
      specialAmmo: 0,
    };

    // Apply HOI4 tech tree levels
    for (const node of TECH_NODES) {
      const lvl = (progress.techLevels && progress.techLevels[node.id]) || 0;
      if (lvl <= 0) continue;
      const fx = node.effects || {};
      if (fx.dmgPct) s.dmgPct += fx.dmgPct * lvl;
      if (fx.critChance) s.critChance += fx.critChance * lvl;
      if (fx.critMult) s.critMult += fx.critMult * lvl;
      if (fx.armorPierce) s.armorPierce += fx.armorPierce * lvl;
      if (fx.specialAmmo) s.specialAmmo += fx.specialAmmo * lvl;
      if (fx.fireRatePct) s.fireRatePct += fx.fireRatePct * lvl;
      if (fx.reloadPct) s.reloadPct += fx.reloadPct * lvl;
      if (fx.magSizePct) s.magSizePct += fx.magSizePct * lvl;
      if (fx.modEffPct) s.modEffPct += fx.modEffPct * lvl;
      if (fx.maxHpAdd) s.maxHp += fx.maxHpAdd * lvl;
      if (fx.shieldMaxAdd) s.maxShield += fx.shieldMaxAdd * lvl;
      if (fx.startShieldAdd) s.startingShield += fx.startShieldAdd * lvl;
      if (fx.shieldStrength) s.shieldStrength += fx.shieldStrength * lvl;
      if (fx.dmgReduction) s.dmgReduction += fx.dmgReduction * lvl;
      if (fx.regenSec) s.regenSec = Math.max(10, fx.regenSec - (lvl - 1) * 4);
      if (fx.coinPct) s.coinPct += fx.coinPct * lvl;
      if (fx.killRewardPct) s.killRewardPct += fx.killRewardPct * lvl;
      if (fx.boostEffPct) s.boostEffPct += fx.boostEffPct * lvl;
      if (fx.streakBonusPct) s.streakBonusPct += fx.streakBonusPct * lvl;
      if (fx.rpBonus) s.rpBonus += fx.rpBonus * lvl;
      if (fx.magnetPct) s.magnetPct += fx.magnetPct * lvl;
      if (fx.bonusDurationPct) s.bonusDurationPct += fx.bonusDurationPct * lvl;
      if (fx.hazardResist) s.hazardResist += fx.hazardResist * lvl;
    }

    // Apply equipped weapon mods (boosted by modEffPct, softly capped for balance!)
    const modMult = 1 + s.modEffPct;
    const eq = extraModOverride || getEquippedModsForWeapon(progress, weaponId || 1);
    const visuals = {};
    for (const slot of MOD_SLOTS) {
      const modId = eq[slot.id];
      if (!modId) continue;
      const mod = getModById(modId);
      if (!mod) continue;
      visuals[slot.id] = mod.visual;
      const st = mod.stats || {};
      if (st.dmgPct) s.dmgPct += st.dmgPct * modMult;
      if (st.critChance) s.critChance += st.critChance * modMult;
      if (st.critMult) s.critMult += st.critMult * modMult;
      if (st.armorPierce) s.armorPierce += st.armorPierce * modMult;
      if (st.fireRatePct) s.fireRatePct += st.fireRatePct * modMult;
      if (st.magSizePct) s.magSizePct += st.magSizePct * modMult;
      if (st.reloadPct) s.reloadPct += st.reloadPct * modMult;
      if (st.bossDmgPct) s.bossDmgPct += st.bossDmgPct * modMult;
      if (st.slowPct) s.slowPct += st.slowPct * modMult;
    }

    // Apply Character Class (4.0)
    const clsId = progress.selectedClassId || "assault";
    const cls = CHARACTER_CLASSES[clsId] || CHARACTER_CLASSES.assault;
    const rawLvl = (progress.classLevels && progress.classLevels[clsId]) || progress.classLevel || 1;
    const clsLvl = Math.max(1, Math.min(5, Number(rawLvl) || 1));
    s.dmgPct += (cls.damageMod + (clsLvl - 1) * 0.05) - 1.0;
    s.critChance += cls.critChanceBonus;
    s.maxHp += cls.maxHpBonus + (clsLvl >= 4 ? 1 : 0);
    s.startingShield += cls.startShieldBonus;
    s.maxShield += cls.startShieldBonus;
    s.dmgReduction += cls.dmgReductionBonus;
    s.magnetPct += cls.magnetBonusPct;
    if (cls.id === "medic") {
      const medicRegen = Math.max(10, 22 - clsLvl * 2);
      s.regenSec = s.regenSec > 0 ? Math.min(s.regenSec, medicRegen) : medicRegen;
    } else if (cls.id === "engineer") {
      s.shieldStrength += 0.15 + (clsLvl - 1) * 0.03;
    }
    s.speedMod = cls.speedMod;
    s.classId = cls.id;
    s.classLevel = clsLvl;
    s.abilityName = cls.abilityName;
    s.abilityCd = Math.max(10, cls.abilityCd - (clsLvl - 1) * 2);

    // Apply Armor & Special Item (4.0)
    const armor = ARMORS[progress.selectedArmorId || "light_vest"] || ARMORS.none;
    s.maxHp += armor.defenseBonus;
    s.dmgReduction += armor.damageReduction;

    const specialId = progress.selectedSpecialId || "none";
    if (specialId === "energy_shield") {
      s.startingShield += 1;
      s.maxShield += 1;
    } else if (specialId === "resource_magnet") {
      s.magnetPct += 0.45;
    }

    // Apply Class-Gear Synergies (4.0)
    s.gearCdMult = 1.0;
    s.eventRewardMult = 1.0;
    s.stimBonusHp = 0;
    s.stimCdReduction = 0;
    if (cls.id === "assault" && (progress.selectedSecondaryId === "revolver_44" || progress.selectedTacticalId === "frag_grenade")) {
      s.critMult += 0.15;
      s.gearCdMult = 0.80;
    } else if (cls.id === "medic" && specialId === "recovery_stim") {
      s.stimBonusHp = 1;
      s.stimCdReduction = 4;
    } else if (cls.id === "engineer" && specialId === "energy_shield") {
      s.startingShield += 1;
      s.maxShield += 1;
      s.shieldStrength += 0.15;
    } else if (cls.id === "scout" && specialId === "resource_magnet") {
      s.magnetPct += 0.30;
      s.eventRewardMult = 1.20;
    } else if (cls.id === "heavy" && (armor.id === "heavy_armor" || armor.id === "experimental_rig")) {
      s.maxHp += 1;
      s.dmgReduction += 0.08;
    }

    // Balance caps (no broken infinite scaling!)
    s.maxHp = Math.max(1, s.maxHp);
    s.critChance = Math.min(0.85, s.critChance);
    s.critMult = Math.min(3.25, s.critMult);
    s.armorPierce = Math.min(0.95, s.armorPierce);
    s.dmgReduction = Math.min(0.68, s.dmgReduction);
    s.shieldStrength = Math.min(0.60, s.shieldStrength);
    s.hazardResist = Math.min(0.75, s.hazardResist);
    s.slowPct = Math.min(0.35, s.slowPct);
    s.reloadSec = Math.max(0.28, s.reloadSec * Math.max(0.42, 1 - s.reloadPct));
    s.magSize = Math.min(90, Math.round(s.magSize * (1 + s.magSizePct)));
    s.magnetRadius = Math.min(10.5, s.magnetRadius * (1 + s.magnetPct));
    s.startingShield = Math.min(s.maxShield, s.startingShield);
    s.modVisuals = visuals;
    return s;
  }

  function activeSynergyFor(progress) {
    if (!progress) return null;
    const cid = progress.selectedClassId || "assault";
    if (cid === "medic" && progress.selectedSpecialId === "recovery_stim") {
      return { classId: "medic", title: "Полевая реанимация", description: "Набор восстановления даёт +1 доп. HP и срабатывает на 4с быстрее" };
    }
    if (cid === "engineer" && progress.selectedSpecialId === "energy_shield") {
      return { classId: "engineer", title: "Бастион", description: "Энергощит даёт +1 доп. заряд щита и +15% шанс сохранения заряда" };
    }
    if (cid === "scout" && progress.selectedSpecialId === "resource_magnet") {
      return { classId: "scout", title: "Охотник за лутом", description: "Магнит усилен ещё на +30%, а награды за события выше на 20%" };
    }
    if (cid === "heavy" && (progress.selectedArmorId === "heavy_armor" || progress.selectedArmorId === "experimental_rig")) {
      return { classId: "heavy", title: "Джаггернаут", description: "Тяжёлая броня даёт ещё +1 HP и +8% снижения урона" };
    }
    if (cid === "assault" && (progress.selectedSecondaryId === "revolver_44" || progress.selectedTacticalId === "frag_grenade")) {
      return { classId: "assault", title: "Штурмовой натиск", description: "+15% крит. урон и ускоренная перезарядка снаряжения" };
    }
    return null;
  }

  global.DesertTactics = {
    SCHEMA_VERSION: 4,
    TECH_BRANCHES,
    TECH_NODES,
    MOD_SLOTS,
    WEAPON_MODS,
    SKINS,
    ACHIEVEMENTS,
    ACH_CATEGORIES,
    BOSS_CODEX,
    LOCATION_CONDITIONS,
    CHARACTER_CLASSES,
    SECONDARY_WEAPONS,
    TACTICAL_DEVICES,
    ARMORS,
    SPECIAL_ITEMS,
    RANDOM_EVENTS,
    defaultProgress,
    migrateProgress,
    getTechNode,
    getTechCost,
    getTechState,
    getModById,
    getEquippedModsForWeapon,
    getSkinById,
    countTechLevels,
    getAchievementMetric,
    computePlayerStats,
    activeSynergyFor,
  };
})(window);

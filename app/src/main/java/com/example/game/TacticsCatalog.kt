package com.example.game

import androidx.compose.ui.graphics.Color
import kotlin.math.min
import kotlin.math.roundToInt

enum class TechNodeState {
  UNLOCKED,
  RESEARCHING,
  AVAILABLE,
  FORK_LOCKED,
  LOCKED,
}

data class TechBranch(
  val id: String,
  val title: String,
  val color: Color,
  val col: Int,
)

data class TechEffects(
  val dmgPct: Double = 0.0,
  val critChance: Double = 0.0,
  val critMult: Double = 0.0,
  val armorPierce: Double = 0.0,
  val specialAmmo: Int = 0,
  val fireRatePct: Double = 0.0,
  val reloadPct: Double = 0.0,
  val magSizePct: Double = 0.0,
  val modEffPct: Double = 0.0,
  val maxHpAdd: Int = 0,
  val shieldMaxAdd: Int = 0,
  val startShieldAdd: Int = 0,
  val shieldStrength: Double = 0.0,
  val dmgReduction: Double = 0.0,
  val regenSec: Int = 0,
  val coinPct: Double = 0.0,
  val killRewardPct: Double = 0.0,
  val boostEffPct: Double = 0.0,
  val streakBonusPct: Double = 0.0,
  val rpBonus: Int = 0,
  val magnetPct: Double = 0.0,
  val bonusDurationPct: Double = 0.0,
  val hazardResist: Double = 0.0,
)

data class TechNode(
  val id: String,
  val branch: String,
  val col: Int,
  val row: Int,
  val xOffsetUnits: Float = 0f,
  val title: String,
  val badge: String,
  val maxLevel: Int,
  val costBase: Int,
  val costStep: Int,
  val requires: List<String>,
  val requireAny: Boolean = false,
  val exclusiveGroup: String? = null,
  val effects: TechEffects,
  val desc: String,
) {
  fun costForNextLevel(currentLevel: Int): Int = costBase + costStep * currentLevel
}

data class ModSlotDef(
  val id: String,
  val title: String,
)

data class ModStats(
  val dmgPct: Double = 0.0,
  val critChance: Double = 0.0,
  val critMult: Double = 0.0,
  val armorPierce: Double = 0.0,
  val fireRatePct: Double = 0.0,
  val magSizePct: Double = 0.0,
  val reloadPct: Double = 0.0,
  val bossDmgPct: Double = 0.0,
  val slowPct: Double = 0.0,
)

data class WeaponModDef(
  val id: String,
  val slot: String,
  val title: String,
  val desc: String,
  val coins: Int,
  val rp: Int,
  val visual: String,
  val stats: ModStats,
)

data class SoldierSkinDef(
  val id: String,
  val title: String,
  val uniformColor: Color,
  val helmetColor: Color,
  val visorColor: Color,
  val accentColor: Color,
)

data class AchievementDef(
  val id: String,
  val cat: String,
  val title: String,
  val desc: String,
  val target: Int,
  val metric: String,
  val coins: Int,
  val rp: Int,
  val skinId: String? = null,
)

data class AchievementCategoryDef(
  val id: String,
  val title: String,
)

data class BossCodexEntry(
  val id: String,
  val name: String,
  val badge: String,
  val accent: Color,
  val hpLabel: String,
  val abilities: List<String>,
  val reward: String,
  val tip: String,
)

data class LocationConditionDef(
  val name: String,
  val hazards: List<String>,
  val buff: String,
  val eventTitle: String,
)

data class ComputedPlayerStats(
  val dmgPct: Double,
  val fireRateBonus: Double,
  val fireRatePct: Double,
  val critChance: Double,
  val critMult: Double,
  val armorPierce: Double,
  val bossDmgPct: Double,
  val slowPct: Double,
  val maxHp: Int,
  val startingShield: Int,
  val maxShield: Int,
  val shieldStrength: Double,
  val dmgReduction: Double,
  val regenSec: Int,
  val magnetRadius: Double,
  val magnetPct: Double,
  val magSize: Int,
  val magSizePct: Double,
  val reloadSec: Double,
  val reloadPct: Double,
  val modEffPct: Double,
  val coinPct: Double,
  val killRewardPct: Double,
  val boostEffPct: Double,
  val streakBonusPct: Double,
  val rpBonus: Int,
  val bonusDurationPct: Double,
  val hazardResist: Double,
  val specialAmmo: Int,
  val speedMod: Double = 1.0,
  val gearCdMult: Double = 1.0,
  val eventRewardMult: Double = 1.0,
)

object TacticsCatalog {
  val TECH_BRANCHES: List<TechBranch> = listOf(
    TechBranch("firepower", "Огневая мощь", Color(0xFFF97316), 0),
    TechBranch("weaponry", "Вооружение", Color(0xFFFACC15), 1),
    TechBranch("defense", "Защита", Color(0xFF38BDF8), 2),
    TechBranch("tactics", "Тактика", Color(0xFF4ADE80), 3),
    TechBranch("tech", "Технологии", Color(0xFFA78BFA), 4),
  )

  val TECH_NODES: List<TechNode> = listOf(
    // Branch 1: Огневая мощь (col 0)
    TechNode(
      id = "fp_base",
      branch = "firepower",
      col = 0,
      row = 0,
      title = "Крупный калибр",
      badge = "ОГН",
      maxLevel = 3,
      costBase = 2,
      costStep = 1,
      requires = emptyList(),
      effects = TechEffects(dmgPct = 0.08),
      desc = "+8% базового урона за уровень.",
    ),
    TechNode(
      id = "fp_crit_c",
      branch = "firepower",
      col = 0,
      row = 1,
      title = "Точная наводка",
      badge = "КРИТ",
      maxLevel = 3,
      costBase = 3,
      costStep = 1,
      requires = listOf("fp_base"),
      effects = TechEffects(critChance = 0.04),
      desc = "+4% к шансу критического выстрела за уровень.",
    ),
    TechNode(
      id = "fp_fork_dmg",
      branch = "firepower",
      col = 0,
      row = 2,
      title = "Тяжёлые пули",
      badge = "ВЫБОР",
      maxLevel = 2,
      costBase = 4,
      costStep = 2,
      requires = listOf("fp_crit_c"),
      exclusiveGroup = "fp_fork",
      effects = TechEffects(dmgPct = 0.14, critMult = 0.15),
      desc = "РАЗВИЛКА: +14% урона и +15% крит. урона (блокирует «Шквал огня»).",
    ),
    TechNode(
      id = "fp_ap",
      branch = "firepower",
      col = 0,
      row = 3,
      title = "Бронебойные",
      badge = "БП",
      maxLevel = 3,
      costBase = 4,
      costStep = 2,
      requires = listOf("fp_fork_dmg", "wp_fork_rof"),
      requireAny = true,
      effects = TechEffects(armorPierce = 0.16),
      desc = "+16% пробивания брони (эффективно против Бронированного и боссов).",
    ),
    TechNode(
      id = "fp_spec",
      branch = "firepower",
      col = 0,
      row = 4,
      title = "Спецбоеприпасы",
      badge = "СПЕЦ",
      maxLevel = 2,
      costBase = 6,
      costStep = 3,
      requires = listOf("fp_ap"),
      effects = TechEffects(dmgPct = 0.12, armorPierce = 0.14, specialAmmo = 1),
      desc = "Разрывные БП-патроны: +12% урона, +14% пробития и бонус по элитным врагам.",
    ),

    // Branch 2: Вооружение (col 1)
    TechNode(
      id = "wp_rof",
      branch = "weaponry",
      col = 1,
      row = 0,
      title = "Ускоренный затвор",
      badge = "ТЕМП",
      maxLevel = 3,
      costBase = 2,
      costStep = 1,
      requires = emptyList(),
      effects = TechEffects(fireRatePct = 0.07),
      desc = "+7% скорострельности за уровень.",
    ),
    TechNode(
      id = "wp_reload",
      branch = "weaponry",
      col = 1,
      row = 1,
      title = "Быстрая смена",
      badge = "МАГ",
      maxLevel = 3,
      costBase = 3,
      costStep = 1,
      requires = listOf("wp_rof"),
      effects = TechEffects(reloadPct = 0.12, magSizePct = 0.10),
      desc = "-12% время перезарядки и +10% размер магазина за уровень.",
    ),
    TechNode(
      id = "wp_fork_rof",
      branch = "weaponry",
      col = 1,
      row = 2,
      title = "Шквал огня",
      badge = "ВЫБОР",
      maxLevel = 2,
      costBase = 4,
      costStep = 2,
      requires = listOf("wp_reload"),
      exclusiveGroup = "fp_fork",
      effects = TechEffects(fireRatePct = 0.13, magSizePct = 0.22),
      desc = "РАЗВИЛКА: +13% скорострельности и +22% магазин (блокирует «Тяжёлые пули»).",
    ),
    TechNode(
      id = "wp_mods",
      branch = "weaponry",
      col = 1,
      row = 3,
      title = "Точная сборка",
      badge = "МОДЫ",
      maxLevel = 2,
      costBase = 5,
      costStep = 2,
      requires = listOf("wp_fork_rof", "fp_fork_dmg"),
      requireAny = true,
      effects = TechEffects(modEffPct = 0.22),
      desc = "+22% к эффективности всех установленных модификаций оружия.",
    ),
    TechNode(
      id = "wp_adv",
      branch = "weaponry",
      col = 1,
      row = 4,
      title = "Оружейная элита",
      badge = "ЭЛИТ",
      maxLevel = 2,
      costBase = 6,
      costStep = 3,
      requires = listOf("wp_mods"),
      effects = TechEffects(fireRatePct = 0.10, critMult = 0.20, reloadPct = 0.10),
      desc = "+10% скорострельности, +20% крит. урона и -10% перезарядки.",
    ),

    // Branch 3: Защита (col 2) — split fork on row 2 uses xOffsetUnits -0.48 / +0.48
    TechNode(
      id = "df_hp",
      branch = "defense",
      col = 2,
      row = 0,
      title = "Кевларовый слой",
      badge = "HP",
      maxLevel = 3,
      costBase = 2,
      costStep = 1,
      requires = emptyList(),
      effects = TechEffects(maxHpAdd = 1),
      desc = "+1 к максимальному здоровью бойца за уровень.",
    ),
    TechNode(
      id = "df_shield",
      branch = "defense",
      col = 2,
      row = 1,
      title = "Усиленный барьер",
      badge = "ЩИТ",
      maxLevel = 3,
      costBase = 3,
      costStep = 1,
      requires = listOf("df_hp"),
      effects = TechEffects(shieldMaxAdd = 1),
      desc = "+1 к максимальной прочности щита за уровень.",
    ),
    TechNode(
      id = "df_fork_armor",
      branch = "defense",
      col = 2,
      row = 2,
      xOffsetUnits = -0.48f,
      title = "Тяжёлая броня",
      badge = "ВЫБОР",
      maxLevel = 2,
      costBase = 4,
      costStep = 2,
      requires = listOf("df_shield"),
      exclusiveGroup = "df_fork",
      effects = TechEffects(dmgReduction = 0.20, startShieldAdd = 1),
      desc = "РАЗВИЛКА: шанс блока удара +20% и +1 стартовый щит (блокирует «Медкомплекс»).",
    ),
    TechNode(
      id = "df_fork_regen",
      branch = "defense",
      col = 2,
      row = 2,
      xOffsetUnits = 0.48f,
      title = "Медкомплекс",
      badge = "ВЫБОР",
      maxLevel = 2,
      costBase = 4,
      costStep = 2,
      requires = listOf("df_shield"),
      exclusiveGroup = "df_fork",
      effects = TechEffects(regenSec = 18, maxHpAdd = 1),
      desc = "РАЗВИЛКА: восстановление 1 HP раз в 18/14 сек и +1 макс HP (блокирует «Тяжёлую броню»).",
    ),
    TechNode(
      id = "df_bastion",
      branch = "defense",
      col = 2,
      row = 3,
      title = "Экзоскелет",
      badge = "ЭКЗО",
      maxLevel = 2,
      costBase = 5,
      costStep = 2,
      requires = listOf("df_fork_armor", "df_fork_regen"),
      requireAny = true,
      effects = TechEffects(maxHpAdd = 1, dmgReduction = 0.12),
      desc = "+1 HP и дополнительная защита от прорыва зомби.",
    ),

    // Branch 4: Тактика (col 3)
    TechNode(
      id = "tc_coins",
      branch = "tactics",
      col = 3,
      row = 0,
      title = "Трофеи",
      badge = "ЛУТ",
      maxLevel = 3,
      costBase = 2,
      costStep = 1,
      requires = emptyList(),
      effects = TechEffects(coinPct = 0.15),
      desc = "+15% к получаемым монетам за уровень.",
    ),
    TechNode(
      id = "tc_kill",
      branch = "tactics",
      col = 3,
      row = 1,
      title = "Охота за головами",
      badge = "ОХОТ",
      maxLevel = 3,
      costBase = 3,
      costStep = 1,
      requires = listOf("tc_coins"),
      effects = TechEffects(killRewardPct = 0.12),
      desc = "+12% к награде за убийства и боссов за уровень.",
    ),
    TechNode(
      id = "tc_boost",
      branch = "tactics",
      col = 3,
      row = 2,
      title = "Усиление бустов",
      badge = "БУСТ",
      maxLevel = 2,
      costBase = 4,
      costStep = 2,
      requires = listOf("tc_kill"),
      effects = TechEffects(boostEffPct = 0.25),
      desc = "+25% к эффективности подбираемых бонусов и ящиков.",
    ),
    TechNode(
      id = "tc_streak",
      branch = "tactics",
      col = 3,
      row = 3,
      title = "Боевой кураж",
      badge = "СЕРИЯ",
      maxLevel = 3,
      costBase = 4,
      costStep = 2,
      requires = listOf("tc_boost"),
      effects = TechEffects(streakBonusPct = 0.06),
      desc = "Серия убийств даёт до +6% бонусного урона и монет за каждые 5 фрагов.",
    ),
    TechNode(
      id = "tc_cmd",
      branch = "tactics",
      col = 3,
      row = 4,
      title = "Штабной план",
      badge = "ШТАБ",
      maxLevel = 2,
      costBase = 6,
      costStep = 2,
      requires = listOf("tc_streak"),
      effects = TechEffects(coinPct = 0.20, rpBonus = 1),
      desc = "+20% монет и +1 дополнительное очко исследований за каждого босса.",
    ),

    // Branch 5: Технологии (col 4)
    TechNode(
      id = "th_mag",
      branch = "tech",
      col = 4,
      row = 0,
      title = "Неодимовый магнит",
      badge = "МАГН",
      maxLevel = 3,
      costBase = 2,
      costStep = 1,
      requires = emptyList(),
      effects = TechEffects(magnetPct = 0.22),
      desc = "+22% радиуса магнита за уровень.",
    ),
    TechNode(
      id = "th_dur",
      branch = "tech",
      col = 4,
      row = 1,
      title = "Конденсаторы",
      badge = "ТАЙМ",
      maxLevel = 3,
      costBase = 3,
      costStep = 1,
      requires = listOf("th_mag"),
      effects = TechEffects(bonusDurationPct = 0.20),
      desc = "+20% к длительности множителей и погодных баффов.",
    ),
    TechNode(
      id = "th_shield_eco",
      branch = "tech",
      col = 4,
      row = 2,
      title = "Энергощит v2",
      badge = "ЭНЕРГ",
      maxLevel = 2,
      costBase = 4,
      costStep = 2,
      requires = listOf("th_dur"),
      effects = TechEffects(startShieldAdd = 1, shieldStrength = 0.25),
      desc = "+1 стартовый щит и 25% шанс не потерять заряд щита при ударе.",
    ),
    TechNode(
      id = "th_surv",
      branch = "tech",
      col = 4,
      row = 3,
      title = "Адаптация среды",
      badge = "СРЕДА",
      maxLevel = 2,
      costBase = 5,
      costStep = 2,
      requires = listOf("th_shield_eco"),
      effects = TechEffects(hazardResist = 0.35),
      desc = "-35% к негативным эффектам локаций (песчаная буря, лёд, токсины, перегрев).",
    ),
    TechNode(
      id = "th_apex",
      branch = "tech",
      col = 4,
      row = 4,
      title = "Ядро выживания",
      badge = "ЯДРО",
      maxLevel = 1,
      costBase = 8,
      costStep = 0,
      requires = listOf("th_surv"),
      effects = TechEffects(dmgPct = 0.15, fireRatePct = 0.10, maxHpAdd = 2, armorPierce = 0.20),
      desc = "Финальная технология: +15% урон, +10% темп, +2 HP и +20% пробитие брони.",
    ),
  )

  val MOD_SLOTS: List<ModSlotDef> = listOf(
    ModSlotDef("scope", "Прицел"),
    ModSlotDef("barrel", "Ствол"),
    ModSlotDef("mag", "Магазин"),
    ModSlotDef("mechanism", "Механизм"),
    ModSlotDef("special", "Спецмодуль"),
  )

  val WEAPON_MODS: List<WeaponModDef> = listOf(
    // Scope
    WeaponModDef("scope_red", "scope", "Коллиматор", "+6% крит. шанс", 90, 0, "reddot", ModStats(critChance = 0.06)),
    WeaponModDef("scope_acog", "scope", "Тактический 4×", "+10% крит. шанс, +18% крит. урон", 220, 2, "acog", ModStats(critChance = 0.10, critMult = 0.18)),
    WeaponModDef("scope_thermal", "scope", "Тепловизор", "+14% крит. шанс, +28% крит. урон", 420, 4, "thermal", ModStats(critChance = 0.14, critMult = 0.28)),
    // Barrel
    WeaponModDef("barrel_comp", "barrel", "Компенсатор", "+10% урон", 110, 0, "comp", ModStats(dmgPct = 0.10)),
    WeaponModDef("barrel_heavy", "barrel", "Усиленный ствол", "+16% урон, +18% пробитие брони", 260, 2, "heavy", ModStats(dmgPct = 0.16, armorPierce = 0.18)),
    WeaponModDef("barrel_ap", "barrel", "БП-рельса", "+22% урон, +36% пробитие брони", 480, 4, "ap_rail", ModStats(dmgPct = 0.22, armorPierce = 0.36)),
    // Magazine
    WeaponModDef("mag_ext", "mag", "Увелич. магазин", "+28% патронов, -8% перезарядка", 85, 0, "ext", ModStats(magSizePct = 0.28, reloadPct = 0.08)),
    WeaponModDef("mag_drum", "mag", "Барабанный диск", "+55% патронов", 210, 2, "drum", ModStats(magSizePct = 0.55)),
    WeaponModDef("mag_apcell", "mag", "БП-кассета", "+45% патронов, +14% пробитие брони", 400, 3, "energy", ModStats(magSizePct = 0.45, armorPierce = 0.14)),
    // Mechanism
    WeaponModDef("mech_spring", "mechanism", "Лёгкий спуск", "+9% скорострельность", 100, 0, "damper", ModStats(fireRatePct = 0.09)),
    WeaponModDef("mech_gas", "mechanism", "Газ-поршень", "+16% скорострельность, -12% перез.", 250, 2, "goldbolt", ModStats(fireRatePct = 0.16, reloadPct = 0.12)),
    WeaponModDef("mech_over", "mechanism", "Оверклок", "+24% скорострельность, -18% перез.", 460, 4, "over", ModStats(fireRatePct = 0.24, reloadPct = 0.18)),
    // Special
    WeaponModDef("spec_incen", "special", "Зажигательный", "+12% урон по боссам", 160, 2, "fire", ModStats(bossDmgPct = 0.12, dmgPct = 0.05)),
    WeaponModDef("spec_cryo", "special", "Крио-ядро", "Замедляет врагов на 15%, +10% пробитие", 320, 3, "cryo", ModStats(slowPct = 0.15, armorPierce = 0.10)),
    WeaponModDef("spec_plasma", "special", "Плазма-узел", "+15% урон, +24% пробитие, +15% крит", 560, 5, "plasma", ModStats(dmgPct = 0.15, armorPierce = 0.24, critMult = 0.15)),
  )

  val SKINS: List<SoldierSkinDef> = listOf(
    SoldierSkinDef("default", "Стандартный олива", Color(0xFF566B46), Color(0xFF46593A), Color(0xFFF4A938), Color(0xFF4ADE80)),
    SoldierSkinDef("desert_gold", "Пустынный шакал", Color(0xFFC29B61), Color(0xFFA6824B), Color(0xFFFACC15), Color(0xFFFACC15)),
    SoldierSkinDef("arctic_wolf", "Арктический волк", Color(0xFFBCD4E6), Color(0xFFE2EEF7), Color(0xFF38BDF8), Color(0xFF38BDF8)),
    SoldierSkinDef("toxic_neon", "Био-спецназ", Color(0xFF2F4533), Color(0xFF3B593F), Color(0xFFA3E635), Color(0xFFA3E635)),
    SoldierSkinDef("crimson_war", "Штурмовой алый", Color(0xFF5E2329), Color(0xFF752C33), Color(0xFFFF6B35), Color(0xFFEF4444)),
  )

  val ACHIEVEMENTS: List<AchievementDef> = listOf(
    AchievementDef("k_1", "kills", "Первое убийство", "Уничтожьте 1 зомби", 1, "totalKills", 40, 1),
    AchievementDef("k_100", "kills", "Чистильщик", "Уничтожьте 100 зомби", 100, "totalKills", 150, 3),
    AchievementDef("k_1000", "kills", "Легенда пустоши", "Уничтожьте 1 000 зомби", 1000, "totalKills", 600, 8, "crimson_war"),
    AchievementDef("b_arm", "bosses", "Взломщик брони", "Победите 1 Бронированного", 1, "armoredKills", 140, 3),
    AchievementDef("b_king", "bosses", "Убийца Короля", "Победите Короля заражённых", 1, "kingKills", 350, 6, "desert_gold"),
    AchievementDef("b_10", "bosses", "Охотник на боссов", "Победите 10 боссов любого типа", 10, "bossKills", 700, 10),
    AchievementDef("w_5", "weapons", "Полевой арсенал", "Откройте 5 видов оружия", 5, "unlockedWeapons", 100, 2),
    AchievementDef("w_10", "weapons", "Оружейный магнат", "Откройте 10 видов оружия", 10, "unlockedWeapons", 280, 4),
    AchievementDef("w_mod3", "weapons", "Инженер", "Установите 3 модификации", 3, "unlockedMods", 180, 3),
    AchievementDef("t_3", "tech", "Первые исследования", "Изучите 3 уровня технологий", 3, "techLevelsTotal", 120, 2),
    AchievementDef("t_10", "tech", "Главный конструктор", "Изучите 10 уровней технологий", 10, "techLevelsTotal", 350, 6, "arctic_wolf"),
    AchievementDef("t_20", "tech", "Тактическая эволюция", "Изучите 20 уровней технологий", 20, "techLevelsTotal", 800, 12),
    AchievementDef("l_3", "locations", "Разведчик", "Откройте 3 локации", 3, "unlockedLocations", 180, 3),
    AchievementDef("l_6", "locations", "Покоритель мира", "Откройте все 6 локаций", 6, "unlockedLocations", 650, 9, "toxic_neon"),
    AchievementDef("r_c250", "records", "Золотая лихорадка", "Соберите 250 монет за один забег", 250, "bestCoinsInRun", 200, 3),
    AchievementDef("r_k50", "records", "Марафонец", "Убейте 50 зомби за один забег", 50, "bestKillsInRun", 220, 3),
    AchievementDef("r_p10k", "records", "Тяжёлая артиллерия", "Достигните 10 000 прогресса оружия", 10000, "bestWeaponProgress", 400, 5),
    AchievementDef("r_run5", "records", "Ветеран вылазок", "Проведите 5 забегов", 5, "totalRuns", 100, 2),
  )

  val ACH_CATEGORIES: List<AchievementCategoryDef> = listOf(
    AchievementCategoryDef("all", "Все"),
    AchievementCategoryDef("kills", "Убийства"),
    AchievementCategoryDef("bosses", "Боссы"),
    AchievementCategoryDef("weapons", "Оружие"),
    AchievementCategoryDef("tech", "Технологии"),
    AchievementCategoryDef("locations", "Локации"),
    AchievementCategoryDef("records", "Рекорды"),
  )

  val BOSS_CODEX: List<BossCodexEntry> = listOf(
    BossCodexEntry(
      id = "king",
      name = "Король заражённых",
      badge = "ГЛАВНЫЙ БОСС",
      accent = Color(0xFFEF4444),
      hpLabel = "Очень высокий HP • 3 фазы боя",
      abilities = listOf(
        "Фаза I (100–66%): Призыв 2 миньонов на соседние полосы",
        "Фаза II (66–33%): Ярость — рост скорости на +25% и аура",
        "Фаза III (<33%): Ударная волна по дороге + рывок",
      ),
      reward = "Монеты (65+) и +4 ОИ",
      tip = "Используйте бронебойные патроны, щиты и взрывные бочки по центру.",
    ),
    BossCodexEntry(
      id = "armored",
      name = "Бронированный",
      badge = "ТЯЖЁЛЫЙ БОСС",
      accent = Color(0xFF38BDF8),
      hpLabel = "Снижение входящего урона на 55%",
      abilities = listOf(
        "Отдельная синяя шкала брони поверх HP",
        "Медленное тяжёлое продвижение с ростовым щитом",
        "При разрушении брони получает полный урон + стан",
      ),
      reward = "Монеты (45+) и +2 ОИ",
      tip = "Пробитие брони из ветки «Огневая мощь» и модуль «БП-рельса» быстро ломают щит.",
    ),
  )

  val LOCATION_CONDITIONS: Map<String, LocationConditionDef> = mapOf(
    "desert" to LocationConditionDef(
      name = "Пустыня",
      hazards = listOf("Песчаная буря (ухудшение видимости)", "Перегрев (снижает скорострельность на 15%)"),
      buff = "Порыв ветра: +20% скорость манёвра",
      eventTitle = "ПЕСЧАНАЯ БУРЯ",
    ),
    "abandoned_city" to LocationConditionDef(
      name = "Заброшенный город",
      hazards = listOf("Завалы и разрушенные участки на полосах", "Ограниченная видимость"),
      buff = "Схрон: +35% боеприпасы и быстрая перезарядка",
      eventTitle = "ПЫЛЬ ЗАВАЛОВ",
    ),
    "military_base" to LocationConditionDef(
      name = "Военная база",
      hazards = listOf("Сильные отряды и усиленные Бронированные"),
      buff = "Снабжение базы: +10% пробития брони и +1 щит",
      eventTitle = "ТРЕВОГА БАЗЫ",
    ),
    "infected_forest" to LocationConditionDef(
      name = "Заражённый лес",
      hazards = listOf("Густой токсичный туман", "Плохая видимость"),
      buff = "Аномалия: усиленный магнит (+40%)",
      eventTitle = "ГУСТОЙ ТУМАН",
    ),
    "frozen_zone" to LocationConditionDef(
      name = "Замёрзшая зона",
      hazards = listOf("Ледяные участки (скользкое управление)", "Замедление бойца"),
      buff = "Ледяная корка: временная защита от урона",
      eventTitle = "ГОЛОЛЁД",
    ),
    "industrial_zone" to LocationConditionDef(
      name = "Промышленная зона",
      hazards = listOf("Токсичные зоны на дороге (замедляют и бьют по щиту)", "Выброс смога"),
      buff = "Перегрузка реактора: +25% к урону",
      eventTitle = "ТОКСИЧНЫЙ ВЫБРОС",
    ),
  )

  fun branchById(id: String): TechBranch =
    TECH_BRANCHES.firstOrNull { it.id == id } ?: TECH_BRANCHES.first()

  fun techNodeById(id: String): TechNode? =
    TECH_NODES.firstOrNull { it.id == id }

  fun modById(id: String): WeaponModDef? =
    WEAPON_MODS.firstOrNull { it.id == id }

  fun skinById(id: String): SoldierSkinDef =
    SKINS.firstOrNull { it.id == id } ?: SKINS.first()

  fun countTechLevels(progress: PlayerProgressSnapshot): Int =
    progress.techLevels.values.sum()

  fun getTechState(node: TechNode, progress: PlayerProgressSnapshot): TechNodeState {
    val lvl = progress.techLevels[node.id] ?: 0
    if (lvl >= node.maxLevel) return TechNodeState.UNLOCKED
    val group = node.exclusiveGroup
    if (group != null) {
      val chosen = progress.forkChoices[group]
      if (chosen != null && chosen != node.id) return TechNodeState.FORK_LOCKED
    }
    if (node.requires.isNotEmpty()) {
      val met = if (node.requireAny) {
        node.requires.any { (progress.techLevels[it] ?: 0) >= 1 }
      } else {
        node.requires.all { (progress.techLevels[it] ?: 0) >= 1 }
      }
      if (!met) return TechNodeState.LOCKED
    }
    return if (lvl > 0) TechNodeState.RESEARCHING else TechNodeState.AVAILABLE
  }

  fun getAchievementMetric(metric: String, progress: PlayerProgressSnapshot): Int = when (metric) {
    "totalKills" -> progress.totalKills
    "bossKills" -> progress.bossKills
    "kingKills" -> progress.kingKills
    "armoredKills" -> progress.armoredKills
    "unlockedWeapons" -> progress.unlockedWeaponIds.size
    "unlockedMods" -> progress.unlockedModIds.size
    "techLevelsTotal" -> countTechLevels(progress)
    "unlockedLocations" -> progress.unlockedLocationIds.size
    "bestCoinsInRun" -> progress.bestCoinsInRun
    "bestKillsInRun" -> progress.bestKillsInRun
    "bestWeaponProgress" -> progress.bestWeaponProgress
    "totalRuns" -> progress.totalRuns
    else -> 0
  }

  fun computePlayerStats(
    progress: PlayerProgressSnapshot,
    weaponId: Int,
    extraModOverride: Map<String, String>? = null,
  ): ComputedPlayerStats {
    var dmgPct = progress.damageLevel * 0.06
    val fireRateBonus = progress.fireRateLevel * 0.28
    var fireRatePct = 0.0
    var critChance = 0.15 + progress.critLevel * 0.04
    var critMult = 1.75
    var armorPierce = 0.0
    var bossDmgPct = 0.0
    var slowPct = 0.0
    var maxHp = 1 + progress.healthLevel
    var startingShield = (progress.shieldLevel + 1) / 2
    var maxShield = maxOf(3, 3 + progress.shieldLevel / 2)
    var shieldStrength = 0.0
    var dmgReduction = 0.0
    var regenSec = 0
    var magnetRadius = 2.6 + progress.magnetLevel * 0.7
    var magnetPct = 0.0
    var magSize = 28
    var magSizePct = 0.0
    var reloadSec = 0.72
    var reloadPct = 0.0
    var modEffPct = 0.0
    var coinPct = 0.0
    var killRewardPct = 0.0
    var boostEffPct = 0.0
    var streakBonusPct = 0.0
    var rpBonus = 0
    var bonusDurationPct = 0.0
    var hazardResist = 0.0
    var specialAmmo = 0

    for (node in TECH_NODES) {
      val lvl = progress.techLevels[node.id] ?: 0
      if (lvl <= 0) continue
      val fx = node.effects
      dmgPct += fx.dmgPct * lvl
      critChance += fx.critChance * lvl
      critMult += fx.critMult * lvl
      armorPierce += fx.armorPierce * lvl
      specialAmmo += fx.specialAmmo * lvl
      fireRatePct += fx.fireRatePct * lvl
      reloadPct += fx.reloadPct * lvl
      magSizePct += fx.magSizePct * lvl
      modEffPct += fx.modEffPct * lvl
      maxHp += fx.maxHpAdd * lvl
      maxShield += fx.shieldMaxAdd * lvl
      startingShield += fx.startShieldAdd * lvl
      shieldStrength += fx.shieldStrength * lvl
      dmgReduction += fx.dmgReduction * lvl
      if (fx.regenSec > 0) regenSec = maxOf(10, fx.regenSec - (lvl - 1) * 4)
      coinPct += fx.coinPct * lvl
      killRewardPct += fx.killRewardPct * lvl
      boostEffPct += fx.boostEffPct * lvl
      streakBonusPct += fx.streakBonusPct * lvl
      rpBonus += fx.rpBonus * lvl
      magnetPct += fx.magnetPct * lvl
      bonusDurationPct += fx.bonusDurationPct * lvl
      hazardResist += fx.hazardResist * lvl
    }

    val modMult = 1.0 + modEffPct
    val eq = extraModOverride ?: progress.equippedModsByWeapon[weaponId].orEmpty()
    for (slot in MOD_SLOTS) {
      val modId = eq[slot.id] ?: continue
      val mod = modById(modId) ?: continue
      val st = mod.stats
      dmgPct += st.dmgPct * modMult
      critChance += st.critChance * modMult
      critMult += st.critMult * modMult
      armorPierce += st.armorPierce * modMult
      fireRatePct += st.fireRatePct * modMult
      magSizePct += st.magSizePct * modMult
      reloadPct += st.reloadPct * modMult
      bossDmgPct += st.bossDmgPct * modMult
      slowPct += st.slowPct * modMult
    }

    // Apply Character Class (4.0)
    val cls = CombatOperationsCatalog.classById(progress.selectedClassId)
    val clsLvl = progress.classLevelOf(cls.id)
    dmgPct += (cls.effectiveDamageMod(clsLvl) - 1.0)
    critChance += cls.critChanceBonus
    maxHp += cls.effectiveMaxHpBonus(clsLvl)
    startingShield += cls.startShieldBonus
    maxShield += cls.startShieldBonus
    dmgReduction += cls.dmgReductionBonus
    magnetPct += cls.magnetBonusPct
    if (cls.id == "medic") {
      val medicRegen = maxOf(10, 22 - clsLvl * 2)
      regenSec = if (regenSec > 0) minOf(regenSec, medicRegen) else medicRegen
    } else if (cls.id == "engineer") {
      shieldStrength += 0.15 + (clsLvl - 1) * 0.03
    }
    val speedMod = cls.speedMod

    // Apply Armor & Special Item (4.0)
    val armor = CombatOperationsCatalog.armorById(progress.selectedArmorId)
    maxHp += armor.defenseBonus
    dmgReduction += armor.damageReduction

    val special = CombatOperationsCatalog.specialItemById(progress.selectedSpecialId)
    if (special.id == "energy_shield") {
      startingShield += 1
      maxShield += 1
    } else if (special.id == "resource_magnet") {
      magnetPct += 0.45
    }

    // Apply Class-Gear Synergies (4.0)
    var gearCdMult = 1.0
    var eventRewardMult = 1.0
    when {
      cls.id == "assault" && (progress.selectedSecondaryId == "revolver_44" || progress.selectedTacticalId == "frag_grenade") -> {
        critMult += 0.15
        gearCdMult = 0.80
      }
      cls.id == "engineer" && special.id == "energy_shield" -> {
        startingShield += 1
        maxShield += 1
        shieldStrength += 0.15
      }
      cls.id == "scout" && special.id == "resource_magnet" -> {
        magnetPct += 0.30
        eventRewardMult = 1.20
      }
      cls.id == "heavy" && (armor.id == "heavy_armor" || armor.id == "experimental_rig") -> {
        maxHp += 1
        dmgReduction += 0.08
      }
    }

    maxHp = maxOf(1, maxHp)
    critChance = min(0.85, critChance)
    critMult = min(3.25, critMult)
    armorPierce = min(0.95, armorPierce)
    dmgReduction = min(0.68, dmgReduction)
    shieldStrength = min(0.60, shieldStrength)
    hazardResist = min(0.75, hazardResist)
    slowPct = min(0.35, slowPct)
    reloadSec = maxOf(0.28, reloadSec * maxOf(0.42, 1.0 - reloadPct))
    magSize = min(90, (magSize * (1.0 + magSizePct)).roundToInt())
    magnetRadius = min(10.5, magnetRadius * (1.0 + magnetPct))
    startingShield = min(maxShield, startingShield)

    return ComputedPlayerStats(
      dmgPct = dmgPct,
      fireRateBonus = fireRateBonus,
      fireRatePct = fireRatePct,
      critChance = critChance,
      critMult = critMult,
      armorPierce = armorPierce,
      bossDmgPct = bossDmgPct,
      slowPct = slowPct,
      maxHp = maxHp,
      startingShield = startingShield,
      maxShield = maxShield,
      shieldStrength = shieldStrength,
      dmgReduction = dmgReduction,
      regenSec = regenSec,
      magnetRadius = magnetRadius,
      magnetPct = magnetPct,
      magSize = magSize,
      magSizePct = magSizePct,
      reloadSec = reloadSec,
      reloadPct = reloadPct,
      modEffPct = modEffPct,
      coinPct = coinPct,
      killRewardPct = killRewardPct,
      boostEffPct = boostEffPct,
      streakBonusPct = streakBonusPct,
      rpBonus = rpBonus,
      bonusDurationPct = bonusDurationPct,
      hazardResist = hazardResist,
      specialAmmo = specialAmmo,
      speedMod = speedMod,
      gearCdMult = gearCdMult,
      eventRewardMult = eventRewardMult,
    )
  }
}

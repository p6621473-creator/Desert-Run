package com.example.game

import androidx.compose.ui.graphics.Color
import kotlin.math.pow
import kotlin.math.roundToInt

enum class MenuDestination {
  MAIN,
  PLAYING,
  MODE_SELECT,
  CAMPAIGN_CHAPTERS,
  ENDLESS_LOBBY,
  CAMPAIGN_RESULTS,
  ENDLESS_RESULTS,
  UPGRADES,
  WEAPONS,
  LOCATIONS,
  BOSSES,
  TECH,
  MODS,
  ACHIEVEMENTS,
  PROFILE,
  RANKS,
  SETTINGS,
  CLASSES,
  GEAR,
}

enum class UpgradeType(
  val key: String,
  val title: String,
  val description: String,
  val maxLevel: Int,
  val baseCost: Int,
  val costGrowth: Double,
  val accent: Color,
) {
  DAMAGE(
    key = "damage",
    title = "Урон оружия",
    description = "+6% к урону каждого выстрела",
    maxLevel = 20,
    baseCost = 40,
    costGrowth = 1.38,
    accent = Color(0xFFF5A623),
  ),
  FIRE_RATE(
    key = "fireRate",
    title = "Скорость стрельбы",
    description = "Уменьшает паузу между выстрелами",
    maxLevel = 15,
    baseCost = 45,
    costGrowth = 1.42,
    accent = Color(0xFF38BDF8),
  ),
  HEALTH(
    key = "health",
    title = "Здоровье",
    description = "+1 единица здоровья бойца",
    maxLevel = 10,
    baseCost = 60,
    costGrowth = 1.5,
    accent = Color(0xFFEF4444),
  ),
  SHIELD(
    key = "shield",
    title = "Щит",
    description = "Увеличивает стартовый и макс. щит",
    maxLevel = 10,
    baseCost = 55,
    costGrowth = 1.48,
    accent = Color(0xFF0EA5E9),
  ),
  MAGNET(
    key = "magnet",
    title = "Магнит",
    description = "Расширяет радиус подбора монет и ворот",
    maxLevel = 10,
    baseCost = 35,
    costGrowth = 1.42,
    accent = Color(0xFFA855F7),
  ),
  CRIT(
    key = "crit",
    title = "Критический урон",
    description = "+4% к шансу критического выстрела",
    maxLevel = 10,
    baseCost = 50,
    costGrowth = 1.46,
    accent = Color(0xFFFACC15),
  );

  fun costForNextLevel(currentLevel: Int): Int {
    if (currentLevel >= maxLevel) return 0
    val raw = baseCost * costGrowth.pow(currentLevel.toDouble())
    return ((raw / 5.0).roundToInt() * 5).coerceAtLeast(baseCost)
  }

  fun statLabel(level: Int): String = when (this) {
    DAMAGE -> "+${level * 6}%"
    FIRE_RATE -> "+${((level * 0.28) * 10).roundToInt() / 10.0} в/с"
    HEALTH -> "${1 + level} HP"
    SHIELD -> "${(level + 1) / 2} старт / ${maxOf(3, 3 + level / 2)} макс"
    MAGNET -> "${((2.6 + level * 0.7) * 10).roundToInt() / 10.0} м"
    CRIT -> "${15 + level * 4}%"
  }
}

data class MilitaryRank(
  val id: Int,
  val title: String,
  val requiredKills: Int,
  val badgeColor: Color,
)

data class GameLocation(
  val id: String,
  val title: String,
  val subtitle: String,
  val requiredKills: Int,
  val accentColor: Color,
  val surfaceColor: Color,
  val badge: String,
)

data class WeaponCatalogItem(
  val id: Int,
  val name: String,
  val unlockHp: Int,
  val baseDamage: Int,
  val accentColor: Color,
)

object GameCatalog {
  val RANKS: List<MilitaryRank> = listOf(
    MilitaryRank(0, "Новобранец", 0, Color(0xFF94A3B8)),
    MilitaryRank(1, "Рядовой", 50, Color(0xFF78909C)),
    MilitaryRank(2, "Ефрейтор", 150, Color(0xFF4ADE80)),
    MilitaryRank(3, "Сержант", 400, Color(0xFF22C55E)),
    MilitaryRank(4, "Старший сержант", 800, Color(0xFF38BDF8)),
    MilitaryRank(5, "Лейтенант", 1500, Color(0xFF60A5FA)),
    MilitaryRank(6, "Капитан", 3000, Color(0xFFA78BFA)),
    MilitaryRank(7, "Майор", 5000, Color(0xFFF59E0B)),
    MilitaryRank(8, "Полковник", 10000, Color(0xFFFB923C)),
    MilitaryRank(9, "Генерал", 25000, Color(0xFFFACC15)),
  )

  val LOCATIONS: List<GameLocation> = listOf(
    GameLocation(
      id = "desert",
      title = "Пустыня",
      subtitle = "Кактусы, военные грузовики, руины и пыльная буря",
      requiredKills = 0,
      accentColor = Color(0xFFF5A623),
      surfaceColor = Color(0xFF3A2A16),
      badge = "ПУСТЫНЯ",
    ),
    GameLocation(
      id = "abandoned_city",
      title = "Заброшенный город",
      subtitle = "Разрушенные магазины, фонари, завалы и такси",
      requiredKills = 75,
      accentColor = Color(0xFF94A3B8),
      surfaceColor = Color(0xFF262B31),
      badge = "ГОРОД",
    ),
    GameLocation(
      id = "military_base",
      title = "Военная база",
      subtitle = "Ангары, блокпосты, контейнеры и радары",
      requiredKills = 250,
      accentColor = Color(0xFF84CC16),
      surfaceColor = Color(0xFF232C1E),
      badge = "БАЗА",
    ),
    GameLocation(
      id = "infected_forest",
      title = "Заражённый лес",
      subtitle = "Высокие деревья, токсичный туман и мутанты",
      requiredKills = 600,
      accentColor = Color(0xFFA3E635),
      surfaceColor = Color(0xFF1A2D1E),
      badge = "ЛЕС",
    ),
    GameLocation(
      id = "frozen_zone",
      title = "Замёрзшая зона",
      subtitle = "Снег, ледяные шпили и обледенелые противники",
      requiredKills = 1200,
      accentColor = Color(0xFF38BDF8),
      surfaceColor = Color(0xFF162C3D),
      badge = "СЕВЕР",
    ),
    GameLocation(
      id = "industrial_zone",
      title = "Промышленная зона",
      subtitle = "Заводы, дымовые трубы, цистерны и краны",
      requiredKills = 2500,
      accentColor = Color(0xFFF97316),
      surfaceColor = Color(0xFF302018),
      badge = "ПРОМЗОНА",
    ),
  )

  val WEAPONS: List<WeaponCatalogItem> = listOf(
    WeaponCatalogItem(1, "Ranger-9", 0, 29, Color(0xFF8B7355)),
    WeaponCatalogItem(2, "Viper-12", 100, 44, Color(0xFF38BDF8)),
    WeaponCatalogItem(3, "Falcon AR", 250, 62, Color(0xFF22D3EE)),
    WeaponCatalogItem(4, "Cobra-21", 500, 83, Color(0xFF4ADE80)),
    WeaponCatalogItem(5, "Thunder-5", 900, 109, Color(0xFFFACC15)),
    WeaponCatalogItem(6, "Phantom-47", 1500, 140, Color(0xFFF59E0B)),
    WeaponCatalogItem(7, "Scorpion-X", 2500, 178, Color(0xFFFB923C)),
    WeaponCatalogItem(8, "Wolfstrike", 4000, 224, Color(0xFF60A5FA)),
    WeaponCatalogItem(9, "Titan-762", 6000, 276, Color(0xFF818CF8)),
    WeaponCatalogItem(10, "Reaper-9", 8500, 339, Color(0xFFF43F5E)),
    WeaponCatalogItem(11, "Havoc AR", 12000, 414, Color(0xFFEF4444)),
    WeaponCatalogItem(12, "Blackout", 16000, 500, Color(0xFF94A3B8)),
    WeaponCatalogItem(13, "Predator-50", 21000, 598, Color(0xFF10B981)),
    WeaponCatalogItem(14, "Ironstorm", 27000, 713, Color(0xFF06B6D4)),
    WeaponCatalogItem(15, "Deathbringer", 34000, 845, Color(0xFFA855F7)),
    WeaponCatalogItem(16, "Stormbreaker", 42000, 995, Color(0xFF3B82F6)),
    WeaponCatalogItem(17, "Hellfire", 51000, 1162, Color(0xFFFF6B35)),
    WeaponCatalogItem(18, "Annihilator", 61000, 1346, Color(0xFFE11D48)),
    WeaponCatalogItem(19, "War Machine", 72000, 1553, Color(0xFF84CC16)),
    WeaponCatalogItem(20, "Obliterator", 80000, 1783, Color(0xFFD946EF)),
    WeaponCatalogItem(21, "Apocalypse", 86000, 2036, Color(0xFFF97316)),
    WeaponCatalogItem(22, "Nemesis-X", 91000, 2312, Color(0xFF14B8A6)),
    WeaponCatalogItem(23, "Oblivion", 95000, 2611, Color(0xFF6366F1)),
    WeaponCatalogItem(24, "Doomsday", 98000, 2933, Color(0xFFDC2626)),
    WeaponCatalogItem(25, "Extinction", 100000, 3450, Color(0xFFFEF08A)),
  )

  fun rankForKills(totalKills: Int): MilitaryRank {
    var current = RANKS.first()
    for (r in RANKS) {
      if (totalKills >= r.requiredKills) current = r
    }
    return current
  }

  fun nextRankAfter(totalKills: Int): MilitaryRank? =
    RANKS.firstOrNull { it.requiredKills > totalKills }

  fun locationById(id: String): GameLocation =
    LOCATIONS.firstOrNull { it.id == id } ?: LOCATIONS.first()
}

fun formatSpacedNumber(value: Int): String {
  val digits = value.coerceAtLeast(0).toString()
  if (digits.length <= 3) return digits
  val sb = StringBuilder(digits.length + digits.length / 3)
  val firstGroup = digits.length % 3
  if (firstGroup > 0) {
    sb.append(digits, 0, firstGroup)
    if (digits.length > firstGroup) sb.append(' ')
  }
  var i = firstGroup
  while (i < digits.length) {
    sb.append(digits, i, i + 3)
    i += 3
    if (i < digits.length) sb.append(' ')
  }
  return sb.toString()
}

data class WeaponUnlockBanner(
  val id: Long,
  val weaponName: String,
  val damage: Int,
)

data class RankUpBanner(
  val id: Long,
  val rankTitle: String,
  val rankId: Int,
)

data class TacticalToastBanner(
  val id: Long,
  val title: String,
  val subtitle: String,
  val accentColorHex: Long,
)


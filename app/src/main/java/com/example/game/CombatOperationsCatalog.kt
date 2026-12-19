package com.example.game

import androidx.compose.ui.graphics.Color
import kotlin.math.roundToInt

data class CharacterClassDef(
  val id: String,
  val title: String,
  val specialization: String,
  val description: String,
  val pros: List<String>,
  val cons: List<String>,
  val damageMod: Double,
  val speedMod: Double,
  val armorMod: Double,
  val maxHpBonus: Int,
  val startShieldBonus: Int,
  val critChanceBonus: Double,
  val dmgReductionBonus: Double,
  val magnetBonusPct: Double,
  val abilityName: String,
  val abilityDesc: String,
  val abilityCooldownSec: Int,
  val accentColor: Color,
  val unlockCost: Int,
) {
  fun upgradeCostForNextLevel(currentLevel: Int): Int {
    if (currentLevel >= MAX_CLASS_LEVEL) return 0
    return 280 * currentLevel
  }

  fun effectiveDamageMod(level: Int): Double = damageMod + (level - 1).coerceAtLeast(0) * 0.05
  fun effectiveCooldownSec(level: Int): Int = (abilityCooldownSec - (level - 1).coerceAtLeast(0) * 2).coerceAtLeast(10)
  fun effectiveMaxHpBonus(level: Int): Int = maxHpBonus + if (level >= 4) 1 else 0

  val maxLevel: Int
    get() = MAX_CLASS_LEVEL

  companion object {
    const val MAX_CLASS_LEVEL = 5
  }
}

data class SecondaryWeaponDef(
  val id: String,
  val name: String,
  val desc: String,
  val damage: Int,
  val maxAmmo: Int,
  val cooldownSec: Int,
  val unlockCoins: Int,
)

data class TacticalDeviceDef(
  val id: String,
  val name: String,
  val desc: String,
  val uses: Int,
  val cooldownSec: Int,
  val unlockCoins: Int,
  val accentColor: Color,
) {
  val maxUses: Int
    get() = uses
}

data class ArmorDef(
  val id: String,
  val name: String,
  val defenseBonus: Int,
  val damageReduction: Double,
  val unlockCoins: Int,
)

data class SpecialItemDef(
  val id: String,
  val name: String,
  val desc: String,
  val unlockCoins: Int,
)

data class ClassGearSynergy(
  val classId: String,
  val title: String,
  val description: String,
)

data class RandomEventDef(
  val id: String,
  val title: String,
  val description: String,
  val isHazard: Boolean,
  val durationSec: Int,
  val rewardCoins: Int,
  val rewardRp: Int,
  val allowedLocations: Set<String> = emptySet(),
)

object CombatOperationsCatalog {
  val CLASSES: List<CharacterClassDef> = listOf(
    CharacterClassDef(
      id = "assault",
      title = "Штурмовик",
      specialization = "Нанесение урона",
      description = "Агрессивный боец переднего края. Наносит повышенный урон и чаще совершает критические попадания.",
      pros = listOf("+25% базовый урон", "+15% шанс крита", "Боевой раж (+50% урон на 8с)"),
      cons = listOf("Ослабленная защита (-10% брони)"),
      damageMod = 1.25,
      speedMod = 1.0,
      armorMod = 0.9,
      maxHpBonus = 0,
      startShieldBonus = 0,
      critChanceBonus = 0.15,
      dmgReductionBonus = 0.0,
      magnetBonusPct = 0.0,
      abilityName = "Боевой раж",
      abilityDesc = "+50% к урону и темпу стрельбы на 8 сек",
      abilityCooldownSec = 24,
      accentColor = Color(0xFFF5A623),
      unlockCost = 0,
    ),
    CharacterClassDef(
      id = "medic",
      title = "Медик",
      specialization = "Выживание",
      description = "Полевой врач. Эффективно исцеляет раны, регенерирует HP и поддерживает боеспособность.",
      pros = listOf("+2 макс. HP", "Авто-лечение каждые 20с", "Стимулятор (мгновенно +2 HP)"),
      cons = listOf("Сниженный базовый урон (-12%)"),
      damageMod = 0.88,
      speedMod = 1.0,
      armorMod = 1.0,
      maxHpBonus = 2,
      startShieldBonus = 0,
      critChanceBonus = 0.0,
      dmgReductionBonus = 0.0,
      magnetBonusPct = 0.0,
      abilityName = "Полевой стимулятор",
      abilityDesc = "Мгновенно восстанавливает 2 HP (+1 щит с 3 ур.)",
      abilityCooldownSec = 26,
      accentColor = Color(0xFF4ADE80),
      unlockCost = 500,
    ),
    CharacterClassDef(
      id = "engineer",
      title = "Инженер",
      specialization = "Технологии и защита",
      description = "Мастер укреплений и тактических систем. Усиливает щиты, турели и защитные устройства.",
      pros = listOf("+1 стартовый и +1 макс. щит", "+20% прочность щитов", "Защитный купол на 6с"),
      cons = listOf("Немного ниже скорость смены полос (-8%)"),
      damageMod = 0.95,
      speedMod = 0.92,
      armorMod = 1.2,
      maxHpBonus = 1,
      startShieldBonus = 1,
      critChanceBonus = 0.05,
      dmgReductionBonus = 0.05,
      magnetBonusPct = 0.0,
      abilityName = "Защитный купол",
      abilityDesc = "Даёт +1 заряд щита и непробиваемый купол на 6 сек",
      abilityCooldownSec = 28,
      accentColor = Color(0xFF38BDF8),
      unlockCost = 800,
    ),
    CharacterClassDef(
      id = "scout",
      title = "Разведчик",
      specialization = "Скорость и сбор",
      description = "Сверхбыстрый боец разведки. Мгновенно меняет полосы и притягивает ресурсы издалека.",
      pros = listOf("+18% скорость манёвра", "+35% радиус магнита", "+10% крит • Форсаж на 10с"),
      cons = listOf("Пониженная живучесть (-15% брони)"),
      damageMod = 0.92,
      speedMod = 1.18,
      armorMod = 0.85,
      maxHpBonus = 0,
      startShieldBonus = 0,
      critChanceBonus = 0.10,
      dmgReductionBonus = 0.0,
      magnetBonusPct = 0.35,
      abilityName = "Форсаж",
      abilityDesc = "+30% скорость, +60% магнит и +20% темп огня на 10с",
      abilityCooldownSec = 22,
      accentColor = Color(0xFFA78BFA),
      unlockCost = 1000,
    ),
    CharacterClassDef(
      id = "heavy",
      title = "Тяжеловес",
      specialization = "Броня и стойкость",
      description = "Ходячая крепость. Обладает мощной бронёй и снижает входящий урон.",
      pros = listOf("+3 макс. HP", "+15% снижение урона", "Титан (неуязвимость 5с + отброс)"),
      cons = listOf("Медленное перемещение (-15% скорости)"),
      damageMod = 1.10,
      speedMod = 0.85,
      armorMod = 1.45,
      maxHpBonus = 3,
      startShieldBonus = 0,
      critChanceBonus = 0.05,
      dmgReductionBonus = 0.15,
      magnetBonusPct = 0.0,
      abilityName = "Титан",
      abilityDesc = "Полная неуязвимость на 5 сек и ударная волна отброса",
      abilityCooldownSec = 30,
      accentColor = Color(0xFFEF4444),
      unlockCost = 1500,
    ),
  )

  val SECONDARY_WEAPONS: List<SecondaryWeaponDef> = listOf(
    SecondaryWeaponDef("none", "Без дополнительного", "Дополнительное оружие не экипировано", 0, 0, 0, 0),
    SecondaryWeaponDef("pistol_m9", "Пистолет M9", "Точная очередь из 3 выстрелов по полосе", 34, 12, 6, 0),
    SecondaryWeaponDef("sawed_off", "Обрез 12К", "Мощный залп дробью по всем 3 полосам вблизи", 88, 6, 8, 400),
    SecondaryWeaponDef("micro_uzi", "Micro Uzi", "Скоростной шквал из 8 выстрелов по цели", 30, 30, 7, 850),
    SecondaryWeaponDef("revolver_44", "Револьвер .44", "Бронебойный выстрел сквозь щиты с критом", 135, 6, 9, 1400),
  )

  val TACTICAL_DEVICES: List<TacticalDeviceDef> = listOf(
    TacticalDeviceDef("none", "Без устройства", "Тактическое устройство не выбрано", 0, 0, 0, Color.Gray),
    TacticalDeviceDef("frag_grenade", "Осколочная граната", "Мощный взрыв по площади перед бойцом", 3, 16, 0, Color(0xFFEF4444)),
    TacticalDeviceDef("emp_pulse", "ЭМИ-устройство", "Оглушает всех врагов на 4.5с и снимает опасности", 2, 22, 600, Color(0xFF38BDF8)),
    TacticalDeviceDef("freeze_mine", "Замораживающая мина", "Замораживает всю орду на 6с (-65% скорости)", 2, 18, 950, Color(0xFFA78BFA)),
  )

  val ARMORS: List<ArmorDef> = listOf(
    ArmorDef("none", "Без брони", 0, 0.0, 0),
    ArmorDef("light_vest", "Лёгкий бронежилет", 1, 0.05, 0),
    ArmorDef("standard_vest", "Стандартный бронежилет", 2, 0.12, 500),
    ArmorDef("heavy_armor", "Тяжёлая броня", 4, 0.22, 1200),
    ArmorDef("experimental_rig", "Усиленная эксп. броня", 6, 0.32, 2500),
  )

  val SPECIAL_ITEMS: List<SpecialItemDef> = listOf(
    SpecialItemDef("none", "Без спецпредмета", "Отсутствует", 0),
    SpecialItemDef("energy_shield", "Энергетический щит", "Даёт +1 стартовый и +1 максимальный щит", 350),
    SpecialItemDef("resource_magnet", "Магнит ресурсов", "Увеличивает радиус притяжения монет и бонусов на 45%", 500),
    SpecialItemDef("recovery_stim", "Набор восстановления", "Автоматически лечит 1 HP после получения урона (КД 14с)", 700),
  )

  val EVENTS: List<RandomEventDef> = listOf(
    RandomEventDef(
      id = "military_drop",
      title = "ВОЕННЫЙ СБРОС",
      description = "Груз снабжения на дороге! Заберите или пробейте контейнер.",
      isHazard = false,
      durationSec = 12,
      rewardCoins = 120,
      rewardRp = 2,
    ),
    RandomEventDef(
      id = "zombie_horde",
      title = "ОРДА ЗАРАЖЕННЫХ",
      description = "Внезапный прорыв стаи мутантов! Выдержите натиск.",
      isHazard = true,
      durationSec = 15,
      rewardCoins = 180,
      rewardRp = 3,
    ),
    RandomEventDef(
      id = "military_convoy",
      title = "ВОЕННЫЙ КОНВОЙ",
      description = "Контейнер бронетехники с боеприпасами на полосе.",
      isHazard = false,
      durationSec = 12,
      rewardCoins = 150,
      rewardRp = 2,
    ),
    RandomEventDef(
      id = "sandstorm",
      title = "ПЕСЧАНАЯ БУРЯ",
      description = "Видимость резко упала! Выживите до стихания бури.",
      isHazard = true,
      durationSec = 14,
      rewardCoins = 130,
      rewardRp = 2,
      allowedLocations = setOf("desert", "abandoned_city"),
    ),
    RandomEventDef(
      id = "elite_enemy",
      title = "ЭЛИТНЫЙ ПРОТИВНИК",
      description = "На дороге бронированный офицер заражённых!",
      isHazard = true,
      durationSec = 18,
      rewardCoins = 220,
      rewardRp = 4,
    ),
    RandomEventDef(
      id = "cache_box",
      title = "СЕКРЕТНЫЙ ТАЙНИК",
      description = "Ценный тактический тайник — подберите его на полосе!",
      isHazard = false,
      durationSec = 10,
      rewardCoins = 160,
      rewardRp = 2,
    ),
    RandomEventDef(
      id = "emergency_alert",
      title = "АВАРИЙНЫЙ СИГНАЛ",
      description = "Режим повышенной угрозы! Натиск врагов усилен.",
      isHazard = true,
      durationSec = 16,
      rewardCoins = 260,
      rewardRp = 5,
    ),
  )

  fun activeSynergyFor(progress: PlayerProgressSnapshot): ClassGearSynergy? {
    return when {
      progress.selectedClassId == "medic" && progress.selectedSpecialId == "recovery_stim" ->
        ClassGearSynergy("medic", "Полевая реанимация", "Набор восстановления даёт +1 доп. HP и срабатывает на 4с быстрее")
      progress.selectedClassId == "engineer" && progress.selectedSpecialId == "energy_shield" ->
        ClassGearSynergy("engineer", "Бастион", "Энергощит даёт +1 доп. заряд щита и +15% шанс сохранения заряда")
      progress.selectedClassId == "scout" && progress.selectedSpecialId == "resource_magnet" ->
        ClassGearSynergy("scout", "Охотник за лутом", "Магнит усилен ещё на +30%, а награды за события выше на 20%")
      progress.selectedClassId == "heavy" && (progress.selectedArmorId == "heavy_armor" || progress.selectedArmorId == "experimental_rig") ->
        ClassGearSynergy("heavy", "Джаггернаут", "Тяжёлая броня даёт ещё +1 HP и +8% снижения урона")
      progress.selectedClassId == "assault" && (progress.selectedSecondaryId == "revolver_44" || progress.selectedTacticalId == "frag_grenade") ->
        ClassGearSynergy("assault", "Штурмовой натиск", "+15% крит. урон и ускоренная перезарядка снаряжения")
      else -> null
    }
  }

  fun classById(id: String): CharacterClassDef =
    CLASSES.firstOrNull { it.id == id } ?: CLASSES.first()

  fun secondaryWeaponById(id: String): SecondaryWeaponDef =
    SECONDARY_WEAPONS.firstOrNull { it.id == id } ?: SECONDARY_WEAPONS.first()

  fun secondaryById(id: String): SecondaryWeaponDef = secondaryWeaponById(id)

  fun tacticalDeviceById(id: String): TacticalDeviceDef =
    TACTICAL_DEVICES.firstOrNull { it.id == id } ?: TACTICAL_DEVICES.first()

  fun tacticalById(id: String): TacticalDeviceDef = tacticalDeviceById(id)

  fun armorById(id: String): ArmorDef =
    ARMORS.firstOrNull { it.id == id } ?: ARMORS.first()

  fun specialItemById(id: String): SpecialItemDef =
    SPECIAL_ITEMS.firstOrNull { it.id == id } ?: SPECIAL_ITEMS.first()

  fun specialById(id: String): SpecialItemDef = specialItemById(id)
}

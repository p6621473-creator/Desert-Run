package com.example.game

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class PlayerProgressSnapshot(
  val coins: Int = 120,
  val researchPoints: Int = 3,
  val damageLevel: Int = 0,
  val fireRateLevel: Int = 0,
  val healthLevel: Int = 0,
  val shieldLevel: Int = 0,
  val magnetLevel: Int = 0,
  val critLevel: Int = 0,
  val totalKills: Int = 0,
  val bossKills: Int = 0,
  val kingKills: Int = 0,
  val armoredKills: Int = 0,
  val bestKillsInRun: Int = 0,
  val bestCoinsInRun: Int = 0,
  val bestWeaponProgress: Int = 0,
  val totalRuns: Int = 0,
  val unlockedWeaponIds: Set<Int> = setOf(1),
  val unlockedLocationIds: Set<String> = setOf("desert"),
  val selectedLocationId: String = "desert",
  val lastRankId: Int = 0,
  val soundEnabled: Boolean = true,
  val vibrationEnabled: Boolean = true,
  val showParticles: Boolean = true,
  val showDamagePopups: Boolean = true,
  val graphicsQuality: String = "high",
  val techLevels: Map<String, Int> = emptyMap(),
  val forkChoices: Map<String, String> = emptyMap(),
  val unlockedModIds: Set<String> = emptySet(),
  val equippedModsByWeapon: Map<Int, Map<String, String>> = emptyMap(),
  val claimedAchievements: Set<String> = emptySet(),
  val unlockedSkins: Set<String> = setOf("default"),
  val selectedSkinId: String = "default",
  val completedCampaignMissions: Set<String> = emptySet(),
  val activeCampaignMissionId: String = "m_1_1",
  val endlessBestWave: Int = 0,
  val endlessBestDurationSec: Int = 0,
  val endlessBestKills: Int = 0,
  val endlessBestBosses: Int = 0,
  val unlockedClassIds: Set<String> = setOf("assault"),
  val selectedClassId: String = "assault",
  val classLevels: Map<String, Int> = mapOf("assault" to 1),
  val unlockedSecondaryIds: Set<String> = setOf("none", "pistol_m9"),
  val selectedSecondaryId: String = "none",
  val unlockedTacticalIds: Set<String> = setOf("none", "frag_grenade"),
  val selectedTacticalId: String = "none",
  val unlockedArmorIds: Set<String> = setOf("none", "light_vest"),
  val selectedArmorId: String = "light_vest",
  val unlockedSpecialIds: Set<String> = setOf("none"),
  val selectedSpecialId: String = "none",
  val totalEventsCompleted: Int = 0,
  val eventRewardsEarned: Int = 0,
  val gearUsesCount: Int = 0,
) {
  fun classLevelOf(classId: String): Int =
    (classLevels[classId] ?: 1).coerceIn(1, CharacterClassDef.MAX_CLASS_LEVEL)
  fun levelOf(type: UpgradeType): Int = when (type) {
    UpgradeType.DAMAGE -> damageLevel
    UpgradeType.FIRE_RATE -> fireRateLevel
    UpgradeType.HEALTH -> healthLevel
    UpgradeType.SHIELD -> shieldLevel
    UpgradeType.MAGNET -> magnetLevel
    UpgradeType.CRIT -> critLevel
  }

  fun withUpgradeLevel(type: UpgradeType, level: Int): PlayerProgressSnapshot {
    val safe = level.coerceIn(0, type.maxLevel)
    return when (type) {
      UpgradeType.DAMAGE -> copy(damageLevel = safe)
      UpgradeType.FIRE_RATE -> copy(fireRateLevel = safe)
      UpgradeType.HEALTH -> copy(healthLevel = safe)
      UpgradeType.SHIELD -> copy(shieldLevel = safe)
      UpgradeType.MAGNET -> copy(magnetLevel = safe)
      UpgradeType.CRIT -> copy(critLevel = safe)
    }
  }

  fun toEngineConfigJson(
    locationOverride: String? = null,
    gameMode: String = "campaign",
    activeMission: CampaignMission? = null,
    forceLocation: Boolean = false,
  ): String = JSONObject().apply {
    put("locationId", locationOverride?.takeIf { it.isNotBlank() } ?: selectedLocationId)
    put("forceLocation", forceLocation)
    put("gameMode", gameMode)
    if (activeMission != null) {
      put("activeMission", JSONObject().apply {
        put("id", activeMission.id)
        put("objectiveType", activeMission.objectiveType.name)
        put("targetValue", activeMission.targetValue)
        put("locationId", activeMission.locationId)
      })
    }
    put("selectedClassId", selectedClassId)
    put("classLevel", classLevelOf(selectedClassId))
    put("selectedSecondaryId", selectedSecondaryId)
    put("selectedTacticalId", selectedTacticalId)
    put("selectedArmorId", selectedArmorId)
    put("selectedSpecialId", selectedSpecialId)
    put("damageLevel", damageLevel)
    put("fireRateLevel", fireRateLevel)
    put("healthLevel", healthLevel)
    put("shieldLevel", shieldLevel)
    put("magnetLevel", magnetLevel)
    put("critLevel", critLevel)
    put("showParticles", showParticles)
    put("showDamagePopups", showDamagePopups)
    put("graphicsQuality", normalizeGraphicsQuality(graphicsQuality))
    put("selectedSkinId", selectedSkinId)
    put("techLevels", JSONObject().apply {
      techLevels.forEach { (k, v) -> put(k, v) }
    })
    put("forkChoices", JSONObject().apply {
      forkChoices.forEach { (k, v) -> put(k, v) }
    })
    put("unlockedModIds", JSONArray().apply {
      unlockedModIds.forEach { put(it) }
    })
    put("equippedModsByWeapon", JSONObject().apply {
      equippedModsByWeapon.forEach { (weaponId, slotMap) ->
        put(weaponId.toString(), JSONObject().apply {
          slotMap.forEach { (slot, modId) -> put(slot, modId) }
        })
      }
    })
  }.toString()
}

fun normalizeGraphicsQuality(raw: String?): String = normalizeGraphicsQualityRaw(raw)

fun normalizeGraphicsQualityRaw(raw: String?): String = when (raw?.lowercase()) {
  "low" -> "low"
  "medium" -> "medium"
  else -> "high"
}

class PlayerProgressStore(context: Context) {
  private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

  fun load(): PlayerProgressSnapshot {
    val weaponIdsRaw = prefs.getString(KEY_UNLOCKED_WEAPONS, "1").orEmpty()
    val weaponIds = weaponIdsRaw.split(',')
      .mapNotNull { it.trim().toIntOrNull() }
      .toMutableSet()
      .apply { add(1) }

    val totalKills = prefs.getInt(KEY_TOTAL_KILLS, 0).coerceAtLeast(0)
    val locIdsRaw = prefs.getString(KEY_UNLOCKED_LOCATIONS, "desert").orEmpty()
    val locIds = locIdsRaw.split(',')
      .map { it.trim() }
      .filter { it.isNotEmpty() }
      .toMutableSet()
      .apply {
        add("desert")
        GameCatalog.LOCATIONS.forEach { loc ->
          if (totalKills >= loc.requiredKills) add(loc.id)
        }
      }

    val selectedLoc = prefs.getString(KEY_SELECTED_LOCATION, "desert")
      ?.takeIf { it in locIds } ?: "desert"

    val techLevels = parseIntMap(prefs.getString(KEY_TECH_LEVELS, ""))
    val forkChoices = parseStringMap(prefs.getString(KEY_FORK_CHOICES, ""))
    val unlockedMods = parseStringSet(prefs.getString(KEY_UNLOCKED_MODS, ""))
    val equippedModsByWeapon = parseEquippedMods(prefs.getString(KEY_EQUIPPED_MODS, ""))
    val claimedAchievements = parseStringSet(prefs.getString(KEY_CLAIMED_ACHIEVEMENTS, ""))
    val unlockedSkins = parseStringSet(prefs.getString(KEY_UNLOCKED_SKINS, "default")).toMutableSet().apply {
      add("default")
    }
    val selectedSkin = prefs.getString(KEY_SELECTED_SKIN, "default")
      ?.takeIf { it in unlockedSkins } ?: "default"

    val completedMissions = parseStringSet(prefs.getString(KEY_COMPLETED_MISSIONS, ""))
    val activeMission = prefs.getString(KEY_ACTIVE_MISSION, "m_1_1").takeIf { !it.isNullOrBlank() } ?: "m_1_1"

    val unlockedClasses = parseStringSet(prefs.getString(KEY_UNLOCKED_CLASSES, "assault")).toMutableSet().apply { add("assault") }
    val selectedClass = prefs.getString(KEY_SELECTED_CLASS, "assault")?.takeIf { it in unlockedClasses } ?: "assault"
    val parsedClassLevels = parseIntMap(prefs.getString(KEY_CLASS_LEVELS, "")).toMutableMap()
    unlockedClasses.forEach { cid ->
      parsedClassLevels[cid] = (parsedClassLevels[cid] ?: 1).coerceIn(1, CharacterClassDef.MAX_CLASS_LEVEL)
    }

    val unlockedSecondary = parseStringSet(prefs.getString(KEY_UNLOCKED_SECONDARY, "none,pistol_m9")).toMutableSet().apply { add("none"); add("pistol_m9") }
    val selectedSecondary = prefs.getString(KEY_SELECTED_SECONDARY, "none")?.takeIf { it in unlockedSecondary } ?: "none"

    val unlockedTactical = parseStringSet(prefs.getString(KEY_UNLOCKED_TACTICAL, "none,frag_grenade")).toMutableSet().apply { add("none"); add("frag_grenade") }
    val selectedTactical = prefs.getString(KEY_SELECTED_TACTICAL, "none")?.takeIf { it in unlockedTactical } ?: "none"

    val unlockedArmor = parseStringSet(prefs.getString(KEY_UNLOCKED_ARMOR, "none,light_vest")).toMutableSet().apply { add("none"); add("light_vest") }
    val selectedArmor = prefs.getString(KEY_SELECTED_ARMOR, "light_vest")?.takeIf { it in unlockedArmor } ?: "light_vest"

    val unlockedSpecial = parseStringSet(prefs.getString(KEY_UNLOCKED_SPECIAL, "none")).toMutableSet().apply { add("none") }
    val selectedSpecial = prefs.getString(KEY_SELECTED_SPECIAL, "none")?.takeIf { it in unlockedSpecial } ?: "none"

    return PlayerProgressSnapshot(
      coins = prefs.getInt(KEY_COINS, 120).coerceAtLeast(0),
      researchPoints = prefs.getInt(KEY_RESEARCH_POINTS, 3).coerceAtLeast(0),
      damageLevel = prefs.getInt(KEY_LVL_DAMAGE, 0).coerceIn(0, UpgradeType.DAMAGE.maxLevel),
      fireRateLevel = prefs.getInt(KEY_LVL_RATE, 0).coerceIn(0, UpgradeType.FIRE_RATE.maxLevel),
      healthLevel = prefs.getInt(KEY_LVL_HEALTH, 0).coerceIn(0, UpgradeType.HEALTH.maxLevel),
      shieldLevel = prefs.getInt(KEY_LVL_SHIELD, 0).coerceIn(0, UpgradeType.SHIELD.maxLevel),
      magnetLevel = prefs.getInt(KEY_LVL_MAGNET, 0).coerceIn(0, UpgradeType.MAGNET.maxLevel),
      critLevel = prefs.getInt(KEY_LVL_CRIT, 0).coerceIn(0, UpgradeType.CRIT.maxLevel),
      totalKills = totalKills,
      bossKills = prefs.getInt(KEY_BOSS_KILLS, 0).coerceAtLeast(0),
      kingKills = prefs.getInt(KEY_KING_KILLS, 0).coerceAtLeast(0),
      armoredKills = prefs.getInt(KEY_ARMORED_KILLS, 0).coerceAtLeast(0),
      bestKillsInRun = prefs.getInt(KEY_BEST_KILLS, 0).coerceAtLeast(0),
      bestCoinsInRun = prefs.getInt(KEY_BEST_COINS, 0).coerceAtLeast(0),
      bestWeaponProgress = prefs.getInt(KEY_BEST_WEAPON_PROGRESS, 0).coerceAtLeast(0),
      totalRuns = prefs.getInt(KEY_TOTAL_RUNS, 0).coerceAtLeast(0),
      unlockedWeaponIds = weaponIds,
      unlockedLocationIds = locIds,
      selectedLocationId = selectedLoc,
      lastRankId = prefs.getInt(KEY_LAST_RANK_ID, GameCatalog.rankForKills(totalKills).id),
      soundEnabled = prefs.getBoolean(KEY_SOUND, true),
      vibrationEnabled = prefs.getBoolean(KEY_VIBRATION, true),
      showParticles = prefs.getBoolean(KEY_PARTICLES, true),
      showDamagePopups = prefs.getBoolean(KEY_POPUPS, true),
      graphicsQuality = normalizeGraphicsQualityRaw(prefs.getString(KEY_GRAPHICS_QUALITY, "high")),
      techLevels = techLevels,
      forkChoices = forkChoices,
      unlockedModIds = unlockedMods,
      equippedModsByWeapon = equippedModsByWeapon,
      claimedAchievements = claimedAchievements,
      unlockedSkins = unlockedSkins,
      selectedSkinId = selectedSkin,
      completedCampaignMissions = completedMissions,
      activeCampaignMissionId = activeMission,
      endlessBestWave = prefs.getInt(KEY_ENDLESS_WAVE, 0).coerceAtLeast(0),
      endlessBestDurationSec = prefs.getInt(KEY_ENDLESS_DURATION, 0).coerceAtLeast(0),
      endlessBestKills = prefs.getInt(KEY_ENDLESS_KILLS, 0).coerceAtLeast(0),
      endlessBestBosses = prefs.getInt(KEY_ENDLESS_BOSSES, 0).coerceAtLeast(0),
      unlockedClassIds = unlockedClasses,
      selectedClassId = selectedClass,
      classLevels = parsedClassLevels,
      unlockedSecondaryIds = unlockedSecondary,
      selectedSecondaryId = selectedSecondary,
      unlockedTacticalIds = unlockedTactical,
      selectedTacticalId = selectedTactical,
      unlockedArmorIds = unlockedArmor,
      selectedArmorId = selectedArmor,
      unlockedSpecialIds = unlockedSpecial,
      selectedSpecialId = selectedSpecial,
      totalEventsCompleted = prefs.getInt(KEY_EVENTS_COMPLETED, 0).coerceAtLeast(0),
      eventRewardsEarned = prefs.getInt(KEY_EVENT_REWARDS, 0).coerceAtLeast(0),
      gearUsesCount = prefs.getInt(KEY_GEAR_USES_COUNT, 0).coerceAtLeast(0),
    )
  }

  fun save(snapshot: PlayerProgressSnapshot) {
    val techJson = JSONObject().apply {
      snapshot.techLevels.forEach { (k, v) -> put(k, v) }
    }.toString()
    val forkJson = JSONObject().apply {
      snapshot.forkChoices.forEach { (k, v) -> put(k, v) }
    }.toString()
    val classLevelsJson = JSONObject().apply {
      snapshot.classLevels.forEach { (k, v) -> put(k, v) }
    }.toString()
    val equippedJson = JSONObject().apply {
      snapshot.equippedModsByWeapon.forEach { (weaponId, slotMap) ->
        put(weaponId.toString(), JSONObject().apply {
          slotMap.forEach { (slot, modId) -> put(slot, modId) }
        })
      }
    }.toString()

    prefs.edit()
      .putInt(KEY_COINS, snapshot.coins.coerceAtLeast(0))
      .putInt(KEY_RESEARCH_POINTS, snapshot.researchPoints.coerceAtLeast(0))
      .putInt(KEY_LVL_DAMAGE, snapshot.damageLevel)
      .putInt(KEY_LVL_RATE, snapshot.fireRateLevel)
      .putInt(KEY_LVL_HEALTH, snapshot.healthLevel)
      .putInt(KEY_LVL_SHIELD, snapshot.shieldLevel)
      .putInt(KEY_LVL_MAGNET, snapshot.magnetLevel)
      .putInt(KEY_LVL_CRIT, snapshot.critLevel)
      .putInt(KEY_TOTAL_KILLS, snapshot.totalKills.coerceAtLeast(0))
      .putInt(KEY_BOSS_KILLS, snapshot.bossKills.coerceAtLeast(0))
      .putInt(KEY_KING_KILLS, snapshot.kingKills.coerceAtLeast(0))
      .putInt(KEY_ARMORED_KILLS, snapshot.armoredKills.coerceAtLeast(0))
      .putInt(KEY_BEST_KILLS, snapshot.bestKillsInRun.coerceAtLeast(0))
      .putInt(KEY_BEST_COINS, snapshot.bestCoinsInRun.coerceAtLeast(0))
      .putInt(KEY_BEST_WEAPON_PROGRESS, snapshot.bestWeaponProgress.coerceAtLeast(0))
      .putInt(KEY_TOTAL_RUNS, snapshot.totalRuns.coerceAtLeast(0))
      .putString(KEY_UNLOCKED_WEAPONS, snapshot.unlockedWeaponIds.sorted().joinToString(","))
      .putString(KEY_UNLOCKED_LOCATIONS, snapshot.unlockedLocationIds.sorted().joinToString(","))
      .putString(KEY_SELECTED_LOCATION, snapshot.selectedLocationId)
      .putInt(KEY_LAST_RANK_ID, snapshot.lastRankId)
      .putBoolean(KEY_SOUND, snapshot.soundEnabled)
      .putBoolean(KEY_VIBRATION, snapshot.vibrationEnabled)
      .putBoolean(KEY_PARTICLES, snapshot.showParticles)
      .putBoolean(KEY_POPUPS, snapshot.showDamagePopups)
      .putString(KEY_GRAPHICS_QUALITY, normalizeGraphicsQualityRaw(snapshot.graphicsQuality))
      .putString(KEY_TECH_LEVELS, techJson)
      .putString(KEY_FORK_CHOICES, forkJson)
      .putString(KEY_UNLOCKED_MODS, snapshot.unlockedModIds.sorted().joinToString(","))
      .putString(KEY_EQUIPPED_MODS, equippedJson)
      .putString(KEY_CLAIMED_ACHIEVEMENTS, snapshot.claimedAchievements.sorted().joinToString(","))
      .putString(KEY_UNLOCKED_SKINS, snapshot.unlockedSkins.sorted().joinToString(","))
      .putString(KEY_SELECTED_SKIN, snapshot.selectedSkinId)
      .putString(KEY_COMPLETED_MISSIONS, snapshot.completedCampaignMissions.sorted().joinToString(","))
      .putString(KEY_ACTIVE_MISSION, snapshot.activeCampaignMissionId)
      .putInt(KEY_ENDLESS_WAVE, snapshot.endlessBestWave)
      .putInt(KEY_ENDLESS_DURATION, snapshot.endlessBestDurationSec)
      .putInt(KEY_ENDLESS_KILLS, snapshot.endlessBestKills)
      .putInt(KEY_ENDLESS_BOSSES, snapshot.endlessBestBosses)
      .putString(KEY_UNLOCKED_CLASSES, snapshot.unlockedClassIds.sorted().joinToString(","))
      .putString(KEY_SELECTED_CLASS, snapshot.selectedClassId)
      .putString(KEY_CLASS_LEVELS, classLevelsJson)
      .putString(KEY_UNLOCKED_SECONDARY, snapshot.unlockedSecondaryIds.sorted().joinToString(","))
      .putString(KEY_SELECTED_SECONDARY, snapshot.selectedSecondaryId)
      .putString(KEY_UNLOCKED_TACTICAL, snapshot.unlockedTacticalIds.sorted().joinToString(","))
      .putString(KEY_SELECTED_TACTICAL, snapshot.selectedTacticalId)
      .putString(KEY_UNLOCKED_ARMOR, snapshot.unlockedArmorIds.sorted().joinToString(","))
      .putString(KEY_SELECTED_ARMOR, snapshot.selectedArmorId)
      .putString(KEY_UNLOCKED_SPECIAL, snapshot.unlockedSpecialIds.sorted().joinToString(","))
      .putString(KEY_SELECTED_SPECIAL, snapshot.selectedSpecialId)
      .putInt(KEY_EVENTS_COMPLETED, snapshot.totalEventsCompleted)
      .putInt(KEY_EVENT_REWARDS, snapshot.eventRewardsEarned)
      .putInt(KEY_GEAR_USES_COUNT, snapshot.gearUsesCount)
      .apply()
  }

  fun clearAll(): PlayerProgressSnapshot {
    prefs.edit().clear().apply()
    val fresh = PlayerProgressSnapshot()
    save(fresh)
    return fresh
  }

  private fun parseIntMap(raw: String?): Map<String, Int> {
    if (raw.isNullOrBlank()) return emptyMap()
    return try {
      val obj = JSONObject(raw)
      buildMap {
        obj.keys().forEach { key ->
          val v = obj.optInt(key, 0)
          if (v > 0) put(key, v)
        }
      }
    } catch (_: Throwable) {
      emptyMap()
    }
  }

  private fun parseStringMap(raw: String?): Map<String, String> {
    if (raw.isNullOrBlank()) return emptyMap()
    return try {
      val obj = JSONObject(raw)
      buildMap {
        obj.keys().forEach { key ->
          val v = obj.optString(key, "")
          if (v.isNotBlank()) put(key, v)
        }
      }
    } catch (_: Throwable) {
      emptyMap()
    }
  }

  private fun parseStringSet(raw: String?): Set<String> =
    raw.orEmpty()
      .split(',')
      .map { it.trim() }
      .filter { it.isNotEmpty() }
      .toSet()

  private fun parseEquippedMods(raw: String?): Map<Int, Map<String, String>> {
    if (raw.isNullOrBlank()) return emptyMap()
    return try {
      val root = JSONObject(raw)
      buildMap {
        root.keys().forEach { wKey ->
          val wId = wKey.toIntOrNull() ?: return@forEach
          val inner = root.optJSONObject(wKey) ?: return@forEach
          val slotMap = buildMap {
            inner.keys().forEach { slot ->
              val modId = inner.optString(slot, "")
              if (modId.isNotBlank()) put(slot, modId)
            }
          }
          if (slotMap.isNotEmpty()) put(wId, slotMap)
        }
      }
    } catch (_: Throwable) {
      emptyMap()
    }
  }

  companion object {
    private const val PREFS_NAME = "desert_run_progress_v1"
    private const val KEY_COINS = "coins"
    private const val KEY_RESEARCH_POINTS = "research_points"
    private const val KEY_LVL_DAMAGE = "lvl_damage"
    private const val KEY_LVL_RATE = "lvl_rate"
    private const val KEY_LVL_HEALTH = "lvl_health"
    private const val KEY_LVL_SHIELD = "lvl_shield"
    private const val KEY_LVL_MAGNET = "lvl_magnet"
    private const val KEY_LVL_CRIT = "lvl_crit"
    private const val KEY_TOTAL_KILLS = "total_kills"
    private const val KEY_BOSS_KILLS = "boss_kills"
    private const val KEY_KING_KILLS = "king_kills"
    private const val KEY_ARMORED_KILLS = "armored_kills"
    private const val KEY_BEST_KILLS = "best_kills_run"
    private const val KEY_BEST_COINS = "best_coins_run"
    private const val KEY_BEST_WEAPON_PROGRESS = "best_weapon_progress"
    private const val KEY_TOTAL_RUNS = "total_runs"
    private const val KEY_UNLOCKED_WEAPONS = "unlocked_weapons"
    private const val KEY_UNLOCKED_LOCATIONS = "unlocked_locations"
    private const val KEY_SELECTED_LOCATION = "selected_location"
    private const val KEY_LAST_RANK_ID = "last_rank_id"
    private const val KEY_SOUND = "opt_sound"
    private const val KEY_VIBRATION = "opt_vibration"
    private const val KEY_PARTICLES = "opt_particles"
    private const val KEY_POPUPS = "opt_popups"
    private const val KEY_GRAPHICS_QUALITY = "opt_graphics_quality"
    private const val KEY_TECH_LEVELS = "tech_levels_json"
    private const val KEY_FORK_CHOICES = "fork_choices_json"
    private const val KEY_UNLOCKED_MODS = "unlocked_mods"
    private const val KEY_EQUIPPED_MODS = "equipped_mods_json"
    private const val KEY_CLAIMED_ACHIEVEMENTS = "claimed_achievements"
    private const val KEY_UNLOCKED_SKINS = "unlocked_skins"
    private const val KEY_SELECTED_SKIN = "selected_skin"
    private const val KEY_COMPLETED_MISSIONS = "completed_missions"
    private const val KEY_ACTIVE_MISSION = "active_mission"
    private const val KEY_ENDLESS_WAVE = "endless_best_wave"
    private const val KEY_ENDLESS_DURATION = "endless_best_duration"
    private const val KEY_ENDLESS_KILLS = "endless_best_kills"
    private const val KEY_ENDLESS_BOSSES = "endless_best_bosses"
    private const val KEY_UNLOCKED_CLASSES = "unlocked_classes"
    private const val KEY_SELECTED_CLASS = "selected_class"
    private const val KEY_CLASS_LEVELS = "class_levels_json"
    private const val KEY_UNLOCKED_SECONDARY = "unlocked_secondary"
    private const val KEY_SELECTED_SECONDARY = "selected_secondary"
    private const val KEY_UNLOCKED_TACTICAL = "unlocked_tactical"
    private const val KEY_SELECTED_TACTICAL = "selected_tactical"
    private const val KEY_UNLOCKED_ARMOR = "unlocked_armor"
    private const val KEY_SELECTED_ARMOR = "selected_armor"
    private const val KEY_UNLOCKED_SPECIAL = "unlocked_special"
    private const val KEY_SELECTED_SPECIAL = "selected_special"
    private const val KEY_EVENTS_COMPLETED = "events_completed"
    private const val KEY_EVENT_REWARDS = "event_rewards"
    private const val KEY_GEAR_USES_COUNT = "gear_uses_count"
  }
}

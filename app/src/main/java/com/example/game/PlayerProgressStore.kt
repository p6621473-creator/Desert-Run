package com.example.game

import android.content.Context
import org.json.JSONObject

data class PlayerProgressSnapshot(
  val coins: Int = 120,
  val damageLevel: Int = 0,
  val fireRateLevel: Int = 0,
  val healthLevel: Int = 0,
  val shieldLevel: Int = 0,
  val magnetLevel: Int = 0,
  val critLevel: Int = 0,
  val totalKills: Int = 0,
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
) {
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

  fun toEngineConfigJson(): String = JSONObject().apply {
    put("locationId", selectedLocationId)
    put("damageLevel", damageLevel)
    put("fireRateLevel", fireRateLevel)
    put("healthLevel", healthLevel)
    put("shieldLevel", shieldLevel)
    put("magnetLevel", magnetLevel)
    put("critLevel", critLevel)
    put("showParticles", showParticles)
    put("showDamagePopups", showDamagePopups)
    put("graphicsQuality", normalizeGraphicsQuality(graphicsQuality))
  }.toString()
}

fun normalizeGraphicsQuality(raw: String?): String = when (raw?.lowercase()) {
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

    return PlayerProgressSnapshot(
      coins = prefs.getInt(KEY_COINS, 120).coerceAtLeast(0),
      damageLevel = prefs.getInt(KEY_LVL_DAMAGE, 0).coerceIn(0, UpgradeType.DAMAGE.maxLevel),
      fireRateLevel = prefs.getInt(KEY_LVL_RATE, 0).coerceIn(0, UpgradeType.FIRE_RATE.maxLevel),
      healthLevel = prefs.getInt(KEY_LVL_HEALTH, 0).coerceIn(0, UpgradeType.HEALTH.maxLevel),
      shieldLevel = prefs.getInt(KEY_LVL_SHIELD, 0).coerceIn(0, UpgradeType.SHIELD.maxLevel),
      magnetLevel = prefs.getInt(KEY_LVL_MAGNET, 0).coerceIn(0, UpgradeType.MAGNET.maxLevel),
      critLevel = prefs.getInt(KEY_LVL_CRIT, 0).coerceIn(0, UpgradeType.CRIT.maxLevel),
      totalKills = totalKills,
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
      graphicsQuality = normalizeGraphicsQuality(prefs.getString(KEY_GRAPHICS_QUALITY, "high")),
    )
  }

  fun save(snapshot: PlayerProgressSnapshot) {
    prefs.edit()
      .putInt(KEY_COINS, snapshot.coins.coerceAtLeast(0))
      .putInt(KEY_LVL_DAMAGE, snapshot.damageLevel)
      .putInt(KEY_LVL_RATE, snapshot.fireRateLevel)
      .putInt(KEY_LVL_HEALTH, snapshot.healthLevel)
      .putInt(KEY_LVL_SHIELD, snapshot.shieldLevel)
      .putInt(KEY_LVL_MAGNET, snapshot.magnetLevel)
      .putInt(KEY_LVL_CRIT, snapshot.critLevel)
      .putInt(KEY_TOTAL_KILLS, snapshot.totalKills.coerceAtLeast(0))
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
      .putString(KEY_GRAPHICS_QUALITY, normalizeGraphicsQuality(snapshot.graphicsQuality))
      .apply()
  }

  fun clearAll(): PlayerProgressSnapshot {
    prefs.edit().clear().apply()
    val fresh = PlayerProgressSnapshot()
    save(fresh)
    return fresh
  }

  companion object {
    private const val PREFS_NAME = "desert_run_progress_v1"
    private const val KEY_COINS = "coins"
    private const val KEY_LVL_DAMAGE = "lvl_damage"
    private const val KEY_LVL_RATE = "lvl_rate"
    private const val KEY_LVL_HEALTH = "lvl_health"
    private const val KEY_LVL_SHIELD = "lvl_shield"
    private const val KEY_LVL_MAGNET = "lvl_magnet"
    private const val KEY_LVL_CRIT = "lvl_crit"
    private const val KEY_TOTAL_KILLS = "total_kills"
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
  }
}

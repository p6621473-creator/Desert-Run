package com.example.game

import androidx.compose.ui.graphics.Color

enum class MissionObjectiveType(val label: String) {
  KILLS("Уничтожить зомби"),
  SURVIVE_SEC("Выжить (сек)"),
  DISTANCE("Дистанция (м)"),
  DEFEAT_ARMORED("Победить бронированных"),
  DEFEAT_KING("Победить Короля босса"),
}

data class CampaignMission(
  val id: String,
  val chapterId: String,
  val title: String,
  val desc: String,
  val locationId: String,
  val objectiveType: MissionObjectiveType,
  val targetValue: Int,
  val rewardCoins: Int,
  val rewardRp: Int,
)

data class CampaignChapter(
  val id: String,
  val title: String,
  val subtitle: String,
  val locationId: String,
  val accentColor: Color,
  val missions: List<CampaignMission>,
)

object CampaignCatalog {
  val CHAPTERS: List<CampaignChapter> = listOf(
    CampaignChapter(
      id = "ch_1",
      title = "Глава 1: Начало Пустоши",
      subtitle = "Первые столкновения с заражёнными в песках",
      locationId = "desert",
      accentColor = Color(0xFFF5A623),
      missions = listOf(
        CampaignMission("m_1_1", "ch_1", "Первые шаги", "Уничтожьте 15 зомби на полосах", "desert", MissionObjectiveType.KILLS, 15, 50, 1),
        CampaignMission("m_1_2", "ch_1", "Оборона заставы", "Выживите в течение 45 секунд", "desert", MissionObjectiveType.SURVIVE_SEC, 45, 70, 1),
        CampaignMission("m_1_3", "ch_1", "Прорыв к шоссе", "Пройдите 120 метров дистанции", "desert", MissionObjectiveType.DISTANCE, 120, 90, 2),
        CampaignMission("m_1_4", "ch_1", "Первый элитный", "Победите 1 Бронированного зомби", "desert", MissionObjectiveType.DEFEAT_ARMORED, 1, 120, 3),
      ),
    ),
    CampaignChapter(
      id = "ch_2",
      title = "Глава 2: Город Призраков",
      subtitle = "Заброшенные улицы, завалы и опасные мутанты",
      locationId = "abandoned_city",
      accentColor = Color(0xFF38BDF8),
      missions = listOf(
        CampaignMission("m_2_1", "ch_2", "Уличные бои", "Уничтожьте 30 зомби в городе", "abandoned_city", MissionObjectiveType.KILLS, 30, 150, 3),
        CampaignMission("m_2_2", "ch_2", "Токсичный туман", "Выживите 60 секунд в пыли завалов", "abandoned_city", MissionObjectiveType.SURVIVE_SEC, 60, 190, 4),
        CampaignMission("m_2_3", "ch_2", "Бронированный патруль", "Победите 2 Бронированных зомби", "abandoned_city", MissionObjectiveType.DEFEAT_ARMORED, 2, 240, 5),
        CampaignMission("m_2_4", "ch_2", "Король Заброшенного", "Одолейте Короля заражённых", "abandoned_city", MissionObjectiveType.DEFEAT_KING, 1, 350, 6),
      ),
    ),
    CampaignChapter(
      id = "ch_3",
      title = "Глава 3: Военный Периметр",
      subtitle = "Ангары, блокпосты и армейское снабжение",
      locationId = "military_base",
      accentColor = Color(0xFF84CC16),
      missions = listOf(
        CampaignMission("m_3_1", "ch_3", "Оружейный склад", "Уничтожьте 45 зомби на базе", "military_base", MissionObjectiveType.KILLS, 45, 300, 5),
        CampaignMission("m_3_2", "ch_3", "Штурм блокпоста", "Выживите 75 секунд под сильным натиском", "military_base", MissionObjectiveType.SURVIVE_SEC, 75, 380, 6),
        CampaignMission("m_3_3", "ch_3", "Рейд на периметр", "Пройдите 250 метров дистанции", "military_base", MissionObjectiveType.DISTANCE, 250, 460, 7),
        CampaignMission("m_3_4", "ch_3", "Ярость Короля", "Победите Короля заражённых (Фаза 3)", "military_base", MissionObjectiveType.DEFEAT_KING, 1, 600, 9),
      ),
    ),
    CampaignChapter(
      id = "ch_4",
      title = "Глава 4: Финал Апокалипсиса",
      subtitle = "Промышленная зона и решающая битва за выживание",
      locationId = "industrial_zone",
      accentColor = Color(0xFFEF4444),
      missions = listOf(
        CampaignMission("m_4_1", "ch_4", "Последний рубеж", "Уничтожьте 60 зомби в промзоне", "industrial_zone", MissionObjectiveType.KILLS, 60, 700, 10),
        CampaignMission("m_4_2", "ch_4", "Орда мутантов", "Выживите 90 секунд в токсичном выбросе", "industrial_zone", MissionObjectiveType.SURVIVE_SEC, 90, 850, 12),
        CampaignMission("m_4_3", "ch_4", "Судный День", "Победите Короля и элитную орду боссов", "industrial_zone", MissionObjectiveType.DEFEAT_KING, 2, 1200, 15),
      ),
    ),
  )

  val ALL_MISSIONS: List<CampaignMission> = CHAPTERS.flatMap { it.missions }

  fun missionById(id: String): CampaignMission? = ALL_MISSIONS.firstOrNull { it.id == id }

  fun nextMissionId(currentId: String): String? {
    val idx = ALL_MISSIONS.indexOfFirst { it.id == currentId }
    if (idx >= 0 && idx < ALL_MISSIONS.size - 1) {
      return ALL_MISSIONS[idx + 1].id
    }
    return null
  }
}

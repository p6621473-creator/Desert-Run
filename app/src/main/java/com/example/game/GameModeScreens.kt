package com.example.game

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.ui.platform.testTag
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun ModeSelectScreen(
  onSelectCampaign: () -> Unit,
  onSelectEndless: () -> Unit,
  onBack: () -> Unit,
) {
  MenuScreenFrame(title = "ВЫБОР ИГРОВОГО РЕЖИМА", coins = 0, onBack = onBack) {
    Column(
      verticalArrangement = Arrangement.spacedBy(16.dp),
      modifier = Modifier
        .fillMaxSize()
        .padding(20.dp),
    ) {
      // Campaign Card
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = Color(0xFF182430),
        border = BorderStroke(2.dp, Color(0xFFF5A623)),
        modifier = Modifier
          .fillMaxWidth()
          .weight(1f)
          .clip(RoundedCornerShape(24.dp))
          .clickable(onClick = onSelectCampaign)
          .testTag("mode_campaign_card"),
      ) {
        Column(
          verticalArrangement = Arrangement.Center,
          horizontalAlignment = Alignment.CenterHorizontally,
          modifier = Modifier.padding(24.dp),
        ) {
          Surface(
            shape = CircleShape,
            color = Color(0x33F5A623),
            modifier = Modifier.size(64.dp),
          ) {
            Box(contentAlignment = Alignment.Center) {
              Icon(Icons.Filled.Shield, null, tint = Color(0xFFF5A623), modifier = Modifier.size(34.dp))
            }
          }
          Spacer(modifier = Modifier.height(12.dp))
          Text(text = "КАМПАНИЯ", color = Color(0xFFFFF3C4), fontSize = 24.sp, fontWeight = FontWeight.Black)
          Spacer(modifier = Modifier.height(6.dp))
          Text(
            text = "Последовательные миссии по главам. Сражения с боссами, уникальные цели и сюжетные награды.",
            color = Color(0xFFD6DEE6),
            fontSize = 13.sp,
            textAlign = TextAlign.Center,
          )
        }
      }

      // Endless Rush Card
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = Color(0xFF182430),
        border = BorderStroke(2.dp, Color(0xFF38BDF8)),
        modifier = Modifier
          .fillMaxWidth()
          .weight(1f)
          .clip(RoundedCornerShape(24.dp))
          .clickable(onClick = onSelectEndless)
          .testTag("mode_endless_card"),
      ) {
        Column(
          verticalArrangement = Arrangement.Center,
          horizontalAlignment = Alignment.CenterHorizontally,
          modifier = Modifier.padding(24.dp),
        ) {
          Surface(
            shape = CircleShape,
            color = Color(0x3338BDF8),
            modifier = Modifier.size(64.dp),
          ) {
            Box(contentAlignment = Alignment.Center) {
              Icon(Icons.Filled.Warning, null, tint = Color(0xFF38BDF8), modifier = Modifier.size(34.dp))
            }
          }
          Spacer(modifier = Modifier.height(12.dp))
          Text(text = "БЕСКОНЕЧНЫЙ НАТИСК", color = Color(0xFFE0F2FE), fontSize = 24.sp, fontWeight = FontWeight.Black)
          Spacer(modifier = Modifier.height(6.dp))
          Text(
            text = "Бесконечные волны нарастающей сложности. Выживайте как можно дольше, ставьте рекорды и уничтожайте орды.",
            color = Color(0xFFD6DEE6),
            fontSize = 13.sp,
            textAlign = TextAlign.Center,
          )
        }
      }
    }
  }
}

@Composable
fun CampaignChaptersScreen(
  progress: PlayerProgressSnapshot,
  onStartMission: (CampaignMission) -> Unit,
  onOpenClasses: () -> Unit = {},
  onOpenGear: () -> Unit = {},
  onBack: () -> Unit,
) {
  var selectedChapterId by remember { mutableStateOf("ch_1") }
  val chapter = CampaignCatalog.CHAPTERS.firstOrNull { it.id == selectedChapterId } ?: CampaignCatalog.CHAPTERS.first()

  MenuScreenFrame(
    title = "КАМПАНИЯ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    Column(modifier = Modifier.fillMaxSize()) {
      // Chapter Tabs + Tactical Preparation Bar
      LazyColumn(
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        item {
          CurrentLoadoutPrepStrip(
            progress = progress,
            onOpenClasses = onOpenClasses,
            onOpenGear = onOpenGear,
          )
        }

        item {
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            CampaignCatalog.CHAPTERS.forEach { ch ->
              val active = ch.id == selectedChapterId
              Surface(
                shape = RoundedCornerShape(12.dp),
                color = if (active) ch.accentColor.copy(alpha = 0.22f) else Color(0xFF15202A),
                border = BorderStroke(
                  width = if (active) 1.5.dp else 1.dp,
                  color = if (active) ch.accentColor else Color.White.copy(alpha = 0.1f),
                ),
                modifier = Modifier
                  .weight(1f)
                  .height(48.dp)
                  .clip(RoundedCornerShape(12.dp))
                  .clickable { selectedChapterId = ch.id }
                  .testTag("chapter_tab_${ch.id}"),
              ) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 4.dp)) {
                  Text(
                    text = ch.title.substringBefore(":"),
                    color = if (active) Color.White else Color(0xFF94A3B8),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                  )
                }
              }
            }
          }
        }

        item {
          Text(
            text = chapter.subtitle,
            color = chapter.accentColor,
            fontSize = 13.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 4.dp),
          )
        }

        items(chapter.missions) { mission ->
          val isCompleted = mission.id in progress.completedCampaignMissions
          // Unlock rule: first mission of chapter 1 is always unlocked; others require previous mission completed
          val prevMissionId = CampaignCatalog.ALL_MISSIONS.getOrNull(CampaignCatalog.ALL_MISSIONS.indexOf(mission) - 1)?.id
          val isUnlocked = prevMissionId == null || prevMissionId in progress.completedCampaignMissions || isCompleted
          val missionLoc = GameCatalog.locationById(mission.locationId)

          Surface(
            shape = RoundedCornerShape(18.dp),
            color = if (isCompleted) Color(0xFF142B20) else if (isUnlocked) Color(0xFF17232E) else Color(0xFF12181F),
            border = BorderStroke(
              width = 1.dp,
              color = if (isCompleted) Color(0xFF4ADE80).copy(alpha = 0.6f) else if (isUnlocked) chapter.accentColor.copy(alpha = 0.5f) else Color.White.copy(alpha = 0.08f),
            ),
            modifier = Modifier.fillMaxWidth().testTag("mission_card_${mission.id}"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(12.dp),
              modifier = Modifier.padding(14.dp),
            ) {
              Surface(
                shape = CircleShape,
                color = if (isUnlocked) chapter.accentColor.copy(alpha = 0.2f) else Color.White.copy(alpha = 0.05f),
                modifier = Modifier.size(42.dp),
              ) {
                Box(contentAlignment = Alignment.Center) {
                  Icon(
                    imageVector = if (isCompleted) Icons.Filled.CheckCircle else if (isUnlocked) Icons.Filled.PlayArrow else Icons.Filled.Lock,
                    contentDescription = null,
                    tint = if (isCompleted) Color(0xFF4ADE80) else if (isUnlocked) chapter.accentColor else Color(0xFF64748B),
                    modifier = Modifier.size(20.dp),
                  )
                }
              }

              Column(modifier = Modifier.weight(1f)) {
                Text(text = mission.title, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text(text = mission.desc, color = Color(0xFFAAB8C5), fontSize = 12.sp)
                Text(
                  text = "${missionLoc.title} • +${mission.rewardCoins} монет • +${mission.rewardRp} ОИ",
                  color = Color(0xFFFACC15),
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Bold,
                )
              }

              Button(
                onClick = { onStartMission(mission) },
                enabled = isUnlocked,
                colors = ButtonDefaults.buttonColors(
                  containerColor = chapter.accentColor,
                  contentColor = Color(0xFF10161C),
                  disabledContainerColor = Color(0xFF232D36),
                  disabledContentColor = Color(0xFF7B8B99),
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(48.dp).testTag("mission_start_${mission.id}"),
              ) {
                Text(text = if (isCompleted) "Повтор" else "Бой", fontWeight = FontWeight.Black)
              }
            }
          }
        }
        item { Spacer(modifier = Modifier.height(12.dp)) }
      }
    }
  }
}

@Composable
fun EndlessLobbyScreen(
  progress: PlayerProgressSnapshot,
  onStartEndless: () -> Unit,
  onSelectLocation: (String) -> Unit = {},
  onOpenClasses: () -> Unit = {},
  onOpenGear: () -> Unit = {},
  onBack: () -> Unit,
) {
  val selectedLocation = GameCatalog.locationById(progress.selectedLocationId)
  MenuScreenFrame(
    title = "БЕСКОНЕЧНЫЙ НАТИСК",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    Column(
      verticalArrangement = Arrangement.spacedBy(12.dp),
      modifier = Modifier
        .fillMaxSize()
        .padding(horizontal = 16.dp, vertical = 12.dp),
    ) {
      CurrentLoadoutPrepStrip(
        progress = progress,
        onOpenClasses = onOpenClasses,
        onOpenGear = onOpenGear,
      )

      Surface(
        shape = RoundedCornerShape(22.dp),
        color = Color(0xFF17232E),
        border = BorderStroke(1.5.dp, Color(0xFF38BDF8).copy(alpha = 0.6f)),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(
          horizontalAlignment = Alignment.CenterHorizontally,
          verticalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.padding(18.dp),
        ) {
          Icon(Icons.Filled.EmojiEvents, null, tint = Color(0xFF38BDF8), modifier = Modifier.size(38.dp))
          Text(text = "РЕКОРДЫ В НАТИСКЕ", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Black)
          Spacer(modifier = Modifier.height(2.dp))
          ProfileStatLine("Максимальная волна", "${progress.endlessBestWave}")
          ProfileStatLine("Лучшее время", "${progress.endlessBestDurationSec / 60} мин ${progress.endlessBestDurationSec % 60} сек")
          ProfileStatLine("Уничтожено зомби", formatSpacedNumber(progress.endlessBestKills))
          ProfileStatLine("Побеждено боссов", "${progress.endlessBestBosses}")
        }
      }

      // Active biome selector strip (uses unlocked locations)
      Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color(0xFF15202A),
        border = BorderStroke(1.dp, selectedLocation.accentColor.copy(alpha = 0.45f)),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(
          verticalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.padding(12.dp),
        ) {
          Text(
            text = "ЛОКАЦИЯ БОЯ: ${selectedLocation.title.uppercase()}",
            color = selectedLocation.accentColor,
            fontSize = 11.sp,
            fontWeight = FontWeight.Black,
          )
          Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            GameCatalog.LOCATIONS.filter { it.id in progress.unlockedLocationIds }.take(3).forEach { loc ->
              val active = loc.id == selectedLocation.id
              Surface(
                shape = RoundedCornerShape(10.dp),
                color = if (active) loc.accentColor.copy(alpha = 0.24f) else Color(0xFF0E161E),
                border = BorderStroke(1.dp, if (active) loc.accentColor else Color.White.copy(alpha = 0.1f)),
                modifier = Modifier
                  .weight(1f)
                  .height(48.dp)
                  .clip(RoundedCornerShape(10.dp))
                  .clickable { onSelectLocation(loc.id) },
              ) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 4.dp)) {
                  Text(
                    text = loc.title.substringBefore(" "),
                    color = if (active) Color.White else Color(0xFF94A3B8),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                  )
                }
              }
            }
          }
        }
      }

      Spacer(modifier = Modifier.weight(1f))

      Button(
        onClick = onStartEndless,
        colors = ButtonDefaults.buttonColors(
          containerColor = Color(0xFF38BDF8),
          contentColor = Color(0xFF0C141C),
        ),
        shape = RoundedCornerShape(18.dp),
        modifier = Modifier
          .fillMaxWidth()
          .height(58.dp)
          .testTag("start_endless_button"),
      ) {
        Icon(Icons.Filled.PlayArrow, null, modifier = Modifier.size(26.dp))
        Spacer(modifier = Modifier.width(8.dp))
        Text(text = "НАЧАТЬ НАТИСК", fontSize = 18.sp, fontWeight = FontWeight.Black)
      }
    }
  }
}

@Composable
private fun CurrentLoadoutPrepStrip(
  progress: PlayerProgressSnapshot,
  onOpenClasses: () -> Unit,
  onOpenGear: () -> Unit,
) {
  val cls = CombatOperationsCatalog.classById(progress.selectedClassId)
  val lvl = progress.classLevelOf(cls.id)
  val sec = CombatOperationsCatalog.secondaryById(progress.selectedSecondaryId)
  val tac = CombatOperationsCatalog.tacticalById(progress.selectedTacticalId)
  val arm = CombatOperationsCatalog.armorById(progress.selectedArmorId)

  Surface(
    shape = RoundedCornerShape(16.dp),
    color = Color(0xFF141E28),
    border = BorderStroke(1.dp, cls.accentColor.copy(alpha = 0.45f)),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(
      verticalArrangement = Arrangement.spacedBy(8.dp),
      modifier = Modifier.padding(12.dp),
    ) {
      Row(
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.fillMaxWidth(),
      ) {
        Text(
          text = "БОЕЦ: ${cls.title.uppercase()} (УР. $lvl)",
          color = cls.accentColor,
          fontSize = 12.sp,
          fontWeight = FontWeight.Black,
        )
        Text(
          text = "${arm.name} • ${sec.name} • ${tac.name}",
          color = Color(0xFFCBD5E1),
          fontSize = 10.sp,
        )
      }
      Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.fillMaxWidth(),
      ) {
        OutlinedButton(
          onClick = onOpenClasses,
          border = BorderStroke(1.dp, cls.accentColor.copy(alpha = 0.5f)),
          shape = RoundedCornerShape(10.dp),
          modifier = Modifier.weight(1f).height(48.dp),
        ) {
          Text("Классы", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
        OutlinedButton(
          onClick = onOpenGear,
          border = BorderStroke(1.dp, Color(0xFF38BDF8).copy(alpha = 0.5f)),
          shape = RoundedCornerShape(10.dp),
          modifier = Modifier.weight(1f).height(48.dp),
        ) {
          Text("Снаряжение", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }
      }
    }
  }
}

@Composable
fun CampaignResultsScreen(
  result: CampaignMissionResult,
  onReturnMenu: () -> Unit,
  onNextMission: () -> Unit,
) {
  Box(
    contentAlignment = Alignment.Center,
    modifier = Modifier
      .fillMaxSize()
      .background(Color.Black.copy(alpha = 0.75f))
      .padding(24.dp),
  ) {
    Surface(
      shape = RoundedCornerShape(26.dp),
      color = Color(0xF517232E),
      border = BorderStroke(1.5.dp, if (result.success) Color(0xFF4ADE80) else Color(0xFFEF4444)),
      modifier = Modifier.fillMaxWidth(),
    ) {
      Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.padding(24.dp),
      ) {
        Text(
          text = if (result.success) "МИССИЯ ВЫПОЛНЕНА!" else "МИССИЯ ПРОВАЛЕНА",
          color = if (result.success) Color(0xFF4ADE80) else Color(0xFFEF4444),
          fontSize = 22.sp,
          fontWeight = FontWeight.Black,
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(text = result.missionTitle, color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(18.dp))

        Surface(
          shape = RoundedCornerShape(16.dp),
          color = Color(0xFF0F1820),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(16.dp),
          ) {
            GameOverStatRow("Уничтожено зомби", formatSpacedNumber(result.kills), Color.White)
            GameOverStatRow("Получено монет", "+${formatSpacedNumber(result.coinsEarned)}", Color(0xFFFACC15))
            GameOverStatRow("Получено ОИ", "+${result.rpEarned} ОИ", Color(0xFFDDD6FE))
          }
        }

        Spacer(modifier = Modifier.height(20.dp))

        if (result.success && result.nextMissionId != null) {
          Button(
            onClick = onNextMission,
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF4ADE80), contentColor = Color(0xFF10161C)),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth().height(48.dp),
          ) {
            Text("Следующая миссия", fontWeight = FontWeight.Black)
          }
          Spacer(modifier = Modifier.height(10.dp))
        }

        OutlinedButton(
          onClick = onReturnMenu,
          border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f)),
          shape = RoundedCornerShape(14.dp),
          modifier = Modifier.fillMaxWidth().height(48.dp),
        ) {
          Icon(Icons.Filled.Refresh, null, tint = Color.White)
          Spacer(modifier = Modifier.width(8.dp))
          Text("В меню", color = Color.White, fontWeight = FontWeight.Bold)
        }
      }
    }
  }
}

@Composable
fun EndlessResultsScreen(
  result: EndlessRunResult,
  onPlayAgain: () -> Unit,
  onReturnMenu: () -> Unit,
) {
  Box(
    contentAlignment = Alignment.Center,
    modifier = Modifier
      .fillMaxSize()
      .background(Color.Black.copy(alpha = 0.75f))
      .padding(24.dp),
  ) {
    Surface(
      shape = RoundedCornerShape(26.dp),
      color = Color(0xF517232E),
      border = BorderStroke(1.5.dp, Color(0xFF38BDF8)),
      modifier = Modifier.fillMaxWidth(),
    ) {
      Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.padding(24.dp),
      ) {
        if (result.isNewRecord) {
          Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFACC15)) {
            Text("★ НОВЫЙ РЕКОРД! ★", color = Color(0xFF1A1404), fontSize = 11.sp, fontWeight = FontWeight.Black, modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
          }
          Spacer(modifier = Modifier.height(8.dp))
        }
        Text(text = "НАТИСК ЗАВЕРШЕН", color = Color(0xFF38BDF8), fontSize = 22.sp, fontWeight = FontWeight.Black)
        Spacer(modifier = Modifier.height(18.dp))

        Surface(
          shape = RoundedCornerShape(16.dp),
          color = Color(0xFF0F1820),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(16.dp),
          ) {
            GameOverStatRow("Достигнутая волна", "${result.wave}", Color(0xFF38BDF8))
            GameOverStatRow("Продолжительность", "${result.durationSec / 60} мин ${result.durationSec % 60} сек", Color.White)
            GameOverStatRow("Уничтожено зомби", formatSpacedNumber(result.kills), Color(0xFFBBE48B))
            GameOverStatRow("Побеждено боссов", "${result.bossesDefeated}", Color(0xFFFF453A))
            GameOverStatRow("Получено монет", "+${formatSpacedNumber(result.coinsEarned)}", Color(0xFFFACC15))
            GameOverStatRow("Получено ОИ", "+${result.rpEarned} ОИ", Color(0xFFDDD6FE))
          }
        }

        Spacer(modifier = Modifier.height(20.dp))

        Button(
          onClick = onPlayAgain,
          colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF38BDF8), contentColor = Color(0xFF10161C)),
          shape = RoundedCornerShape(14.dp),
          modifier = Modifier.fillMaxWidth().height(48.dp),
        ) {
          Icon(Icons.Filled.Refresh, null)
          Spacer(modifier = Modifier.width(8.dp))
          Text("Ещё раз", fontWeight = FontWeight.Black)
        }
        Spacer(modifier = Modifier.height(10.dp))
        OutlinedButton(
          onClick = onReturnMenu,
          border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f)),
          shape = RoundedCornerShape(14.dp),
          modifier = Modifier.fillMaxWidth().height(48.dp),
        ) {
          Text("В меню", color = Color.White, fontWeight = FontWeight.Bold)
        }
      }
    }
  }
}

@Composable
private fun ProfileStatLine(label: String, value: String) {
  Row(
    horizontalArrangement = Arrangement.SpaceBetween,
    modifier = Modifier.fillMaxWidth(),
  ) {
    Text(text = label, color = Color.White.copy(alpha = 0.7f), fontSize = 13.sp)
    Text(text = value, color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold)
  }
}

@Composable
private fun GameOverStatRow(label: String, value: String, valueColor: Color) {
  Row(
    horizontalArrangement = Arrangement.SpaceBetween,
    modifier = Modifier.fillMaxWidth(),
  ) {
    Text(text = label, color = Color.White.copy(alpha = 0.7f), fontSize = 13.sp)
    Text(text = value, color = valueColor, fontSize = 14.sp, fontWeight = FontWeight.Bold)
  }
}


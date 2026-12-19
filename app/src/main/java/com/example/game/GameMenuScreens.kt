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
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteForever
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.TrackChanges
import androidx.compose.material.icons.filled.MilitaryTech
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Speed
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt

@Composable
internal fun MenuScreenFrame(
  title: String,
  coins: Int,
  researchPoints: Int = 0,
  onBack: () -> Unit,
  content: @Composable () -> Unit,
) {
  Column(
    modifier = Modifier
      .fillMaxSize()
      .background(Color(0xE80F1820))
      .windowInsetsPadding(WindowInsets.safeDrawing),
  ) {
    Row(
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.spacedBy(6.dp),
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 10.dp, vertical = 8.dp),
    ) {
      IconButton(
        onClick = onBack,
        modifier = Modifier.testTag("submenu_back_button"),
      ) {
        Icon(
          imageVector = Icons.AutoMirrored.Filled.ArrowBack,
          contentDescription = "Назад",
          tint = Color.White,
        )
      }
      Text(
        text = title,
        color = Color.White,
        fontSize = 18.sp,
        fontWeight = FontWeight.Black,
        letterSpacing = 0.4.sp,
        modifier = Modifier.weight(1f),
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
      )
      Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color(0xD91E1636),
        border = BorderStroke(1.dp, Color(0xFFA78BFA).copy(alpha = 0.65f)),
        modifier = Modifier.testTag("submenu_rp_pill"),
      ) {
        Text(
          text = "◆ $researchPoints",
          color = Color(0xFFDDD6FE),
          fontSize = 12.sp,
          fontWeight = FontWeight.ExtraBold,
          modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
        )
      }
      Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color(0xD92B210B),
        border = BorderStroke(1.dp, Color(0xFFFACC15).copy(alpha = 0.65f)),
      ) {
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(4.dp),
          modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
        ) {
          Icon(
            imageVector = Icons.Filled.MonetizationOn,
            contentDescription = null,
            tint = Color(0xFFFACC15),
            modifier = Modifier.size(15.dp),
          )
          Text(
            text = formatSpacedNumber(coins),
            color = Color(0xFFFEF08A),
            fontSize = 12.sp,
            fontWeight = FontWeight.ExtraBold,
          )
        }
      }
    }
    Box(modifier = Modifier.weight(1f)) {
      content()
    }
  }
}

private fun upgradeIcon(type: UpgradeType): ImageVector = when (type) {
  UpgradeType.DAMAGE -> Icons.Filled.Bolt
  UpgradeType.FIRE_RATE -> Icons.Filled.Speed
  UpgradeType.HEALTH -> Icons.Filled.Favorite
  UpgradeType.SHIELD -> Icons.Filled.Shield
  UpgradeType.MAGNET -> Icons.Filled.TrackChanges
  UpgradeType.CRIT -> Icons.Filled.AutoAwesome
}

@Composable
fun UpgradesScreen(
  progress: PlayerProgressSnapshot,
  onBuy: (UpgradeType) -> Unit,
  onBack: () -> Unit,
) {
  MenuScreenFrame(
    title = "ПРОКАЧКА",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
      verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
      items(UpgradeType.entries) { type ->
        val lvl = progress.levelOf(type)
        val isMax = lvl >= type.maxLevel
        val cost = type.costForNextLevel(lvl)
        val canAfford = !isMax && progress.coins >= cost
        Surface(
          shape = RoundedCornerShape(18.dp),
          color = Color(0xFF17232E),
          border = BorderStroke(1.dp, type.accent.copy(alpha = 0.42f)),
          modifier = Modifier.fillMaxWidth().testTag("upgrade_card_${type.key}"),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.padding(14.dp),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
              Surface(
                shape = RoundedCornerShape(14.dp),
                color = type.accent.copy(alpha = 0.16f),
                modifier = Modifier.size(46.dp),
              ) {
                Box(contentAlignment = Alignment.Center) {
                  Icon(
                    imageVector = upgradeIcon(type),
                    contentDescription = type.title,
                    tint = type.accent,
                    modifier = Modifier.size(24.dp),
                  )
                }
              }
              Column(modifier = Modifier.weight(1f)) {
                Text(
                  text = type.title,
                  color = Color.White,
                  fontSize = 15.sp,
                  fontWeight = FontWeight.ExtraBold,
                )
                Text(
                  text = type.description,
                  color = Color(0xFFAAB8C5),
                  fontSize = 12.sp,
                )
              }
              Surface(
                shape = RoundedCornerShape(10.dp),
                color = Color(0xFF0E171F),
              ) {
                Text(
                  text = "Ур. $lvl / ${type.maxLevel}",
                  color = type.accent,
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Bold,
                  modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                )
              }
            }

            LinearProgressIndicator(
              progress = { lvl.toFloat() / type.maxLevel.toFloat() },
              color = type.accent,
              trackColor = Color.White.copy(alpha = 0.12f),
              strokeCap = StrokeCap.Round,
              modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(4.dp)),
            )

            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.SpaceBetween,
              modifier = Modifier.fillMaxWidth(),
            ) {
              Text(
                text = if (isMax) {
                  "Сейчас: ${type.statLabel(lvl)} (МАКС)"
                } else {
                  "${type.statLabel(lvl)} → ${type.statLabel(lvl + 1)}"
                },
                color = Color(0xFFDDE5EC),
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
              )

              Button(
                onClick = { onBuy(type) },
                enabled = canAfford,
                colors = ButtonDefaults.buttonColors(
                  containerColor = type.accent,
                  contentColor = Color(0xFF14181D),
                  disabledContainerColor = Color(0xFF28343F),
                  disabledContentColor = Color(0xFF7B8B99),
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(48.dp).testTag("upgrade_buy_${type.key}"),
              ) {
                Text(
                  text = if (isMax) "МАКС" else "Улучшить • ${formatSpacedNumber(cost)}",
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Black,
                )
              }
            }
          }
        }
      }
      item { Spacer(modifier = Modifier.height(12.dp)) }
    }
  }
}

@Composable
fun WeaponsScreen(
  progress: PlayerProgressSnapshot,
  onBack: () -> Unit,
) {
  val dmgBonusFactor = 1.0 + progress.damageLevel * 0.06
  MenuScreenFrame(
    title = "ОРУЖИЕ (${progress.unlockedWeaponIds.size}/25)",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
      verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      items(GameCatalog.WEAPONS) { w ->
        val unlocked = w.id in progress.unlockedWeaponIds || progress.bestWeaponProgress >= w.unlockHp
        val boostedDmg = (w.baseDamage * dmgBonusFactor).roundToInt()
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = if (unlocked) Color(0xFF1A2835) else Color(0xFF131D25),
          border = BorderStroke(
            width = 1.dp,
            color = if (unlocked) w.accentColor.copy(alpha = 0.6f) else Color.White.copy(alpha = 0.08f),
          ),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
          ) {
            Surface(
              shape = CircleShape,
              color = if (unlocked) w.accentColor.copy(alpha = 0.22f) else Color.White.copy(alpha = 0.06f),
              modifier = Modifier.size(38.dp),
            ) {
              Box(contentAlignment = Alignment.Center) {
                Text(
                  text = "${w.id}",
                  color = if (unlocked) w.accentColor else Color(0xFF6B7C8A),
                  fontSize = 13.sp,
                  fontWeight = FontWeight.Black,
                )
              }
            }
            Column(modifier = Modifier.weight(1f)) {
              Text(
                text = w.name,
                color = if (unlocked) Color.White else Color(0xFF8C9BA8),
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
              )
              Text(
                text = "Урон: $boostedDmg (база ${w.baseDamage})",
                color = if (unlocked) Color(0xFFFFE599) else Color(0xFF6C7B88),
                fontSize = 12.sp,
              )
            }
            Column(horizontalAlignment = Alignment.End) {
              Icon(
                imageVector = if (unlocked) Icons.Filled.CheckCircle else Icons.Filled.Lock,
                contentDescription = null,
                tint = if (unlocked) Color(0xFF4ADE80) else Color(0xFF64748B),
                modifier = Modifier.size(18.dp),
              )
              Text(
                text = if (w.unlockHp == 0) "Старт" else formatSpacedNumber(w.unlockHp),
                color = Color(0xFF9FB0BE),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
              )
            }
          }
        }
      }
      item { Spacer(modifier = Modifier.height(12.dp)) }
    }
  }
}

@Composable
fun LocationsScreen(
  progress: PlayerProgressSnapshot,
  onSelect: (String) -> Unit,
  onBack: () -> Unit,
) {
  MenuScreenFrame(
    title = "ЛОКАЦИИ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
      verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
      items(GameCatalog.LOCATIONS) { loc ->
        val unlocked = loc.id in progress.unlockedLocationIds || progress.totalKills >= loc.requiredKills
        val selected = progress.selectedLocationId == loc.id
        val ratio = if (loc.requiredKills > 0) {
          (progress.totalKills.toFloat() / loc.requiredKills.toFloat()).coerceIn(0f, 1f)
        } else 1f

        Surface(
          shape = RoundedCornerShape(20.dp),
          color = loc.surfaceColor,
          border = BorderStroke(
            width = if (selected) 2.dp else 1.dp,
            color = if (selected) loc.accentColor else loc.accentColor.copy(alpha = 0.38f),
          ),
          modifier = Modifier.fillMaxWidth().testTag("location_card_${loc.id}"),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(16.dp),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.SpaceBetween,
              modifier = Modifier.fillMaxWidth(),
            ) {
              Surface(
                shape = RoundedCornerShape(8.dp),
                color = loc.accentColor.copy(alpha = 0.22f),
              ) {
                Text(
                  text = loc.badge,
                  color = loc.accentColor,
                  fontSize = 10.sp,
                  fontWeight = FontWeight.Black,
                  letterSpacing = 1.0.sp,
                  modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                )
              }
              if (unlocked) {
                Text(
                  text = if (selected) "АКТИВНА" else "ДОСТУПНА",
                  color = if (selected) Color(0xFF4ADE80) else Color(0xFFDDE5EC),
                  fontSize = 11.sp,
                  fontWeight = FontWeight.ExtraBold,
                )
              } else {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                  Icon(Icons.Filled.Lock, null, tint = Color(0xFFCBD5E1), modifier = Modifier.size(14.dp))
                  Text(
                    text = "${formatSpacedNumber(progress.totalKills)} / ${formatSpacedNumber(loc.requiredKills)} убийств",
                    color = Color(0xFFCBD5E1),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                  )
                }
              }
            }

            Text(
              text = loc.title,
              color = Color.White,
              fontSize = 18.sp,
              fontWeight = FontWeight.Black,
            )
            Text(
              text = loc.subtitle,
              color = Color(0xFFD6DEE6),
              fontSize = 12.sp,
            )

            TacticsCatalog.LOCATION_CONDITIONS[loc.id]?.let { cond ->
              Surface(
                shape = RoundedCornerShape(12.dp),
                color = Color.Black.copy(alpha = 0.28f),
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.08f)),
                modifier = Modifier.fillMaxWidth(),
              ) {
                Column(
                  verticalArrangement = Arrangement.spacedBy(3.dp),
                  modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                ) {
                  cond.hazards.forEach { hazard ->
                    Text(
                      text = "⚠ $hazard",
                      color = Color(0xFFFCA5A5),
                      fontSize = 11.sp,
                    )
                  }
                  Text(
                    text = "✦ ${cond.buff}",
                    color = Color(0xFF86EFAC),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                  )
                }
              }
            }

            if (!unlocked) {
              LinearProgressIndicator(
                progress = { ratio },
                color = loc.accentColor,
                trackColor = Color.Black.copy(alpha = 0.35f),
                strokeCap = StrokeCap.Round,
                modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(4.dp)),
              )
            }

            Row(
              horizontalArrangement = Arrangement.End,
              modifier = Modifier.fillMaxWidth(),
            ) {
              Button(
                onClick = { onSelect(loc.id) },
                enabled = unlocked && !selected,
                colors = ButtonDefaults.buttonColors(
                  containerColor = loc.accentColor,
                  contentColor = Color(0xFF10161C),
                  disabledContainerColor = if (selected) Color(0xFF1F4B30) else Color.Black.copy(alpha = 0.32f),
                  disabledContentColor = if (selected) Color(0xFF86EFAC) else Color(0xFF94A3B8),
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(48.dp).testTag("location_select_${loc.id}"),
              ) {
                Text(
                  text = if (selected) "Выбрано" else if (unlocked) "Выбрать" else "Закрыто",
                  fontWeight = FontWeight.ExtraBold,
                )
              }
            }
          }
        }
      }
      item { Spacer(modifier = Modifier.height(12.dp)) }
    }
  }
}

@Composable
fun ProfileScreen(
  progress: PlayerProgressSnapshot,
  onOpenRanks: () -> Unit,
  onBack: () -> Unit,
) {
  val rank = GameCatalog.rankForKills(progress.totalKills)
  val nextRank = GameCatalog.nextRankAfter(progress.totalKills)
  val rankRatio = if (nextRank != null) {
    val span = (nextRank.requiredKills - rank.requiredKills).coerceAtLeast(1)
    ((progress.totalKills - rank.requiredKills).toFloat() / span.toFloat()).coerceIn(0f, 1f)
  } else 1f

  MenuScreenFrame(
    title = "ПРОФИЛЬ БОЙЦА",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      item {
        Surface(
          shape = RoundedCornerShape(22.dp),
          color = Color(0xFF17232E),
          border = BorderStroke(1.5.dp, rank.badgeColor.copy(alpha = 0.6f)),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(20.dp),
          ) {
            Surface(
              shape = CircleShape,
              color = rank.badgeColor.copy(alpha = 0.2f),
              modifier = Modifier.size(64.dp),
            ) {
              Box(contentAlignment = Alignment.Center) {
                Icon(Icons.Filled.MilitaryTech, null, tint = rank.badgeColor, modifier = Modifier.size(38.dp))
              }
            }
            Text(text = rank.title, color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Black)
            Text(
              text = if (nextRank != null) {
                "До «${nextRank.title}»: ${formatSpacedNumber(nextRank.requiredKills - progress.totalKills)} убийств"
              } else {
                "Максимальное воинское звание!"
              },
              color = rank.badgeColor,
              fontSize = 12.sp,
              fontWeight = FontWeight.Bold,
            )
            LinearProgressIndicator(
              progress = { rankRatio },
              color = rank.badgeColor,
              trackColor = Color.White.copy(alpha = 0.14f),
              strokeCap = StrokeCap.Round,
              modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)),
            )
            OutlinedButton(
              onClick = onOpenRanks,
              modifier = Modifier.height(48.dp),
            ) {
              Text("Все звания")
            }
          }
        }
      }

      item {
        Surface(
          shape = RoundedCornerShape(18.dp),
          color = Color(0xFF16212C),
          border = BorderStroke(1.dp, Color.White.copy(alpha = 0.08f)),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.padding(16.dp),
          ) {
            Text("РЕКОРДЫ И СТАТИСТИКА", color = Color(0xFFF5A623), fontSize = 12.sp, fontWeight = FontWeight.Black, letterSpacing = 0.8.sp)
            ProfileStatLine("Всего уничтожено зомби", formatSpacedNumber(progress.totalKills))
            ProfileStatLine("Побеждено боссов", "${progress.bossKills} (Король: ${progress.kingKills})")
            ProfileStatLine("Лучший забег (убийств)", formatSpacedNumber(progress.bestKillsInRun))
            ProfileStatLine("Лучший забег (монет)", formatSpacedNumber(progress.bestCoinsInRun))
            ProfileStatLine("Рекорд прогресса оружия", formatSpacedNumber(progress.bestWeaponProgress))
            ProfileStatLine("Всего вылазок", formatSpacedNumber(progress.totalRuns))
            ProfileStatLine("Открыто оружия", "${progress.unlockedWeaponIds.size} / 25")
            ProfileStatLine("Открыто локаций", "${progress.unlockedLocationIds.size} / 6")
            ProfileStatLine("Очки исследований (ОИ)", formatSpacedNumber(progress.researchPoints))
            ProfileStatLine("Изучено технологий", "${TacticsCatalog.countTechLevels(progress)} ур.")
            ProfileStatLine("Модификаций оружия", "${progress.unlockedModIds.size} / 15")
            ProfileStatLine("Достижения", "${progress.claimedAchievements.size} / ${TacticsCatalog.ACHIEVEMENTS.size}")
            ProfileStatLine("Облик бойца", TacticsCatalog.skinById(progress.selectedSkinId).title)
            val cls = CombatOperationsCatalog.classById(progress.selectedClassId)
            ProfileStatLine("Активный класс", "${cls.title} (Ур. ${progress.classLevelOf(cls.id)})")
            ProfileStatLine("Использований снаряжения", formatSpacedNumber(progress.gearUsesCount))
            ProfileStatLine("Случайных событий", formatSpacedNumber(progress.totalEventsCompleted))
            ProfileStatLine("Награды за события", "${formatSpacedNumber(progress.eventRewardsEarned)} монет")
          }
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
    Text(text = label, color = Color(0xFFAAB8C5), fontSize = 13.sp)
    Text(text = value, color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.ExtraBold)
  }
}

@Composable
fun RanksScreen(
  progress: PlayerProgressSnapshot,
  onBack: () -> Unit,
) {
  val currentRank = GameCatalog.rankForKills(progress.totalKills)
  MenuScreenFrame(
    title = "ВОИНСКИЕ ЗВАНИЯ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
      verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      items(GameCatalog.RANKS) { r ->
        val achieved = progress.totalKills >= r.requiredKills
        val isCurrent = r.id == currentRank.id
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = if (isCurrent) Color(0xFF262010) else Color(0xFF16212C),
          border = BorderStroke(
            width = if (isCurrent) 1.5.dp else 1.dp,
            color = if (achieved) r.badgeColor.copy(alpha = 0.65f) else Color.White.copy(alpha = 0.08f),
          ),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
          ) {
            Icon(
              imageVector = Icons.Filled.MilitaryTech,
              contentDescription = null,
              tint = if (achieved) r.badgeColor else Color(0xFF5A6B78),
              modifier = Modifier.size(28.dp),
            )
            Column(modifier = Modifier.weight(1f)) {
              Text(
                text = r.title,
                color = if (achieved) Color.White else Color(0xFF8C9BA8),
                fontSize = 15.sp,
                fontWeight = if (isCurrent) FontWeight.Black else FontWeight.Bold,
              )
              Text(
                text = "${formatSpacedNumber(r.requiredKills)} убийств",
                color = if (achieved) r.badgeColor else Color(0xFF6B7C8A),
                fontSize = 12.sp,
              )
            }
            if (isCurrent) {
              Text("ТЕКУЩЕЕ", color = Color(0xFFFACC15), fontSize = 10.sp, fontWeight = FontWeight.Black)
            } else if (achieved) {
              Icon(Icons.Filled.CheckCircle, null, tint = Color(0xFF4ADE80), modifier = Modifier.size(20.dp))
            } else {
              Icon(Icons.Filled.Lock, null, tint = Color(0xFF64748B), modifier = Modifier.size(18.dp))
            }
          }
        }
      }
      item { Spacer(modifier = Modifier.height(12.dp)) }
    }
  }
}

@Composable
fun SettingsScreen(
  progress: PlayerProgressSnapshot,
  graphicsInfoText: String,
  onSelectGraphicsQuality: (String) -> Unit,
  onToggleSound: (Boolean) -> Unit,
  onToggleVibration: (Boolean) -> Unit,
  onToggleParticles: (Boolean) -> Unit,
  onToggleDamagePopups: (Boolean) -> Unit,
  onResetProgress: () -> Unit,
  onBack: () -> Unit,
) {
  var confirmReset by remember { mutableStateOf(false) }

  MenuScreenFrame(
    title = "НАСТРОЙКИ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    Column(
      verticalArrangement = Arrangement.spacedBy(10.dp),
      modifier = Modifier
        .fillMaxSize()
        .verticalScroll(rememberScrollState())
        .padding(horizontal = 16.dp, vertical = 12.dp),
    ) {
      GraphicsQualityCard(
        selectedQuality = normalizeGraphicsQuality(progress.graphicsQuality),
        graphicsInfoText = graphicsInfoText,
        onSelectQuality = onSelectGraphicsQuality,
      )
      SettingsToggleRow("Звуковые эффекты", progress.soundEnabled, onToggleSound)
      SettingsToggleRow("Вибрация при ударах", progress.vibrationEnabled, onToggleVibration)
      SettingsToggleRow("Частицы и погода (FPS)", progress.showParticles, onToggleParticles)
      SettingsToggleRow("Всплывающие цифры урона", progress.showDamagePopups, onToggleDamagePopups)

      Spacer(modifier = Modifier.height(12.dp))

      OutlinedButton(
        onClick = { confirmReset = true },
        border = BorderStroke(1.dp, Color(0xFFFF453A).copy(alpha = 0.65f)),
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier.fillMaxWidth().height(48.dp).testTag("settings_reset_progress_button"),
      ) {
        Icon(Icons.Filled.DeleteForever, null, tint = Color(0xFFFF6961))
        Spacer(modifier = Modifier.width(8.dp))
        Text("Сбросить весь прогресс", color = Color(0xFFFF8F8A), fontWeight = FontWeight.Bold)
      }
      Spacer(modifier = Modifier.height(12.dp))
    }
  }

  if (confirmReset) {
    AlertDialog(
      onDismissRequest = { confirmReset = false },
      title = { Text("Сброс прогресса") },
      text = { Text("Удалить монеты, ОИ, технологии, модификации, достижения, облики, звания, рекорды и локации?") },
      confirmButton = {
        Button(
          onClick = {
            confirmReset = false
            onResetProgress()
          },
          colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
        ) {
          Text("Сбросить")
        }
      },
      dismissButton = {
        TextButton(onClick = { confirmReset = false }) {
          Text("Отмена")
        }
      },
    )
  }
}

@Composable
private fun SettingsToggleRow(
  label: String,
  checked: Boolean,
  onCheckedChange: (Boolean) -> Unit,
) {
  Surface(
    shape = RoundedCornerShape(16.dp),
    color = Color(0xFF17232E),
    border = BorderStroke(1.dp, Color.White.copy(alpha = 0.08f)),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Row(
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
      modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
    ) {
      Text(
        text = label,
        color = Color.White,
        fontSize = 14.sp,
        fontWeight = FontWeight.SemiBold,
        modifier = Modifier.weight(1f),
      )
      Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
  }
}

@Composable
private fun GraphicsQualityCard(
  selectedQuality: String,
  graphicsInfoText: String,
  onSelectQuality: (String) -> Unit,
) {
  val modeDescription = when (selectedQuality) {
    "low" -> "1.0× разрешение, тени выкл., текстуры 256px — максимум FPS"
    "medium" -> "До 2.0× разрешение, мягкие тени 1024px, текстуры 512px"
    else -> "Полное разрешение экрана, тени 2048px, AA, ACES свет, текстуры 1024px"
  }
  val options = listOf(
    "low" to "LOW",
    "medium" to "MEDIUM",
    "high" to "HIGH",
  )

  Surface(
    shape = RoundedCornerShape(18.dp),
    color = Color(0xFF17232E),
    border = BorderStroke(1.dp, Color(0xFFF5A623).copy(alpha = 0.35f)),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(
      verticalArrangement = Arrangement.spacedBy(10.dp),
      modifier = Modifier.padding(14.dp),
    ) {
      Text(
        text = "КАЧЕСТВО ГРАФИКИ",
        color = Color(0xFFF5A623),
        fontSize = 12.sp,
        fontWeight = FontWeight.Black,
        letterSpacing = 0.8.sp,
      )

      Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.fillMaxWidth(),
      ) {
        options.forEach { (key, label) ->
          val isSelected = selectedQuality == key
          val accent = when (key) {
            "low" -> Color(0xFF38BDF8)
            "medium" -> Color(0xFFFACC15)
            else -> Color(0xFF4ADE80)
          }
          Surface(
            shape = RoundedCornerShape(12.dp),
            color = if (isSelected) accent.copy(alpha = 0.22f) else Color(0xFF0E171F),
            border = BorderStroke(
              width = if (isSelected) 1.5.dp else 1.dp,
              color = if (isSelected) accent else Color.White.copy(alpha = 0.12f),
            ),
            modifier = Modifier
              .weight(1f)
              .height(48.dp)
              .clip(RoundedCornerShape(12.dp))
              .clickable { onSelectQuality(key) }
              .testTag("graphics_$key"),
          ) {
            Box(contentAlignment = Alignment.Center) {
              Text(
                text = label,
                color = if (isSelected) accent else Color(0xFFAAB8C5),
                fontSize = 12.sp,
                fontWeight = if (isSelected) FontWeight.Black else FontWeight.Bold,
                letterSpacing = 0.6.sp,
              )
            }
          }
        }
      }

      Text(
        text = modeDescription,
        color = Color(0xFFD6DEE6),
        fontSize = 12.sp,
      )

      if (graphicsInfoText.isNotEmpty()) {
        Surface(
          shape = RoundedCornerShape(10.dp),
          color = Color(0xFF0C141B),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Text(
            text = "Буфер: $graphicsInfoText",
            color = Color(0xFF93C5FD),
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
          )
        }
      }
    }
  }
}

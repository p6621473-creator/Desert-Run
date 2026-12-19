package com.example.game

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import kotlinx.coroutines.delay

@Composable
fun GameHudOverlay(
  state: GameUiState,
  onTogglePause: () -> Unit,
  onReset: () -> Unit,
  onReturnToMenu: () -> Unit,
  onRetry: () -> Unit,
  onBannerDismissed: (Long) -> Unit,
  modifier: Modifier = Modifier,
) {
  val banner = state.unlockedWeaponBanner
  LaunchedEffect(banner?.id) {
    val activeId = banner?.id ?: return@LaunchedEffect
    delay(2600L)
    onBannerDismissed(activeId)
  }

  val targetWeaponProgress = if (state.barrelMaxHp > 0) {
    ((state.barrelMaxHp - state.barrelHp).toFloat() / state.barrelMaxHp.toFloat()).coerceIn(0f, 1f)
  } else {
    1f
  }
  val weaponProgress by animateFloatAsState(
    targetValue = targetWeaponProgress,
    animationSpec = tween(durationMillis = 160),
    label = "weapon_progress",
  )

  val targetBossProgress = if (state.bossMaxHp > 0) {
    (state.bossHp.toFloat() / state.bossMaxHp.toFloat()).coerceIn(0f, 1f)
  } else {
    0f
  }
  val bossProgress by animateFloatAsState(
    targetValue = targetBossProgress,
    animationSpec = tween(durationMillis = 120),
    label = "boss_progress",
  )

  val isMultActive = state.damageMult > 1 && state.multSecondsLeft > 0

  val isPlaying = state.status is EngineStatus.Ready && state.destination == MenuDestination.PLAYING

  Box(modifier = modifier.fillMaxSize()) {
    // High-readability Top Telemetry, Weapon Progress, Boss Bar & Controls
    AnimatedVisibility(
      visible = isPlaying,
      enter = fadeIn(tween(220)),
      exit = fadeOut(tween(150)),
      modifier = Modifier
        .align(Alignment.TopCenter)
        .fillMaxWidth()
        .windowInsetsPadding(WindowInsets.safeDrawing)
        .padding(horizontal = 12.dp, vertical = 10.dp),
    ) {
      Column(
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          // Weapon + Next Weapon Progress card (with active lane indicator dots)
          Surface(
            shape = RoundedCornerShape(18.dp),
            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.88f),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.4f)),
            modifier = Modifier
              .weight(1f)
              .testTag("lane_indicator_pill"),
          ) {
            Column(
              verticalArrangement = Arrangement.spacedBy(6.dp),
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(7.dp),
                modifier = Modifier.fillMaxWidth(),
              ) {
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                  val laneColors = listOf(Color(0xFF38BDF8), Color(0xFFE05246), Color(0xFFF5A623))
                  for (lane in 1..3) {
                    val active = lane == state.activeLane
                    Box(
                      modifier = Modifier
                        .size(if (active) 9.dp else 6.dp)
                        .clip(CircleShape)
                        .background(
                          if (active) laneColors[lane - 1]
                          else laneColors[lane - 1].copy(alpha = 0.35f),
                        ),
                    )
                  }
                }
                Text(
                  text = state.weaponName,
                  color = MaterialTheme.colorScheme.onSurface,
                  fontSize = 13.sp,
                  fontWeight = FontWeight.Bold,
                  maxLines = 1,
                  overflow = TextOverflow.Ellipsis,
                  modifier = Modifier.weight(1f, fill = false),
                )
                Spacer(modifier = Modifier.weight(1f))
                Text(
                  text = if (state.barrelMaxHp > 0 && state.barrelHp > 0) {
                    stringResource(R.string.hud_next_weapon_label, state.nextWeaponName)
                  } else {
                    stringResource(R.string.hud_barrel_max)
                  },
                  color = MaterialTheme.colorScheme.primary,
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Bold,
                  maxLines = 1,
                  overflow = TextOverflow.Ellipsis,
                )
              }

              LinearProgressIndicator(
                progress = { weaponProgress },
                color = MaterialTheme.colorScheme.primary,
                trackColor = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.16f),
                strokeCap = StrokeCap.Round,
                modifier = Modifier
                  .fillMaxWidth()
                  .height(6.dp)
                  .clip(RoundedCornerShape(4.dp))
                  .testTag("weapon_progress_bar"),
              )
              Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth(),
              ) {
                Text(
                  text = stringResource(R.string.hud_game_over_stat_progress),
                  color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.65f),
                  fontSize = 10.sp,
                  fontWeight = FontWeight.Medium,
                  maxLines = 1,
                )
                Text(
                  text = stringResource(
                    R.string.hud_weapon_progress_ratio,
                    formatSpacedNumber(state.weaponProgress),
                    formatSpacedNumber(state.nextWeaponUnlockHp),
                  ),
                  color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.9f),
                  fontSize = 10.sp,
                  fontWeight = FontWeight.Bold,
                  maxLines = 1,
                  modifier = Modifier.testTag("weapon_progress_text"),
                )
              }
            }
          }

          // Control action icons (48dp touch targets)
          Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            IconButton(
              onClick = onReset,
              colors = IconButtonDefaults.iconButtonColors(
                containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.88f),
                contentColor = MaterialTheme.colorScheme.onSurface,
              ),
              modifier = Modifier.testTag("reset_button"),
            ) {
              Icon(
                imageVector = Icons.Filled.Refresh,
                contentDescription = stringResource(R.string.hud_reset),
                modifier = Modifier.size(22.dp),
              )
            }

            IconButton(
              onClick = onTogglePause,
              enabled = !state.isGameOver,
              colors = IconButtonDefaults.iconButtonColors(
                containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.88f),
                contentColor = MaterialTheme.colorScheme.primary,
              ),
              modifier = Modifier.testTag("pause_button"),
            ) {
              Icon(
                imageVector = if (state.isPaused) Icons.Filled.PlayArrow else Icons.Filled.Pause,
                contentDescription = stringResource(
                  if (state.isPaused) R.string.hud_resume else R.string.hud_pause,
                ),
                modifier = Modifier.size(24.dp),
              )
            }
          }
        }

        // High-contrast combat telemetry pills: Damage (+Multiplier), Kills, Shield
        Row(
          horizontalArrangement = Arrangement.spacedBy(6.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Surface(
            shape = RoundedCornerShape(14.dp),
            color = if (isMultActive) Color(0xE6332608) else MaterialTheme.colorScheme.surface.copy(alpha = 0.88f),
            border = BorderStroke(
              width = if (isMultActive) 1.5.dp else 1.dp,
              color = if (isMultActive) Color(0xFFFACC15) else MaterialTheme.colorScheme.primary.copy(alpha = 0.38f),
            ),
            modifier = Modifier.testTag("damage_pill"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(4.dp),
              modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
            ) {
              Icon(
                imageVector = Icons.Filled.Bolt,
                contentDescription = null,
                tint = if (isMultActive) Color(0xFFFACC15) else MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(16.dp),
              )
              Text(
                text = stringResource(R.string.hud_damage_label, state.damage),
                color = if (isMultActive) Color(0xFFFEF08A) else MaterialTheme.colorScheme.onSurface,
                fontSize = 13.sp,
                fontWeight = FontWeight.ExtraBold,
              )
              if (isMultActive) {
                Surface(
                  shape = RoundedCornerShape(8.dp),
                  color = Color(0xFFFACC15),
                ) {
                  Text(
                    text = stringResource(R.string.hud_mult_badge, state.damageMult, state.multSecondsLeft),
                    color = Color(0xFF1A1404),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp),
                  )
                }
              }
            }
          }

          Surface(
            shape = RoundedCornerShape(14.dp),
            color = MaterialTheme.colorScheme.surface.copy(alpha = 0.88f),
            border = BorderStroke(1.dp, Color(0xFF7EA35B).copy(alpha = 0.5f)),
            modifier = Modifier.testTag("kills_pill"),
          ) {
            Text(
              text = stringResource(R.string.hud_kills_label, state.zombiesDefeated),
              color = Color(0xFFBBE48B),
              fontSize = 12.sp,
              fontWeight = FontWeight.Bold,
              modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            )
          }

          AnimatedVisibility(
            visible = state.shieldCharges > 0,
            enter = fadeIn(tween(180)),
            exit = fadeOut(tween(180)),
          ) {
            Surface(
              shape = RoundedCornerShape(14.dp),
              color = Color(0xE60B2938),
              border = BorderStroke(1.5.dp, Color(0xFF38BDF8)),
              modifier = Modifier.testTag("shield_pill"),
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
              ) {
                Icon(
                  imageVector = Icons.Filled.Shield,
                  contentDescription = null,
                  tint = Color(0xFF38BDF8),
                  modifier = Modifier.size(14.dp),
                )
                Text(
                  text = "${state.shieldCharges}",
                  color = Color(0xFFE0F2FE),
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Bold,
                )
              }
            }
          }

          Surface(
            shape = RoundedCornerShape(14.dp),
            color = Color(0xE62E1113),
            border = BorderStroke(1.dp, Color(0xFFFF5A52).copy(alpha = 0.7f)),
            modifier = Modifier.testTag("hp_pill"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(3.dp),
              modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
            ) {
              Icon(
                imageVector = Icons.Filled.Favorite,
                contentDescription = null,
                tint = Color(0xFFFF5A52),
                modifier = Modifier.size(14.dp),
              )
              Text(
                text = "${state.playerHp}/${state.playerMaxHp}",
                color = Color(0xFFFFE4E2),
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
              )
            }
          }

          Spacer(modifier = Modifier.weight(1f))

          Surface(
            shape = RoundedCornerShape(14.dp),
            color = Color(0xE62B210B),
            border = BorderStroke(1.dp, Color(0xFFFACC15).copy(alpha = 0.65f)),
            modifier = Modifier.testTag("run_coins_pill"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(3.dp),
              modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
            ) {
              Icon(
                imageVector = Icons.Filled.MonetizationOn,
                contentDescription = null,
                tint = Color(0xFFFACC15),
                modifier = Modifier.size(14.dp),
              )
              Text(
                text = formatSpacedNumber(state.runCoins),
                color = Color(0xFFFEF08A),
                fontSize = 12.sp,
                fontWeight = FontWeight.ExtraBold,
              )
            }
          }
        }

        // Dedicated Boss HP Bar
        AnimatedVisibility(
          visible = state.bossMaxHp > 0 && state.bossHp > 0,
          enter = fadeIn(tween(220)) + slideInVertically { -it / 2 },
          exit = fadeOut(tween(180)) + slideOutVertically { -it / 2 },
        ) {
          Surface(
            shape = RoundedCornerShape(16.dp),
            color = Color(0xEB2E0C10),
            border = BorderStroke(1.5.dp, Color(0xFFFF453A)),
            modifier = Modifier
              .fillMaxWidth()
              .testTag("boss_hp_bar"),
          ) {
            Column(
              verticalArrangement = Arrangement.spacedBy(5.dp),
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth(),
              ) {
                Row(
                  verticalAlignment = Alignment.CenterVertically,
                  horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                  Icon(
                    imageVector = Icons.Filled.Warning,
                    contentDescription = null,
                    tint = Color(0xFFFF453A),
                    modifier = Modifier.size(16.dp),
                  )
                  Text(
                    text = stringResource(R.string.hud_boss_label, state.bossName),
                    color = Color(0xFFFFE4E2),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.ExtraBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                  )
                }
                Text(
                  text = "${state.bossHp} / ${state.bossMaxHp}",
                  color = Color(0xFFFFB4AE),
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Bold,
                )
              }
              LinearProgressIndicator(
                progress = { bossProgress },
                color = Color(0xFFFF453A),
                trackColor = Color(0xFF5C1B1E),
                strokeCap = StrokeCap.Round,
                modifier = Modifier
                  .fillMaxWidth()
                  .height(8.dp)
                  .clip(RoundedCornerShape(4.dp)),
              )
            }
          }
        }

        // New Weapon Unlocked Notification Banner
        AnimatedVisibility(
          visible = banner != null,
          enter = fadeIn(tween(220)) + slideInVertically { -it / 2 },
          exit = fadeOut(tween(220)) + slideOutVertically { -it / 2 },
          modifier = Modifier.align(Alignment.CenterHorizontally),
        ) {
          if (banner != null) {
            Surface(
              shape = RoundedCornerShape(18.dp),
              color = Color(0xF02B1F09),
              border = BorderStroke(1.5.dp, Color(0xFFFACC15)),
              modifier = Modifier.testTag("weapon_unlocked_banner"),
            ) {
              Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
              ) {
                Icon(
                  imageVector = Icons.Filled.AutoAwesome,
                  contentDescription = null,
                  tint = Color(0xFFFACC15),
                  modifier = Modifier.size(22.dp),
                )
                Column {
                  Text(
                    text = stringResource(R.string.hud_weapon_unlocked_title),
                    color = Color(0xFFFACC15),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                    letterSpacing = 0.6.sp,
                  )
                  Text(
                    text = stringResource(
                      R.string.hud_weapon_unlocked_body,
                      banner.weaponName,
                      banner.damage,
                    ),
                    color = Color.White,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                  )
                }
              }
            }
          }
        }
      }
    }

    // Subtle Swipe Hint Pill (vanishes after first successful lane swipe)
    AnimatedVisibility(
      visible = isPlaying && !state.hasSwipedOnce && !state.isPaused && !state.isGameOver,
      enter = fadeIn(tween(300)),
      exit = fadeOut(tween(260)),
      modifier = Modifier
        .align(Alignment.BottomCenter)
        .navigationBarsPadding()
        .padding(bottom = 28.dp, start = 24.dp, end = 24.dp),
    ) {
      Surface(
        shape = RoundedCornerShape(24.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.45f)),
        modifier = Modifier.testTag("swipe_hint_pill"),
      ) {
        Row(
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
        ) {
          Icon(
            imageVector = Icons.AutoMirrored.Filled.KeyboardArrowLeft,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.primary,
            modifier = Modifier.size(20.dp),
          )
          Text(
            text = stringResource(R.string.hud_hint_swipe),
            color = MaterialTheme.colorScheme.onSurface,
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium,
          )
          Icon(
            imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.primary,
            modifier = Modifier.size(20.dp),
          )
        }
      }
    }

    // Clean Pause Overlay (only when NOT game over)
    AnimatedVisibility(
      visible = isPlaying && state.isPaused && !state.isGameOver,
      enter = fadeIn(tween(180)),
      exit = fadeOut(tween(150)),
      modifier = Modifier.fillMaxSize(),
    ) {
      Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
          .fillMaxSize()
          .background(Color.Black.copy(alpha = 0.42f)),
      ) {
        Surface(
          shape = RoundedCornerShape(24.dp),
          color = MaterialTheme.colorScheme.surfaceVariant,
          border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.3f)),
          modifier = Modifier
            .padding(horizontal = 32.dp)
            .testTag("pause_dialog"),
        ) {
          Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(horizontal = 28.dp, vertical = 24.dp),
          ) {
            Text(
              text = stringResource(R.string.hud_paused_title),
              color = MaterialTheme.colorScheme.onSurface,
              style = MaterialTheme.typography.titleLarge,
              fontWeight = FontWeight.Bold,
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
              text = stringResource(R.string.hud_lane_label, state.activeLane),
              color = MaterialTheme.colorScheme.onSurfaceVariant,
              style = MaterialTheme.typography.bodyMedium,
            )
            Spacer(modifier = Modifier.height(20.dp))
            Button(
              onClick = onTogglePause,
              colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
              ),
              shape = RoundedCornerShape(14.dp),
              modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .testTag("resume_button"),
            ) {
              Icon(
                imageVector = Icons.Filled.PlayArrow,
                contentDescription = null,
                modifier = Modifier.size(20.dp),
              )
              Spacer(modifier = Modifier.width(8.dp))
              Text(
                text = stringResource(R.string.hud_resume),
                fontWeight = FontWeight.Bold,
              )
            }
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedButton(
              onClick = onReset,
              border = BorderStroke(1.dp, MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.45f)),
              shape = RoundedCornerShape(14.dp),
              modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .testTag("pause_reset_button"),
            ) {
              Icon(
                imageVector = Icons.Filled.Refresh,
                contentDescription = null,
                modifier = Modifier.size(18.dp),
              )
              Spacer(modifier = Modifier.width(8.dp))
              Text(text = stringResource(R.string.hud_reset))
            }
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedButton(
              onClick = onReturnToMenu,
              border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.45f)),
              shape = RoundedCornerShape(14.dp),
              modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .testTag("pause_menu_button"),
            ) {
              Icon(
                imageVector = Icons.Filled.Home,
                contentDescription = null,
                modifier = Modifier.size(18.dp),
              )
              Spacer(modifier = Modifier.width(8.dp))
              Text(text = "В меню")
            }
          }
        }
      }
    }

    // Crisp Game Over Overlay (triggered when HP hits 0 from ANY lane)
    AnimatedVisibility(
      visible = isPlaying && state.isGameOver,
      enter = fadeIn(tween(220)),
      exit = fadeOut(tween(150)),
      modifier = Modifier.fillMaxSize(),
    ) {
      Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
          .fillMaxSize()
          .background(Color.Black.copy(alpha = 0.62f))
          .padding(horizontal = 24.dp),
      ) {
        Surface(
          shape = RoundedCornerShape(26.dp),
          color = Color(0xF5221213),
          border = BorderStroke(1.5.dp, Color(0xFFFF453A).copy(alpha = 0.78f)),
          modifier = Modifier
            .fillMaxWidth()
            .testTag("game_over_dialog"),
        ) {
          Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(horizontal = 24.dp, vertical = 24.dp),
          ) {
            Surface(
              shape = CircleShape,
              color = Color(0x33FF453A),
              modifier = Modifier.size(56.dp),
            ) {
              Box(contentAlignment = Alignment.Center) {
                Icon(
                  imageVector = Icons.Filled.Warning,
                  contentDescription = null,
                  tint = Color(0xFFFF453A),
                  modifier = Modifier.size(30.dp),
                )
              }
            }
            Spacer(modifier = Modifier.height(12.dp))
            Text(
              text = stringResource(R.string.hud_game_over_title),
              color = Color(0xFFFFE4E2),
              style = MaterialTheme.typography.headlineSmall,
              fontWeight = FontWeight.Black,
              letterSpacing = 0.8.sp,
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
              text = stringResource(
                R.string.hud_game_over_killer,
                state.deathByZombie.ifBlank { "Зомби" },
              ),
              color = Color(0xFFFFB4AE),
              style = MaterialTheme.typography.bodyMedium,
              textAlign = TextAlign.Center,
            )
            Spacer(modifier = Modifier.height(18.dp))
            Surface(
              shape = RoundedCornerShape(16.dp),
              color = Color(0x99120A0B),
              border = BorderStroke(1.dp, Color.White.copy(alpha = 0.08f)),
              modifier = Modifier.fillMaxWidth(),
            ) {
              Column(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
              ) {
                GameOverStatRow(
                  label = stringResource(R.string.hud_game_over_stat_weapon),
                  value = state.weaponName,
                  valueColor = Color(0xFFFACC15),
                )
                GameOverStatRow(
                  label = stringResource(R.string.hud_game_over_stat_progress),
                  value = stringResource(
                    R.string.hud_weapon_progress_ratio,
                    formatSpacedNumber(state.weaponProgress),
                    formatSpacedNumber(state.nextWeaponUnlockHp),
                  ),
                  valueColor = MaterialTheme.colorScheme.primary,
                )
                GameOverStatRow(
                  label = stringResource(R.string.hud_game_over_stat_damage),
                  value = formatSpacedNumber(state.damage),
                  valueColor = Color(0xFFFFF3C4),
                )
                GameOverStatRow(
                  label = stringResource(R.string.hud_game_over_stat_kills),
                  value = formatSpacedNumber(state.zombiesDefeated),
                  valueColor = Color(0xFFBBE48B),
                )
                GameOverStatRow(
                  label = "Монет за вылазку",
                  value = "+${formatSpacedNumber(state.runCoins)}",
                  valueColor = Color(0xFFFACC15),
                )
              }
            }
            Spacer(modifier = Modifier.height(18.dp))
            Button(
              onClick = onReset,
              colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
              ),
              shape = RoundedCornerShape(14.dp),
              modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .testTag("game_over_restart_button"),
            ) {
              Icon(
                imageVector = Icons.Filled.Refresh,
                contentDescription = null,
                modifier = Modifier.size(20.dp),
              )
              Spacer(modifier = Modifier.width(8.dp))
              Text(
                text = stringResource(R.string.hud_play_again),
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp,
              )
            }
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedButton(
              onClick = onReturnToMenu,
              border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f)),
              shape = RoundedCornerShape(14.dp),
              modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .testTag("game_over_menu_button"),
            ) {
              Icon(
                imageVector = Icons.Filled.Home,
                contentDescription = null,
                tint = Color.White,
                modifier = Modifier.size(18.dp),
              )
              Spacer(modifier = Modifier.width(8.dp))
              Text(text = "В меню", color = Color.White, fontWeight = FontWeight.Bold)
            }
          }
        }
      }
    }

    // Brief Dark Loading Curtain until WebGL finishes first frame
    AnimatedVisibility(
      visible = state.status is EngineStatus.Loading,
      enter = fadeIn(tween(100)),
      exit = fadeOut(tween(260)),
      modifier = Modifier.fillMaxSize(),
    ) {
      Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
          .fillMaxSize()
          .background(MaterialTheme.colorScheme.background),
      ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
          CircularProgressIndicator(
            color = MaterialTheme.colorScheme.primary,
            strokeWidth = 3.dp,
            modifier = Modifier.size(40.dp),
          )
          Spacer(modifier = Modifier.height(14.dp))
          Text(
            text = stringResource(R.string.app_name),
            color = MaterialTheme.colorScheme.onBackground,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
          )
        }
      }
    }

    // Error Fallback State if WebGL cannot initialize
    if (state.status is EngineStatus.Error) {
      Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
          .fillMaxSize()
          .background(MaterialTheme.colorScheme.background)
          .padding(24.dp),
      ) {
        Surface(
          shape = RoundedCornerShape(20.dp),
          color = MaterialTheme.colorScheme.surfaceVariant,
          border = BorderStroke(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.5f)),
        ) {
          Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(24.dp),
          ) {
            Icon(
              imageVector = Icons.Filled.Warning,
              contentDescription = null,
              tint = MaterialTheme.colorScheme.error,
              modifier = Modifier.size(36.dp),
            )
            Spacer(modifier = Modifier.height(12.dp))
            Text(
              text = stringResource(R.string.error_webgl_title),
              color = MaterialTheme.colorScheme.onSurface,
              style = MaterialTheme.typography.titleMedium,
              fontWeight = FontWeight.Bold,
              textAlign = TextAlign.Center,
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
              text = state.status.message.ifBlank { stringResource(R.string.error_webgl_body) },
              color = MaterialTheme.colorScheme.onSurfaceVariant,
              style = MaterialTheme.typography.bodyMedium,
              textAlign = TextAlign.Center,
            )
            Spacer(modifier = Modifier.height(18.dp))
            Button(
              onClick = onRetry,
              colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
              ),
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier
                .height(48.dp)
                .testTag("retry_button"),
            ) {
              Text(
                text = stringResource(R.string.action_retry),
                fontWeight = FontWeight.Bold,
              )
            }
          }
        }
      }
    }
  }
}

@Composable
private fun GameOverStatRow(
  label: String,
  value: String,
  valueColor: Color,
) {
  Row(
    horizontalArrangement = Arrangement.SpaceBetween,
    verticalAlignment = Alignment.CenterVertically,
    modifier = Modifier.fillMaxWidth(),
  ) {
    Text(
      text = label,
      color = Color.White.copy(alpha = 0.72f),
      fontSize = 13.sp,
      fontWeight = FontWeight.Medium,
    )
    Text(
      text = value,
      color = valueColor,
      fontSize = 14.sp,
      fontWeight = FontWeight.ExtraBold,
    )
  }
}

package com.example.game

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

@Composable
fun TechTreeScreen(
  progress: PlayerProgressSnapshot,
  onResearch: (String) -> Unit,
  onBack: () -> Unit,
) {
  var selectedNodeId by remember { mutableStateOf("fp_base") }
  val selectedNode = TacticsCatalog.techNodeById(selectedNodeId) ?: TacticsCatalog.TECH_NODES.first()

  val rowSpacing = 114.dp
  val nodeW = 142.dp
  val nodeH = 82.dp
  val padY = 48.dp

  fun branchBaseLeftDp(col: Int): Dp = when (col) {
    0 -> 24.dp
    1 -> 194.dp
    2 -> 443.dp
    3 -> 694.dp
    else -> 864.dp
  }

  fun nodeLeftDp(node: TechNode): Dp = when (node.id) {
    "df_fork_armor" -> 364.dp
    "df_fork_regen" -> 522.dp
    else -> branchBaseLeftDp(node.col)
  }

  fun nodeTopDp(node: TechNode): Dp = padY + rowSpacing * node.row

  val canvasWidth = 1030.dp
  val canvasHeight = padY + rowSpacing * 4 + nodeH + 28.dp

  val hScroll = rememberScrollState()
  val vScroll = rememberScrollState()
  val scope = rememberCoroutineScope()
  val density = LocalDensity.current

  MenuScreenFrame(
    title = "ТЕХНОЛОГИИ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    Column(modifier = Modifier.fillMaxSize()) {
      // Quick branch filter bar (scrolls graph to selected branch)
      LazyRow(
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        items(TacticsCatalog.TECH_BRANCHES) { branch ->
          val active = selectedNode.branch == branch.id
          Surface(
            shape = RoundedCornerShape(12.dp),
            color = if (active) branch.color.copy(alpha = 0.22f) else Color(0xFF15202A),
            border = BorderStroke(
              width = if (active) 1.5.dp else 1.dp,
              color = if (active) branch.color else branch.color.copy(alpha = 0.35f),
            ),
            modifier = Modifier
              .height(48.dp)
              .clip(RoundedCornerShape(12.dp))
              .clickable {
                val firstInBranch = TacticsCatalog.TECH_NODES.firstOrNull { it.branch == branch.id }
                if (firstInBranch != null) selectedNodeId = firstInBranch.id
                val scrollTargetDp = if (branch.col == 2) 350.dp else (branchBaseLeftDp(branch.col) - 16.dp).coerceAtLeast(0.dp)
                val targetPx = with(density) { scrollTargetDp.toPx().roundToInt() }
                scope.launch { hScroll.animateScrollTo(targetPx) }
              }
              .testTag("tech_branch_${branch.id}"),
          ) {
            Box(
              contentAlignment = Alignment.Center,
              modifier = Modifier.padding(horizontal = 12.dp),
            ) {
              Text(
                text = branch.title,
                color = if (active) branch.color else Color(0xFFD6DEE6),
                fontSize = 12.sp,
                fontWeight = FontWeight.ExtraBold,
              )
            }
          }
        }
      }

      // Scrollable 2D HOI4 Node Graph
      Box(
        modifier = Modifier
          .weight(1f)
          .fillMaxWidth()
          .padding(horizontal = 8.dp, vertical = 4.dp)
          .clip(RoundedCornerShape(18.dp))
          .background(Color(0xFF0C141C)),
      ) {
        Box(
          modifier = Modifier
            .fillMaxSize()
            .horizontalScroll(hScroll)
            .verticalScroll(vScroll),
        ) {
          Box(modifier = Modifier.width(canvasWidth).height(canvasHeight)) {
            // Connection lines behind cards
            Canvas(modifier = Modifier.fillMaxSize()) {
              val wPx = nodeW.toPx()
              val hPx = nodeH.toPx()
              for (node in TacticsCatalog.TECH_NODES) {
                val toState = TacticsCatalog.getTechState(node, progress)
                val endX = nodeLeftDp(node).toPx() + wPx * 0.5f
                val endY = nodeTopDp(node).toPx()
                for (reqId in node.requires) {
                  val parent = TacticsCatalog.techNodeById(reqId) ?: continue
                  val parentState = TacticsCatalog.getTechState(parent, progress)
                  val startX = nodeLeftDp(parent).toPx() + wPx * 0.5f
                  val startY = nodeTopDp(parent).toPx() + hPx

                  val strokeColor = when {
                    toState == TechNodeState.FORK_LOCKED || parentState == TechNodeState.FORK_LOCKED ->
                      Color(0xFFEF4444).copy(alpha = 0.5f)
                    toState == TechNodeState.UNLOCKED ->
                      Color(0xFF4ADE80)
                    toState == TechNodeState.RESEARCHING ->
                      Color(0xFF38BDF8)
                    toState == TechNodeState.AVAILABLE &&
                      (progress.techLevels[parent.id] ?: 0) >= 1 ->
                      Color(0xFFFACC15)
                    else ->
                      Color(0xFF475569).copy(alpha = 0.7f)
                  }
                  val isDashed = toState == TechNodeState.FORK_LOCKED || node.exclusiveGroup != null
                  val midY = (startY + endY) * 0.5f
                  val path = Path().apply {
                    moveTo(startX, startY)
                    cubicTo(startX, midY, endX, midY, endX, endY)
                  }
                  drawPath(
                    path = path,
                    color = strokeColor,
                    style = Stroke(
                      width = if (toState == TechNodeState.UNLOCKED || toState == TechNodeState.AVAILABLE) 3.dp.toPx() else 2.dp.toPx(),
                      cap = StrokeCap.Round,
                      pathEffect = if (isDashed) PathEffect.dashPathEffect(floatArrayOf(12f, 8f), 0f) else null,
                    ),
                  )
                }
              }
            }

            // Branch Headers above each column
            TacticsCatalog.TECH_BRANCHES.forEach { branch ->
              Text(
                text = branch.title.uppercase(),
                color = branch.color,
                fontSize = 11.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = 0.8.sp,
                modifier = Modifier
                  .offset(x = branchBaseLeftDp(branch.col) + 8.dp, y = 14.dp),
              )
            }

            // Interactive Tech Node Cards
            TacticsCatalog.TECH_NODES.forEach { node ->
              val state = TacticsCatalog.getTechState(node, progress)
              val lvl = progress.techLevels[node.id] ?: 0
              val branchColor = TacticsCatalog.branchById(node.branch).color
              val isSelected = selectedNodeId == node.id

              val (bgColor, borderColor, statusColor) = when (state) {
                TechNodeState.UNLOCKED -> Triple(Color(0xFF143123), Color(0xFF4ADE80), Color(0xFF4ADE80))
                TechNodeState.RESEARCHING -> Triple(Color(0xFF122C3B), Color(0xFF38BDF8), Color(0xFF38BDF8))
                TechNodeState.AVAILABLE -> Triple(Color(0xFF282411), Color(0xFFFACC15), Color(0xFFFACC15))
                TechNodeState.FORK_LOCKED -> Triple(Color(0xFF261417), Color(0xFFEF4444).copy(alpha = 0.45f), Color(0xFFFCA5A5))
                TechNodeState.LOCKED -> Triple(Color(0xFF151E27), Color(0xFF334155), Color(0xFF64748B))
              }

              Surface(
                shape = RoundedCornerShape(14.dp),
                color = bgColor,
                border = BorderStroke(
                  width = if (isSelected) 2.5.dp else 1.2.dp,
                  color = if (isSelected) Color.White else borderColor,
                ),
                modifier = Modifier
                  .offset(x = nodeLeftDp(node), y = nodeTopDp(node))
                  .width(nodeW)
                  .height(nodeH)
                  .clip(RoundedCornerShape(14.dp))
                  .clickable { selectedNodeId = node.id }
                  .testTag("tech_node_${node.id}"),
              ) {
                Column(
                  verticalArrangement = Arrangement.SpaceBetween,
                  modifier = Modifier.padding(horizontal = 9.dp, vertical = 7.dp),
                ) {
                  Row(
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth(),
                  ) {
                    Surface(
                      shape = RoundedCornerShape(6.dp),
                      color = branchColor.copy(alpha = 0.22f),
                    ) {
                      Text(
                        text = node.badge,
                        color = branchColor,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Black,
                        modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp),
                      )
                    }
                    Text(
                      text = "$lvl/${node.maxLevel}",
                      color = statusColor,
                      fontSize = 11.sp,
                      fontWeight = FontWeight.ExtraBold,
                    )
                  }
                  Text(
                    text = node.title,
                    color = if (state == TechNodeState.LOCKED || state == TechNodeState.FORK_LOCKED) {
                      Color(0xFF94A3B8)
                    } else {
                      Color.White
                    },
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 2,
                    lineHeight = 14.sp,
                    overflow = TextOverflow.Ellipsis,
                  )
                }
              }
            }
          }
        }
      }

      // Bottom Selected Node Inspector + Action CTA
      val selState = TacticsCatalog.getTechState(selectedNode, progress)
      val selLvl = progress.techLevels[selectedNode.id] ?: 0
      val selCost = selectedNode.costForNextLevel(selLvl)
      val branch = TacticsCatalog.branchById(selectedNode.branch)
      val canResearch =
        (selState == TechNodeState.AVAILABLE || selState == TechNodeState.RESEARCHING) &&
          progress.researchPoints >= selCost

      Surface(
        shape = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp),
        color = Color(0xFF15222E),
        border = BorderStroke(1.dp, branch.color.copy(alpha = 0.45f)),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(
          verticalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
        ) {
          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth(),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(8.dp),
              modifier = Modifier.weight(1f),
            ) {
              Icon(Icons.Filled.Science, null, tint = branch.color, modifier = Modifier.size(20.dp))
              Text(
                text = selectedNode.title,
                color = Color.White,
                fontSize = 16.sp,
                fontWeight = FontWeight.Black,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
            }
            Text(
              text = "${branch.title} • $selLvl / ${selectedNode.maxLevel}",
              color = branch.color,
              fontSize = 11.sp,
              fontWeight = FontWeight.ExtraBold,
            )
          }

          Text(
            text = selectedNode.desc,
            color = Color(0xFFD6DEE6),
            fontSize = 12.sp,
          )

          Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth(),
          ) {
            val statusLabel = when (selState) {
              TechNodeState.UNLOCKED -> "Максимальный уровень"
              TechNodeState.FORK_LOCKED -> "Заблокировано развилкой"
              TechNodeState.LOCKED -> "Сначала изучите предыдущий узел"
              TechNodeState.RESEARCHING -> "Доступно улучшение"
              TechNodeState.AVAILABLE -> "Готово к изучению"
            }
            Text(
              text = statusLabel,
              color = when (selState) {
                TechNodeState.UNLOCKED -> Color(0xFF4ADE80)
                TechNodeState.FORK_LOCKED -> Color(0xFFFCA5A5)
                TechNodeState.LOCKED -> Color(0xFF94A3B8)
                else -> Color(0xFFFACC15)
              },
              fontSize = 11.sp,
              fontWeight = FontWeight.Bold,
              modifier = Modifier.weight(1f),
            )

            Button(
              onClick = { onResearch(selectedNode.id) },
              enabled = canResearch,
              colors = ButtonDefaults.buttonColors(
                containerColor = Color(0xFFA78BFA),
                contentColor = Color(0xFF140E24),
                disabledContainerColor = Color(0xFF28343F),
                disabledContentColor = Color(0xFF7B8B99),
              ),
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier.height(48.dp).testTag("tech_research_button"),
            ) {
              Text(
                text = when (selState) {
                  TechNodeState.UNLOCKED -> "ИЗУЧЕНО"
                  TechNodeState.FORK_LOCKED -> "ЗАБЛОК."
                  TechNodeState.LOCKED -> "ЗАКРЫТО"
                  else -> "ИЗУЧИТЬ • ◆ $selCost"
                },
                fontSize = 12.sp,
                fontWeight = FontWeight.Black,
              )
            }
          }
        }
      }
    }
  }
}

@Composable
fun ModsScreen(
  progress: PlayerProgressSnapshot,
  onBuyOrToggleMod: (weaponId: Int, modId: String) -> Unit,
  onBack: () -> Unit,
) {
  val unlockedWeapons = remember(progress.unlockedWeaponIds) {
    GameCatalog.WEAPONS.filter { it.id in progress.unlockedWeaponIds }.ifEmpty { listOf(GameCatalog.WEAPONS.first()) }
  }
  var selectedWeaponId by remember { mutableIntStateOf(unlockedWeapons.first().id) }
  if (unlockedWeapons.none { it.id == selectedWeaponId }) {
    selectedWeaponId = unlockedWeapons.first().id
  }
  var selectedSlot by remember { mutableStateOf("scope") }

  val baseStats = remember(progress, selectedWeaponId) {
    TacticsCatalog.computePlayerStats(progress, selectedWeaponId, emptyMap())
  }
  val activeStats = remember(progress, selectedWeaponId) {
    TacticsCatalog.computePlayerStats(progress, selectedWeaponId)
  }
  val equippedMap = progress.equippedModsByWeapon[selectedWeaponId].orEmpty()
  val slotMods = remember(selectedSlot) {
    TacticsCatalog.WEAPON_MODS.filter { it.slot == selectedSlot }
  }

  MenuScreenFrame(
    title = "МОДИФИКАЦИИ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    Column(modifier = Modifier.fillMaxSize()) {
      // Weapon selector strip
      LazyRow(
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        items(unlockedWeapons) { w ->
          val active = w.id == selectedWeaponId
          Surface(
            shape = RoundedCornerShape(12.dp),
            color = if (active) w.accentColor.copy(alpha = 0.22f) else Color(0xFF15202A),
            border = BorderStroke(1.dp, if (active) w.accentColor else Color.White.copy(alpha = 0.12f)),
            modifier = Modifier
              .height(48.dp)
              .clip(RoundedCornerShape(12.dp))
              .clickable { selectedWeaponId = w.id }
              .testTag("mods_weapon_${w.id}"),
          ) {
            Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 12.dp)) {
              Text(
                text = w.name,
                color = if (active) Color.White else Color(0xFFAAB8C5),
                fontSize = 12.sp,
                fontWeight = if (active) FontWeight.Black else FontWeight.SemiBold,
              )
            }
          }
        }
      }

      // Live Before -> After Stats Diff Card
      Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color(0xFF14212C),
        border = BorderStroke(1.dp, Color(0xFF38BDF8).copy(alpha = 0.35f)),
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 12.dp, vertical = 6.dp),
      ) {
        Column(
          verticalArrangement = Arrangement.spacedBy(6.dp),
          modifier = Modifier.padding(12.dp),
        ) {
          Text(
            text = "ХАРАКТЕРИСТИКИ: БЫЛО → СТАЛО",
            color = Color(0xFF38BDF8),
            fontSize = 10.sp,
            fontWeight = FontWeight.Black,
            letterSpacing = 0.8.sp,
          )
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            ModStatDiffChip(
              label = "Урон",
              before = "+${(baseStats.dmgPct * 100).roundToInt()}%",
              after = "+${(activeStats.dmgPct * 100).roundToInt()}%",
              modifier = Modifier.weight(1f),
            )
            ModStatDiffChip(
              label = "Пробитие",
              before = "${(baseStats.armorPierce * 100).roundToInt()}%",
              after = "${(activeStats.armorPierce * 100).roundToInt()}%",
              modifier = Modifier.weight(1f),
            )
            ModStatDiffChip(
              label = "Магазин",
              before = "${baseStats.magSize}",
              after = "${activeStats.magSize}",
              modifier = Modifier.weight(1f),
            )
          }
          Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
          ) {
            ModStatDiffChip(
              label = "Крит",
              before = "${(baseStats.critChance * 100).roundToInt()}%",
              after = "${(activeStats.critChance * 100).roundToInt()}%",
              modifier = Modifier.weight(1f),
            )
            ModStatDiffChip(
              label = "Боссам",
              before = "+${(baseStats.bossDmgPct * 100).roundToInt()}%",
              after = "+${(activeStats.bossDmgPct * 100).roundToInt()}%",
              modifier = Modifier.weight(1f),
            )
            ModStatDiffChip(
              label = "Перезар.",
              before = "${((baseStats.reloadSec * 10).roundToInt() / 10.0)}с",
              after = "${((activeStats.reloadSec * 10).roundToInt() / 10.0)}с",
              modifier = Modifier.weight(1f),
            )
          }
        }
      }

      // 5 Slot Selector Chips
      LazyRow(
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        items(TacticsCatalog.MOD_SLOTS) { slot ->
          val active = selectedSlot == slot.id
          val hasInstalled = equippedMap[slot.id] != null
          Surface(
            shape = RoundedCornerShape(12.dp),
            color = if (active) Color(0xFF1F3346) else Color(0xFF131D26),
            border = BorderStroke(
              width = if (active) 1.5.dp else 1.dp,
              color = if (active) Color(0xFFFACC15) else if (hasInstalled) Color(0xFF4ADE80).copy(alpha = 0.5f) else Color.White.copy(alpha = 0.1f),
            ),
            modifier = Modifier
              .height(48.dp)
              .clip(RoundedCornerShape(12.dp))
              .clickable { selectedSlot = slot.id }
              .testTag("mods_slot_${slot.id}"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(5.dp),
              modifier = Modifier.padding(horizontal = 12.dp),
            ) {
              if (hasInstalled) {
                Box(modifier = Modifier.size(7.dp).clip(CircleShape).background(Color(0xFF4ADE80)))
              }
              Text(
                text = slot.title,
                color = if (active) Color(0xFFFEF08A) else Color(0xFFD6DEE6),
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
              )
            }
          }
        }
      }

      // Mods list for selected slot
      LazyColumn(
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier.weight(1f),
      ) {
        items(slotMods) { mod ->
          val isUnlocked = mod.id in progress.unlockedModIds
          val isEquipped = equippedMap[mod.slot] == mod.id
          val canAfford = progress.coins >= mod.coins && progress.researchPoints >= mod.rp

          Surface(
            shape = RoundedCornerShape(16.dp),
            color = if (isEquipped) Color(0xFF142D22) else Color(0xFF17232E),
            border = BorderStroke(
              width = if (isEquipped) 1.5.dp else 1.dp,
              color = if (isEquipped) Color(0xFF4ADE80) else Color.White.copy(alpha = 0.1f),
            ),
            modifier = Modifier.fillMaxWidth().testTag("mod_card_${mod.id}"),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(12.dp),
              modifier = Modifier.padding(14.dp),
            ) {
              Surface(
                shape = RoundedCornerShape(12.dp),
                color = Color(0xFF0E171F),
                modifier = Modifier.size(44.dp),
              ) {
                Box(contentAlignment = Alignment.Center) {
                  Icon(
                    imageVector = Icons.Filled.Tune,
                    contentDescription = mod.title,
                    tint = if (isEquipped) Color(0xFF4ADE80) else Color(0xFFFACC15),
                    modifier = Modifier.size(22.dp),
                  )
                }
              }

              Column(modifier = Modifier.weight(1f)) {
                Text(
                  text = mod.title,
                  color = Color.White,
                  fontSize = 15.sp,
                  fontWeight = FontWeight.ExtraBold,
                )
                Text(
                  text = mod.desc,
                  color = Color(0xFFAAB8C5),
                  fontSize = 12.sp,
                )
                if (!isUnlocked) {
                  val rpNote = if (mod.rp > 0) " • ◆ ${mod.rp} ОИ" else ""
                  Text(
                    text = "Цена: ${formatSpacedNumber(mod.coins)} мон.$rpNote",
                    color = if (canAfford) Color(0xFFFACC15) else Color(0xFFFCA5A5),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                  )
                }
              }

              Button(
                onClick = { onBuyOrToggleMod(selectedWeaponId, mod.id) },
                enabled = isUnlocked || canAfford,
                colors = ButtonDefaults.buttonColors(
                  containerColor = when {
                    isEquipped -> Color(0xFF334155)
                    isUnlocked -> Color(0xFF4ADE80)
                    else -> Color(0xFFFACC15)
                  },
                  contentColor = if (isEquipped) Color.White else Color(0xFF10161C),
                  disabledContainerColor = Color(0xFF28343F),
                  disabledContentColor = Color(0xFF7B8B99),
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(48.dp).testTag("mod_action_${mod.id}"),
              ) {
                Text(
                  text = when {
                    isEquipped -> "Снять"
                    isUnlocked -> "Надеть"
                    else -> "Купить"
                  },
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Black,
                )
              }
            }
          }
        }
      }
    }
  }
}

@Composable
private fun ModStatDiffChip(
  label: String,
  before: String,
  after: String,
  modifier: Modifier = Modifier,
) {
  val improved = before != after
  Surface(
    shape = RoundedCornerShape(10.dp),
    color = Color(0xFF0C151D),
    modifier = modifier,
  ) {
    Column(modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)) {
      Text(text = label, color = Color(0xFF94A3B8), fontSize = 10.sp)
      Text(
        text = if (improved) "$before → $after" else after,
        color = if (improved) Color(0xFF4ADE80) else Color.White,
        fontSize = 11.sp,
        fontWeight = FontWeight.ExtraBold,
        maxLines = 1,
      )
    }
  }
}

@Composable
fun BossesScreen(
  progress: PlayerProgressSnapshot,
  onBack: () -> Unit,
) {
  MenuScreenFrame(
    title = "ОСОБЫЕ БОССЫ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      item {
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = Color(0xFF17232E),
          border = BorderStroke(1.dp, Color(0xFFFACC15).copy(alpha = 0.4f)),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Row(
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
          ) {
            Text(
              text = "Всего побеждено боссов",
              color = Color(0xFFD6DEE6),
              fontSize = 14.sp,
              fontWeight = FontWeight.Bold,
            )
            Text(
              text = formatSpacedNumber(progress.bossKills),
              color = Color(0xFFFACC15),
              fontSize = 18.sp,
              fontWeight = FontWeight.Black,
            )
          }
        }
      }

      items(TacticsCatalog.BOSS_CODEX) { boss ->
        val kills = if (boss.id == "king") progress.kingKills else progress.armoredKills
        Surface(
          shape = RoundedCornerShape(20.dp),
          color = Color(0xFF18222C),
          border = BorderStroke(1.5.dp, boss.accent.copy(alpha = 0.55f)),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(16.dp),
          ) {
            Row(
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
              modifier = Modifier.fillMaxWidth(),
            ) {
              Surface(
                shape = RoundedCornerShape(8.dp),
                color = boss.accent.copy(alpha = 0.22f),
              ) {
                Text(
                  text = boss.badge,
                  color = boss.accent,
                  fontSize = 10.sp,
                  fontWeight = FontWeight.Black,
                  modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                )
              }
              Text(
                text = "Побеждено: $kills",
                color = Color(0xFFE2E8F0),
                fontSize = 12.sp,
                fontWeight = FontWeight.ExtraBold,
              )
            }

            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
              Icon(Icons.Filled.Warning, null, tint = boss.accent, modifier = Modifier.size(22.dp))
              Text(
                text = boss.name,
                color = Color.White,
                fontSize = 19.sp,
                fontWeight = FontWeight.Black,
              )
            }

            Text(text = boss.hpLabel, color = boss.accent, fontSize = 12.sp, fontWeight = FontWeight.Bold)

            boss.abilities.forEach { ability ->
              Text(text = "• $ability", color = Color(0xFFD6DEE6), fontSize = 12.sp)
            }

            Surface(
              shape = RoundedCornerShape(12.dp),
              color = Color(0xFF0E171F),
              modifier = Modifier.fillMaxWidth(),
            ) {
              Column(
                verticalArrangement = Arrangement.spacedBy(3.dp),
                modifier = Modifier.padding(10.dp),
              ) {
                Text(
                  text = "Награда: ${boss.reward}",
                  color = Color(0xFF4ADE80),
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Bold,
                )
                Text(
                  text = "Тактика: ${boss.tip}",
                  color = Color(0xFFAAB8C5),
                  fontSize = 11.sp,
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
fun AchievementsScreen(
  progress: PlayerProgressSnapshot,
  onSelectSkin: (String) -> Unit,
  onBack: () -> Unit,
) {
  var selectedCategory by remember { mutableStateOf("all") }
  val filtered = remember(selectedCategory) {
    if (selectedCategory == "all") TacticsCatalog.ACHIEVEMENTS
    else TacticsCatalog.ACHIEVEMENTS.filter { it.cat == selectedCategory }
  }

  MenuScreenFrame(
    title = "ДОСТИЖЕНИЯ (${progress.claimedAchievements.size}/${TacticsCatalog.ACHIEVEMENTS.size})",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
      verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
      // Cosmetic Soldier Skins Strip
      item {
        Surface(
          shape = RoundedCornerShape(18.dp),
          color = Color(0xFF15222D),
          border = BorderStroke(1.dp, Color(0xFF4ADE80).copy(alpha = 0.35f)),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(12.dp),
          ) {
            Text(
              text = "ОБЛИКИ БОЙЦА",
              color = Color(0xFF4ADE80),
              fontSize = 11.sp,
              fontWeight = FontWeight.Black,
              letterSpacing = 0.8.sp,
            )
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
              items(TacticsCatalog.SKINS) { skin ->
                val unlocked = skin.id in progress.unlockedSkins
                val selected = progress.selectedSkinId == skin.id
                Surface(
                  shape = RoundedCornerShape(14.dp),
                  color = if (selected) skin.accentColor.copy(alpha = 0.18f) else Color(0xFF0E171F),
                  border = BorderStroke(
                    width = if (selected) 1.5.dp else 1.dp,
                    color = if (selected) skin.accentColor else Color.White.copy(alpha = 0.12f),
                  ),
                  modifier = Modifier
                    .width(136.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable(enabled = unlocked) { onSelectSkin(skin.id) }
                    .testTag("skin_card_${skin.id}"),
                ) {
                  Column(
                    verticalArrangement = Arrangement.spacedBy(5.dp),
                    modifier = Modifier.padding(10.dp),
                  ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                      Box(modifier = Modifier.size(14.dp).clip(CircleShape).background(skin.uniformColor))
                      Box(modifier = Modifier.size(14.dp).clip(CircleShape).background(skin.helmetColor))
                      Box(modifier = Modifier.size(14.dp).clip(CircleShape).background(skin.visorColor))
                    }
                    Text(
                      text = skin.title,
                      color = if (unlocked) Color.White else Color(0xFF64748B),
                      fontSize = 12.sp,
                      fontWeight = FontWeight.Bold,
                      maxLines = 1,
                      overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                      text = when {
                        selected -> "ВЫБРАН"
                        unlocked -> "ДОСТУПЕН"
                        else -> "ЗАКРЫТ"
                      },
                      color = when {
                        selected -> skin.accentColor
                        unlocked -> Color(0xFFCBD5E1)
                        else -> Color(0xFF64748B)
                      },
                      fontSize = 10.sp,
                      fontWeight = FontWeight.Black,
                    )
                  }
                }
              }
            }
          }
        }
      }

      // Category Filter Chips
      item {
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          items(TacticsCatalog.ACH_CATEGORIES) { cat ->
            val active = selectedCategory == cat.id
            Surface(
              shape = RoundedCornerShape(12.dp),
              color = if (active) Color(0xFFFACC15).copy(alpha = 0.2f) else Color(0xFF15202A),
              border = BorderStroke(1.dp, if (active) Color(0xFFFACC15) else Color.White.copy(alpha = 0.1f)),
              modifier = Modifier
                .height(48.dp)
                .clip(RoundedCornerShape(12.dp))
                .clickable { selectedCategory = cat.id }
                .testTag("ach_cat_${cat.id}"),
            ) {
              Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 12.dp)) {
                Text(
                  text = cat.title,
                  color = if (active) Color(0xFFFEF08A) else Color(0xFFAAB8C5),
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Bold,
                )
              }
            }
          }
        }
      }

      // Achievement Cards
      items(filtered) { ach ->
        val claimed = ach.id in progress.claimedAchievements
        val currentVal = TacticsCatalog.getAchievementMetric(ach.metric, progress)
        val ratio = (currentVal.toFloat() / ach.target.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)

        Surface(
          shape = RoundedCornerShape(16.dp),
          color = if (claimed) Color(0xFF142D22) else Color(0xFF17232E),
          border = BorderStroke(1.dp, if (claimed) Color(0xFF4ADE80).copy(alpha = 0.65f) else Color.White.copy(alpha = 0.09f)),
          modifier = Modifier.fillMaxWidth().testTag("ach_card_${ach.id}"),
        ) {
          Column(
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.padding(14.dp),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
              Icon(
                imageVector = if (claimed) Icons.Filled.CheckCircle else Icons.Filled.Lock,
                contentDescription = null,
                tint = if (claimed) Color(0xFF4ADE80) else Color(0xFF64748B),
                modifier = Modifier.size(22.dp),
              )
              Column(modifier = Modifier.weight(1f)) {
                Text(text = ach.title, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text(text = ach.desc, color = Color(0xFFAAB8C5), fontSize = 12.sp)
              }
              Text(
                text = "${minOf(currentVal, ach.target)} / ${ach.target}",
                color = if (claimed) Color(0xFF4ADE80) else Color(0xFFDDE5EC),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
              )
            }

            LinearProgressIndicator(
              progress = { if (claimed) 1f else ratio },
              color = if (claimed) Color(0xFF4ADE80) else Color(0xFFFACC15),
              trackColor = Color.White.copy(alpha = 0.1f),
              strokeCap = StrokeCap.Round,
              modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(4.dp)),
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
              Text(
                text = "+${ach.coins} монет",
                color = Color(0xFFFEF08A),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
              )
              Text(
                text = "+${ach.rp} ОИ",
                color = Color(0xFFDDD6FE),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
              )
              if (ach.skinId != null) {
                Text(
                  text = "• Облик: ${TacticsCatalog.skinById(ach.skinId).title}",
                  color = Color(0xFF86EFAC),
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Bold,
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

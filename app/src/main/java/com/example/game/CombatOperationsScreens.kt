package com.example.game

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun ClassesScreen(
  progress: PlayerProgressSnapshot,
  onSelectClass: (String) -> Unit,
  onUnlockClass: (String, Int) -> Unit,
  onUpgradeClass: (String) -> Unit,
  onBack: () -> Unit,
) {
  MenuScreenFrame(
    title = "КЛАССЫ ПЕРСОНАЖЕЙ",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    LazyColumn(
      contentPadding = PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
      modifier = Modifier
        .fillMaxSize()
        .testTag("classes_list"),
    ) {
      items(CombatOperationsCatalog.CLASSES, key = { it.id }) { cls ->
        val isUnlocked = cls.id in progress.unlockedClassIds
        val isSelected = cls.id == progress.selectedClassId
        val classLvl = progress.classLevelOf(cls.id)
        val upgradeCost = cls.upgradeCostForNextLevel(classLvl)
        val isMaxLevel = classLvl >= cls.maxLevel
        val canAffordUnlock = progress.coins >= cls.unlockCost
        val canAffordUpgrade = !isMaxLevel && progress.coins >= upgradeCost

        val effDmgPct = (cls.effectiveDamageMod(classLvl) * 100).toInt()
        val effHpBonus = cls.effectiveMaxHpBonus(classLvl)
        val effCdSec = cls.effectiveCooldownSec(classLvl).toInt()

        Surface(
          shape = RoundedCornerShape(20.dp),
          color = if (isSelected) Color(0xFF1E293B) else Color(0xFF15202A),
          border = BorderStroke(
            width = if (isSelected) 2.dp else 1.dp,
            color = if (isSelected) cls.accentColor else cls.accentColor.copy(alpha = 0.4f),
          ),
          modifier = Modifier
            .fillMaxWidth()
            .testTag("class_card_${cls.id}"),
        ) {
          Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
          ) {
            Row(
              verticalAlignment = Alignment.CenterVertically,
              horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
              Surface(
                shape = CircleShape,
                color = cls.accentColor.copy(alpha = 0.2f),
                modifier = Modifier.size(44.dp),
              ) {
                Box(contentAlignment = Alignment.Center) {
                  Icon(Icons.Filled.Person, null, tint = cls.accentColor, modifier = Modifier.size(24.dp))
                }
              }
              Column(modifier = Modifier.weight(1f)) {
                Row(
                  verticalAlignment = Alignment.CenterVertically,
                  horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                  Text(text = cls.title, color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Black)
                  if (isUnlocked) {
                    Surface(
                      shape = RoundedCornerShape(6.dp),
                      color = cls.accentColor.copy(alpha = 0.18f),
                      border = BorderStroke(1.dp, cls.accentColor.copy(alpha = 0.5f)),
                    ) {
                      Text(
                        text = "Ур. $classLvl/${cls.maxLevel}",
                        color = cls.accentColor,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                      )
                    }
                  }
                }
                Text(
                  text = "Специализация: ${cls.specialization}",
                  color = cls.accentColor,
                  fontSize = 12.sp,
                  fontWeight = FontWeight.Bold,
                )
              }
              if (isSelected) {
                Surface(
                  shape = RoundedCornerShape(8.dp),
                  color = Color(0xFF4ADE80).copy(alpha = 0.2f),
                  border = BorderStroke(1.dp, Color(0xFF4ADE80)),
                ) {
                  Text(
                    text = "АКТИВЕН",
                    color = Color(0xFF4ADE80),
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Black,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                  )
                }
              }
            }

            Text(text = cls.description, color = Color(0xFFCBD5E1), fontSize = 13.sp)

            // Stats summary row
            Row(
              horizontalArrangement = Arrangement.spacedBy(10.dp),
              modifier = Modifier.fillMaxWidth(),
            ) {
              Text("Урон: $effDmgPct%", color = Color(0xFFFACC15), fontSize = 11.sp, fontWeight = FontWeight.Bold)
              Text("Скорость: ${(cls.speedMod * 100).toInt()}%", color = Color(0xFF38BDF8), fontSize = 11.sp, fontWeight = FontWeight.Bold)
              Text("Живучесть: ${(cls.armorMod * 100).toInt()}%", color = Color(0xFF4ADE80), fontSize = 11.sp, fontWeight = FontWeight.Bold)
              if (effHpBonus > 0) {
                Text("+$effHpBonus HP", color = Color(0xFFFB7185), fontSize = 11.sp, fontWeight = FontWeight.Bold)
              }
            }

            // Pros & Cons
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
              cls.pros.forEach { pro ->
                Text(text = "+ $pro", color = Color(0xFF86EFAC), fontSize = 11.sp, fontWeight = FontWeight.Medium)
              }
              cls.cons.forEach { con ->
                Text(text = "− $con", color = Color(0xFFFCA5A5), fontSize = 11.sp, fontWeight = FontWeight.Medium)
              }
            }

            // Active Ability Box
            Surface(
              shape = RoundedCornerShape(12.dp),
              color = Color(0xFF0F172A),
              modifier = Modifier.fillMaxWidth(),
            ) {
              Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Row(
                  horizontalArrangement = Arrangement.SpaceBetween,
                  verticalAlignment = Alignment.CenterVertically,
                  modifier = Modifier.fillMaxWidth(),
                ) {
                  Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                  ) {
                    Icon(Icons.Filled.Bolt, null, tint = cls.accentColor, modifier = Modifier.size(14.dp))
                    Text(text = cls.abilityName, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                  }
                  Text(
                    text = "КД: ${effCdSec}с",
                    color = cls.accentColor,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Black,
                  )
                }
                Text(text = cls.abilityDesc, color = Color(0xFF94A3B8), fontSize = 11.sp)
              }
            }

            // Action Buttons (all >= 48.dp touch target!)
            if (!isUnlocked) {
              Button(
                onClick = { onUnlockClass(cls.id, cls.unlockCost) },
                enabled = canAffordUnlock,
                colors = ButtonDefaults.buttonColors(
                  containerColor = cls.accentColor,
                  contentColor = Color(0xFF0F172A),
                  disabledContainerColor = Color(0xFF232E3A),
                  disabledContentColor = Color(0xFF64748B),
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                  .fillMaxWidth()
                  .height(48.dp)
                  .testTag("unlock_class_${cls.id}"),
              ) {
                Icon(Icons.Filled.Lock, null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(6.dp))
                Text(text = "Открыть за ${formatSpacedNumber(cls.unlockCost)} монет", fontWeight = FontWeight.Black)
              }
            } else {
              Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
              ) {
                if (!isSelected) {
                  Button(
                    onClick = { onSelectClass(cls.id) },
                    colors = ButtonDefaults.buttonColors(
                      containerColor = Color(0xFF334155),
                      contentColor = Color.White,
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                      .weight(1f)
                      .height(48.dp)
                      .testTag("select_class_${cls.id}"),
                  ) {
                    Text(text = "Выбрать", fontWeight = FontWeight.Bold)
                  }
                } else {
                  Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFF143326),
                    border = BorderStroke(1.dp, Color(0xFF4ADE80).copy(alpha = 0.6f)),
                    modifier = Modifier
                      .weight(1f)
                      .height(48.dp),
                  ) {
                    Row(
                      verticalAlignment = Alignment.CenterVertically,
                      horizontalArrangement = Arrangement.Center,
                      modifier = Modifier.padding(horizontal = 8.dp),
                    ) {
                      Icon(Icons.Filled.CheckCircle, null, tint = Color(0xFF4ADE80), modifier = Modifier.size(16.dp))
                      Spacer(modifier = Modifier.width(6.dp))
                      Text(text = "Выбран", color = Color(0xFF4ADE80), fontSize = 13.sp, fontWeight = FontWeight.Black)
                    }
                  }
                }

                Button(
                  onClick = { onUpgradeClass(cls.id) },
                  enabled = canAffordUpgrade,
                  colors = ButtonDefaults.buttonColors(
                    containerColor = cls.accentColor,
                    contentColor = Color(0xFF0F172A),
                    disabledContainerColor = Color(0xFF232E3A),
                    disabledContentColor = Color(0xFF64748B),
                  ),
                  shape = RoundedCornerShape(12.dp),
                  modifier = Modifier
                    .weight(1.15f)
                    .height(48.dp)
                    .testTag("upgrade_class_${cls.id}"),
                ) {
                  Text(
                    text = if (isMaxLevel) "МАКС. УРОВЕНЬ" else "Улучшить (${formatSpacedNumber(upgradeCost)})",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                  )
                }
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
fun GearLoadoutScreen(
  progress: PlayerProgressSnapshot,
  onSelectSecondary: (String) -> Unit,
  onUnlockSecondary: (String, Int) -> Unit,
  onSelectTactical: (String) -> Unit,
  onUnlockTactical: (String, Int) -> Unit,
  onSelectArmor: (String) -> Unit,
  onUnlockArmor: (String, Int) -> Unit,
  onSelectSpecial: (String) -> Unit,
  onUnlockSpecial: (String, Int) -> Unit,
  onOpenMods: () -> Unit = {},
  onOpenClasses: () -> Unit = {},
  onBack: () -> Unit,
) {
  var selectedTab by remember { mutableIntStateOf(0) }
  val tabs = listOf("Оружие 2", "Устройства", "Броня", "Спецпред.")

  val activeClass = CombatOperationsCatalog.classById(progress.selectedClassId)
  val classLvl = progress.classLevelOf(activeClass.id)
  val secondary = CombatOperationsCatalog.secondaryById(progress.selectedSecondaryId)
  val tactical = CombatOperationsCatalog.tacticalById(progress.selectedTacticalId)
  val armor = CombatOperationsCatalog.armorById(progress.selectedArmorId)
  val special = CombatOperationsCatalog.specialById(progress.selectedSpecialId)
  val synergy = CombatOperationsCatalog.activeSynergyFor(progress)
  val computed = remember(progress) { TacticsCatalog.computePlayerStats(progress, 1) }

  MenuScreenFrame(
    title = "СНАРЯЖЕНИЕ И ПОДГОТОВКА",
    coins = progress.coins,
    researchPoints = progress.researchPoints,
    onBack = onBack,
  ) {
    Column(modifier = Modifier.fillMaxSize()) {
      // Tab selector row (48.dp touch target)
      Row(
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 16.dp, vertical = 6.dp),
      ) {
        tabs.forEachIndexed { idx, title ->
          val active = selectedTab == idx
          Surface(
            shape = RoundedCornerShape(12.dp),
            color = if (active) Color(0xFF38BDF8).copy(alpha = 0.25f) else Color(0xFF15202A),
            border = BorderStroke(1.dp, if (active) Color(0xFF38BDF8) else Color.White.copy(alpha = 0.1f)),
            modifier = Modifier
              .weight(1f)
              .height(48.dp)
              .clip(RoundedCornerShape(12.dp))
              .clickable { selectedTab = idx }
              .testTag("gear_tab_$idx"),
          ) {
            Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 4.dp)) {
              Text(
                text = title,
                color = if (active) Color(0xFFE0F2FE) else Color(0xFF94A3B8),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
            }
          }
        }
      }

      LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier
          .fillMaxSize()
          .weight(1f),
      ) {
        // Total Build Summary Card (5 slots + Primary weapon + Synergy + Totals)
        item {
          Surface(
            shape = RoundedCornerShape(18.dp),
            color = Color(0xFF121C26),
            border = BorderStroke(1.dp, activeClass.accentColor.copy(alpha = 0.5f)),
            modifier = Modifier
              .fillMaxWidth()
              .testTag("gear_build_summary"),
          ) {
            Column(
              verticalArrangement = Arrangement.spacedBy(8.dp),
              modifier = Modifier.padding(14.dp),
            ) {
              Row(
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth(),
              ) {
                Text(
                  text = "ИТОГОВЫЕ ХАРАКТЕРИСТИКИ СБОРКИ",
                  color = Color(0xFFF5A623),
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Black,
                  letterSpacing = 0.7.sp,
                )
                Text(
                  text = "${activeClass.title} Ур.$classLvl",
                  color = activeClass.accentColor,
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Black,
                )
              }

              // Stat chips row
              Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
              ) {
                SummaryStatChip("Урон", "${((1f + computed.dmgPct) * 100).toInt()}%", Color(0xFFFACC15), Modifier.weight(1f))
                SummaryStatChip("HP", "${computed.maxHp}", Color(0xFFFB7185), Modifier.weight(1f))
                SummaryStatChip("Щит", "${computed.startingShield}", Color(0xFF38BDF8), Modifier.weight(1f))
                SummaryStatChip("Крит", "${(computed.critChance * 100).toInt()}%", Color(0xFF4ADE80), Modifier.weight(1f))
              }

              // 5 slots overview
              Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                LoadoutSlotLine("1. Основное", "Ranger-9 (Модов: ${progress.equippedModsByWeapon[1]?.size ?: 0}/${TacticsCatalog.MOD_SLOTS.size})")
                LoadoutSlotLine("2. Дополнительное", secondary.name)
                LoadoutSlotLine("3. Тактическое", tactical.name)
                LoadoutSlotLine("4. Броня", armor.name)
                LoadoutSlotLine("5. Спецпредмет", special.name)
              }

              // Active Class Synergy Highlight
              if (synergy != null) {
                Surface(
                  shape = RoundedCornerShape(10.dp),
                  color = Color(0xFF28200A),
                  border = BorderStroke(1.dp, Color(0xFFFACC15).copy(alpha = 0.75f)),
                  modifier = Modifier.fillMaxWidth(),
                ) {
                  Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                  ) {
                    Icon(Icons.Filled.AutoAwesome, null, tint = Color(0xFFFACC15), modifier = Modifier.size(16.dp))
                    Column {
                      Text(
                        text = "СИНЕРГИЯ: ${synergy.title}",
                        color = Color(0xFFFACC15),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                      )
                      Text(text = synergy.description, color = Color(0xFFFEF08A), fontSize = 11.sp)
                    }
                  }
                }
              }

              Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
              ) {
                OutlinedButton(
                  onClick = onOpenClasses,
                  border = BorderStroke(1.dp, activeClass.accentColor.copy(alpha = 0.55f)),
                  shape = RoundedCornerShape(12.dp),
                  modifier = Modifier
                    .weight(1f)
                    .height(48.dp)
                    .testTag("gear_open_classes"),
                ) {
                  Icon(Icons.Filled.Person, null, tint = activeClass.accentColor, modifier = Modifier.size(16.dp))
                  Spacer(modifier = Modifier.width(6.dp))
                  Text("Класс", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                OutlinedButton(
                  onClick = onOpenMods,
                  border = BorderStroke(1.dp, Color(0xFFFACC15).copy(alpha = 0.55f)),
                  shape = RoundedCornerShape(12.dp),
                  modifier = Modifier
                    .weight(1f)
                    .height(48.dp)
                    .testTag("gear_open_mods"),
                ) {
                  Icon(Icons.Filled.Tune, null, tint = Color(0xFFFACC15), modifier = Modifier.size(16.dp))
                  Spacer(modifier = Modifier.width(6.dp))
                  Text("Моды", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
              }
            }
          }
        }

        when (selectedTab) {
          0 -> {
            items(CombatOperationsCatalog.SECONDARY_WEAPONS, key = { it.id }) { item ->
              val isUnlocked = item.id in progress.unlockedSecondaryIds
              val isSelected = item.id == progress.selectedSecondaryId
              val canAfford = progress.coins >= item.unlockCoins

              GearItemCard(
                title = item.name,
                subtitle = if (item.id == "none") item.desc else "${item.desc} • Урон: ${item.damage} • Боезапас: ${item.maxAmmo} • КД: ${item.cooldownSec.toInt()}с",
                accentColor = Color(0xFF38BDF8),
                isUnlocked = isUnlocked,
                isSelected = isSelected,
                cost = item.unlockCoins,
                canAfford = canAfford,
                testTag = "gear_sec_${item.id}",
                onSelect = { onSelectSecondary(item.id) },
                onUnlock = { onUnlockSecondary(item.id, item.unlockCoins) },
              )
            }
          }
          1 -> {
            items(CombatOperationsCatalog.TACTICAL_DEVICES, key = { it.id }) { item ->
              val isUnlocked = item.id in progress.unlockedTacticalIds
              val isSelected = item.id == progress.selectedTacticalId
              val canAfford = progress.coins >= item.unlockCoins

              GearItemCard(
                title = item.name,
                subtitle = if (item.id == "none") item.desc else "${item.desc} • Зарядов: ${item.maxUses} • КД: ${item.cooldownSec.toInt()}с",
                accentColor = item.accentColor,
                isUnlocked = isUnlocked,
                isSelected = isSelected,
                cost = item.unlockCoins,
                canAfford = canAfford,
                testTag = "gear_tac_${item.id}",
                onSelect = { onSelectTactical(item.id) },
                onUnlock = { onUnlockTactical(item.id, item.unlockCoins) },
              )
            }
          }
          2 -> {
            items(CombatOperationsCatalog.ARMORS, key = { it.id }) { item ->
              val isUnlocked = item.id in progress.unlockedArmorIds
              val isSelected = item.id == progress.selectedArmorId
              val canAfford = progress.coins >= item.unlockCoins

              GearItemCard(
                title = item.name,
                subtitle = if (item.id == "none") "Без защитной экипировки" else "Защита: +${item.defenseBonus} HP • Снижение урона: ${(item.damageReduction * 100).toInt()}%",
                accentColor = Color(0xFF4ADE80),
                isUnlocked = isUnlocked,
                isSelected = isSelected,
                cost = item.unlockCoins,
                canAfford = canAfford,
                testTag = "gear_arm_${item.id}",
                onSelect = { onSelectArmor(item.id) },
                onUnlock = { onUnlockArmor(item.id, item.unlockCoins) },
              )
            }
          }
          3 -> {
            items(CombatOperationsCatalog.SPECIAL_ITEMS, key = { it.id }) { item ->
              val isUnlocked = item.id in progress.unlockedSpecialIds
              val isSelected = item.id == progress.selectedSpecialId
              val canAfford = progress.coins >= item.unlockCoins

              GearItemCard(
                title = item.name,
                subtitle = item.desc,
                accentColor = Color(0xFFA78BFA),
                isUnlocked = isUnlocked,
                isSelected = isSelected,
                cost = item.unlockCoins,
                canAfford = canAfford,
                testTag = "gear_spc_${item.id}",
                onSelect = { onSelectSpecial(item.id) },
                onUnlock = { onUnlockSpecial(item.id, item.unlockCoins) },
              )
            }
          }
        }
        item { Spacer(modifier = Modifier.height(12.dp)) }
      }
    }
  }
}

@Composable
private fun SummaryStatChip(label: String, value: String, color: Color, modifier: Modifier = Modifier) {
  Surface(
    shape = RoundedCornerShape(10.dp),
    color = Color(0xFF0E161E),
    modifier = modifier,
  ) {
    Column(
      horizontalAlignment = Alignment.CenterHorizontally,
      modifier = Modifier.padding(vertical = 6.dp, horizontal = 4.dp),
    ) {
      Text(text = value, color = color, fontSize = 13.sp, fontWeight = FontWeight.Black)
      Text(text = label, color = Color(0xFF94A3B8), fontSize = 10.sp)
    }
  }
}

@Composable
private fun LoadoutSlotLine(slot: String, item: String) {
  Row(
    horizontalArrangement = Arrangement.SpaceBetween,
    modifier = Modifier.fillMaxWidth(),
  ) {
    Text(text = slot, color = Color(0xFF94A3B8), fontSize = 11.sp)
    Text(text = item, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
  }
}

@Composable
private fun GearItemCard(
  title: String,
  subtitle: String,
  accentColor: Color,
  isUnlocked: Boolean,
  isSelected: Boolean,
  cost: Int,
  canAfford: Boolean,
  testTag: String,
  onSelect: () -> Unit,
  onUnlock: () -> Unit,
) {
  Surface(
    shape = RoundedCornerShape(16.dp),
    color = if (isSelected) Color(0xFF1E293B) else Color(0xFF15202A),
    border = BorderStroke(
      width = if (isSelected) 1.5.dp else 1.dp,
      color = if (isSelected) accentColor else accentColor.copy(alpha = 0.35f),
    ),
    modifier = Modifier
      .fillMaxWidth()
      .testTag(testTag),
  ) {
    Column(
      modifier = Modifier.padding(14.dp),
      verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        Surface(
          shape = CircleShape,
          color = accentColor.copy(alpha = 0.2f),
          modifier = Modifier.size(36.dp),
        ) {
          Box(contentAlignment = Alignment.Center) {
            Icon(Icons.Filled.Shield, null, tint = accentColor, modifier = Modifier.size(18.dp))
          }
        }
        Column(modifier = Modifier.weight(1f)) {
          Text(text = title, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold)
          Text(text = subtitle, color = Color(0xFFAAB8C5), fontSize = 12.sp)
        }
        if (isSelected) {
          Surface(
            shape = RoundedCornerShape(6.dp),
            color = Color(0xFF4ADE80).copy(alpha = 0.2f),
            border = BorderStroke(1.dp, Color(0xFF4ADE80)),
          ) {
            Text(
              text = "ВЫБРАНО",
              color = Color(0xFF4ADE80),
              fontSize = 9.sp,
              fontWeight = FontWeight.Black,
              modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp),
            )
          }
        }
      }

      if (!isUnlocked && cost > 0) {
        Button(
          onClick = onUnlock,
          enabled = canAfford,
          colors = ButtonDefaults.buttonColors(
            containerColor = accentColor,
            contentColor = Color(0xFF0F172A),
            disabledContainerColor = Color(0xFF232E3A),
            disabledContentColor = Color(0xFF64748B),
          ),
          shape = RoundedCornerShape(10.dp),
          modifier = Modifier
            .fillMaxWidth()
            .height(48.dp)
            .testTag("${testTag}_unlock"),
        ) {
          Text(text = "Разблокировать за ${formatSpacedNumber(cost)} монет", fontWeight = FontWeight.Bold)
        }
      } else if (isUnlocked && !isSelected) {
        Button(
          onClick = onSelect,
          colors = ButtonDefaults.buttonColors(
            containerColor = Color(0xFF334155),
            contentColor = Color.White,
          ),
          shape = RoundedCornerShape(10.dp),
          modifier = Modifier
            .fillMaxWidth()
            .height(48.dp)
            .testTag("${testTag}_select"),
        ) {
          Text(text = "Выбрать", fontWeight = FontWeight.Bold)
        }
      }
    }
  }
}

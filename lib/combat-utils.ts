import type { Unit, Weapon, CombatResult } from "./types"

// Terrain data for combat calculations
const TERRAIN_DATA: Record<string, { defenseBonus: number; avoidBonus: number }> = {
  grass: { defenseBonus: 0, avoidBonus: 0 },
  forest: { defenseBonus: 1, avoidBonus: 20 },
  mountain: { defenseBonus: 2, avoidBonus: 30 },
  mountainPeak: { defenseBonus: 3, avoidBonus: 40 },
  water: { defenseBonus: 0, avoidBonus: 0 },
  beach: { defenseBonus: 0, avoidBonus: 0 },
  wall: { defenseBonus: 0, avoidBonus: 0 },
}

export interface CombatStats {
  attack: number
  hit: number
  crit: number
  avoid: number
  effectiveSpeed: number
}

export interface CombatPreview {
  attackerStats: CombatStats
  defenderStats: CombatStats
  attackerHitRate: number
  defenderHitRate: number
  attackerDamage: number
  defenderDamage: number
  attackerCanDouble: boolean
  defenderCanDouble: boolean
  defenderCanCounter: boolean
}

export interface AttackResult {
  hit: boolean
  crit: boolean
  damage: number
}

export interface CombatOutcome {
  attackerDefeated: boolean
  defenderDefeated: boolean
}

/**
 * Calculate effective speed for a unit with their weapon
 * EFFECTIVE SPEED = Speed - Math.max(0, weapon.weight - CON)
 */
export function calculateEffectiveSpeed(unit: Unit, weapon: Weapon): number {
  // Use weapon weight if available, otherwise default to 5
  const weaponWeight = weapon.weight || 5
  const speedPenalty = Math.max(0, weaponWeight - unit.stats.con)
  return unit.stats.spd - speedPenalty
}

/**
 * Calculate combat stats for a unit with their equipped weapon
 * Uses proper Fire Emblem formulas
 */
export function calculateCombatStats(unit: Unit, weapon: Weapon, terrainType = "grass"): CombatStats {
  const terrainData = TERRAIN_DATA[terrainType] || TERRAIN_DATA.grass
  const effectiveSpeed = calculateEffectiveSpeed(unit, weapon)

  // Physical vs Magical damage calculation
  const attack = weapon.type === "magic" ? unit.stats.mag + weapon.might : unit.stats.str + weapon.might

  // HIT = Weapon Hit + (Skill * 2)
  const hit = Math.min(100, Math.max(0, weapon.hit + unit.stats.skill * 2))

  // AVOID = (EFFECTIVE_SPEED * 2) + Luck + terrain avoid bonus
  const avoid = effectiveSpeed * 2 + unit.stats.luck + terrainData.avoidBonus

  // CRIT = Weapon Crit + (Skill / 2)
  const crit = Math.min(100, Math.max(0, weapon.crit + Math.floor(unit.stats.skill / 2)))

  return { attack, hit, crit, avoid, effectiveSpeed }
}

/**
 * Calculate damage dealt to defender including terrain bonuses
 * Damage is always minimum 0 (cannot heal by attacking)
 */
export function calculateDamage(
  attackerStats: CombatStats,
  defender: Unit,
  weapon: Weapon,
  defenderTerrainType = "grass",
): number {
  const terrainData = TERRAIN_DATA[defenderTerrainType] || TERRAIN_DATA.grass

  // Physical vs Magical damage
  const defenderDefense =
    weapon.type === "magic"
      ? defender.stats.res + terrainData.defenseBonus
      : defender.stats.def + terrainData.defenseBonus

  // Damage is always minimum 0 (cannot heal by attacking)
  return Math.max(0, attackerStats.attack - defenderDefense)
}

/**
 * Calculate complete combat preview including hit rates, damage, and doubling
 */
export function calculateCombatPreview(
  attacker: Unit,
  defender: Unit,
  attackerWeapon: Weapon,
  defenderWeapon?: Weapon,
  attackerTerrainType = "grass",
  defenderTerrainType = "grass",
): CombatPreview {
  const attackerStats = calculateCombatStats(attacker, attackerWeapon, attackerTerrainType)
  const defenderStats = defenderWeapon
    ? calculateCombatStats(defender, defenderWeapon, defenderTerrainType)
    : { attack: 0, hit: 0, crit: 0, avoid: 0, effectiveSpeed: 0 }

  // Calculate actual hit rates: HIT - Defender AVOID
  const attackerHitRate = Math.max(0, Math.min(100, attackerStats.hit - defenderStats.avoid))
  const defenderHitRate = Math.max(0, Math.min(100, defenderStats.hit - attackerStats.avoid))

  // Calculate damage including terrain
  const attackerDamage = calculateDamage(attackerStats, defender, attackerWeapon, defenderTerrainType)
  const defenderDamage = defenderWeapon
    ? calculateDamage(defenderStats, attacker, defenderWeapon, attackerTerrainType)
    : 0

  // Check for doubling: EFFECTIVE_SPEED difference >= 4
  const attackerCanDouble = attackerStats.effectiveSpeed >= defenderStats.effectiveSpeed + 4
  const defenderCanDouble = defenderStats.effectiveSpeed >= attackerStats.effectiveSpeed + 4

  // Check if defender can counter (has weapon and is in range)
  const defenderCanCounter = !!defenderWeapon

  return {
    attackerStats,
    defenderStats,
    attackerHitRate,
    defenderHitRate,
    attackerDamage,
    defenderDamage,
    attackerCanDouble,
    defenderCanDouble,
    defenderCanCounter,
  }
}

/**
 * Execute a single attack and return the result
 * CRIT = Weapon Crit + (Skill / 2) - Defender LUCK
 */
export function executeAttack(
  attacker: Unit,
  defender: Unit,
  attackerWeapon: Weapon,
  hitRate: number,
  critRate: number,
  baseDamage: number,
  defenderLuck: number,
): AttackResult {
  const hitRoll = Math.random() * 100
  const hit = hitRoll <= hitRate

  if (!hit) {
    return { hit: false, crit: false, damage: 0 }
  }

  // CRIT calculation: Weapon Crit + (Skill / 2) - Defender LUCK
  const finalCritRate = Math.max(0, critRate - defenderLuck)
  const critRoll = Math.random() * 100
  const crit = critRoll <= finalCritRate

  // Critical hits do 3x damage
  const damage = crit ? baseDamage * 3 : baseDamage

  return { hit: true, crit, damage }
}

/**
 * Execute complete combat sequence and return final result
 * Properly handles unit death at each step - BOTH attacker and defender can die
 */
export function executeCombat(
  attacker: Unit,
  defender: Unit,
  attackerWeapon: Weapon,
  defenderWeapon?: Weapon,
  attackerTerrainType = "grass",
  defenderTerrainType = "grass",
): CombatResult {
  const preview = calculateCombatPreview(
    attacker,
    defender,
    attackerWeapon,
    defenderWeapon,
    attackerTerrainType,
    defenderTerrainType,
  )

  let totalAttackerDamage = 0
  let totalDefenderDamage = 0
  let attackerHit = false
  let defenderHit = false
  let attackerCrit = false
  let defenderCrit = false

  // Track HP during combat to check for death
  let currentAttackerHP = attacker.stats.hp
  let currentDefenderHP = defender.stats.hp

  // === ATTACKER'S FIRST ATTACK ===
  const firstAttack = executeAttack(
    attacker,
    defender,
    attackerWeapon,
    preview.attackerHitRate,
    preview.attackerStats.crit,
    preview.attackerDamage,
    defender.stats.luck,
  )

  if (firstAttack.hit) {
    totalAttackerDamage += firstAttack.damage
    currentDefenderHP = Math.max(0, currentDefenderHP - firstAttack.damage)
    attackerHit = true
    if (firstAttack.crit) attackerCrit = true
  }

  // === DEFENDER COUNTERATTACK (only if alive and can counter) ===
  if (currentDefenderHP > 0 && preview.defenderCanCounter && defenderWeapon) {
    const counterAttack = executeAttack(
      defender,
      attacker,
      defenderWeapon,
      preview.defenderHitRate,
      preview.defenderStats.crit,
      preview.defenderDamage,
      attacker.stats.luck,
    )

    if (counterAttack.hit) {
      totalDefenderDamage += counterAttack.damage
      currentAttackerHP = Math.max(0, currentAttackerHP - counterAttack.damage)
      defenderHit = true
      if (counterAttack.crit) defenderCrit = true
    }
  }

  // === ATTACKER'S SECOND ATTACK (if can double, defender is alive, and attacker is alive) ===
  if (preview.attackerCanDouble && currentDefenderHP > 0 && currentAttackerHP > 0) {
    const secondAttack = executeAttack(
      attacker,
      defender,
      attackerWeapon,
      preview.attackerHitRate,
      preview.attackerStats.crit,
      preview.attackerDamage,
      defender.stats.luck,
    )

    if (secondAttack.hit) {
      totalAttackerDamage += secondAttack.damage
      currentDefenderHP = Math.max(0, currentDefenderHP - secondAttack.damage)
      attackerHit = true
      if (secondAttack.crit) attackerCrit = true
    }
  }

  // === DEFENDER'S SECOND ATTACK (if can double, both units alive, and can counter) ===
  if (
    preview.defenderCanDouble &&
    preview.defenderCanCounter &&
    defenderWeapon &&
    currentDefenderHP > 0 &&
    currentAttackerHP > 0
  ) {
    const secondCounter = executeAttack(
      defender,
      attacker,
      defenderWeapon,
      preview.defenderHitRate,
      preview.defenderStats.crit,
      preview.defenderDamage,
      attacker.stats.luck,
    )

    if (secondCounter.hit) {
      totalDefenderDamage += secondCounter.damage
      currentAttackerHP = Math.max(0, currentAttackerHP - secondCounter.damage)
      defenderHit = true
      if (secondCounter.crit) defenderCrit = true
    }
  }

  return {
    attackerDamage: totalAttackerDamage,
    defenderDamage: totalDefenderDamage,
    attackerHit,
    defenderHit,
    attackerCrit,
    defenderCrit,
  }
}

/**
 * Apply combat result to units and return defeat status for BOTH units
 * IMPORTANT: Both attacker and defender can be defeated
 */
export function applyCombatResult(attacker: Unit, defender: Unit, result: CombatResult): CombatOutcome {
  // Apply damage to both units
  attacker.stats.hp = Math.max(0, attacker.stats.hp - result.defenderDamage)
  defender.stats.hp = Math.max(0, defender.stats.hp - result.attackerDamage)

  return {
    attackerDefeated: attacker.stats.hp <= 0,
    defenderDefeated: defender.stats.hp <= 0,
  }
}

/**
 * Get weapon icon for display
 */
export function getWeaponIcon(type: string): string {
  switch (type) {
    case "sword":
      return "⚔️"
    case "lance":
      return "🔱"
    case "axe":
      return "🪓"
    case "bow":
      return "🏹"
    case "magic":
      return "✨"
    case "staff":
      return "🔮"
    default:
      return "⚔️"
  }
}

/**
 * Get weapon rank color for display
 */
export function getWeaponRankColor(rank: string): string {
  switch (rank) {
    case "S":
      return "text-yellow-400"
    case "A":
      return "text-green-400"
    case "B":
      return "text-blue-400"
    case "C":
      return "text-purple-400"
    case "D":
      return "text-gray-400"
    case "E":
      return "text-red-400"
    default:
      return "text-gray-400"
  }
}

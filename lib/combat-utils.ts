import type { Unit, Weapon, CombatResult } from "./types"

export interface CombatStats {
  attack: number
  hit: number
  crit: number
  avoid: number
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

/**
 * Calculate combat stats for a unit with their equipped weapon
 */
export function calculateCombatStats(unit: Unit, weapon: Weapon): CombatStats {
  const attack = unit.stats.str + weapon.might
  const hit = Math.min(100, Math.max(0, unit.stats.skill * 2 + weapon.hit))
  const crit = Math.min(100, Math.max(0, Math.floor(unit.stats.skill / 2) + weapon.crit))
  const avoid = unit.stats.spd * 2 + unit.stats.luck

  return { attack, hit, crit, avoid }
}

/**
 * Calculate complete combat preview including hit rates, damage, and doubling
 */
export function calculateCombatPreview(
  attacker: Unit,
  defender: Unit,
  attackerWeapon: Weapon,
  defenderWeapon?: Weapon,
): CombatPreview {
  const attackerStats = calculateCombatStats(attacker, attackerWeapon)
  const defenderStats = defenderWeapon
    ? calculateCombatStats(defender, defenderWeapon)
    : { attack: 0, hit: 0, crit: 0, avoid: 0 }

  // Calculate actual hit rates
  const attackerHitRate = Math.max(0, Math.min(100, attackerStats.hit - defenderStats.avoid))
  const defenderHitRate = Math.max(0, Math.min(100, defenderStats.hit - attackerStats.avoid))

  // Calculate damage
  const attackerDamage = Math.max(0, attackerStats.attack - defender.stats.def)
  const defenderDamage = Math.max(0, defenderStats.attack - attacker.stats.def)

  // Check for doubling (speed difference of 4+)
  const attackerCanDouble = attacker.stats.spd >= defender.stats.spd + 4
  const defenderCanDouble = defender.stats.spd >= attacker.stats.spd + 4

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
    defenderCanCounter,
    defenderCanCounter: defenderCanCounter,
  }
}

/**
 * Execute a single attack and return the result
 */
export function executeAttack(
  attacker: Unit,
  defender: Unit,
  attackerWeapon: Weapon,
  hitRate: number,
  critRate: number,
  baseDamage: number,
): AttackResult {
  const hitRoll = Math.random() * 100
  const hit = hitRoll <= hitRate

  if (!hit) {
    return { hit: false, crit: false, damage: 0 }
  }

  const critRoll = Math.random() * 100
  const crit = critRoll <= critRate
  const damage = crit ? baseDamage * 3 : baseDamage

  return { hit: true, crit, damage }
}

/**
 * Execute complete combat sequence and return final result
 */
export function executeCombat(
  attacker: Unit,
  defender: Unit,
  attackerWeapon: Weapon,
  defenderWeapon?: Weapon,
): CombatResult {
  const preview = calculateCombatPreview(attacker, defender, attackerWeapon, defenderWeapon)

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
 * Apply combat result to units (updates their HP)
 */
export function applyCombatResult(
  attacker: Unit,
  defender: Unit,
  result: CombatResult,
): { attackerDefeated: boolean; defenderDefeated: boolean } {
  // Apply damage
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

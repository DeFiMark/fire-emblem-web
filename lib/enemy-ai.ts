import type { Unit } from "./types"
import type { UnitManager } from "./unit-manager"
import { calculateMovementRange } from "@/utils/pathfinding"

export interface AIAction {
  type: "move" | "attack" | "wait"
  unitId: string
  targetPosition?: { x: number; y: number }
  targetUnitId?: string
}

export interface AIPersonality {
  type: "aggressive" | "defensive" | "balanced"
  priority: "closest" | "weakest" | "strongest"
  moveRange: number
}

export class EnemyAI {
  private unitManager: UnitManager
  private gameMap: any[][]

  constructor(unitManager: UnitManager, gameMap: any[][]) {
    this.unitManager = unitManager
    this.gameMap = gameMap
  }

  // Calculate Manhattan distance between two points
  private calculateDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    return Math.abs(pos1.x - pos2.x) + Math.abs(pos1.y - pos2.y)
  }

  // Find the closest player unit to an enemy
  private findClosestPlayerUnit(enemyPosition: { x: number; y: number }): {
    unit: Unit
    position: { x: number; y: number }
    distance: number
  } | null {
    const playerUnits = this.unitManager.getUnitsByTeam("player")

    if (playerUnits.length === 0) return null

    let closest: { unit: Unit; position: { x: number; y: number }; distance: number } | null = null

    for (const { unit, position } of playerUnits) {
      const distance = this.calculateDistance(enemyPosition, position)

      if (!closest || distance < closest.distance) {
        closest = { unit, position, distance }
      }
    }

    return closest
  }

  // Get the best move position for an enemy unit toward a target
  private getBestMoveTowardTarget(
    enemyUnit: Unit,
    enemyPosition: { x: number; y: number },
    targetPosition: { x: number; y: number },
  ): { x: number; y: number } | null {
    // Calculate movement range for the enemy
    const movementRange = calculateMovementRange(
      this.gameMap,
      enemyPosition.x,
      enemyPosition.y,
      enemyUnit.stats.move,
      enemyUnit.isFlier || false,
    )

    let bestPosition: { x: number; y: number } | null = null
    let bestDistance = Number.POSITIVE_INFINITY

    // Check each tile in movement range
    for (const tileKey of movementRange) {
      const [x, y] = tileKey.split(",").map(Number)

      // Skip if position is occupied by another unit
      if (this.unitManager.isPositionOccupied({ x, y })) {
        continue
      }

      // Calculate distance from this position to target
      const distance = this.calculateDistance({ x, y }, targetPosition)

      // If this position is closer to the target, consider it
      if (distance < bestDistance) {
        bestDistance = distance
        bestPosition = { x, y }
      }
    }

    return bestPosition
  }

  // Check if enemy can attack any player units from current position
  private canAttackFromPosition(
    enemyUnit: Unit,
    position: { x: number; y: number },
  ): { unit: Unit; position: { x: number; y: number } } | null {
    const equippedWeapon = enemyUnit.inventory.find((w) => w.equipped)
    if (!equippedWeapon) return null

    // Parse weapon range
    let minRange = 1
    let maxRange = 1

    if (equippedWeapon.range.includes("-")) {
      const [min, max] = equippedWeapon.range.split("-").map(Number)
      minRange = min
      maxRange = max
    } else {
      const range = Number.parseInt(equippedWeapon.range)
      minRange = range
      maxRange = range
    }

    // Check all positions within attack range
    const playerUnits = this.unitManager.getUnitsByTeam("player")

    for (const { unit: playerUnit, position: playerPos } of playerUnits) {
      const distance = this.calculateDistance(position, playerPos)

      if (distance >= minRange && distance <= maxRange) {
        return { unit: playerUnit, position: playerPos }
      }
    }

    return null
  }

  // Generate AI action for a specific enemy unit
  generateAction(enemyUnit: Unit): AIAction {
    const enemyPosition = this.unitManager.getUnitPosition(enemyUnit.id)
    if (!enemyPosition) {
      return { type: "wait", unitId: enemyUnit.id }
    }

    // First, check if we can attack from current position
    const attackTarget = this.canAttackFromPosition(enemyUnit, enemyPosition)
    if (attackTarget) {
      return {
        type: "attack",
        unitId: enemyUnit.id,
        targetUnitId: attackTarget.unit.id,
        targetPosition: attackTarget.position,
      }
    }

    // Find closest player unit
    const closestPlayer = this.findClosestPlayerUnit(enemyPosition)
    if (!closestPlayer) {
      return { type: "wait", unitId: enemyUnit.id }
    }

    // Try to move toward the closest player
    const bestMovePosition = this.getBestMoveTowardTarget(enemyUnit, enemyPosition, closestPlayer.position)

    if (bestMovePosition) {
      // Check if we can attack after moving
      const attackAfterMove = this.canAttackFromPosition(enemyUnit, bestMovePosition)

      return {
        type: "move",
        unitId: enemyUnit.id,
        targetPosition: bestMovePosition,
        targetUnitId: attackAfterMove?.unit.id,
      }
    }

    // If no good move found, just wait
    return { type: "wait", unitId: enemyUnit.id }
  }

  // Generate actions for all enemy units
  generateAllActions(): AIAction[] {
    const enemyUnits = this.unitManager.getUnitsByTeam("enemy")
    const actions: AIAction[] = []

    for (const { unit } of enemyUnits) {
      const action = this.generateAction(unit)
      actions.push(action)
    }

    return actions
  }
}

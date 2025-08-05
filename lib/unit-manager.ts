import type { Unit } from "./types"

export interface UnitPosition {
  x: number
  y: number
}

export class UnitManager {
  private unitPositions: Map<string, UnitPosition> = new Map()
  private units: Map<string, Unit> = new Map()

  // Add a unit to the manager
  addUnit(unit: Unit, position: UnitPosition): void {
    this.units.set(unit.id, unit)
    this.unitPositions.set(unit.id, { ...position })
  }

  // Remove a unit completely
  removeUnit(unitId: string): void {
    this.units.delete(unitId)
    this.unitPositions.delete(unitId)
  }

  // Move a unit to a new position
  moveUnit(unitId: string, newPosition: UnitPosition): boolean {
    if (!this.units.has(unitId)) {
      return false
    }
    this.unitPositions.set(unitId, { ...newPosition })
    return true
  }

  // Get unit by ID
  getUnit(unitId: string): Unit | undefined {
    return this.units.get(unitId)
  }

  // Get unit position
  getUnitPosition(unitId: string): UnitPosition | undefined {
    return this.unitPositions.get(unitId)
  }

  // Get unit at specific position
  getUnitAtPosition(position: UnitPosition): Unit | undefined {
    for (const [unitId, unitPos] of this.unitPositions.entries()) {
      if (unitPos.x === position.x && unitPos.y === position.y) {
        return this.units.get(unitId)
      }
    }
    return undefined
  }

  // Get all units
  getAllUnits(): Unit[] {
    return Array.from(this.units.values())
  }

  // Get all unit positions
  getAllUnitPositions(): Array<{ unit: Unit; position: UnitPosition }> {
    const result: Array<{ unit: Unit; position: UnitPosition }> = []
    for (const [unitId, position] of this.unitPositions.entries()) {
      const unit = this.units.get(unitId)
      if (unit) {
        result.push({ unit, position })
      }
    }
    return result
  }

  // Get units by team
  getUnitsByTeam(team: "player" | "enemy"): Array<{ unit: Unit; position: UnitPosition }> {
    return this.getAllUnitPositions().filter(({ unit }) => unit.team === team)
  }

  // Update unit stats/data
  updateUnit(unitId: string, updates: Partial<Unit>): boolean {
    const unit = this.units.get(unitId)
    if (!unit) {
      return false
    }
    Object.assign(unit, updates)
    return true
  }

  // Check if position is occupied
  isPositionOccupied(position: UnitPosition): boolean {
    return this.getUnitAtPosition(position) !== undefined
  }

  // Get adjacent units to a position
  getAdjacentUnits(position: UnitPosition, team?: "player" | "enemy"): Array<{ unit: Unit; position: UnitPosition }> {
    const adjacentPositions = [
      { x: position.x - 1, y: position.y },
      { x: position.x + 1, y: position.y },
      { x: position.x, y: position.y - 1 },
      { x: position.x, y: position.y + 1 },
    ]

    const adjacentUnits: Array<{ unit: Unit; position: UnitPosition }> = []

    for (const pos of adjacentPositions) {
      const unit = this.getUnitAtPosition(pos)
      if (unit && (!team || unit.team === team)) {
        adjacentUnits.push({ unit, position: pos })
      }
    }

    return adjacentUnits
  }

  // Clear all units
  clear(): void {
    this.units.clear()
    this.unitPositions.clear()
  }

  // Validate data integrity
  validateIntegrity(): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    // Check that every unit has a position
    for (const unitId of this.units.keys()) {
      if (!this.unitPositions.has(unitId)) {
        errors.push(`Unit ${unitId} has no position`)
      }
    }

    // Check that every position has a valid unit
    for (const [unitId, position] of this.unitPositions.entries()) {
      if (!this.units.has(unitId)) {
        errors.push(`Position (${position.x}, ${position.y}) references non-existent unit ${unitId}`)
      }
    }

    // Check for duplicate positions
    const positionMap = new Map<string, string[]>()
    for (const [unitId, position] of this.unitPositions.entries()) {
      const key = `${position.x},${position.y}`
      if (!positionMap.has(key)) {
        positionMap.set(key, [])
      }
      positionMap.get(key)!.push(unitId)
    }

    for (const [posKey, unitIds] of positionMap.entries()) {
      if (unitIds.length > 1) {
        errors.push(`Multiple units at position ${posKey}: ${unitIds.join(", ")}`)
      }
    }

    return { valid: errors.length === 0, errors }
  }
}

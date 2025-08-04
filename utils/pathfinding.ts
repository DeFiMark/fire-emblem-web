// Pathfinding utilities for Fire Emblem movement system
import { getTerrainData } from "./terrain-data"

export interface Position {
  x: number
  y: number
}

export interface PathNode {
  x: number
  y: number
  cost: number
  parent?: PathNode
}

export interface Tile {
  id: string
  type: string
  image: string
  movementCost: number
  unit?: any
  impassable?: boolean
}

// Calculate movement range using Dijkstra's algorithm
export function calculateMovementRange(
  map: Tile[][],
  startX: number,
  startY: number,
  maxMovement: number,
  isFlier = false,
): Set<string> {
  const reachableTiles = new Set<string>()
  const visited = new Set<string>()
  const queue: PathNode[] = [{ x: startX, y: startY, cost: 0 }]

  while (queue.length > 0) {
    // Sort queue by cost (Dijkstra's algorithm)
    queue.sort((a, b) => a.cost - b.cost)
    const current = queue.shift()!

    const key = `${current.x},${current.y}`
    if (visited.has(key)) continue
    visited.add(key)

    // Add to reachable tiles if within movement range
    if (current.cost <= maxMovement) {
      reachableTiles.add(key)
    }

    // Explore neighbors
    const directions = [
      { dx: 0, dy: -1 }, // Up
      { dx: 0, dy: 1 }, // Down
      { dx: -1, dy: 0 }, // Left
      { dx: 1, dy: 0 }, // Right
    ]

    for (const dir of directions) {
      const newX = current.x + dir.dx
      const newY = current.y + dir.dy
      const neighborKey = `${newX},${newY}`

      // Check bounds
      if (newY < 0 || newY >= map.length || newX < 0 || newX >= map[0].length) {
        continue
      }

      if (visited.has(neighborKey)) continue

      const tile = map[newY][newX]
      const terrainData = getTerrainData(tile.type)

      // Check if tile is passable
      if (terrainData.impassable && !isFlier) continue

      // Check if tile is occupied by another unit
      if (tile.unit && !(tile.unit.x === startX && tile.unit.y === startY)) continue

      // Calculate movement cost
      const moveCost = isFlier ? 1 : terrainData.movementCost
      const newCost = current.cost + moveCost

      // Only add if within movement range
      if (newCost <= maxMovement) {
        queue.push({
          x: newX,
          y: newY,
          cost: newCost,
          parent: current,
        })
      }
    }
  }

  return reachableTiles
}

// Find path from start to end position
export function findPath(
  map: Tile[][],
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  maxMovement: number,
  isFlier = false,
): Position[] {
  const visited = new Set<string>()
  const queue: PathNode[] = [{ x: startX, y: startY, cost: 0 }]
  const nodeMap = new Map<string, PathNode>()

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost)
    const current = queue.shift()!

    const key = `${current.x},${current.y}`
    if (visited.has(key)) continue
    visited.add(key)

    nodeMap.set(key, current)

    // Found the target
    if (current.x === endX && current.y === endY) {
      const path: Position[] = []
      let node: PathNode | undefined = current

      while (node) {
        path.unshift({ x: node.x, y: node.y })
        node = node.parent
      }

      return path
    }

    // Explore neighbors
    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ]

    for (const dir of directions) {
      const newX = current.x + dir.dx
      const newY = current.y + dir.dy
      const neighborKey = `${newX},${newY}`

      if (newY < 0 || newY >= map.length || newX < 0 || newX >= map[0].length) continue
      if (visited.has(neighborKey)) continue

      const tile = map[newY][newX]
      const terrainData = getTerrainData(tile.type)

      if (terrainData.impassable && !isFlier) continue
      if (tile.unit && !(tile.unit.x === startX && tile.unit.y === startY)) continue

      const moveCost = isFlier ? 1 : terrainData.movementCost
      const newCost = current.cost + moveCost

      if (newCost <= maxMovement) {
        queue.push({
          x: newX,
          y: newY,
          cost: newCost,
          parent: current,
        })
      }
    }
  }

  return [] // No path found
}

// Calculate attack range from movement range (proper Fire Emblem style)
export function calculateAttackRangeFromMovement(
  map: Tile[][],
  movementRange: Set<string>,
  weaponRange: string,
): Set<string> {
  const attackTiles = new Set<string>()

  // Parse weapon range (e.g., "1", "2", "1-2")
  let minRange = 1
  let maxRange = 1

  if (weaponRange.includes("-")) {
    const [min, max] = weaponRange.split("-").map(Number)
    minRange = min
    maxRange = max
  } else {
    const range = Number.parseInt(weaponRange)
    minRange = range
    maxRange = range
  }

  // For each tile in movement range, calculate attack range from that position
  for (const tileKey of movementRange) {
    const [x, y] = tileKey.split(",").map(Number)

    // Calculate all tiles within attack range from this movement position
    for (let dy = -maxRange; dy <= maxRange; dy++) {
      for (let dx = -maxRange; dx <= maxRange; dx++) {
        const distance = Math.abs(dx) + Math.abs(dy) // Manhattan distance

        if (distance >= minRange && distance <= maxRange) {
          const targetX = x + dx
          const targetY = y + dy

          // Check bounds
          if (targetY >= 0 && targetY < map.length && targetX >= 0 && targetX < map[0].length) {
            attackTiles.add(`${targetX},${targetY}`)
          }
        }
      }
    }
  }

  return attackTiles
}

// Calculate attack range from a single position
export function calculateAttackRange(map: Tile[][], x: number, y: number, weaponRange: string): Set<string> {
  const attackTiles = new Set<string>()

  // Parse weapon range (e.g., "1", "2", "1-2")
  let minRange = 1
  let maxRange = 1

  if (weaponRange.includes("-")) {
    const [min, max] = weaponRange.split("-").map(Number)
    minRange = min
    maxRange = max
  } else {
    const range = Number.parseInt(weaponRange)
    minRange = range
    maxRange = range
  }

  // Calculate all tiles within attack range
  for (let dy = -maxRange; dy <= maxRange; dy++) {
    for (let dx = -maxRange; dx <= maxRange; dx++) {
      const distance = Math.abs(dx) + Math.abs(dy) // Manhattan distance

      if (distance >= minRange && distance <= maxRange) {
        const targetX = x + dx
        const targetY = y + dy

        // Check bounds
        if (targetY >= 0 && targetY < map.length && targetX >= 0 && targetX < map[0].length) {
          attackTiles.add(`${targetX},${targetY}`)
        }
      }
    }
  }

  return attackTiles
}

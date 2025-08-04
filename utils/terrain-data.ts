// Terrain data definitions for Fire Emblem game

export interface TerrainData {
  name: string
  description: string
  movementCost: number
  defenseBonus: number
  avoidBonus: number
  healingBonus: number
  impassable?: boolean
  color: string
}

export const TERRAIN_DATA: Record<string, TerrainData> = {
  grass: {
    name: "Plains",
    description: "Open grassland with no obstacles",
    movementCost: 1,
    defenseBonus: 0,
    avoidBonus: 0,
    healingBonus: 0,
    color: "text-green-500",
  },
  forest: {
    name: "Forest",
    description: "Dense woodland that provides cover",
    movementCost: 2,
    defenseBonus: 1,
    avoidBonus: 20,
    healingBonus: 0,
    color: "text-green-400",
  },
  mountain: {
    name: "Mountain",
    description: "Rocky terrain with high elevation",
    movementCost: 3,
    defenseBonus: 2,
    avoidBonus: 30,
    healingBonus: 0,
    color: "text-gray-400",
  },
  mountainPeak: {
    name: "Mountain Peak",
    description: "Highest elevation with extreme defensive value",
    movementCost: 4,
    defenseBonus: 3,
    avoidBonus: 40,
    healingBonus: 0,
    color: "text-gray-300",
  },
  water: {
    name: "Water",
    description: "Deep water impassable to ground units",
    movementCost: 1,
    defenseBonus: 0,
    avoidBonus: 0,
    healingBonus: 0,
    impassable: true,
    color: "text-blue-400",
  },
  beach: {
    name: "Beach",
    description: "Shoreline transition, impassable to ground units",
    movementCost: 1,
    defenseBonus: 0,
    avoidBonus: 0,
    healingBonus: 0,
    impassable: true,
    color: "text-yellow-400",
  },
  wall: {
    name: "Wall",
    description: "Stone fortification blocking passage",
    movementCost: 1,
    defenseBonus: 0,
    avoidBonus: 0,
    healingBonus: 0,
    impassable: true,
    color: "text-gray-600",
  },
}

export function getTerrainData(tileType: string): TerrainData {
  return TERRAIN_DATA[tileType] || TERRAIN_DATA.grass
}

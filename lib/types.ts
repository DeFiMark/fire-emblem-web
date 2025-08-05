// Core game types for Fire Emblem game

export interface Position {
  x: number
  y: number
}

export interface Stats {
  hp: number
  maxHp: number
  str: number
  mag: number
  skill: number
  spd: number
  luck: number
  def: number
  res: number
  con: number
  aid: number
  move: number
}

export interface GrowthRates {
  hp: number
  str: number
  mag: number
  skill: number
  spd: number
  luck: number
  def: number
  res: number
}

export interface Weapon {
  id: string
  name: string
  type: string
  might: number
  hit: number
  crit: number
  range: string
  uses: number
  maxUses: number
  weight?: number // Added for proper speed calculations
  equipped?: boolean
}

export interface WeaponLevel {
  type: string
  rank: string
  exp: number
}

export interface Support {
  characterId: string
  characterName: string
  level: string
}

export interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
  level: number
  exp: number
  stats: Stats
  growthRates: GrowthRates
  inventory: Weapon[]
  weaponLevels: WeaponLevel[]
  supports: Support[]
  condition: string
  leadership: number
  isFlier?: boolean
}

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

export interface Tile {
  id: string
  type: string
  image: string
  movementCost: number
  unit?: Unit
  impassable?: boolean
}

export interface MapData {
  name: string
  width: number
  height: number
  tiles: Tile[][]
  objective: string
  description: string
}

export interface CombatResult {
  attackerDamage: number
  defenderDamage: number
  attackerHit: boolean
  defenderHit: boolean
  attackerCrit?: boolean
  defenderCrit?: boolean
}

export interface PathNode {
  x: number
  y: number
  cost: number
  parent?: PathNode
}

export type GamePhase = "Player" | "Enemy"
export type GameState = "normal" | "unit-selected" | "unit-moved" | "enemy-selected"
export type Tool = "terrain" | "unit" | "erase"

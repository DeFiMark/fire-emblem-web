import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import type { Unit, MapData, GamePhase } from "./types"

interface GameState {
  // Chapter data
  currentChapter: MapData | null
  turnNumber: number
  currentPhase: GamePhase

  // Units
  playerUnits: Unit[]
  enemyUnits: Unit[]
  movedUnits: Set<string>

  // Game state
  isGameActive: boolean

  // Actions
  setChapter: (chapter: MapData) => void
  setPhase: (phase: GamePhase) => void
  nextTurn: () => void

  // Unit management
  addPlayerUnit: (unit: Unit) => void
  addEnemyUnit: (unit: Unit) => void
  removeUnit: (unitId: string) => void
  updateUnit: (unitId: string, updates: Partial<Unit>) => void
  getUnit: (unitId: string) => Unit | undefined

  // Unit state
  markUnitMoved: (unitId: string) => void
  clearMovedUnits: () => void
  getAllPlayerUnitsMoved: () => boolean

  // Game control
  startGame: () => void
  endGame: () => void
  resetGame: () => void
}

// Default units for the game
const DEFAULT_PLAYER_UNITS: Unit[] = [
  {
    id: "eliwood",
    name: "Eliwood",
    class: "Lord",
    image: "/characters/eliwood.png",
    team: "player",
    level: 1,
    exp: 0,
    stats: {
      hp: 18,
      maxHp: 18,
      str: 5,
      mag: 0,
      skill: 5,
      spd: 7,
      luck: 7,
      def: 5,
      res: 0,
      con: 7,
      aid: 6,
      move: 3,
    },
    growthRates: {
      hp: 80,
      str: 45,
      mag: 5,
      skill: 50,
      spd: 40,
      luck: 60,
      def: 30,
      res: 25,
    },
    inventory: [
      {
        id: "rapier",
        name: "Rapier",
        type: "sword",
        might: 7,
        hit: 95,
        crit: 10,
        range: "1",
        uses: 40,
        maxUses: 40,
        equipped: true,
      },
    ],
    weaponLevels: [{ type: "sword", rank: "D", exp: 1 }],
    supports: [],
    condition: "Normal",
    leadership: 0,
  },
  {
    id: "dorcas",
    name: "Dorcas",
    class: "Fighter",
    image: "/characters/dorcas.png",
    team: "player",
    level: 2,
    exp: 15,
    stats: {
      hp: 28,
      maxHp: 28,
      str: 8,
      mag: 0,
      skill: 6,
      spd: 5,
      luck: 3,
      def: 3,
      res: 0,
      con: 14,
      aid: 13,
      move: 3,
    },
    growthRates: {
      hp: 90,
      str: 60,
      mag: 5,
      skill: 35,
      spd: 20,
      luck: 30,
      def: 25,
      res: 15,
    },
    inventory: [
      {
        id: "iron-axe",
        name: "Iron Axe",
        type: "axe",
        might: 8,
        hit: 75,
        crit: 0,
        range: "1",
        uses: 45,
        maxUses: 45,
        equipped: true,
      },
    ],
    weaponLevels: [{ type: "axe", rank: "D", exp: 5 }],
    supports: [],
    condition: "Normal",
    leadership: 0,
  },
]

const DEFAULT_ENEMY_UNITS: Unit[] = [
  {
    id: "enemy-archer",
    name: "Archer",
    class: "Archer",
    image: "/characters/enemy-archer.png",
    team: "enemy",
    level: 1,
    exp: 0,
    stats: {
      hp: 20,
      maxHp: 20,
      str: 4,
      mag: 0,
      skill: 4,
      spd: 4,
      luck: 0,
      def: 3,
      res: 0,
      con: 8,
      aid: 7,
      move: 3,
    },
    growthRates: {
      hp: 75,
      str: 40,
      mag: 5,
      skill: 50,
      spd: 40,
      luck: 30,
      def: 25,
      res: 25,
    },
    inventory: [
      {
        id: "iron-bow",
        name: "Iron Bow",
        type: "bow",
        might: 6,
        hit: 85,
        crit: 0,
        range: "2",
        uses: 45,
        maxUses: 45,
        equipped: true,
      },
    ],
    weaponLevels: [{ type: "bow", rank: "D", exp: 1 }],
    supports: [],
    condition: "Normal",
    leadership: 0,
  },
  {
    id: "black-knight",
    name: "Black Knight",
    class: "General",
    image: "/characters/black-knight.png",
    team: "enemy",
    level: 3,
    exp: 0,
    stats: {
      hp: 35,
      maxHp: 35,
      str: 12,
      mag: 0,
      skill: 8,
      spd: 3,
      luck: 5,
      def: 15,
      res: 8,
      con: 15,
      aid: 14,
      move: 2,
    },
    growthRates: {
      hp: 90,
      str: 55,
      mag: 5,
      skill: 35,
      spd: 15,
      luck: 30,
      def: 65,
      res: 35,
    },
    inventory: [
      {
        id: "steel-lance",
        name: "Steel Lance",
        type: "lance",
        might: 11,
        hit: 85,
        crit: 0,
        range: "1",
        uses: 30,
        maxUses: 30,
        equipped: true,
      },
    ],
    weaponLevels: [{ type: "lance", rank: "C", exp: 15 }],
    supports: [],
    condition: "Normal",
    leadership: 0,
  },
]

export const useGameStore = create<GameState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        currentChapter: null,
        turnNumber: 1,
        currentPhase: "Player",
        playerUnits: [...DEFAULT_PLAYER_UNITS],
        enemyUnits: [...DEFAULT_ENEMY_UNITS],
        movedUnits: new Set(),
        isGameActive: false,

        // Chapter management
        setChapter: (chapter) => set({ currentChapter: chapter }),
        setPhase: (phase) => set({ currentPhase: phase }),
        nextTurn: () =>
          set((state) => ({
            turnNumber: state.turnNumber + 1,
            currentPhase: "Player",
            movedUnits: new Set(),
          })),

        // Unit management
        addPlayerUnit: (unit) =>
          set((state) => ({
            playerUnits: [...state.playerUnits, unit],
          })),

        addEnemyUnit: (unit) =>
          set((state) => ({
            enemyUnits: [...state.enemyUnits, unit],
          })),

        removeUnit: (unitId) =>
          set((state) => ({
            playerUnits: state.playerUnits.filter((u) => u.id !== unitId),
            enemyUnits: state.enemyUnits.filter((u) => u.id !== unitId),
            movedUnits: new Set([...state.movedUnits].filter((id) => id !== unitId)),
          })),

        updateUnit: (unitId, updates) =>
          set((state) => ({
            playerUnits: state.playerUnits.map((u) => (u.id === unitId ? { ...u, ...updates } : u)),
            enemyUnits: state.enemyUnits.map((u) => (u.id === unitId ? { ...u, ...updates } : u)),
          })),

        getUnit: (unitId) => {
          const state = get()
          return [...state.playerUnits, ...state.enemyUnits].find((u) => u.id === unitId)
        },

        // Unit state management
        markUnitMoved: (unitId) =>
          set((state) => ({
            movedUnits: new Set([...state.movedUnits, unitId]),
          })),

        clearMovedUnits: () => set({ movedUnits: new Set() }),

        getAllPlayerUnitsMoved: () => {
          const state = get()
          return state.playerUnits.every((unit) => state.movedUnits.has(unit.id))
        },

        // Game control
        startGame: () =>
          set({
            isGameActive: true,
            turnNumber: 1,
            currentPhase: "Player",
            movedUnits: new Set(),
          }),

        endGame: () => set({ isGameActive: false }),

        resetGame: () =>
          set({
            currentChapter: null,
            turnNumber: 1,
            currentPhase: "Player",
            playerUnits: [...DEFAULT_PLAYER_UNITS],
            enemyUnits: [...DEFAULT_ENEMY_UNITS],
            movedUnits: new Set(),
            isGameActive: false,
          }),
      }),
      {
        name: "fire-emblem-game-store",
        // Don't persist the Set, convert to array
        partialize: (state) => ({
          ...state,
          movedUnits: Array.from(state.movedUnits),
        }),
        // Convert array back to Set on hydration
        onRehydrateStorage: () => (state) => {
          if (state && Array.isArray(state.movedUnits)) {
            state.movedUnits = new Set(state.movedUnits)
          }
        },
      },
    ),
    { name: "fire-emblem-game" },
  ),
)

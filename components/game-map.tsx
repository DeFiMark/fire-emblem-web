"use client"

import { useState, useEffect } from "react"
import UnitMenu from "@/components/unit-menu"
import TileInfo from "@/components/tile-info"
import ActionMenu from "@/components/action-menu"
import MainMenu from "@/components/main-menu"
import PhaseTransition from "@/components/phase-transition"
import ObjectiveDisplay from "@/components/objective-display"
import {
  calculateMovementRange,
  calculateAttackRangeFromMovement,
  findPath,
  calculateAttackRange,
} from "@/utils/pathfinding"
import { getTerrainData } from "@/utils/terrain-data"
import WeaponSelection from "@/components/weapon-selection"
import TargetSelection from "@/components/target-selection"
import CombatAnimation from "@/components/combat-animation"
import TradeInterface from "@/components/trade-interface"
import AllySelection from "@/components/ally-selection"
import CombatPreview from "@/components/combat-preview"
import { applyCombatResult, levelUpUnit } from "@/lib/combat-utils"
import ExpPopup from "@/components/exp-popup"

interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
  level: number
  exp: number
  stats: {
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
  growthRates: {
    hp: number
    str: number
    mag: number
    skill: number
    spd: number
    luck: number
    def: number
    res: number
  }
  inventory: Array<{
    id: string
    name: string
    type: string
    might: number
    hit: number
    crit: number
    range: string
    uses: number
    maxUses: number
    weight?: number
    equipped?: boolean
  }>
  weaponLevels: Array<{
    type: string
    rank: string
    exp: number
  }>
  supports: Array<{
    characterId: string
    characterName: string
    level: string
  }>
  condition: string
  leadership: number
  isFlier?: boolean
}

interface Tile {
  id: string
  type: string
  image: string
  movementCost: number
  unit?: Unit
  impassable?: boolean
}

export default function GameMap() {
  const [gameState, setGameState] = useState("normal")
  const [selectedTile, setSelectedTile] = useState({ x: 4, y: 4 })
  const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0 })
  const [hoveredUnit, setHoveredUnit] = useState<Unit | null>(null)
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null)
  const [activeUnit, setActiveUnit] = useState<Unit | null>(null)
  const [activeUnitPosition, setActiveUnitPosition] = useState<{ x: number; y: number } | null>(null)
  const [originalUnitPosition, setOriginalUnitPosition] = useState<{ x: number; y: number } | null>(null) // Track original position
  const [movementRange, setMovementRange] = useState<Set<string>>(new Set())
  const [attackRange, setAttackRange] = useState<Set<string>>(new Set())
  const [enemyMovementRange, setEnemyMovementRange] = useState<Set<string>>(new Set())
  const [enemyAttackRange, setEnemyAttackRange] = useState<Set<string>>(new Set())
  const [currentPath, setCurrentPath] = useState<string[]>([])
  const [movedUnits, setMovedUnits] = useState<Set<string>>(new Set())
  const [showMainMenu, setShowMainMenu] = useState(false)
  const [showActionMenu, setShowActionMenu] = useState(false)
  const [showPhaseTransition, setShowPhaseTransition] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<"Player" | "Enemy">("Player")
  const [turnNumber, setTurnNumber] = useState(1)

  const [showWeaponSelection, setShowWeaponSelection] = useState(false)
  const [showTargetSelection, setShowTargetSelection] = useState(false)
  const [showCombatAnimation, setShowCombatAnimation] = useState(false)
  const [selectedWeapon, setSelectedWeapon] = useState<any>(null)
  const [combatTarget, setCombatTarget] = useState<any>(null)
  const [combatTargetPosition, setCombatTargetPosition] = useState<{ x: number; y: number } | null>(null)
  const [showCombatPreview, setShowCombatPreview] = useState(false)

  const [showTradeInterface, setShowTradeInterface] = useState(false)
  const [showAllySelection, setShowAllySelection] = useState(false)
  const [tradePartner, setTradePartner] = useState<Unit | null>(null)

  const [showExpPopup, setShowExpPopup] = useState(false)
  const [expPopupData, setExpPopupData] = useState<{
    unit: Unit
    expGained: number
    leveledUp: boolean
    statGains?: Record<string, number>
  } | null>(null)

  // Sample units data with weight added to weapons
  const [units] = useState<Unit[]>([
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
          weight: 5,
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
          weight: 10,
          equipped: true,
        },
      ],
      weaponLevels: [{ type: "axe", rank: "D", exp: 5 }],
      supports: [],
      condition: "Normal",
      leadership: 0,
    },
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
          weight: 7,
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
          weight: 14,
          equipped: true,
        },
      ],
      weaponLevels: [{ type: "lance", rank: "C", exp: 15 }],
      supports: [],
      condition: "Normal",
      leadership: 0,
    },
  ])

  // Create a simple testing map - mostly grass with some variety but no water barriers
  const [gameMap, setGameMap] = useState<Tile[][]>(() => {
    const map: Tile[][] = Array(10)
      .fill(null)
      .map((_, y) =>
        Array(10)
          .fill(null)
          .map((_, x) => {
            // Create a simple map with mostly grass and some terrain variety
            let tileType = "grass"
            let tileImage = "/tiles/grass.png"

            // Add some forests and mountains but keep paths clear
            if (Math.random() < 0.15 && y !== 1 && y !== 2 && y !== 3 && x !== 1 && x !== 2 && x !== 3 && x !== 4) {
              if (Math.random() < 0.6) {
                tileType = "forest"
                tileImage = "/tiles/tree.png"
              } else {
                tileType = "mountain"
                tileImage = "/tiles/mountain.png"
              }
            }

            const terrainData = getTerrainData(tileType)

            return {
              id: `${x}-${y}`,
              type: tileType,
              image: tileImage,
              movementCost: terrainData.movementCost,
              impassable: terrainData.impassable,
            }
          }),
      )

    // Place units in strategic positions for easy testing
    // Player units on the left
    map[1][1].unit = units.find((u) => u.id === "eliwood")!
    map[2][1].unit = units.find((u) => u.id === "dorcas")!

    // Enemy units close by for testing
    map[1][4].unit = units.find((u) => u.id === "enemy-archer")! // Very close for testing
    map[8][8].unit = units.find((u) => u.id === "black-knight")! // Far away

    return map
  })

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      // Disable all input during enemy phase
      if (currentPhase === "Enemy") return

      if (
        showMainMenu ||
        showActionMenu ||
        showPhaseTransition ||
        showTradeInterface ||
        showAllySelection ||
        showCombatPreview
      )
        return

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedTile((prev) => ({ x: prev.x, y: Math.max(0, prev.y - 1) }))
          break
        case "arrowdown":
          setSelectedTile((prev) => ({ x: prev.x, y: Math.min(gameMap.length - 1, prev.y + 1) }))
          break
        case "arrowleft":
          setSelectedTile((prev) => ({ x: Math.max(0, prev.x - 1), y: prev.y }))
          break
        case "arrowright":
          setSelectedTile((prev) => ({ x: Math.min(gameMap[0].length - 1, prev.x + 1), y: prev.y }))
          break
        case "a":
          handleAPress()
          break
        case "s":
          handleSPress()
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [
    gameState,
    selectedTile,
    gameMap,
    showMainMenu,
    showActionMenu,
    showPhaseTransition,
    activeUnit,
    movedUnits,
    currentPhase,
    showTradeInterface,
    showAllySelection,
    showCombatPreview,
  ])

  // Add function to check if all player units have moved
  const checkAllPlayerUnitsMoved = () => {
    // Get all living player units from the current map state
    const livingPlayerUnits: Unit[] = []

    for (let y = 0; y < gameMap.length; y++) {
      for (let x = 0; x < gameMap[y].length; x++) {
        const unit = gameMap[y][x].unit
        if (unit && unit.team === "player") {
          livingPlayerUnits.push(unit)
        }
      }
    }

    // Check if all living player units have moved
    return livingPlayerUnits.length > 0 && livingPlayerUnits.every((unit) => movedUnits.has(unit.id))
  }

  // Add function to find adjacent allies
  const findAdjacentAllies = (position: { x: number; y: number }) => {
    const adjacentPositions = [
      { x: position.x - 1, y: position.y },
      { x: position.x + 1, y: position.y },
      { x: position.x, y: position.y - 1 },
      { x: position.x, y: position.y + 1 },
    ]

    const allies: Array<{ unit: Unit; position: { x: number; y: number } }> = []

    for (const pos of adjacentPositions) {
      if (pos.x >= 0 && pos.x < gameMap[0].length && pos.y >= 0 && pos.y < gameMap.length) {
        const tile = gameMap[pos.y][pos.x]
        if (tile.unit && tile.unit.team === "player" && tile.unit.id !== activeUnit?.id) {
          allies.push({ unit: tile.unit, position: pos })
        }
      }
    }

    return allies
  }

  const handleAPress = () => {
    const currentTile = gameMap[selectedTile.y]?.[selectedTile.x]
    const unit = currentTile?.unit

    if (gameState === "normal") {
      if (unit && unit.team === "player") {
        if (movedUnits.has(unit.id)) {
          // Unit has already moved, just show info
          setSelectedUnit(unit)
          return
        }

        // Select unit for movement
        setActiveUnit(unit)
        setActiveUnitPosition({ x: selectedTile.x, y: selectedTile.y })
        setOriginalUnitPosition({ x: selectedTile.x, y: selectedTile.y }) // Store original position
        setSelectedUnit(unit)
        setGameState("unit-selected")

        // Calculate movement range
        const moveRange = calculateMovementRange(
          gameMap,
          selectedTile.x,
          selectedTile.y,
          unit.stats.move,
          unit.isFlier || false,
        )
        setMovementRange(moveRange)

        // Calculate attack range
        const equippedWeapon = unit.inventory.find((w) => w.equipped)
        if (equippedWeapon) {
          const atkRange = calculateAttackRangeFromMovement(gameMap, moveRange, equippedWeapon.range)
          setAttackRange(atkRange)
        }
      } else if (unit && unit.team === "enemy") {
        // View enemy unit ranges
        setSelectedUnit(unit)
        setGameState("enemy-selected")

        const enemyMoveRange = calculateMovementRange(
          gameMap,
          selectedTile.x,
          selectedTile.y,
          unit.stats.move,
          unit.isFlier || false,
        )
        setEnemyMovementRange(enemyMoveRange)

        const equippedWeapon = unit.inventory.find((w) => w.equipped)
        if (equippedWeapon) {
          const enemyAtkRange = calculateAttackRangeFromMovement(gameMap, enemyMoveRange, equippedWeapon.range)
          setEnemyAttackRange(enemyAtkRange)
        }
      } else {
        // Empty tile - show main menu
        setShowMainMenu(true)
      }
    } else if (gameState === "unit-selected") {
      const tileKey = `${selectedTile.x},${selectedTile.y}`
      if (movementRange.has(tileKey) && activeUnit && activeUnitPosition) {
        // Move unit to selected tile
        const path = findPath(
          gameMap,
          activeUnitPosition.x,
          activeUnitPosition.y,
          selectedTile.x,
          selectedTile.y,
          activeUnit.stats.move,
          activeUnit.isFlier || false,
        )

        if (path.length > 0) {
          // Create new map with unit moved
          setGameMap((prevMap) => {
            const newMap = prevMap.map((row) => [...row])
            // Remove unit from old position
            newMap[activeUnitPosition.y][activeUnitPosition.x] = {
              ...newMap[activeUnitPosition.y][activeUnitPosition.x],
              unit: undefined,
            }
            // Place unit at new position
            newMap[selectedTile.y][selectedTile.x] = {
              ...newMap[selectedTile.y][selectedTile.x],
              unit: activeUnit,
            }
            return newMap
          })

          setActiveUnitPosition({ x: selectedTile.x, y: selectedTile.y })
          setGameState("unit-moved")
          setShowActionMenu(true)
        }
      }
    }
  }

  const handleSPress = () => {
    if (gameState === "unit-selected" || gameState === "enemy-selected") {
      setGameState("normal")
      setActiveUnit(null)
      setActiveUnitPosition(null)
      setOriginalUnitPosition(null)
      setSelectedUnit(null)
      setMovementRange(new Set())
      setAttackRange(new Set())
      setEnemyMovementRange(new Set())
      setEnemyAttackRange(new Set())
      setCurrentPath([])
    } else if (gameState === "unit-moved") {
      // Cancel move - return unit to original position using originalUnitPosition
      if (activeUnit && originalUnitPosition) {
        setGameMap((prevMap) => {
          const newMap = prevMap.map((row) => [...row])
          // Remove unit from current position
          newMap[selectedTile.y][selectedTile.x] = {
            ...newMap[selectedTile.y][selectedTile.x],
            unit: undefined,
          }
          // Return unit to original position
          newMap[originalUnitPosition.y][originalUnitPosition.x] = {
            ...newMap[originalUnitPosition.y][originalUnitPosition.x],
            unit: activeUnit,
          }
          return newMap
        })

        setSelectedTile(originalUnitPosition)
        setActiveUnitPosition(originalUnitPosition)
        setGameState("unit-selected")
        setShowActionMenu(false)
      }
    }
  }

  // Update handleActionMenuAction to handle trade
  const handleActionMenuAction = (action: string) => {
    setShowActionMenu(false)

    switch (action) {
      case "attack":
        if (activeUnit) {
          setShowWeaponSelection(true)
        }
        break
      case "trade":
        if (activeUnit && activeUnitPosition) {
          const adjacentAllies = findAdjacentAllies(activeUnitPosition)
          if (adjacentAllies.length > 0) {
            setShowAllySelection(true)
          } else {
            console.log("No adjacent allies for trading!")
            setShowActionMenu(true)
          }
        }
        break
      case "wait":
        if (activeUnit) {
          setMovedUnits((prev) => {
            const newMovedUnits = new Set([...prev, activeUnit.id])
            return newMovedUnits
          })
        }
        setGameState("normal")
        setActiveUnit(null)
        setActiveUnitPosition(null)
        setOriginalUnitPosition(null)
        setSelectedUnit(null)
        setMovementRange(new Set())
        setAttackRange(new Set())
        setCurrentPath([])

        // Check for phase transition after state updates
        setTimeout(() => {
          if (checkAllPlayerUnitsMoved()) {
            setShowPhaseTransition(true)
            setCurrentPhase("Enemy")
          }
        }, 100)
        break
      default:
        console.log(`Action selected: ${action}`)
        break
    }
  }

  // Add ally selection handlers
  const handleAllySelect = (ally: Unit) => {
    setTradePartner(ally)
    setShowAllySelection(false)
    setShowTradeInterface(true)
  }

  const handleAllySelectionCancel = () => {
    setShowAllySelection(false)
    setShowActionMenu(true)
  }

  // Add trade handlers
  const handleTradeComplete = (unit1Items: any[], unit2Items: any[]) => {
    if (activeUnit && tradePartner) {
      // Update inventories
      activeUnit.inventory = unit1Items
      tradePartner.inventory = unit2Items

      // Mark unit as moved
      setMovedUnits((prev) => {
        const newMovedUnits = new Set([...prev, activeUnit.id])
        return newMovedUnits
      })
    }

    setShowTradeInterface(false)
    setTradePartner(null)
    setGameState("normal")
    setActiveUnit(null)
    setActiveUnitPosition(null)
    setOriginalUnitPosition(null)
    setSelectedUnit(null)
    setMovementRange(new Set())
    setAttackRange(new Set())
    setCurrentPath([])

    // Check for phase transition after state updates
    setTimeout(() => {
      if (checkAllPlayerUnitsMoved()) {
        setShowPhaseTransition(true)
        setCurrentPhase("Enemy")
      }
    }, 100)
  }

  const handleTradeCancel = () => {
    setShowTradeInterface(false)
    setTradePartner(null)
    setShowActionMenu(true)
  }

  // Update handleCombatComplete to show EXP popup and fix phase transition
  const handleCombatComplete = (result: any) => {
    setShowCombatAnimation(false)

    // Apply combat result using the utility function - handles BOTH units
    if (activeUnit && combatTarget) {
      const outcome = applyCombatResult(activeUnit, combatTarget, result)

      // Handle attacker level up
      let attackerStatGains: Record<string, number> | undefined
      if (activeUnit.exp >= 100 && !outcome.attackerDefeated) {
        attackerStatGains = levelUpUnit(activeUnit)
        console.log(`${activeUnit.name} leveled up!`, attackerStatGains)
      }

      // Handle defender level up (if applicable)
      if (combatTarget.exp >= 100 && !outcome.defenderDefeated) {
        const defenderStatGains = levelUpUnit(combatTarget)
        console.log(`${combatTarget.name} leveled up!`, defenderStatGains)
      }

      // Show EXP popup for the attacking unit (player units only)
      if (activeUnit.team === "player" && outcome.attackerExpGained > 0) {
        setExpPopupData({
          unit: activeUnit,
          expGained: outcome.attackerExpGained,
          leveledUp: !!attackerStatGains,
          statGains: attackerStatGains,
        })
        setShowExpPopup(true)
        return // Don't continue with cleanup until EXP popup is done
      }

      // If no EXP popup needed, continue with normal cleanup
      finalizeCombat(outcome)
    }
  }

  // Add new function to handle combat finalization
  const finalizeCombat = (outcome: any) => {
    // Remove defeated units from the map
    if (outcome.defenderDefeated && combatTargetPosition) {
      setGameMap((prevMap) => {
        const newMap = prevMap.map((row) => [...row])
        newMap[combatTargetPosition.y][combatTargetPosition.x] = {
          ...newMap[combatTargetPosition.y][combatTargetPosition.x],
          unit: undefined,
        }
        return newMap
      })
    }

    if (outcome.attackerDefeated && activeUnitPosition) {
      setGameMap((prevMap) => {
        const newMap = prevMap.map((row) => [...row])
        newMap[activeUnitPosition.y][activeUnitPosition.x] = {
          ...newMap[activeUnitPosition.y][activeUnitPosition.x],
          unit: undefined,
        }
        return newMap
      })
    }

    // Mark unit as moved (if still alive)
    if (activeUnit && activeUnit.stats.hp > 0) {
      setMovedUnits((prev) => {
        const newMovedUnits = new Set([...prev, activeUnit.id])

        // Check for phase transition immediately after updating moved units
        setTimeout(() => {
          // Get all living player units from the current map state
          const livingPlayerUnits: Unit[] = []
          for (let y = 0; y < gameMap.length; y++) {
            for (let x = 0; x < gameMap[y].length; x++) {
              const unit = gameMap[y][x].unit
              if (unit && unit.team === "player") {
                livingPlayerUnits.push(unit)
              }
            }
          }

          // Check if all living player units have moved
          const allMoved = livingPlayerUnits.length > 0 && livingPlayerUnits.every((unit) => newMovedUnits.has(unit.id))

          if (allMoved) {
            setShowPhaseTransition(true)
            setCurrentPhase("Enemy")
          }
        }, 100)

        return newMovedUnits
      })
    }

    // Reset state
    setGameState("normal")
    setActiveUnit(null)
    setActiveUnitPosition(null)
    setOriginalUnitPosition(null)
    setSelectedUnit(null)
    setSelectedWeapon(null)
    setCombatTarget(null)
    setCombatTargetPosition(null)
    setMovementRange(new Set())
    setAttackRange(new Set())
    setCurrentPath([])
  }

  // Add handler for EXP popup completion
  const handleExpPopupComplete = () => {
    setShowExpPopup(false)

    if (expPopupData && activeUnit && combatTarget) {
      // Now finalize the combat
      const outcome = applyCombatResult(activeUnit, combatTarget, {
        attackerDamage: 0,
        defenderDamage: 0,
        attackerHit: false,
        defenderHit: false,
      })
      finalizeCombat(outcome)
    }

    setExpPopupData(null)
  }

  const handleActionMenuCancel = () => {
    setShowActionMenu(false)
    setGameState("unit-selected")
  }

  const handleMainMenuAction = (action: string) => {
    setShowMainMenu(false)

    switch (action) {
      case "unit":
        console.log("Unit list selected")
        break
      case "status":
        console.log("Status screen selected")
        break
      case "options":
        console.log("Options selected")
        break
      case "suspend":
        console.log("Suspend game selected")
        break
      case "end":
        // End player turn
        setShowPhaseTransition(true)
        setCurrentPhase("Enemy")
        break
    }
  }

  const handleMainMenuCancel = () => {
    setShowMainMenu(false)
  }

  const handlePhaseTransitionComplete = () => {
    setShowPhaseTransition(false)

    if (currentPhase === "Enemy") {
      // Enemy phase logic would go here
      setTimeout(() => {
        // After enemy phase, start new player turn
        setCurrentPhase("Player")
        setTurnNumber((prev) => prev + 1)
        setMovedUnits(new Set()) // Reset moved units for new turn
        setShowPhaseTransition(true)
      }, 2000)
    }
  }

  const renderTile = (tile: Tile, x: number, y: number) => {
    const isSelected = selectedTile.x === x && selectedTile.y === y
    const isPlayerUnit = tile.unit?.team === "player"
    const isEnemyUnit = tile.unit?.team === "enemy"
    const unitHasMoved = tile.unit ? movedUnits.has(tile.unit.id) : false
    const tileKey = `${x},${y}`

    // Determine overlay color based on game state
    let overlayClass = ""
    if (gameState === "unit-selected") {
      if (movementRange.has(tileKey)) {
        overlayClass = "bg-blue-500/30"
      } else if (attackRange.has(tileKey)) {
        overlayClass = "bg-red-500/30"
      }
    } else if (gameState === "enemy-selected") {
      if (enemyMovementRange.has(tileKey)) {
        overlayClass = "bg-red-500/30"
      } else if (enemyAttackRange.has(tileKey)) {
        overlayClass = "bg-red-500/20"
      }
    }

    return (
      <div
        key={`${x}-${y}`}
        className={`relative w-16 h-16 ${
          isSelected ? "border-2 border-yellow-400 bg-yellow-400/20" : "border border-gray-600"
        }`}
        style={{
          backgroundImage: `url(${tile.image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          boxSizing: "border-box",
        }}
      >
        {/* Ensure tile image is visible even with overlays */}
        <div
          className="absolute inset-0 opacity-90"
          style={{
            backgroundImage: `url(${tile.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            zIndex: 1,
          }}
        />

        {overlayClass && <div className={`absolute inset-0 ${overlayClass} pointer-events-none z-10`} />}

        {tile.unit && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <img
              src={tile.unit.image || "/placeholder.svg"}
              alt={tile.unit.name}
              className={`w-12 h-12 object-contain filter drop-shadow-md ${unitHasMoved ? "grayscale opacity-60" : ""}`}
            />
            {/* HP Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
              <div
                className={`h-full ${isPlayerUnit ? "bg-green-400" : "bg-red-400"} ${unitHasMoved ? "opacity-60" : ""}`}
                style={{ width: `${(tile.unit.stats.hp / tile.unit.stats.maxHp) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    )
  }

  const currentTile = gameMap[selectedTile.y]?.[selectedTile.x]
  const displayUnit = hoveredUnit || selectedUnit || currentTile?.unit

  const handleWeaponSelect = (weapon: any) => {
    setSelectedWeapon(weapon)
    setShowWeaponSelection(false)
    setShowTargetSelection(true)
  }

  const handleWeaponSelectionCancel = () => {
    setShowWeaponSelection(false)
    setShowActionMenu(true)
  }

  const handleTargetSelect = (target: any, position: { x: number; y: number }) => {
    setCombatTarget(target)
    setCombatTargetPosition(position)
    setShowTargetSelection(false)
    setShowCombatPreview(true)
  }

  const handleTargetSelectionCancel = () => {
    setShowTargetSelection(false)
    setShowWeaponSelection(true)
  }

  const handleCombatPreviewConfirm = () => {
    setShowCombatPreview(false)
    setShowCombatAnimation(true)
  }

  const handleCombatPreviewCancel = () => {
    setShowCombatPreview(false)
    setShowTargetSelection(true)
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4">
      <div className="max-w-7xl mx-auto">
        {/* Objective Display */}
        <div className="mb-4">
          <ObjectiveDisplay
            objective="Defeat All Enemies"
            description="Eliminate all enemy forces to complete the chapter"
            turnNumber={turnNumber}
            phase={currentPhase}
          />
        </div>

        <div className="flex gap-4">
          {/* Game Map */}
          <div className="flex-1">
            <div className="bg-slate-800 p-4 rounded-lg border border-gray-600">
              <div className="grid grid-cols-10 gap-0 w-fit mx-auto">
                {gameMap.map((row, y) => row.map((tile, x) => renderTile(tile, x, y)))}
              </div>
            </div>
          </div>

          {/* Right Panel */}
          <div className="w-80">
            {displayUnit ? (
              <UnitMenu unit={displayUnit} isSelected={selectedUnit?.id === displayUnit.id} />
            ) : (
              <TileInfo tile={currentTile} position={selectedTile} />
            )}
          </div>
        </div>

        {/* Debug Info */}
        <div className="mt-4 text-xs text-gray-400 space-x-4">
          <span>State: {gameState}</span>
          <span>Turn: {turnNumber}</span>
          <span>Phase: {currentPhase}</span>
          <span>
            Cursor: ({selectedTile.x}, {selectedTile.y})
          </span>
          {activeUnit && <span>Active: {activeUnit.name}</span>}
          <span>Moved Units: {movedUnits.size}</span>
        </div>
      </div>

      {/* Overlays */}
      {showMainMenu && <MainMenu onAction={handleMainMenuAction} onCancel={handleMainMenuCancel} />}

      {showActionMenu && activeUnit && activeUnitPosition && (
        <ActionMenu
          unit={activeUnit}
          position={activeUnitPosition}
          onAction={handleActionMenuAction}
          onCancel={handleActionMenuCancel}
          hasAdjacentAlly={findAdjacentAllies(activeUnitPosition).length > 0}
        />
      )}

      {showPhaseTransition && <PhaseTransition phase={currentPhase} onComplete={handlePhaseTransitionComplete} />}

      {showWeaponSelection && activeUnit && (
        <WeaponSelection unit={activeUnit} onWeaponSelect={handleWeaponSelect} onCancel={handleWeaponSelectionCancel} />
      )}

      {showTargetSelection && activeUnit && selectedWeapon && activeUnitPosition && (
        <TargetSelection
          attackingUnit={activeUnit}
          selectedWeapon={selectedWeapon}
          availableTargets={(() => {
            const targets: Array<{ unit: any; position: { x: number; y: number } }> = []
            const attackTiles = calculateAttackRange(
              gameMap,
              activeUnitPosition.x,
              activeUnitPosition.y,
              selectedWeapon.range,
            )

            for (const tileKey of attackTiles) {
              const [x, y] = tileKey.split(",").map(Number)
              const tile = gameMap[y]?.[x]
              if (tile?.unit && tile.unit.team === "enemy") {
                targets.push({ unit: tile.unit, position: { x, y } })
              }
            }
            return targets
          })()}
          onTargetSelect={handleTargetSelect}
          onCancel={handleTargetSelectionCancel}
        />
      )}

      {showCombatAnimation &&
        activeUnit &&
        combatTarget &&
        selectedWeapon &&
        activeUnitPosition &&
        combatTargetPosition && (
          <CombatAnimation
            attacker={activeUnit}
            defender={combatTarget}
            attackerWeapon={selectedWeapon}
            defenderWeapon={combatTarget.inventory.find((w: any) => w.equipped)}
            attackerTerrainType={gameMap[activeUnitPosition.y][activeUnitPosition.x].type}
            defenderTerrainType={gameMap[combatTargetPosition.y][combatTargetPosition.x].type}
            onComplete={handleCombatComplete}
          />
        )}

      {showAllySelection && activeUnit && activeUnitPosition && (
        <AllySelection
          availableAllies={findAdjacentAllies(activeUnitPosition)}
          onAllySelect={handleAllySelect}
          onCancel={handleAllySelectionCancel}
        />
      )}

      {showTradeInterface && activeUnit && tradePartner && (
        <TradeInterface
          unit1={activeUnit}
          unit2={tradePartner}
          onTrade={handleTradeComplete}
          onCancel={handleTradeCancel}
        />
      )}

      {showCombatPreview && activeUnit && combatTarget && (
        <CombatPreview
          attacker={activeUnit}
          defender={combatTarget}
          onConfirm={handleCombatPreviewConfirm}
          onCancel={handleCombatPreviewCancel}
        />
      )}

      {showExpPopup && expPopupData && (
        <ExpPopup
          unit={expPopupData.unit}
          expGained={expPopupData.expGained}
          leveledUp={expPopupData.leveledUp}
          statGains={expPopupData.statGains}
          onComplete={handleExpPopupComplete}
        />
      )}
    </div>
  )
}

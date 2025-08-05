"use client"

import { useState, useEffect, useRef } from "react"
import UnitMenu from "@/components/unit-menu"
import TileInfo from "@/components/tile-info"
import ActionMenu from "@/components/action-menu"
import MainMenu from "@/components/main-menu"
import PhaseTransition from "@/components/phase-transition"
import ObjectiveDisplay from "@/components/objective-display"
import DialogSystem from "@/components/dialog-system"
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
import { UnitManager } from "@/lib/unit-manager"
import type { Unit } from "@/lib/types"
import type { DialogScene } from "@/lib/dialog-types"
import { EnemyAI } from "@/lib/enemy-ai"
import EnemyTurnDisplay from "@/components/enemy-turn-display"
import { dialogManager } from "@/lib/dialog-manager"
import { SAMPLE_CUTSCENE, SAMPLE_MID_MAP_DIALOG, BATTLE_QUOTES } from "@/lib/sample-dialogs"

interface Tile {
  id: string
  type: string
  image: string
  movementCost: number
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
  const [originalUnitPosition, setOriginalUnitPosition] = useState<{ x: number; y: number } | null>(null)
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

  const [enemyAI, setEnemyAI] = useState<EnemyAI | null>(null)
  const [isEnemyTurnActive, setIsEnemyTurnActive] = useState(false)
  const [currentEnemyUnit, setCurrentEnemyUnit] = useState<Unit | null>(null)
  const [enemyActionText, setEnemyActionText] = useState("")

  // Dialog system state
  const [currentDialog, setCurrentDialog] = useState<DialogScene | null>(null)
  const [showDialog, setShowDialog] = useState(false)

  // Initialize unit manager
  const unitManager = useRef(new UnitManager())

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

  // Create a simple testing map - just terrain, no units
  const [gameMap] = useState<Tile[][]>(() => {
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

    return map
  })

  // Initialize units and dialog system
  useEffect(() => {
    // Clear any existing units
    unitManager.current.clear()

    // Add units to the manager
    unitManager.current.addUnit(units.find((u) => u.id === "eliwood")!, { x: 1, y: 1 })
    unitManager.current.addUnit(units.find((u) => u.id === "dorcas")!, { x: 1, y: 2 })
    unitManager.current.addUnit(units.find((u) => u.id === "enemy-archer")!, { x: 4, y: 1 })
    unitManager.current.addUnit(units.find((u) => u.id === "black-knight")!, { x: 8, y: 8 })

    // Initialize the AI system
    const ai = new EnemyAI(unitManager.current, gameMap)
    setEnemyAI(ai)

    // Register sample dialogs
    dialogManager.registerScene(SAMPLE_CUTSCENE)
    dialogManager.registerScene(SAMPLE_MID_MAP_DIALOG)
    Object.values(BATTLE_QUOTES).forEach((scene) => {
      dialogManager.registerScene(scene)
    })

    // Show intro cutscene after a brief delay
    setTimeout(() => {
      startDialog("chapter-1-intro")
    }, 1000)

    // Validate integrity
    const validation = unitManager.current.validateIntegrity()
    if (!validation.valid) {
      console.error("Unit manager integrity check failed:", validation.errors)
    }

    // Force re-render to show units immediately
    setSelectedTile((prev) => ({ ...prev }))
  }, [units])

  // Dialog system functions
  const startDialog = (sceneId: string, onComplete?: () => void) => {
    const scene = dialogManager.startScene(sceneId, onComplete)
    if (scene) {
      setCurrentDialog(scene)
      setShowDialog(true)
    }
  }

  const handleDialogComplete = () => {
    setShowDialog(false)
    setCurrentDialog(null)
    dialogManager.completeScene()
  }

  const handleDialogSkip = () => {
    setShowDialog(false)
    setCurrentDialog(null)
    dialogManager.completeScene()
  }

  // Check for battle quotes before combat
  const checkForBattleQuote = (attacker: Unit, defender: Unit): boolean => {
    const quoteKey = `${attacker.id}-vs-${defender.id}`
    if (BATTLE_QUOTES[quoteKey]) {
      startDialog(quoteKey, () => {
        // After battle quote, proceed with combat
        setShowCombatAnimation(true)
      })
      return true
    }
    return false
  }

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      // Disable all input during enemy phase or dialog
      if (currentPhase === "Enemy" || showDialog) return

      // Disable all input during combat animations and other critical states
      if (
        showMainMenu ||
        showActionMenu ||
        showPhaseTransition ||
        showTradeInterface ||
        showAllySelection ||
        showCombatPreview ||
        showExpPopup ||
        showCombatAnimation ||
        showWeaponSelection ||
        showTargetSelection ||
        isEnemyTurnActive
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
        case "t": // Test dialog key
          if (gameState === "normal") {
            startDialog("tutorial-hint")
          }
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
    showExpPopup,
    showCombatAnimation,
    showWeaponSelection,
    showTargetSelection,
    isEnemyTurnActive,
    showDialog,
  ])

  // Add function to check if all player units have moved
  const checkAllPlayerUnitsMoved = () => {
    const playerUnits = unitManager.current.getUnitsByTeam("player")
    return playerUnits.length > 0 && playerUnits.every(({ unit }) => movedUnits.has(unit.id))
  }

  // Add function to find adjacent allies
  const findAdjacentAllies = (position: { x: number; y: number }) => {
    if (!activeUnit) return []
    return unitManager.current.getAdjacentUnits(position, "player").filter(({ unit }) => unit.id !== activeUnit.id)
  }

  // Add a state reset function to prevent the exploit completely
  const resetUnitSelection = () => {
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
  }

  const handleAPress = () => {
    const unit = unitManager.current.getUnitAtPosition(selectedTile)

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
        setOriginalUnitPosition({ x: selectedTile.x, y: selectedTile.y })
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

      // Check if we're selecting the same tile as the active unit (open menu without moving)
      if (
        activeUnit &&
        activeUnitPosition &&
        selectedTile.x === activeUnitPosition.x &&
        selectedTile.y === activeUnitPosition.y
      ) {
        // Open action menu at current position without moving
        setGameState("unit-moved")
        setShowActionMenu(true)
        return
      }

      if (movementRange.has(tileKey) && activeUnit && activeUnitPosition) {
        // Check if destination is not occupied
        if (!unitManager.current.isPositionOccupied(selectedTile)) {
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
            // Move unit in the unit manager
            unitManager.current.moveUnit(activeUnit.id, selectedTile)
            setActiveUnitPosition({ x: selectedTile.x, y: selectedTile.y })
            setGameState("unit-moved")
            setShowActionMenu(true)
          }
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
      // Cancel move - ALWAYS return unit to original position and clear moved status
      if (activeUnit && originalUnitPosition) {
        unitManager.current.moveUnit(activeUnit.id, originalUnitPosition)
        setSelectedTile(originalUnitPosition)
        setActiveUnitPosition(originalUnitPosition)

        // Clear the unit from moved units set if it was there
        setMovedUnits((prev) => {
          const newSet = new Set(prev)
          newSet.delete(activeUnit.id)
          return newSet
        })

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

            // Check for phase transition immediately
            setTimeout(() => {
              const playerUnits = unitManager.current.getUnitsByTeam("player")
              const allMoved = playerUnits.length > 0 && playerUnits.every(({ unit }) => newMovedUnits.has(unit.id))

              if (allMoved) {
                setShowPhaseTransition(true)
                setCurrentPhase("Enemy")
              }
            }, 100)

            return newMovedUnits
          })
        }

        // Reset state after marking as moved
        setGameState("normal")
        setActiveUnit(null)
        setActiveUnitPosition(null)
        setOriginalUnitPosition(null)
        setSelectedUnit(null)
        setMovementRange(new Set())
        setAttackRange(new Set())
        setCurrentPath([])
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
      // Update inventories in the unit manager
      unitManager.current.updateUnit(activeUnit.id, { inventory: unit1Items })
      unitManager.current.updateUnit(tradePartner.id, { inventory: unit2Items })

      // Mark unit as moved
      setMovedUnits((prev) => {
        const newMovedUnits = new Set([...prev, activeUnit.id])

        // Check for phase transition immediately
        setTimeout(() => {
          const playerUnits = unitManager.current.getUnitsByTeam("player")
          const allMoved = playerUnits.length > 0 && playerUnits.every(({ unit }) => newMovedUnits.has(unit.id))

          if (allMoved) {
            setShowPhaseTransition(true)
            setCurrentPhase("Enemy")
          }
        }, 100)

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
    // Remove defeated units from the unit manager
    if (outcome.defenderDefeated && combatTarget) {
      unitManager.current.removeUnit(combatTarget.id)
    }

    if (outcome.attackerDefeated && activeUnit) {
      unitManager.current.removeUnit(activeUnit.id)
    }

    // Mark unit as moved (if still alive)
    if (activeUnit && activeUnit.stats.hp > 0) {
      setMovedUnits((prev) => {
        const newMovedUnits = new Set([...prev, activeUnit.id])

        // Check for phase transition immediately after updating moved units
        setTimeout(() => {
          const playerUnits = unitManager.current.getUnitsByTeam("player")
          const allMoved = playerUnits.length > 0 && playerUnits.every(({ unit }) => newMovedUnits.has(unit.id))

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
    if (activeUnit && originalUnitPosition && activeUnitPosition) {
      // Return to original position if unit moved
      if (originalUnitPosition.x !== activeUnitPosition.x || originalUnitPosition.y !== activeUnitPosition.y) {
        unitManager.current.moveUnit(activeUnit.id, originalUnitPosition)
        setSelectedTile(originalUnitPosition)
      }
    }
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
      // Start enemy phase
      setIsEnemyTurnActive(true)
      executeEnemyPhase()
    }
  }

  const executeEnemyPhase = async () => {
    if (!enemyAI) return

    const enemyUnits = unitManager.current.getUnitsByTeam("enemy")

    for (const { unit } of enemyUnits) {
      // Show current enemy unit
      setCurrentEnemyUnit(unit)
      setEnemyActionText("Thinking...")

      // Wait a bit to show the unit
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Generate AI action
      const action = enemyAI.generateAction(unit)

      // Execute the action
      switch (action.type) {
        case "move":
          if (action.targetPosition) {
            setEnemyActionText(`Moving toward player units...`)
            await new Promise((resolve) => setTimeout(resolve, 800))

            // Move the unit
            unitManager.current.moveUnit(unit.id, action.targetPosition)

            // Check if can attack after moving
            if (action.targetUnitId) {
              setEnemyActionText("Preparing to attack...")
              await new Promise((resolve) => setTimeout(resolve, 800))
              // TODO: Implement enemy attack logic later
            }
          }
          break

        case "attack":
          setEnemyActionText("Attacking!")
          await new Promise((resolve) => setTimeout(resolve, 1000))
          // TODO: Implement enemy attack logic later
          break

        case "wait":
          setEnemyActionText("Waiting...")
          await new Promise((resolve) => setTimeout(resolve, 800))
          break
      }

      // Wait between units
      await new Promise((resolve) => setTimeout(resolve, 500))
    }

    // End enemy phase
    setIsEnemyTurnActive(false)
    setCurrentEnemyUnit(null)
    setEnemyActionText("")

    // Wait a bit then transition back to player phase
    setTimeout(() => {
      setCurrentPhase("Player")
      setTurnNumber((prev) => prev + 1)
      setMovedUnits(new Set()) // Reset moved units for new turn
      setShowPhaseTransition(true)
    }, 1000)
  }

  const renderTile = (tile: Tile, x: number, y: number) => {
    const isSelected = selectedTile.x === x && selectedTile.y === y
    const unit = unitManager.current.getUnitAtPosition({ x, y })
    const isPlayerUnit = unit?.team === "player"
    const isEnemyUnit = unit?.team === "enemy"
    const unitHasMoved = unit ? movedUnits.has(unit.id) : false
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
        className={`relative w-16 h-16 border ${isSelected ? "border-2 border-yellow-400" : "border-gray-600"}`}
        style={{
          boxSizing: "border-box",
        }}
      >
        {/* Tile background - ensure proper loading and fallback */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${tile.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Fallback color pattern based on tile type - only show if image fails to load */}
          <div
            className={`absolute inset-0 ${
              tile.type === "grass"
                ? "bg-green-400"
                : tile.type === "forest"
                  ? "bg-green-600"
                  : tile.type === "mountain"
                    ? "bg-gray-500"
                    : tile.type === "water"
                      ? "bg-blue-500"
                      : tile.type === "beach"
                        ? "bg-yellow-400"
                        : tile.type === "wall"
                          ? "bg-gray-700"
                          : "bg-green-400"
            }`}
            style={{
              // Only show fallback if image fails to load
              backgroundImage: `url(${tile.image})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          />

          {/* Tile type indicator - positioned in corner */}
          <div className="absolute top-0 right-0 p-0.5">
            <span className="text-xs drop-shadow-md">
              {tile.type === "grass"
                ? "🌱"
                : tile.type === "forest"
                  ? "🌲"
                  : tile.type === "mountain"
                    ? "⛰️"
                    : tile.type === "water"
                      ? "🌊"
                      : tile.type === "beach"
                        ? "🏖️"
                        : tile.type === "wall"
                          ? "🧱"
                          : "🌱"}
            </span>
          </div>
        </div>

        {/* Selection highlight */}
        {isSelected && <div className="absolute inset-0 bg-yellow-400/20 pointer-events-none" />}

        {/* Movement/Attack range overlay */}
        {overlayClass && <div className={`absolute inset-0 ${overlayClass} pointer-events-none`} />}

        {/* Unit */}
        {unit && (
          <div className="absolute inset-0 flex items-center justify-center">
            <img
              src={unit.image || "/placeholder.svg"}
              alt={unit.name}
              className={`w-12 h-12 object-contain filter drop-shadow-md ${unitHasMoved ? "grayscale opacity-60" : ""}`}
            />
            {/* HP Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
              <div
                className={`h-full ${isPlayerUnit ? "bg-green-400" : "bg-red-400"} ${unitHasMoved ? "opacity-60" : ""}`}
                style={{ width: `${(unit.stats.hp / unit.stats.maxHp) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    )
  }

  const currentTile = gameMap[selectedTile.y]?.[selectedTile.x]
  const unitAtTile = unitManager.current.getUnitAtPosition(selectedTile)
  const displayUnit = hoveredUnit || selectedUnit || unitAtTile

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

    // Check for battle quote before starting combat
    if (activeUnit && combatTarget) {
      const hasBattleQuote = checkForBattleQuote(activeUnit, combatTarget)
      if (!hasBattleQuote) {
        // No battle quote, proceed directly to combat
        setShowCombatAnimation(true)
      }
    }
  }

  const handleCombatPreviewCancel = () => {
    setShowCombatPreview(false)
    setShowTargetSelection(true)
  }

  // Debug: Validate unit manager integrity
  useEffect(() => {
    const validation = unitManager.current.validateIntegrity()
    if (!validation.valid) {
      console.error("Unit manager integrity check failed:", validation.errors)
    }
  })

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
          <span>Total Units: {unitManager.current.getAllUnits().length}</span>
          <span className="text-blue-400">Press T for tutorial dialog</span>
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
              const unit = unitManager.current.getUnitAtPosition({ x, y })
              if (unit && unit.team === "enemy") {
                targets.push({ unit, position: { x, y } })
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

      {isEnemyTurnActive && (
        <EnemyTurnDisplay currentUnit={currentEnemyUnit} action={enemyActionText} isVisible={isEnemyTurnActive} />
      )}

      {/* Dialog System */}
      {showDialog && currentDialog && (
        <DialogSystem scene={currentDialog} onComplete={handleDialogComplete} onSkip={handleDialogSkip} />
      )}
    </div>
  )
}

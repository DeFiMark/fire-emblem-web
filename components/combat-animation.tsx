"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import type { Unit, Weapon, CombatResult } from "@/lib/types"
import { calculateCombatPreview, executeAttack } from "@/lib/combat-utils"

interface FloatingText {
  id: string
  text: string
  type: "damage" | "crit" | "miss"
  target: "attacker" | "defender"
  visible: boolean
}

interface CombatAnimationProps {
  attacker: Unit
  defender: Unit
  attackerWeapon: Weapon
  defenderWeapon?: Weapon
  attackerTerrainType?: string
  defenderTerrainType?: string
  onComplete: (result: CombatResult) => void
}

export default function CombatAnimation({
  attacker,
  defender,
  attackerWeapon,
  defenderWeapon,
  attackerTerrainType = "grass",
  defenderTerrainType = "grass",
  onComplete,
}: CombatAnimationProps) {
  const [phase, setPhase] = useState<"setup" | "attacker-turn" | "defender-turn" | "complete">("setup")
  const [attackerAnimating, setAttackerAnimating] = useState(false)
  const [defenderAnimating, setDefenderAnimating] = useState(false)
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([])

  // Get combat preview for stats display using proper terrain
  const combatPreview = calculateCombatPreview(
    attacker,
    defender,
    attackerWeapon,
    defenderWeapon,
    attackerTerrainType,
    defenderTerrainType,
  )

  // Add state for visual HP tracking
  const [currentAttackerHP, setCurrentAttackerHP] = useState(attacker.stats.hp)
  const [currentDefenderHP, setCurrentDefenderHP] = useState(defender.stats.hp)

  // Function to add floating text
  const addFloatingText = (text: string, type: "damage" | "crit" | "miss", target: "attacker" | "defender") => {
    const id = `${Date.now()}-${Math.random()}`
    const newText: FloatingText = { id, text, type, target, visible: true }

    setFloatingTexts((prev) => [...prev, newText])

    // Remove the text after animation
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((t) => t.id !== id))
    }, 2000)
  }

  useEffect(() => {
    let isCancelled = false
    const timeouts: NodeJS.Timeout[] = []

    const sequence = async () => {
      if (isCancelled) return

      // Setup phase - longer to let players see the matchup
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 1500)
        timeouts.push(timeout)
        return timeout
      })
      if (isCancelled) return

      // Track combat results
      let totalAttackerDamage = 0
      let totalDefenderDamage = 0
      let attackerHit = false
      let defenderHit = false
      let attackerCrit = false
      let defenderCrit = false

      // === ATTACKER'S FIRST ATTACK ===
      setPhase("attacker-turn")

      // Show "ATTACK!" indicator first
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 300)
        timeouts.push(timeout)
        return timeout
      })
      if (isCancelled) return

      // Start attack animation
      setAttackerAnimating(true)
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 600)
        timeouts.push(timeout)
        return timeout
      })
      if (isCancelled) return

      // Execute first attack using proper combat calculations
      const firstAttack = executeAttack(
        attacker,
        defender,
        attackerWeapon,
        combatPreview.attackerHitRate,
        combatPreview.attackerStats.crit,
        combatPreview.attackerDamage,
        defender.stats.luck,
      )

      if (firstAttack.hit) {
        totalAttackerDamage += firstAttack.damage
        setCurrentDefenderHP((prev) => Math.max(0, prev - firstAttack.damage))
        attackerHit = true
        if (firstAttack.crit) attackerCrit = true

        // Show floating damage text
        if (firstAttack.crit) {
          addFloatingText(`CRIT ${firstAttack.damage}`, "crit", "defender")
        } else {
          addFloatingText(`${firstAttack.damage}`, "damage", "defender")
        }
      } else {
        // Show miss text
        addFloatingText("MISS", "miss", "defender")
      }

      // End attack animation
      setAttackerAnimating(false)

      // Pause to show the result
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 800)
        timeouts.push(timeout)
        return timeout
      })
      if (isCancelled) return

      // Check if defender is still alive for counterattack
      const defenderAlive = currentDefenderHP - (firstAttack.hit ? firstAttack.damage : 0) > 0

      // === DEFENDER COUNTERATTACK (only if alive and can counter) ===
      if (defenderAlive && combatPreview.defenderCanCounter && defenderWeapon) {
        // Pause between attacks
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 600)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        setPhase("defender-turn")

        // Show "COUNTER!" indicator first
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 300)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        // Start counter animation
        setDefenderAnimating(true)
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 600)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        // Execute counter attack using proper combat calculations
        const counterAttack = executeAttack(
          defender,
          attacker,
          defenderWeapon,
          combatPreview.defenderHitRate,
          combatPreview.defenderStats.crit,
          combatPreview.defenderDamage,
          attacker.stats.luck,
        )

        if (counterAttack.hit) {
          totalDefenderDamage += counterAttack.damage
          setCurrentAttackerHP((prev) => Math.max(0, prev - counterAttack.damage))
          defenderHit = true
          if (counterAttack.crit) defenderCrit = true

          // Show floating damage text
          if (counterAttack.crit) {
            addFloatingText(`CRIT ${counterAttack.damage}`, "crit", "attacker")
          } else {
            addFloatingText(`${counterAttack.damage}`, "damage", "attacker")
          }
        } else {
          // Show miss text
          addFloatingText("MISS", "miss", "attacker")
        }

        // End counter animation
        setDefenderAnimating(false)

        // Pause to show the result
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 800)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return
      }

      // Check current HP states for double attacks
      const currentDefenderAlive = currentDefenderHP - totalAttackerDamage > 0
      const currentAttackerAlive = currentAttackerHP - totalDefenderDamage > 0

      // === ATTACKER'S SECOND ATTACK (if can double, defender is alive, and attacker is alive) ===
      if (combatPreview.attackerCanDouble && currentDefenderAlive && currentAttackerAlive) {
        // Pause between attacks
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 600)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        setPhase("attacker-turn")

        // Show "DOUBLE!" indicator
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 300)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        setAttackerAnimating(true)
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 600)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        // Execute second attack
        const secondAttack = executeAttack(
          attacker,
          defender,
          attackerWeapon,
          combatPreview.attackerHitRate,
          combatPreview.attackerStats.crit,
          combatPreview.attackerDamage,
          defender.stats.luck,
        )

        if (secondAttack.hit) {
          totalAttackerDamage += secondAttack.damage
          setCurrentDefenderHP((prev) => Math.max(0, prev - secondAttack.damage))
          attackerHit = true
          if (secondAttack.crit) attackerCrit = true

          // Show floating damage text
          if (secondAttack.crit) {
            addFloatingText(`CRIT ${secondAttack.damage}`, "crit", "defender")
          } else {
            addFloatingText(`${secondAttack.damage}`, "damage", "defender")
          }
        } else {
          addFloatingText("MISS", "miss", "defender")
        }

        setAttackerAnimating(false)

        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 800)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return
      }

      // Update alive status after potential second attack
      const finalDefenderAlive = currentDefenderHP - totalAttackerDamage > 0
      const finalAttackerAlive = currentAttackerHP - totalDefenderDamage > 0

      // === DEFENDER'S SECOND ATTACK (if can double, both units alive, and can counter) ===
      if (
        combatPreview.defenderCanDouble &&
        combatPreview.defenderCanCounter &&
        defenderWeapon &&
        finalDefenderAlive &&
        finalAttackerAlive
      ) {
        // Pause between attacks
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 600)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        setPhase("defender-turn")

        // Show "DOUBLE!" indicator
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 300)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        setDefenderAnimating(true)
        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 600)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return

        // Execute second counter
        const secondCounter = executeAttack(
          defender,
          attacker,
          defenderWeapon,
          combatPreview.defenderHitRate,
          combatPreview.defenderStats.crit,
          combatPreview.defenderDamage,
          attacker.stats.luck,
        )

        if (secondCounter.hit) {
          totalDefenderDamage += secondCounter.damage
          setCurrentAttackerHP((prev) => Math.max(0, prev - secondCounter.damage))
          defenderHit = true
          if (secondCounter.crit) defenderCrit = true

          // Show floating damage text
          if (secondCounter.crit) {
            addFloatingText(`CRIT ${secondCounter.damage}`, "crit", "attacker")
          } else {
            addFloatingText(`${secondCounter.damage}`, "damage", "attacker")
          }
        } else {
          addFloatingText("MISS", "miss", "attacker")
        }

        setDefenderAnimating(false)

        await new Promise((resolve) => {
          const timeout = setTimeout(resolve, 800)
          timeouts.push(timeout)
          return timeout
        })
        if (isCancelled) return
      }

      if (isCancelled) return

      const result: CombatResult = {
        attackerDamage: totalAttackerDamage,
        defenderDamage: totalDefenderDamage,
        attackerHit,
        defenderHit,
        attackerCrit,
        defenderCrit,
      }

      // Wait a bit longer to see final floating texts
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 1500)
        timeouts.push(timeout)
        return timeout
      })
      if (isCancelled) return

      // Only call onComplete once
      onComplete(result)
    }

    sequence()

    // Cleanup function
    return () => {
      isCancelled = true
      timeouts.forEach((timeout) => clearTimeout(timeout))
    }
  }, []) // Empty dependency array - only run once

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-green-800 via-green-600 to-green-800">
      {/* Background battlefield */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-400 via-green-400 to-green-600 opacity-80" />

      {/* Unit nameplates */}
      <div className="absolute top-8 left-8">
        <div className="bg-gradient-to-r from-orange-600 to-orange-500 border-2 border-yellow-400 px-4 py-2 rounded">
          <span className="text-white font-bold text-lg">{attacker.name}</span>
        </div>
      </div>

      <div className="absolute top-8 right-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 border-2 border-yellow-400 px-4 py-2 rounded">
          <span className="text-white font-bold text-lg">{defender.name}</span>
        </div>
      </div>

      {/* Combat arena */}
      <div className="flex items-center justify-center h-full">
        <div className="relative w-full max-w-4xl mx-8">
          {/* Battle platform */}
          <div className="relative h-64 bg-gradient-to-b from-green-300 to-green-500 border-4 border-yellow-400 rounded-lg overflow-hidden">
            {/* Attacker */}
            <div
              className={`absolute left-16 bottom-8 transition-all duration-300 ${
                attackerAnimating ? "transform translate-x-8 scale-110" : ""
              }`}
            >
              <img
                src={attacker.image || "/placeholder.svg"}
                alt={attacker.name}
                className="w-24 h-24 object-contain filter drop-shadow-lg"
              />
              {phase === "attacker-turn" && attackerAnimating && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-yellow-400 text-black px-2 py-1 rounded font-bold text-sm animate-bounce">
                    {combatPreview.attackerCanDouble && currentDefenderHP < defender.stats.hp ? "DOUBLE!" : "ATTACK!"}
                  </div>
                </div>
              )}

              {/* Floating text for attacker (when they take damage) */}
              {floatingTexts
                .filter((text) => text.target === "attacker")
                .map((text) => (
                  <div
                    key={text.id}
                    className={`absolute -top-8 left-1/2 transform -translate-x-1/2 pointer-events-none animate-bounce ${
                      text.type === "crit"
                        ? "text-yellow-400 text-xl font-bold"
                        : text.type === "damage"
                          ? "text-red-400 text-lg font-bold"
                          : "text-gray-400 text-lg font-bold"
                    }`}
                    style={{
                      animation: "floatUp 2s ease-out forwards",
                      textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                    }}
                  >
                    {text.text === "MISS" ? "MISS" : `${text.text} DMG`}
                  </div>
                ))}
            </div>

            {/* Defender */}
            <div
              className={`absolute right-16 bottom-8 transition-all duration-300 ${
                defenderAnimating ? "transform -translate-x-8 scale-110" : ""
              } ${phase === "attacker-turn" && attackerAnimating ? "animate-pulse" : ""}`}
            >
              <img
                src={defender.image || "/placeholder.svg"}
                alt={defender.name}
                className="w-24 h-24 object-contain filter drop-shadow-lg transform scale-x-[-1]"
              />
              {phase === "defender-turn" && defenderAnimating && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-red-400 text-white px-2 py-1 rounded font-bold text-sm animate-bounce">
                    {combatPreview.defenderCanDouble && currentAttackerHP < attacker.stats.hp ? "DOUBLE!" : "COUNTER!"}
                  </div>
                </div>
              )}

              {/* Floating text for defender (when they take damage) */}
              {floatingTexts
                .filter((text) => text.target === "defender")
                .map((text) => (
                  <div
                    key={text.id}
                    className={`absolute -top-8 left-1/2 transform -translate-x-1/2 pointer-events-none animate-bounce ${
                      text.type === "crit"
                        ? "text-yellow-400 text-xl font-bold"
                        : text.type === "damage"
                          ? "text-red-400 text-lg font-bold"
                          : "text-gray-400 text-lg font-bold"
                    }`}
                    style={{
                      animation: "floatUp 2s ease-out forwards",
                      textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                    }}
                  >
                    {text.text === "MISS" ? "MISS" : `${text.text} DMG`}
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Combat stats display */}
      <div className="absolute bottom-0 left-0 right-0">
        <div className="grid grid-cols-2 gap-0">
          {/* Attacker stats */}
          <Card className="bg-gradient-to-r from-orange-600 to-orange-500 border-2 border-yellow-400 rounded-none">
            <div className="p-4">
              <div className="grid grid-cols-3 gap-4 text-white">
                <div className="text-center">
                  <div className="text-xs text-yellow-200">HIT</div>
                  <div className="text-lg font-bold">{combatPreview.attackerHitRate}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">DMG</div>
                  <div className="text-lg font-bold">{combatPreview.attackerDamage}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">CRT</div>
                  <div className="text-lg font-bold">
                    {Math.max(0, combatPreview.attackerStats.crit - defender.stats.luck)}
                  </div>
                </div>
              </div>

              <div className="mt-2 flex items-center space-x-2">
                <span className="text-xs text-yellow-200">⚔️</span>
                <span className="text-sm text-white">{attackerWeapon.name}</span>
              </div>

              {/* HP Bar for Attacker */}
              <div className="mt-2">
                <div className="flex justify-between text-xs text-yellow-200 mb-1">
                  <span>HP</span>
                  <span>
                    {currentAttackerHP}/{attacker.stats.maxHp}
                  </span>
                </div>
                <div className="h-2 bg-black/30 rounded overflow-hidden">
                  <div
                    className="h-full bg-green-400 transition-all duration-500"
                    style={{ width: `${(currentAttackerHP / attacker.stats.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Defender stats */}
          <Card className="bg-gradient-to-r from-blue-600 to-blue-500 border-2 border-yellow-400 rounded-none">
            <div className="p-4">
              <div className="grid grid-cols-3 gap-4 text-white">
                <div className="text-center">
                  <div className="text-xs text-yellow-200">HIT</div>
                  <div className="text-lg font-bold">{combatPreview.defenderHitRate}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">DMG</div>
                  <div className="text-lg font-bold">{combatPreview.defenderDamage}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">CRT</div>
                  <div className="text-lg font-bold">
                    {defenderWeapon ? Math.max(0, combatPreview.defenderStats.crit - attacker.stats.luck) : 0}
                  </div>
                </div>
              </div>

              <div className="mt-2 flex items-center space-x-2">
                <span className="text-xs text-yellow-200">⚔️</span>
                <span className="text-sm text-white">{defenderWeapon?.name || "No Weapon"}</span>
              </div>

              {/* HP Bar for Defender */}
              <div className="mt-2">
                <div className="flex justify-between text-xs text-yellow-200 mb-1">
                  <span>HP</span>
                  <span>
                    {currentDefenderHP}/{defender.stats.maxHp}
                  </span>
                </div>
                <div className="h-2 bg-black/30 rounded overflow-hidden">
                  <div
                    className="h-full bg-green-400 transition-all duration-500"
                    style={{ width: `${(currentDefenderHP / defender.stats.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* CSS for floating animation */}
      <style jsx>{`
        @keyframes floatUp {
          0% {
            opacity: 1;
            transform: translateX(-50%) translateY(0px);
          }
          100% {
            opacity: 0;
            transform: translateX(-50%) translateY(-40px);
          }
        }
      `}</style>
    </div>
  )
}

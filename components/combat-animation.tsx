"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import type { Unit, Weapon, CombatResult } from "@/lib/types"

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
  onComplete: (result: CombatResult) => void
}

export default function CombatAnimation({
  attacker,
  defender,
  attackerWeapon,
  defenderWeapon,
  onComplete,
}: CombatAnimationProps) {
  const [phase, setPhase] = useState<"setup" | "attacker-turn" | "defender-turn" | "complete">("setup")
  const [attackerAnimating, setAttackerAnimating] = useState(false)
  const [defenderAnimating, setDefenderAnimating] = useState(false)
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([])

  // Calculate combat stats
  const calculateCombatStats = (unit: Unit, weapon: Weapon) => {
    const attack = unit.stats.str + weapon.might
    const hit = Math.min(100, Math.max(0, unit.stats.skill * 2 + weapon.hit))
    const crit = Math.min(100, Math.max(0, Math.floor(unit.stats.skill / 2) + weapon.crit))

    return { attack, hit, crit }
  }

  const attackerStats = calculateCombatStats(attacker, attackerWeapon)
  const defenderStats = defenderWeapon ? calculateCombatStats(defender, defenderWeapon) : { attack: 0, hit: 0, crit: 0 }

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

      // Calculate if units can double attack (speed difference of 4+)
      const attackerCanDouble = attacker.stats.spd >= defender.stats.spd + 4
      const defenderCanDouble = defender.stats.spd >= attacker.stats.spd + 4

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

      // Calculate attack result
      const attackerHitRoll = Math.random() * 100
      const attackerHit = attackerHitRoll <= attackerStats.hit
      const attackerCritRoll = Math.random() * 100
      const attackerCrit = attackerHit && attackerCritRoll <= attackerStats.crit

      let attackerDamage = 0
      if (attackerHit) {
        const baseDamage = Math.max(0, attackerStats.attack - defender.stats.def)
        attackerDamage = attackerCrit ? baseDamage * 3 : baseDamage

        // Show floating damage text
        if (attackerCrit) {
          addFloatingText(`CRIT ${attackerDamage}`, "crit", "defender")
        } else {
          addFloatingText(`${attackerDamage}`, "damage", "defender")
        }

        // Update defender's visual HP immediately after hit
        setCurrentDefenderHP((prev) => Math.max(0, prev - attackerDamage))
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

      // === DEFENDER COUNTERATTACK ===
      let defenderDamage = 0
      let defenderHit = false
      let defenderCrit = false

      if (defenderWeapon && currentDefenderHP > 0) {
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

        // Calculate counter result
        const defenderHitRoll = Math.random() * 100
        defenderHit = defenderHitRoll <= defenderStats.hit
        const defenderCritRoll = Math.random() * 100
        defenderCrit = defenderHit && defenderCritRoll <= defenderStats.crit

        if (defenderHit) {
          const baseDamage = Math.max(0, defenderStats.attack - attacker.stats.def)
          defenderDamage = defenderCrit ? baseDamage * 3 : baseDamage

          // Show floating damage text
          if (defenderCrit) {
            addFloatingText(`CRIT ${defenderDamage}`, "crit", "attacker")
          } else {
            addFloatingText(`${defenderDamage}`, "damage", "attacker")
          }

          // Update attacker's visual HP immediately after hit
          setCurrentAttackerHP((prev) => Math.max(0, prev - defenderDamage))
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

      // === ATTACKER'S SECOND ATTACK (if can double) ===
      let attackerSecondDamage = 0
      let attackerSecondCrit = false
      if (attackerCanDouble && currentDefenderHP > 0 && currentAttackerHP > 0) {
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

        const secondHitRoll = Math.random() * 100
        const secondHit = secondHitRoll <= attackerStats.hit
        const secondCritRoll = Math.random() * 100
        attackerSecondCrit = secondHit && secondCritRoll <= attackerStats.crit

        if (secondHit) {
          const baseDamage = Math.max(0, attackerStats.attack - defender.stats.def)
          attackerSecondDamage = attackerSecondCrit ? baseDamage * 3 : baseDamage

          // Show floating damage text
          if (attackerSecondCrit) {
            addFloatingText(`CRIT ${attackerSecondDamage}`, "crit", "defender")
          } else {
            addFloatingText(`${attackerSecondDamage}`, "damage", "defender")
          }

          // Update defender's visual HP
          setCurrentDefenderHP((prev) => Math.max(0, prev - attackerSecondDamage))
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

      // === DEFENDER'S SECOND ATTACK (if can double) ===
      let defenderSecondDamage = 0
      let defenderSecondCrit = false
      if (defenderCanDouble && defenderWeapon && currentDefenderHP > 0 && currentAttackerHP > 0) {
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

        const secondHitRoll = Math.random() * 100
        const secondHit = secondHitRoll <= defenderStats.hit
        const secondCritRoll = Math.random() * 100
        defenderSecondCrit = secondHit && secondCritRoll <= defenderStats.crit

        if (secondHit) {
          const baseDamage = Math.max(0, defenderStats.attack - attacker.stats.def)
          defenderSecondDamage = defenderSecondCrit ? baseDamage * 3 : baseDamage

          // Show floating damage text
          if (defenderSecondCrit) {
            addFloatingText(`CRIT ${defenderSecondDamage}`, "crit", "attacker")
          } else {
            addFloatingText(`${defenderSecondDamage}`, "damage", "attacker")
          }

          // Update attacker's visual HP
          setCurrentAttackerHP((prev) => Math.max(0, prev - defenderSecondDamage))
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

      const totalAttackerDamage = attackerDamage + attackerSecondDamage
      const totalDefenderDamage = defenderDamage + defenderSecondDamage

      const result: CombatResult = {
        attackerDamage: totalAttackerDamage,
        defenderDamage: totalDefenderDamage,
        attackerHit: attackerHit || attackerSecondDamage > 0,
        defenderHit: defenderHit || defenderSecondDamage > 0,
        attackerCrit: attackerCrit || attackerSecondCrit,
        defenderCrit: defenderCrit || defenderSecondCrit,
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
                    {attacker.stats.spd >= defender.stats.spd + 4 && currentDefenderHP < defender.stats.hp
                      ? "DOUBLE!"
                      : "ATTACK!"}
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
                    {defender.stats.spd >= attacker.stats.spd + 4 && currentAttackerHP < attacker.stats.hp
                      ? "DOUBLE!"
                      : "COUNTER!"}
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
                  <div className="text-lg font-bold">{attackerStats.hit}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">DMG</div>
                  <div className="text-lg font-bold">{attackerStats.attack}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">CRT</div>
                  <div className="text-lg font-bold">{attackerStats.crit}</div>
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
                  <div className="text-lg font-bold">{defenderStats.hit}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">DMG</div>
                  <div className="text-lg font-bold">{defenderStats.attack}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-yellow-200">CRT</div>
                  <div className="text-lg font-bold">{defenderStats.crit}</div>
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

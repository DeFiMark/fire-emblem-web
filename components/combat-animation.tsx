"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"

interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
  stats: {
    hp: number
    maxHp: number
    str: number
    skill: number
    spd: number
    luck: number
    def: number
  }
}

interface Weapon {
  id: string
  name: string
  might: number
  hit: number
  crit: number
}

interface CombatAnimationProps {
  attacker: Unit
  defender: Unit
  attackerWeapon: Weapon
  defenderWeapon?: Weapon
  onComplete: (result: {
    attackerDamage: number
    defenderDamage: number
    attackerHit: boolean
    defenderHit: boolean
  }) => void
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
  const [combatResult, setCombatResult] = useState<{
    attackerDamage: number
    defenderDamage: number
    attackerHit: boolean
    defenderHit: boolean
  } | null>(null)

  // Calculate combat stats
  const calculateCombatStats = (unit: Unit, weapon: Weapon, isAttacker: boolean) => {
    const attack = unit.stats.str + weapon.might
    const hit = Math.min(100, Math.max(0, unit.stats.skill * 2 + weapon.hit))
    const crit = Math.min(100, Math.max(0, Math.floor(unit.stats.skill / 2) + weapon.crit))

    return { attack, hit, crit }
  }

  const attackerStats = calculateCombatStats(attacker, attackerWeapon, true)
  const defenderStats = defenderWeapon
    ? calculateCombatStats(defender, defenderWeapon, false)
    : { attack: 0, hit: 0, crit: 0 }

  useEffect(() => {
    const sequence = async () => {
      // Setup phase
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Attacker's turn
      setPhase("attacker-turn")
      setAttackerAnimating(true)

      await new Promise((resolve) => setTimeout(resolve, 800))

      // Calculate attacker hit
      const attackerHitRoll = Math.random() * 100
      const attackerHit = attackerHitRoll <= attackerStats.hit
      const attackerDamage = attackerHit ? Math.max(1, attackerStats.attack - defender.stats.def) : 0

      setAttackerAnimating(false)

      if (defenderWeapon && defender.stats.hp - attackerDamage > 0) {
        // Defender counterattack
        await new Promise((resolve) => setTimeout(resolve, 500))
        setPhase("defender-turn")
        setDefenderAnimating(true)

        await new Promise((resolve) => setTimeout(resolve, 800))

        const defenderHitRoll = Math.random() * 100
        const defenderHit = defenderHitRoll <= defenderStats.hit
        const defenderDamage = defenderHit ? Math.max(1, defenderStats.attack - attacker.stats.def) : 0

        setDefenderAnimating(false)

        const result = { attackerDamage, defenderDamage, attackerHit, defenderHit }
        setCombatResult(result)

        await new Promise((resolve) => setTimeout(resolve, 1500))
        onComplete(result)
      } else {
        // No counterattack
        const result = { attackerDamage, defenderDamage: 0, attackerHit, defenderHit: false }
        setCombatResult(result)

        await new Promise((resolve) => setTimeout(resolve, 1500))
        onComplete(result)
      }
    }

    sequence()
  }, [attacker, defender, attackerWeapon, defenderWeapon, attackerStats, defenderStats, onComplete])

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
                    ATTACK!
                  </div>
                </div>
              )}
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
                    COUNTER!
                  </div>
                </div>
              )}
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

              {/* HP Bar */}
              <div className="mt-2">
                <div className="flex justify-between text-xs text-yellow-200 mb-1">
                  <span>HP</span>
                  <span>
                    {attacker.stats.hp}/{attacker.stats.maxHp}
                  </span>
                </div>
                <div className="h-2 bg-black/30 rounded overflow-hidden">
                  <div
                    className="h-full bg-green-400 transition-all duration-500"
                    style={{ width: `${(attacker.stats.hp / attacker.stats.maxHp) * 100}%` }}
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

              {/* HP Bar */}
              <div className="mt-2">
                <div className="flex justify-between text-xs text-yellow-200 mb-1">
                  <span>HP</span>
                  <span>
                    {defender.stats.hp}/{defender.stats.maxHp}
                  </span>
                </div>
                <div className="h-2 bg-black/30 rounded overflow-hidden">
                  <div
                    className="h-full bg-green-400 transition-all duration-500"
                    style={{ width: `${(defender.stats.hp / defender.stats.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Combat result display */}
      {combatResult && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <Card className="bg-black/80 border-2 border-yellow-400">
            <div className="p-4 text-center text-white">
              <div className="space-y-2">
                <div>
                  {combatResult.attackerHit ? (
                    <span className="text-green-400">
                      {attacker.name} hits for {combatResult.attackerDamage} damage!
                    </span>
                  ) : (
                    <span className="text-red-400">{attacker.name} misses!</span>
                  )}
                </div>
                {defenderWeapon && (
                  <div>
                    {combatResult.defenderHit ? (
                      <span className="text-green-400">
                        {defender.name} counters for {combatResult.defenderDamage} damage!
                      </span>
                    ) : (
                      <span className="text-red-400">{defender.name} misses!</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

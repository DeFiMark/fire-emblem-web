"use client"

import { useEffect } from "react"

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
    res: number
  }
  inventory: Array<{
    id: string
    name: string
    type: string
    might: number
    hit: number
    crit: number
    equipped?: boolean
  }>
}

interface CombatPreviewProps {
  attacker: Unit
  defender: Unit
  onConfirm: () => void
  onCancel: () => void
}

export default function CombatPreview({ attacker, defender, onConfirm, onCancel }: CombatPreviewProps) {
  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "a":
          onConfirm()
          break
        case "s":
        case "escape":
          onCancel()
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [onConfirm, onCancel])

  // Calculate combat stats
  const calculateCombatStats = (unit: Unit, isAttacker: boolean) => {
    const weapon = unit.inventory.find((w) => w.equipped)
    if (!weapon) return { attack: 0, hit: 0, crit: 0, avoid: 0, weapon }

    const attack = unit.stats.str + weapon.might
    const hit = unit.stats.skill * 2 + weapon.hit
    const crit = Math.floor(unit.stats.skill / 2) + weapon.crit
    const avoid = unit.stats.spd * 2 + unit.stats.luck

    return { attack, hit, crit, avoid, weapon }
  }

  const attackerStats = calculateCombatStats(attacker, true)
  const defenderStats = calculateCombatStats(defender, false)

  // Calculate actual hit rates and damage
  const attackerHitRate = Math.max(0, Math.min(100, attackerStats.hit - defenderStats.avoid))
  const defenderHitRate = Math.max(0, Math.min(100, defenderStats.hit - attackerStats.avoid))

  const attackerDamage = Math.max(0, attackerStats.attack - defender.stats.def)
  const defenderDamage = Math.max(0, defenderStats.attack - attacker.stats.def)

  // Check for doubling
  const attackerCanDouble = attacker.stats.spd >= defender.stats.spd + 4
  const defenderCanDouble = defender.stats.spd >= attacker.stats.spd + 4

  const getWeaponIcon = (type: string) => {
    switch (type) {
      case "sword":
        return "⚔️"
      case "lance":
        return "🔱"
      case "axe":
        return "🪓"
      case "bow":
        return "🏹"
      case "magic":
        return "✨"
      default:
        return "⚔️"
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <div
        className="bg-gradient-to-b from-amber-600 to-amber-700 border-4 border-yellow-300 rounded-lg shadow-2xl"
        style={{ width: "280px" }}
      >
        {/* Header with attacker info */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-2 flex items-center space-x-2 border-b-2 border-yellow-300">
          <span className="text-lg">{getWeaponIcon(attackerStats.weapon?.type || "sword")}</span>
          <span className="text-white font-bold text-lg">{attacker.name}</span>
        </div>

        {/* Combat stats grid */}
        <div className="grid grid-cols-2 text-center">
          {/* Left column - Attacker stats */}
          <div className="bg-gradient-to-b from-red-500 to-red-600 text-white">
            <div className="py-1 px-2 border-b border-red-400">
              <div className="text-xs text-red-100">HP</div>
              <div className="text-lg font-bold">{attacker.stats.hp}</div>
            </div>
            <div className="py-1 px-2 border-b border-red-400">
              <div className="text-xs text-red-100">Mt</div>
              <div className="text-lg font-bold">{attackerDamage}</div>
            </div>
            <div className="py-1 px-2 border-b border-red-400">
              <div className="text-xs text-red-100">Hit</div>
              <div className="text-lg font-bold">{attackerHitRate}</div>
            </div>
            <div className="py-1 px-2">
              <div className="text-xs text-red-100">Crit</div>
              <div className="text-lg font-bold">{attackerStats.crit}</div>
            </div>
            {attackerCanDouble && (
              <div className="py-1 px-2 bg-red-700">
                <div className="text-xs text-red-100">x2</div>
              </div>
            )}
          </div>

          {/* Right column - Defender stats */}
          <div className="bg-gradient-to-b from-blue-500 to-blue-600 text-white">
            <div className="py-1 px-2 border-b border-blue-400">
              <div className="text-xs text-blue-100">HP</div>
              <div className="text-lg font-bold">{defender.stats.hp}</div>
            </div>
            <div className="py-1 px-2 border-b border-blue-400">
              <div className="text-xs text-blue-100">Mt</div>
              <div className="text-lg font-bold">{defenderStats.weapon ? defenderDamage : "--"}</div>
            </div>
            <div className="py-1 px-2 border-b border-blue-400">
              <div className="text-xs text-blue-100">Hit</div>
              <div className="text-lg font-bold">{defenderStats.weapon ? defenderHitRate : "--"}</div>
            </div>
            <div className="py-1 px-2">
              <div className="text-xs text-blue-100">Crit</div>
              <div className="text-lg font-bold">{defenderStats.weapon ? defenderStats.crit : "--"}</div>
            </div>
            {defenderCanDouble && (
              <div className="py-1 px-2 bg-blue-700">
                <div className="text-xs text-blue-100">x2</div>
              </div>
            )}
          </div>
        </div>

        {/* Footer with defender info */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-2 flex items-center space-x-2 border-t-2 border-yellow-300">
          <span className="text-white font-bold text-sm">{defender.name}</span>
          <div className="flex items-center space-x-1 ml-auto">
            <span className="text-sm">{getWeaponIcon(defenderStats.weapon?.type || "sword")}</span>
            <span className="text-white text-sm">{defenderStats.weapon?.name || "No Weapon"}</span>
          </div>
        </div>

        {/* Controls hint */}
        <div className="bg-amber-800 px-3 py-1 text-center">
          <div className="text-xs text-amber-200">A: Attack • S: Cancel</div>
        </div>
      </div>
    </div>
  )
}

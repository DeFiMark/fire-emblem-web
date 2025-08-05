"use client"

import { useEffect } from "react"
import type { Unit } from "@/lib/types"
import { calculateCombatPreview, getWeaponIcon } from "@/lib/combat-utils"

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

  // Get weapons
  const attackerWeapon = attacker.inventory.find((w) => w.equipped)
  const defenderWeapon = defender.inventory.find((w) => w.equipped)

  if (!attackerWeapon) {
    return (
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-red-600 border-2 border-yellow-400 rounded-lg p-4 text-white text-center">
          <p>No weapon equipped!</p>
          <p className="text-xs mt-2">Press S to cancel</p>
        </div>
      </div>
    )
  }

  // Calculate combat preview using utility
  const preview = calculateCombatPreview(attacker, defender, attackerWeapon, defenderWeapon)

  return (
    <div className="fixed top-4 right-4 z-50">
      <div
        className="bg-gradient-to-b from-amber-600 to-amber-700 border-4 border-yellow-300 rounded-lg shadow-2xl"
        style={{ width: "280px" }}
      >
        {/* Header with attacker info */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-2 flex items-center space-x-2 border-b-2 border-yellow-300">
          <span className="text-lg">{getWeaponIcon(attackerWeapon.type)}</span>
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
              <div className="text-lg font-bold">{preview.attackerDamage}</div>
            </div>
            <div className="py-1 px-2 border-b border-red-400">
              <div className="text-xs text-red-100">Hit</div>
              <div className="text-lg font-bold">{preview.attackerHitRate}</div>
            </div>
            <div className="py-1 px-2">
              <div className="text-xs text-red-100">Crit</div>
              <div className="text-lg font-bold">{preview.attackerStats.crit}</div>
            </div>
            {preview.attackerCanDouble && (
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
              <div className="text-lg font-bold">{defenderWeapon ? preview.defenderDamage : "--"}</div>
            </div>
            <div className="py-1 px-2 border-b border-blue-400">
              <div className="text-xs text-blue-100">Hit</div>
              <div className="text-lg font-bold">{defenderWeapon ? preview.defenderHitRate : "--"}</div>
            </div>
            <div className="py-1 px-2">
              <div className="text-xs text-blue-100">Crit</div>
              <div className="text-lg font-bold">{defenderWeapon ? preview.defenderStats.crit : "--"}</div>
            </div>
            {preview.defenderCanDouble && (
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
            <span className="text-sm">{getWeaponIcon(defenderWeapon?.type || "sword")}</span>
            <span className="text-white text-sm">{defenderWeapon?.name || "No Weapon"}</span>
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

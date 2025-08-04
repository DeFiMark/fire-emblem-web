"use client"

import { useEffect } from "react"

interface Unit {
  id: string
  name: string
  class: string
  team: "player" | "enemy"
  stats: {
    hp: number
    maxHp: number
  }
}

interface Weapon {
  id: string
  name: string
  range: string
}

interface TargetSelectionProps {
  attackingUnit: Unit
  selectedWeapon: Weapon
  availableTargets: Array<{ unit: Unit; position: { x: number; y: number } }>
  onTargetSelect: (target: Unit, position: { x: number; y: number }) => void
  onCancel: () => void
}

export default function TargetSelection({
  attackingUnit,
  selectedWeapon,
  availableTargets,
  onTargetSelect,
  onCancel,
}: TargetSelectionProps) {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "a":
          // For now, auto-select first available target
          // In a full implementation, this would be cursor-based
          if (availableTargets.length > 0) {
            const target = availableTargets[0]
            onTargetSelect(target.unit, target.position)
          }
          break
        case "s":
        case "escape":
          onCancel()
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [availableTargets, onTargetSelect, onCancel])

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 border-2 border-yellow-400 rounded-lg px-4 py-2 shadow-lg">
        <div className="text-center text-white">
          <div className="text-sm font-semibold">
            {attackingUnit.name} - {selectedWeapon.name}
          </div>
          <div className="text-xs text-blue-200">
            Select target • Range: {selectedWeapon.range} • A: Attack • S: Cancel
          </div>
          <div className="text-xs text-yellow-300 mt-1">
            {availableTargets.length} target{availableTargets.length !== 1 ? "s" : ""} in range
          </div>
        </div>
      </div>
    </div>
  )
}

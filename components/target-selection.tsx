"use client"

import { useState, useEffect } from "react"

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
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedIndex((prev) => Math.max(0, prev - 1))
          break
        case "arrowdown":
          setSelectedIndex((prev) => Math.min(availableTargets.length - 1, prev + 1))
          break
        case "a":
          if (availableTargets[selectedIndex]) {
            const target = availableTargets[selectedIndex]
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
  }, [selectedIndex, availableTargets, onTargetSelect, onCancel])

  if (availableTargets.length === 0) {
    return (
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40">
        <div className="bg-gradient-to-r from-red-600 to-red-700 border-2 border-yellow-400 rounded-lg px-4 py-2 shadow-lg">
          <div className="text-center text-white">
            <div className="text-sm font-semibold">No targets in range!</div>
            <div className="text-xs text-red-200">Press S to cancel</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 border-2 border-yellow-400 rounded-lg px-4 py-3 shadow-lg min-w-[300px]">
        <div className="text-center text-white mb-3">
          <div className="text-sm font-semibold">
            {attackingUnit.name} - {selectedWeapon.name}
          </div>
          <div className="text-xs text-blue-200">
            Range: {selectedWeapon.range} • ↑↓ Select • A: Preview • S: Cancel
          </div>
        </div>

        <div className="space-y-1">
          {availableTargets.map((target, index) => {
            const isSelected = index === selectedIndex

            return (
              <div
                key={target.unit.id}
                className={`flex items-center justify-between p-2 rounded transition-colors ${
                  isSelected ? "bg-yellow-400 text-black" : "text-white hover:bg-blue-500"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="font-medium">{target.unit.name}</span>
                  <span className="text-xs opacity-75">({target.unit.class})</span>
                </div>
                <div className="text-sm">
                  HP: {target.unit.stats.hp}/{target.unit.stats.maxHp}
                </div>
                {isSelected && (
                  <div className="ml-2">
                    <div className="w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-black" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

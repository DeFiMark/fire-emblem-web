"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

interface Weapon {
  id: string
  name: string
  type: string
  might: number
  hit: number
  crit: number
  range: string
  uses: number
  maxUses: number
  equipped?: boolean
}

interface Unit {
  id: string
  name: string
  inventory: Weapon[]
}

interface WeaponSelectionProps {
  unit: Unit
  onWeaponSelect: (weapon: Weapon) => void
  onCancel: () => void
}

export default function WeaponSelection({ unit, onWeaponSelect, onCancel }: WeaponSelectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Filter weapons that can be used for attack
  const attackWeapons = unit.inventory.filter(
    (weapon) => ["sword", "lance", "axe", "bow", "magic"].includes(weapon.type) && weapon.uses > 0,
  )

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedIndex((prev) => Math.max(0, prev - 1))
          break
        case "arrowdown":
          setSelectedIndex((prev) => Math.min(attackWeapons.length - 1, prev + 1))
          break
        case "a":
          if (attackWeapons[selectedIndex]) {
            onWeaponSelect(attackWeapons[selectedIndex])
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
  }, [selectedIndex, attackWeapons, onWeaponSelect, onCancel])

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

  if (attackWeapons.length === 0) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
        <Card className="bg-gradient-to-b from-blue-600 to-blue-700 border-2 border-yellow-400 shadow-2xl pointer-events-auto">
          <CardContent className="p-4 text-center">
            <p className="text-white mb-4">No weapons available for attack!</p>
            <p className="text-xs text-blue-200">Press S to cancel</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <Card className="bg-gradient-to-b from-blue-600 to-blue-700 border-2 border-yellow-400 shadow-2xl pointer-events-auto">
        <CardHeader className="pb-2">
          <div className="text-center">
            <h3 className="text-lg font-bold text-yellow-400">Select Weapon</h3>
            <p className="text-sm text-blue-200">{unit.name}</p>
          </div>
        </CardHeader>

        <CardContent className="p-4 min-w-[250px]">
          <div className="space-y-1">
            {attackWeapons.map((weapon, index) => {
              const isSelected = index === selectedIndex

              return (
                <div
                  key={weapon.id}
                  className={`flex items-center justify-between p-3 rounded transition-colors ${
                    isSelected ? "bg-yellow-400 text-black" : "text-white hover:bg-blue-500"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{getWeaponIcon(weapon.type)}</span>
                    <div>
                      <div className="font-medium">{weapon.name}</div>
                      <div className="text-xs opacity-75">
                        Mt: {weapon.might} | Hit: {weapon.hit} | Range: {weapon.range}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs">
                    {weapon.uses}/{weapon.maxUses}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-4 pt-2 border-t border-blue-400">
            <p className="text-xs text-blue-100 text-center">↑↓ Navigate • A Select • S Cancel</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

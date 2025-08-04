"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"

interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
}

interface AllySelectionProps {
  availableAllies: Array<{ unit: Unit; position: { x: number; y: number } }>
  onAllySelect: (ally: Unit) => void
  onCancel: () => void
}

export default function AllySelection({ availableAllies, onAllySelect, onCancel }: AllySelectionProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedIndex((prev) => Math.max(0, prev - 1))
          break
        case "arrowdown":
          setSelectedIndex((prev) => Math.min(availableAllies.length - 1, prev + 1))
          break
        case "a":
          if (availableAllies[selectedIndex]) {
            onAllySelect(availableAllies[selectedIndex].unit)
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
  }, [selectedIndex, availableAllies, onAllySelect, onCancel])

  if (availableAllies.length === 0) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
        <Card className="bg-gradient-to-b from-blue-600 to-blue-700 border-2 border-yellow-400 shadow-2xl pointer-events-auto">
          <CardContent className="p-4 text-center">
            <p className="text-white mb-4">No allies adjacent for trading!</p>
            <p className="text-xs text-blue-200">Press S to cancel</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <Card className="bg-gradient-to-b from-blue-600 to-blue-700 border-2 border-yellow-400 shadow-2xl pointer-events-auto">
        <CardContent className="p-4 min-w-[250px]">
          <div className="text-center mb-4">
            <h3 className="text-lg font-bold text-yellow-400">Select Ally to Trade With</h3>
          </div>

          <div className="space-y-2">
            {availableAllies.map((ally, index) => {
              const isSelected = index === selectedIndex

              return (
                <div
                  key={ally.unit.id}
                  className={`flex items-center space-x-3 p-3 rounded transition-colors ${
                    isSelected ? "bg-yellow-400 text-black" : "text-white hover:bg-blue-500"
                  }`}
                >
                  <img
                    src={ally.unit.image || "/placeholder.svg"}
                    alt={ally.unit.name}
                    className="w-12 h-12 object-contain border border-gray-400 rounded"
                  />
                  <div>
                    <div className="font-medium">{ally.unit.name}</div>
                    <div className="text-xs opacity-75">{ally.unit.class}</div>
                  </div>
                  {isSelected && (
                    <div className="ml-auto">
                      <div className="w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-black" />
                    </div>
                  )}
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

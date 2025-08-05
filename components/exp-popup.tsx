"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Star } from "lucide-react"
import type { Unit } from "@/lib/types"

interface ExpPopupProps {
  unit: Unit
  expGained: number
  leveledUp: boolean
  statGains?: Record<string, number>
  onComplete: () => void
}

export default function ExpPopup({ unit, expGained, leveledUp, statGains, onComplete }: ExpPopupProps) {
  const [currentExp, setCurrentExp] = useState(unit.exp - expGained)
  const [showLevelUp, setShowLevelUp] = useState(false)
  const [animationPhase, setAnimationPhase] = useState<"exp" | "levelup" | "complete">("exp")

  useEffect(() => {
    // Start EXP animation after a brief delay
    const expTimer = setTimeout(() => {
      setCurrentExp(unit.exp)
    }, 500)

    // Check if we need to show level up
    const levelUpTimer = setTimeout(() => {
      if (leveledUp) {
        setAnimationPhase("levelup")
        setShowLevelUp(true)
      } else {
        setAnimationPhase("complete")
      }
    }, 2000)

    // Auto-complete after showing everything
    const completeTimer = setTimeout(
      () => {
        setAnimationPhase("complete")
        onComplete()
      },
      leveledUp ? 5000 : 3000,
    )

    return () => {
      clearTimeout(expTimer)
      clearTimeout(levelUpTimer)
      clearTimeout(completeTimer)
    }
  }, [unit.exp, expGained, leveledUp, onComplete])

  // Handle manual completion
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "a" || event.key.toLowerCase() === "s") {
        if (animationPhase === "complete" || showLevelUp) {
          onComplete()
        }
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [animationPhase, showLevelUp, onComplete])

  const getStatColor = (stat: string) => {
    switch (stat) {
      case "hp":
        return "text-red-400"
      case "str":
        return "text-orange-400"
      case "mag":
        return "text-blue-400"
      case "skill":
        return "text-green-400"
      case "spd":
        return "text-yellow-400"
      case "luck":
        return "text-pink-400"
      case "def":
        return "text-gray-400"
      case "res":
        return "text-purple-400"
      default:
        return "text-white"
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center">
      <Card className="bg-gradient-to-b from-blue-800 to-blue-900 border-2 border-yellow-400 shadow-2xl min-w-[400px]">
        <CardContent className="p-6">
          {/* Unit Info */}
          <div className="flex items-center space-x-4 mb-6">
            <img
              src={unit.image || "/placeholder.svg"}
              alt={unit.name}
              className="w-16 h-16 object-contain border-2 border-yellow-400 rounded bg-blue-800/50"
            />
            <div>
              <h3 className="text-xl font-bold text-yellow-400">{unit.name}</h3>
              <p className="text-sm text-blue-200">{unit.class}</p>
              <p className="text-sm text-white">
                Level {unit.level} {leveledUp && showLevelUp && <span className="text-yellow-400">→ {unit.level}</span>}
              </p>
            </div>
          </div>

          {/* EXP Gain Display */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-blue-200">Experience</span>
              <span className="text-sm text-white">+{expGained} EXP</span>
            </div>

            {/* EXP Bar */}
            <div className="relative h-6 bg-gray-700 rounded-lg overflow-hidden border border-gray-500">
              <div
                className="h-full bg-gradient-to-r from-yellow-500 to-yellow-400 transition-all duration-1500 ease-out"
                style={{ width: `${Math.min((currentExp / 100) * 100, 100)}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-black drop-shadow-sm">{Math.min(currentExp, 100)}/100</span>
              </div>
            </div>
          </div>

          {/* Level Up Display */}
          {showLevelUp && statGains && (
            <div className="border-t border-blue-600 pt-4">
              <div className="flex items-center justify-center mb-4">
                <Star className="w-6 h-6 text-yellow-400 fill-current mr-2" />
                <span className="text-lg font-bold text-yellow-400">LEVEL UP!</span>
                <Star className="w-6 h-6 text-yellow-400 fill-current ml-2" />
              </div>

              <div className="grid grid-cols-4 gap-3">
                {Object.entries(statGains).map(([stat, gain]) => (
                  <div
                    key={stat}
                    className={`text-center p-2 rounded ${
                      gain > 0 ? "bg-green-900/30 border border-green-600" : "bg-gray-800/30"
                    }`}
                  >
                    <div className={`text-xs uppercase ${getStatColor(stat)}`}>
                      {stat === "hp" ? "HP" : stat.charAt(0).toUpperCase() + stat.slice(1)}
                    </div>
                    <div className="text-lg font-bold text-white">{gain > 0 ? `+${gain}` : "—"}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="mt-6 text-center">
            <p className="text-xs text-blue-200">
              {animationPhase === "exp" ? "Gaining experience..." : "Press A or S to continue"}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

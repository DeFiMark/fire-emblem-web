"use client"
import { Card, CardContent } from "@/components/ui/card"
import type { Unit } from "@/lib/types"

interface EnemyTurnDisplayProps {
  currentUnit: Unit | null
  action: string
  isVisible: boolean
}

export default function EnemyTurnDisplay({ currentUnit, action, isVisible }: EnemyTurnDisplayProps) {
  if (!isVisible || !currentUnit) return null

  return (
    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40">
      <Card className="bg-gradient-to-r from-red-600 to-red-700 border-2 border-yellow-400 shadow-2xl">
        <CardContent className="p-6 text-center min-w-[300px]">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <img
              src={currentUnit.image || "/placeholder.svg"}
              alt={currentUnit.name}
              className="w-16 h-16 object-contain border-2 border-yellow-400 rounded bg-red-800/50"
            />
            <div>
              <h3 className="text-xl font-bold text-yellow-400">{currentUnit.name}</h3>
              <p className="text-sm text-red-200">{currentUnit.class}</p>
            </div>
          </div>

          <div className="text-white">
            <p className="text-lg font-semibold mb-2">Enemy Turn</p>
            <p className="text-sm text-red-200">{action}</p>
          </div>

          <div className="mt-4 flex justify-center">
            <div className="animate-pulse">
              <div className="flex space-x-1">
                <div
                  className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

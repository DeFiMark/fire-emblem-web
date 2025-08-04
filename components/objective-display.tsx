"use client"
import { Target, Clock, Users } from "lucide-react"

interface ObjectiveDisplayProps {
  objective: string
  description: string
  progress?: {
    current: number
    total: number
  }
  turnNumber: number
  phase: "Player" | "Enemy"
}

export default function ObjectiveDisplay({
  objective,
  description,
  progress,
  turnNumber,
  phase,
}: ObjectiveDisplayProps) {
  return (
    <div className="flex justify-between items-center bg-gradient-to-r from-blue-800 to-blue-900 border-2 border-yellow-400 rounded-lg p-4 shadow-lg">
      {/* Objective Info */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Target className="w-5 h-5 text-yellow-400" />
          <div>
            <h3 className="text-lg font-bold text-yellow-400">{objective}</h3>
            <p className="text-sm text-blue-200">{description}</p>
          </div>
        </div>

        {progress && (
          <div className="flex items-center space-x-2 bg-blue-700/50 px-3 py-1 rounded">
            <Users className="w-4 h-4 text-green-400" />
            <span className="text-white font-semibold">
              {progress.current}/{progress.total}
            </span>
          </div>
        )}
      </div>

      {/* Turn Info */}
      <div className="flex items-center space-x-4">
        <div className="text-right">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-blue-300" />
            <span className="text-sm text-blue-300">Turn</span>
            <span className="text-lg font-bold text-white">{turnNumber}</span>
          </div>
          <div className={`text-sm font-semibold ${phase === "Player" ? "text-blue-400" : "text-red-400"}`}>
            {phase} Phase
          </div>
        </div>
      </div>
    </div>
  )
}

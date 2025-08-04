"use client"

import { useEffect, useState } from "react"

interface PhaseTransitionProps {
  phase: "Player" | "Enemy"
  onComplete: () => void
}

export default function PhaseTransition({ phase, onComplete }: PhaseTransitionProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onComplete, 300) // Allow fade out animation
    }, 2000)

    return () => clearTimeout(timer)
  }, [onComplete])

  if (!isVisible) return null

  const isPlayerPhase = phase === "Player"
  const bgColor = isPlayerPhase ? "from-blue-600 via-blue-500 to-blue-600" : "from-red-600 via-red-500 to-red-600"
  const overlayColor = isPlayerPhase
    ? "from-blue-700/30 via-transparent to-blue-700/30"
    : "from-red-700/30 via-transparent to-red-700/30"
  const gradientOverlay = isPlayerPhase
    ? "from-transparent via-blue-600/10 to-transparent"
    : "from-transparent via-red-600/10 to-transparent"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-300">
      <div className="relative w-full max-w-4xl mx-4">
        {/* Phase banner background */}
        <div
          className={`bg-gradient-to-r ${bgColor} border-4 border-yellow-400 shadow-2xl transform animate-in slide-in-from-left duration-500`}
        >
          <div className="relative overflow-hidden">
            {/* Decorative pattern overlay */}
            <div className={`absolute inset-0 bg-gradient-to-r ${overlayColor}`} />
            <div className={`absolute inset-0 bg-gradient-to-b ${gradientOverlay}`} />

            {/* Main text */}
            <div className="relative px-8 py-6 text-center">
              <h1 className="text-6xl font-bold text-white drop-shadow-lg tracking-wider">
                {phase.toUpperCase()} PHASE
              </h1>

              {/* Decorative elements */}
              <div className="flex justify-center items-center mt-4 space-x-4">
                <div className="w-16 h-1 bg-yellow-400" />
                <div className="w-4 h-4 bg-yellow-400 rotate-45" />
                <div className="w-16 h-1 bg-yellow-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Animated border effect */}
        <div className="absolute inset-0 border-4 border-yellow-400 animate-pulse" />
      </div>
    </div>
  )
}

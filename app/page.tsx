"use client"

import { useState } from "react"
import LandingPage from "@/components/landing-page"
import GameMap from "@/components/game-map"

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false)

  if (!gameStarted) {
    return <LandingPage onStartGame={() => setGameStarted(true)} />
  }

  return <GameMap />
}

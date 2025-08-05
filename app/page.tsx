"use client"

import { useState } from "react"
import LandingPage from "@/components/landing-page"
import GameMap from "@/components/game-map"
import MapBuilder from "@/components/map-builder"

export default function Home() {
  const [currentView, setCurrentView] = useState<"landing" | "game" | "builder">("landing")

  if (currentView === "game") {
    return <GameMap />
  }

  if (currentView === "builder") {
    return <MapBuilder />
  }

  return <LandingPage onStartGame={() => setCurrentView("game")} onOpenBuilder={() => setCurrentView("builder")} />
}

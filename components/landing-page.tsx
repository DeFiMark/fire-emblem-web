"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Sword, Shield, Users, Info, Map } from "lucide-react"

interface LandingPageProps {
  onStartGame: () => void
  onOpenBuilder: () => void
}

export default function LandingPage({ onStartGame, onOpenBuilder }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full text-center space-y-8">
        {/* Title */}
        <div className="space-y-4">
          <h1 className="text-6xl font-bold text-white mb-4 tracking-wider">
            <span className="text-yellow-400">FIRE</span> <span className="text-red-400">EMBLEM</span>
          </h1>
          <p className="text-xl text-blue-200 font-medium">Tactical Strategy Adventure</p>
        </div>

        {/* Character Preview */}
        <div className="flex justify-center items-center space-x-8 my-8">
          <div className="relative">
            <img
              src="/characters/eliwood.png"
              alt="Eliwood"
              className="w-32 h-32 object-contain filter drop-shadow-lg"
            />
          </div>
          <div className="text-4xl text-yellow-400">⚔️</div>
          <div className="relative">
            <img
              src="/characters/enemy-archer.png"
              alt="Enemy"
              className="w-32 h-32 object-contain filter drop-shadow-lg"
            />
          </div>
        </div>

        {/* Main Menu */}
        <Card className="bg-slate-800/80 border-yellow-600/50 backdrop-blur-sm">
          <CardContent className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                onClick={onStartGame}
                className="text-xl py-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold tracking-wide"
                size="lg"
              >
                <Sword className="mr-3 h-6 w-6" />
                START GAME
              </Button>

              <Button
                onClick={onOpenBuilder}
                className="text-xl py-6 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold tracking-wide"
                size="lg"
              >
                <Map className="mr-3 h-6 w-6" />
                MAP BUILDER
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant="outline"
                className="py-4 border-blue-400/50 text-blue-200 hover:bg-blue-900/50 bg-transparent"
              >
                <Shield className="mr-2 h-5 w-5" />
                Tutorial
              </Button>

              <Button
                variant="outline"
                className="py-4 border-green-400/50 text-green-200 hover:bg-green-900/50 bg-transparent"
              >
                <Users className="mr-2 h-5 w-5" />
                Characters
              </Button>

              <Button
                variant="outline"
                className="py-4 border-purple-400/50 text-purple-200 hover:bg-purple-900/50 bg-transparent"
              >
                <Info className="mr-2 h-5 w-5" />
                About
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-sm text-slate-400">Use Arrow Keys to navigate • Press A to select • Press S to cancel</p>
      </div>
    </div>
  )
}

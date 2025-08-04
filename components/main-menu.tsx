"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Users, BarChart3, Settings, Pause, Square } from "lucide-react"

interface MainMenuProps {
  onAction: (action: string) => void
  onCancel: () => void
}

interface MenuOption {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  description: string
}

export default function MainMenu({ onAction, onCancel }: MainMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const menuOptions: MenuOption[] = [
    {
      id: "unit",
      name: "Unit",
      icon: Users,
      description: "View unit information and status",
    },
    {
      id: "status",
      name: "Status",
      icon: BarChart3,
      description: "Check battle statistics and progress",
    },
    {
      id: "options",
      name: "Options",
      icon: Settings,
      description: "Game settings and preferences",
    },
    {
      id: "suspend",
      name: "Suspend",
      icon: Pause,
      description: "Save and suspend the current game",
    },
    {
      id: "end",
      name: "End",
      icon: Square,
      description: "End player turn and begin enemy phase",
    },
  ]

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedIndex((prev) => Math.max(0, prev - 1))
          break
        case "arrowdown":
          setSelectedIndex((prev) => Math.min(menuOptions.length - 1, prev + 1))
          break
        case "a":
          const selectedOption = menuOptions[selectedIndex]
          onAction(selectedOption.id)
          break
        case "s":
        case "escape":
          onCancel()
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [selectedIndex, onAction, onCancel])

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <Card className="bg-gradient-to-b from-blue-600 to-blue-700 border-2 border-yellow-400 shadow-2xl pointer-events-auto">
        <CardContent className="p-4 min-w-[200px]">
          <div className="space-y-1">
            {menuOptions.map((option, index) => {
              const IconComponent = option.icon
              const isSelected = index === selectedIndex

              return (
                <div
                  key={option.id}
                  className={`flex items-center space-x-3 p-2 rounded transition-colors ${
                    isSelected ? "bg-yellow-400 text-black" : "text-white hover:bg-blue-500"
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="font-medium">{option.name}</span>
                  {isSelected && (
                    <div className="ml-auto">
                      <div className="w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-black" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Option description */}
          <div className="mt-3 pt-2 border-t border-blue-400">
            <p className="text-xs text-blue-100">{menuOptions[selectedIndex]?.description}</p>
          </div>

          {/* Controls hint */}
          <div className="mt-2 text-xs text-blue-200 text-center">↑↓ Navigate • A Select • S Cancel</div>
        </CardContent>
      </Card>
    </div>
  )
}

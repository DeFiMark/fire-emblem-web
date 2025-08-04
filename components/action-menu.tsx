"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Sword, Shield, Package, Users, Clock, Zap } from "lucide-react"

interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
  inventory: Array<{
    id: string
    name: string
    type: string
    equipped?: boolean
    uses?: number
  }>
}

interface ActionMenuProps {
  unit: Unit
  position: { x: number; y: number }
  onAction: (action: string) => void
  onCancel: () => void
  hasAdjacentAlly: boolean // New prop to determine if there is an adjacent ally
}

interface ActionOption {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  available: boolean
  description: string
}

export default function ActionMenu({ unit, position, onAction, onCancel, hasAdjacentAlly }: ActionMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Determine available actions based on unit and context
  const getAvailableActions = (): ActionOption[] => {
    const actions: ActionOption[] = []

    // Attack - available if unit has a weapon
    const hasWeapon = unit.inventory.some(
      (item) => ["sword", "lance", "axe", "bow", "magic"].includes(item.type) && item.equipped && (item.uses || 0) > 0,
    )
    actions.push({
      id: "attack",
      name: "Attack",
      icon: Sword,
      available: hasWeapon,
      description: "Attack an enemy unit",
    })

    // Staff - available if unit has a staff
    const hasStaff = unit.inventory.some((item) => item.type === "staff")
    if (hasStaff) {
      actions.push({
        id: "staff",
        name: "Staff",
        icon: Zap,
        available: true,
        description: "Use a staff item",
      })
    }

    // Rescue - available for certain classes (simplified)
    if (["Lord", "Paladin", "Knight"].includes(unit.class)) {
      actions.push({
        id: "rescue",
        name: "Rescue",
        icon: Shield,
        available: true,
        description: "Rescue an adjacent ally",
      })
    }

    // Item - available if unit has items
    const hasItems = unit.inventory.length > 0
    actions.push({
      id: "item",
      name: "Item",
      icon: Package,
      available: hasItems,
      description: "Use or manage items",
    })

    // Trade - available if adjacent ally exists
    actions.push({
      id: "trade",
      name: "Trade",
      icon: Users,
      available: hasAdjacentAlly, // Updated to use the new prop
      description: "Trade items with ally",
    })

    // Wait - always available
    actions.push({
      id: "wait",
      name: "Wait",
      icon: Clock,
      available: true,
      description: "End unit's turn",
    })

    return actions
  }

  const availableActions = getAvailableActions()

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedIndex((prev) => Math.max(0, prev - 1))
          break
        case "arrowdown":
          setSelectedIndex((prev) => Math.min(availableActions.length - 1, prev + 1))
          break
        case "a":
          const selectedAction = availableActions[selectedIndex]
          if (selectedAction.available) {
            onAction(selectedAction.id)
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
  }, [selectedIndex, availableActions, onAction, onCancel])

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <Card className="bg-gradient-to-b from-blue-600 to-blue-700 border-2 border-yellow-400 shadow-2xl pointer-events-auto">
        <CardContent className="p-4 min-w-[200px]">
          <div className="space-y-1">
            {availableActions.map((action, index) => {
              const IconComponent = action.icon
              const isSelected = index === selectedIndex
              const isAvailable = action.available

              return (
                <div
                  key={action.id}
                  className={`flex items-center space-x-3 p-2 rounded transition-colors ${
                    isSelected
                      ? "bg-yellow-400 text-black"
                      : isAvailable
                        ? "text-white hover:bg-blue-500"
                        : "text-gray-400"
                  } ${!isAvailable ? "opacity-50" : ""}`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="font-medium">{action.name}</span>
                  {isSelected && (
                    <div className="ml-auto">
                      <div className="w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-black" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Action description */}
          <div className="mt-3 pt-2 border-t border-blue-400">
            <p className="text-xs text-blue-100">{availableActions[selectedIndex]?.description}</p>
          </div>

          {/* Controls hint */}
          <div className="mt-2 text-xs text-blue-200 text-center">↑↓ Navigate • A Select • S Cancel</div>
        </CardContent>
      </Card>
    </div>
  )
}

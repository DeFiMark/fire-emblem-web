"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"

interface Item {
  id: string
  name: string
  type: string
  might?: number
  hit?: number
  crit?: number
  range?: string
  uses: number
  maxUses: number
  equipped?: boolean
}

interface Unit {
  id: string
  name: string
  class: string
  image: string
  inventory: Item[]
}

interface TradeInterfaceProps {
  unit1: Unit
  unit2: Unit
  onTrade: (unit1Items: Item[], unit2Items: Item[]) => void
  onCancel: () => void
}

export default function TradeInterface({ unit1, unit2, onTrade, onCancel }: TradeInterfaceProps) {
  const [selectedSide, setSelectedSide] = useState<"left" | "right">("left")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [unit1Items, setUnit1Items] = useState<Item[]>([...unit1.inventory])
  const [unit2Items, setUnit2Items] = useState<Item[]>([...unit2.inventory])

  const currentItems = selectedSide === "left" ? unit1Items : unit2Items
  const maxIndex = Math.max(currentItems.length - 1, 0)

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedIndex((prev) => Math.max(0, prev - 1))
          break
        case "arrowdown":
          setSelectedIndex((prev) => Math.min(maxIndex, prev + 1))
          break
        case "arrowleft":
          setSelectedSide("left")
          setSelectedIndex(0)
          break
        case "arrowright":
          setSelectedSide("right")
          setSelectedIndex(0)
          break
        case "a":
          handleItemSelect()
          break
        case "s":
        case "escape":
          onCancel()
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [selectedSide, selectedIndex, maxIndex, unit1Items, unit2Items])

  const handleItemSelect = () => {
    if (selectedSide === "left" && unit1Items.length > 0) {
      // Move item from unit1 to unit2
      const item = unit1Items[selectedIndex]
      if (item && unit2Items.length < 5) {
        // Check if item is equipped
        if (item.equipped) {
          // Unequip the item
          item.equipped = false
        }

        const newUnit1Items = unit1Items.filter((_, index) => index !== selectedIndex)
        const newUnit2Items = [...unit2Items, item]

        setUnit1Items(newUnit1Items)
        setUnit2Items(newUnit2Items)
        setSelectedIndex(Math.min(selectedIndex, newUnit1Items.length - 1))
      }
    } else if (selectedSide === "right" && unit2Items.length > 0) {
      // Move item from unit2 to unit1
      const item = unit2Items[selectedIndex]
      if (item && unit1Items.length < 5) {
        // Check if item is equipped
        if (item.equipped) {
          // Unequip the item
          item.equipped = false
        }

        const newUnit2Items = unit2Items.filter((_, index) => index !== selectedIndex)
        const newUnit1Items = [...unit1Items, item]

        setUnit1Items(newUnit1Items)
        setUnit2Items(newUnit2Items)
        setSelectedIndex(Math.min(selectedIndex, newUnit2Items.length - 1))
      }
    }
  }

  const handleConfirmTrade = () => {
    onTrade(unit1Items, unit2Items)
  }

  const getItemIcon = (type: string) => {
    switch (type) {
      case "sword":
        return "⚔️"
      case "lance":
        return "🔱"
      case "axe":
        return "🪓"
      case "bow":
        return "🏹"
      case "magic":
        return "✨"
      case "staff":
        return "🔮"
      case "item":
        return "🧪"
      default:
        return "📦"
    }
  }

  const renderInventory = (items: Item[], isLeft: boolean, unitName: string) => {
    const isSelected = (isLeft && selectedSide === "left") || (!isLeft && selectedSide === "right")

    return (
      <div className="flex-1">
        {/* Character portrait area */}
        <div className="bg-gradient-to-b from-slate-600 to-slate-700 border-2 border-yellow-400 p-4 mb-2">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-2 bg-slate-500 rounded border-2 border-gray-400 flex items-center justify-center">
              <img src={isLeft ? unit1.image : unit2.image} alt={unitName} className="w-20 h-20 object-contain" />
            </div>
            <h3 className="text-lg font-bold text-white">{unitName}</h3>
          </div>
        </div>

        {/* Inventory panel */}
        <Card
          className={`bg-gradient-to-b from-blue-600 to-blue-700 border-2 ${
            isSelected ? "border-yellow-400" : "border-gray-400"
          }`}
        >
          <CardContent className="p-4">
            <div className="space-y-1 min-h-[200px]">
              {items.map((item, index) => {
                const isItemSelected = isSelected && index === selectedIndex

                return (
                  <div
                    key={`${item.id}-${index}`}
                    className={`flex items-center justify-between p-2 rounded transition-colors ${
                      isItemSelected ? "bg-yellow-400 text-black" : "text-white"
                    } ${item.equipped ? "border border-yellow-300" : ""}`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-sm">{getItemIcon(item.type)}</span>
                      <span className="font-medium text-sm">{item.name}</span>
                      {item.equipped && <span className="text-xs bg-yellow-600 text-black px-1 rounded">E</span>}
                    </div>
                    <span className="text-sm font-bold">{item.uses}</span>
                  </div>
                )
              })}

              {/* Empty slots */}
              {Array.from({ length: Math.max(0, 5 - items.length) }).map((_, index) => (
                <div key={`empty-${index}`} className="p-2 text-gray-400 text-sm">
                  —
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center">
      <div className="bg-slate-800 border-4 border-yellow-400 rounded-lg p-6 max-w-4xl w-full mx-4">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-yellow-400">Trade Items</h2>
          <p className="text-sm text-gray-300">Select items to trade between units</p>
        </div>

        <div className="flex gap-6">
          {renderInventory(unit1Items, true, unit1.name)}
          {renderInventory(unit2Items, false, unit2.name)}
        </div>

        <div className="mt-6 flex justify-center space-x-4">
          <div className="text-center">
            <div className="text-xs text-gray-300 space-y-1">
              <div>← → Switch sides</div>
              <div>↑ ↓ Select item</div>
              <div>A: Move item</div>
              <div>S: Cancel</div>
            </div>
          </div>
        </div>

        {/* Trade confirmation */}
        <div className="mt-4 text-center">
          <button
            onClick={handleConfirmTrade}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-bold mr-4"
          >
            Confirm Trade
          </button>
          <button onClick={onCancel} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-bold">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

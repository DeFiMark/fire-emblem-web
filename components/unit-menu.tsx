"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, Sword, Package, Shield, User } from "lucide-react"

interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
  level: number
  exp: number
  stats: {
    hp: number
    maxHp: number
    str: number
    mag: number
    skill: number
    spd: number
    luck: number
    def: number
    res: number
    con: number
    aid: number
    move: number
  }
  growthRates: {
    hp: number
    str: number
    mag: number
    skill: number
    spd: number
    luck: number
    def: number
    res: number
  }
  inventory: Array<{
    id: string
    name: string
    type: string
    might: number
    hit: number
    crit: number
    range: string
    uses: number
    maxUses: number
    equipped?: boolean
  }>
  weaponLevels: Array<{
    type: string
    rank: string
    exp: number
  }>
  supports: Array<{
    characterId: string
    characterName: string
    level: string
  }>
  condition: string
  leadership: number
}

interface UnitMenuProps {
  unit: Unit
  isSelected: boolean
}

// Maximum possible stats for progress bars
const MAX_STATS = {
  hp: 80,
  str: 30,
  mag: 30,
  skill: 30,
  spd: 30,
  luck: 30,
  def: 30,
  res: 30,
}

interface StatBarProps {
  label: string
  current: number
  max: number
  color: string
}

function StatBar({ label, current, max, color }: StatBarProps) {
  const percentage = Math.min((current / max) * 100, 100)

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className={color}>{label}:</span>
        <span className="text-gray-300">
          {current}/{max}
        </span>
      </div>
      <div className="relative h-4 bg-gray-700 rounded-sm overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${color.replace("text-", "bg-").replace("-400", "-500")}`}
          style={{ width: `${percentage}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-semibold text-white drop-shadow-sm">{current}</span>
        </div>
      </div>
    </div>
  )
}

export default function UnitMenu({ unit, isSelected }: UnitMenuProps) {
  const [currentTab, setCurrentTab] = useState(0)

  const tabs = [
    { name: "Stats", icon: Shield },
    { name: "Items", icon: Package },
    { name: "Weapons", icon: Sword },
    { name: "Personal", icon: User },
  ]

  const getWeaponIcon = (type: string) => {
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
      default:
        return "⚔️"
    }
  }

  const getRankColor = (rank: string) => {
    switch (rank) {
      case "S":
        return "text-yellow-400"
      case "A":
        return "text-green-400"
      case "B":
        return "text-blue-400"
      case "C":
        return "text-purple-400"
      case "D":
        return "text-gray-400"
      case "E":
        return "text-red-400"
      default:
        return "text-gray-400"
    }
  }

  const renderStatsTab = () => (
    <div className="space-y-3">
      <div className="space-y-3">
        <StatBar label="HP" current={unit.stats.hp} max={unit.stats.maxHp} color="text-red-400" />
        <StatBar label="Str" current={unit.stats.str} max={MAX_STATS.str} color="text-orange-400" />
        <StatBar label="Mag" current={unit.stats.mag} max={MAX_STATS.mag} color="text-blue-400" />
        <StatBar label="Skill" current={unit.stats.skill} max={MAX_STATS.skill} color="text-green-400" />
        <StatBar label="Spd" current={unit.stats.spd} max={MAX_STATS.spd} color="text-yellow-400" />
        <StatBar label="Luck" current={unit.stats.luck} max={MAX_STATS.luck} color="text-pink-400" />
        <StatBar label="Def" current={unit.stats.def} max={MAX_STATS.def} color="text-gray-400" />
        <StatBar label="Res" current={unit.stats.res} max={MAX_STATS.res} color="text-purple-400" />
      </div>

      <div className="border-t border-gray-600 pt-3 space-y-2 text-sm">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-xs text-gray-400">Con</div>
            <div className="text-white font-semibold">{unit.stats.con}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-400">Aid</div>
            <div className="text-white font-semibold">{unit.stats.aid}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-400">Move</div>
            <div className="text-white font-semibold">{unit.stats.move}</div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderItemsTab = () => (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-center border-b border-gray-600 pb-2 text-yellow-400">Equipment</div>
      {unit.inventory.length > 0 ? (
        <div className="space-y-2">
          {unit.inventory.map((item, index) => (
            <div
              key={item.id}
              className={`flex items-center justify-between p-2 rounded ${
                item.equipped ? "bg-yellow-900/30 border border-yellow-600" : "bg-gray-800/50"
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="text-lg">{getWeaponIcon(item.type)}</span>
                <span className="text-sm">{item.name}</span>
                {item.equipped && (
                  <Badge variant="secondary" className="text-xs bg-yellow-600 text-black">
                    E
                  </Badge>
                )}
              </div>
              <div className="text-xs text-gray-400">
                {item.uses}/{item.maxUses}
              </div>
            </div>
          ))}
          {unit.inventory.find((item) => item.equipped) && (
            <div className="mt-4 p-3 bg-blue-900/20 rounded border border-blue-600">
              <div className="text-xs text-center text-blue-300 mb-2 font-semibold">Combat Stats</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-orange-400">Atk:</span>
                  <span>{unit.stats.str + (unit.inventory.find((i) => i.equipped)?.might || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-400">Hit:</span>
                  <span>{unit.stats.skill * 2 + (unit.inventory.find((i) => i.equipped)?.hit || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-400">Crit:</span>
                  <span>{Math.floor(unit.stats.skill / 2) + (unit.inventory.find((i) => i.equipped)?.crit || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-400">Avoid:</span>
                  <span>{unit.stats.spd * 2 + unit.stats.luck}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center text-gray-500 text-sm py-8">No items</div>
      )}
    </div>
  )

  const renderWeaponsTab = () => (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-center border-b border-gray-600 pb-2 text-yellow-400">
        Weapon Levels
      </div>
      {unit.weaponLevels.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {unit.weaponLevels.map((weapon) => (
            <div key={weapon.type} className="flex items-center justify-between p-2 bg-gray-800/50 rounded">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{getWeaponIcon(weapon.type)}</span>
                <span className="text-sm capitalize">{weapon.type}</span>
              </div>
              <span className={`font-bold text-lg ${getRankColor(weapon.rank)}`}>{weapon.rank}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 text-sm py-4">No weapon training</div>
      )}

      {unit.supports.length > 0 && (
        <div className="border-t border-gray-600 pt-4">
          <div className="text-sm font-semibold text-center mb-3 text-yellow-400">Support Levels</div>
          <div className="space-y-2">
            {unit.supports.map((support) => (
              <div key={support.characterId} className="flex items-center justify-between p-2 bg-gray-800/50 rounded">
                <span className="text-sm">{support.characterName}</span>
                <Badge
                  variant="outline"
                  className={`${
                    support.level === "A"
                      ? "border-green-400 text-green-400 bg-green-900/20"
                      : support.level === "B"
                        ? "border-blue-400 text-blue-400 bg-blue-900/20"
                        : "border-purple-400 text-purple-400 bg-purple-900/20"
                  }`}
                >
                  {support.level}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  const renderPersonalTab = () => (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-center border-b border-gray-600 pb-2 text-yellow-400">
        Growth Rates
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-red-400">HP:</span>
            <span>{unit.growthRates.hp}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-orange-400">Str:</span>
            <span>{unit.growthRates.str}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-blue-400">Mag:</span>
            <span>{unit.growthRates.mag}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-green-400">Skill:</span>
            <span>{unit.growthRates.skill}%</span>
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-yellow-400">Spd:</span>
            <span>{unit.growthRates.spd}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-pink-400">Luck:</span>
            <span>{unit.growthRates.luck}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Def:</span>
            <span>{unit.growthRates.def}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-purple-400">Res:</span>
            <span>{unit.growthRates.res}%</span>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-600 pt-3 space-y-2 text-xs">
        <div className="flex justify-between">
          <span>Condition:</span>
          <span className={unit.condition === "Normal" ? "text-green-400" : "text-red-400"}>{unit.condition}</span>
        </div>
        {unit.leadership > 0 && (
          <div className="flex justify-between items-center">
            <span>Leadership:</span>
            <div className="flex items-center space-x-1">
              <span>{unit.leadership}</span>
              <Star className="w-3 h-3 text-yellow-400 fill-current" />
            </div>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <Card className="w-80 bg-gradient-to-b from-blue-900 to-blue-800 border-yellow-600">
      <CardHeader className="pb-2">
        {/* Tab Buttons - Icons Only */}
        <div className="flex justify-center space-x-1">
          {tabs.map((tab, index) => {
            const IconComponent = tab.icon
            return (
              <Button
                key={tab.name}
                variant={currentTab === index ? "default" : "ghost"}
                size="sm"
                onClick={() => setCurrentTab(index)}
                className={`p-2 ${
                  currentTab === index
                    ? "bg-yellow-600 text-black hover:bg-yellow-500"
                    : "text-yellow-400 hover:text-yellow-300 hover:bg-blue-800"
                }`}
              >
                <IconComponent className="w-4 h-4" />
              </Button>
            )
          })}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Character Portrait & Basic Info */}
        <div className="flex space-x-4">
          <div className="relative">
            <img
              src={unit.image || "/placeholder.svg"}
              alt={unit.name}
              className="w-20 h-20 object-contain border-2 border-yellow-600 rounded bg-blue-800/50"
            />
            {isSelected && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                <Star className="w-2 h-2 text-blue-900 fill-current" />
              </div>
            )}
          </div>
          <div className="flex-1 text-white">
            <h3 className="font-bold text-lg text-yellow-400">{unit.name}</h3>
            <p className="text-sm text-gray-300">{unit.class}</p>
            <div className="text-xs space-y-1 mt-2">
              <div>
                <span className="text-yellow-400">LV</span> {unit.level}
                <span className="text-yellow-400 ml-2">E</span>
                {unit.exp}
              </div>
              <div>
                <span className="text-red-400">HP</span> {unit.stats.hp}/{unit.stats.maxHp}
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="text-white min-h-[280px]">
          {currentTab === 0 && renderStatsTab()}
          {currentTab === 1 && renderItemsTab()}
          {currentTab === 2 && renderWeaponsTab()}
          {currentTab === 3 && renderPersonalTab()}
        </div>

        {/* Team indicator */}
        <div className="text-center">
          <Badge
            variant="outline"
            className={`${
              unit.team === "player"
                ? "border-blue-400 text-blue-400 bg-blue-900/20"
                : "border-red-400 text-red-400 bg-red-900/20"
            }`}
          >
            {unit.team === "player" ? "Player" : "Enemy"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

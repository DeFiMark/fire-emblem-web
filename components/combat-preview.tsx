"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
  stats: {
    hp: number
    maxHp: number
    str: number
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
    equipped?: boolean
  }>
}

interface CombatPreviewProps {
  attacker: Unit
  defender: Unit
  onConfirm: () => void
  onCancel: () => void
}

export default function CombatPreview({ attacker, defender, onConfirm, onCancel }: CombatPreviewProps) {
  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "a":
          onConfirm()
          break
        case "s":
        case "escape":
          onCancel()
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [onConfirm, onCancel])

  // Calculate combat stats
  const calculateCombatStats = (unit: Unit, isAttacker: boolean) => {
    const weapon = unit.inventory.find((w) => w.equipped)
    if (!weapon) return { attack: 0, hit: 0, crit: 0, avoid: 0 }

    const attack = unit.stats.str + weapon.might
    const hit = unit.stats.skill * 2 + weapon.hit
    const crit = Math.floor(unit.stats.skill / 2) + weapon.crit
    const avoid = unit.stats.spd * 2 + unit.stats.luck

    return { attack, hit, crit, avoid, weapon }
  }

  const attackerStats = calculateCombatStats(attacker, true)
  const defenderStats = calculateCombatStats(defender, false)

  // Calculate actual hit rates and damage
  const attackerHitRate = Math.max(0, Math.min(100, attackerStats.hit - defenderStats.avoid))
  const defenderHitRate = Math.max(0, Math.min(100, defenderStats.hit - attackerStats.avoid))

  const attackerDamage = Math.max(0, attackerStats.attack - defender.stats.def)
  const defenderDamage = Math.max(0, defenderStats.attack - attacker.stats.def)

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
      <Card className="bg-gradient-to-b from-slate-700 to-slate-800 border-2 border-yellow-400 shadow-2xl max-w-2xl w-full mx-4">
        <CardHeader className="pb-2">
          <div className="text-center">
            <h3 className="text-xl font-bold text-yellow-400">Combat Forecast</h3>
            <p className="text-sm text-gray-300">Preview the upcoming battle</p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-6">
            {/* Attacker */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <img
                  src={attacker.image || "/placeholder.svg"}
                  alt={attacker.name}
                  className="w-16 h-16 object-contain border-2 border-blue-400 rounded bg-blue-900/50"
                />
                <div>
                  <h4 className="font-bold text-blue-400">{attacker.name}</h4>
                  <p className="text-sm text-gray-300">{attacker.class}</p>
                  <Badge variant="outline" className="border-blue-400 text-blue-400 bg-blue-900/20">
                    Player
                  </Badge>
                </div>
              </div>

              {attackerStats.weapon && (
                <div className="bg-blue-900/30 p-3 rounded border border-blue-600">
                  <div className="text-sm font-semibold text-blue-300 mb-2">{attackerStats.weapon.name}</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-orange-400">Damage:</span>
                      <span className="text-white font-bold">{attackerDamage}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-400">Hit:</span>
                      <span className="text-white font-bold">{attackerHitRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-400">Crit:</span>
                      <span className="text-white font-bold">{attackerStats.crit}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-yellow-400">Avoid:</span>
                      <span className="text-white font-bold">{attackerStats.avoid}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* HP Display */}
              <div className="text-center">
                <div className="text-sm text-gray-400">HP</div>
                <div className="text-2xl font-bold text-blue-400">
                  {attacker.stats.hp}/{attacker.stats.maxHp}
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                  <div
                    className="bg-blue-400 h-2 rounded-full transition-all"
                    style={{ width: `${(attacker.stats.hp / attacker.stats.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* VS Divider */}
            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400 mb-2">VS</div>
                <div className="text-xs text-gray-400">{defenderStats.weapon ? "Can Counter" : "No Counter"}</div>
              </div>
            </div>

            {/* Defender */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <img
                  src={defender.image || "/placeholder.svg"}
                  alt={defender.name}
                  className="w-16 h-16 object-contain border-2 border-red-400 rounded bg-red-900/50"
                />
                <div>
                  <h4 className="font-bold text-red-400">{defender.name}</h4>
                  <p className="text-sm text-gray-300">{defender.class}</p>
                  <Badge variant="outline" className="border-red-400 text-red-400 bg-red-900/20">
                    Enemy
                  </Badge>
                </div>
              </div>

              {defenderStats.weapon && (
                <div className="bg-red-900/30 p-3 rounded border border-red-600">
                  <div className="text-sm font-semibold text-red-300 mb-2">{defenderStats.weapon.name}</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-orange-400">Damage:</span>
                      <span className="text-white font-bold">{defenderDamage}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-400">Hit:</span>
                      <span className="text-white font-bold">{defenderHitRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-400">Crit:</span>
                      <span className="text-white font-bold">{defenderStats.crit}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-yellow-400">Avoid:</span>
                      <span className="text-white font-bold">{defenderStats.avoid}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* HP Display */}
              <div className="text-center">
                <div className="text-sm text-gray-400">HP</div>
                <div className="text-2xl font-bold text-red-400">
                  {defender.stats.hp}/{defender.stats.maxHp}
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                  <div
                    className="bg-red-400 h-2 rounded-full transition-all"
                    style={{ width: `${(defender.stats.hp / defender.stats.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Battle Outcome Prediction */}
          <div className="border-t border-gray-600 pt-4">
            <div className="text-center space-y-2">
              <div className="text-sm font-semibold text-yellow-400">Battle Outcome</div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-blue-400 font-semibold">
                    {attackerHitRate > 0 ? `${attackerDamage} damage` : "Miss"}
                  </div>
                  <div className="text-xs text-gray-400">{attackerHitRate}% chance to hit</div>
                </div>
                <div className="text-center">
                  <div className="text-red-400 font-semibold">
                    {defenderStats.weapon && defenderHitRate > 0
                      ? `${defenderDamage} damage`
                      : defenderStats.weapon
                        ? "Miss"
                        : "No Counter"}
                  </div>
                  <div className="text-xs text-gray-400">
                    {defenderStats.weapon ? `${defenderHitRate}% chance to hit` : "Cannot counter"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4 pt-4 border-t border-gray-600">
            <div className="text-sm text-gray-400 text-center">
              <div className="font-semibold text-white mb-1">Confirm Attack?</div>
              <div>A: Attack • S: Cancel</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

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

  // Calculate actual hit rates
  const attackerHitRate = Math.max(0, Math.min(100, attackerStats.hit - defenderStats.avoid))
  const defenderHitRate = Math.max(0, Math.min(100, defenderStats.hit - attackerStats.avoid))

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
      <Card className="bg-gradient-to-b from-slate-700 to-slate-800 border-2 border-yellow-400 shadow-2xl max-w-2xl w-full mx-4">
        <CardHeader className="pb-2">
          <div className="text-center">
            <h3 className="text-xl font-bold text-yellow-400">Combat Preview</h3>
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
                      <span className="text-orange-400">Atk:</span>
                      <span className="text-white">{attackerStats.attack}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-400">Crit:</span>
                      <span className="text-white">{attackerStats.crit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-400">Hit:</span>
                      <span className="text-white">{attackerHitRate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-yellow-400">Avo:</span>
                      <span className="text-white">{attackerStats.avoid}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* VS Divider */}
            <div className="flex items-center justify-center">
              <div className="text-2xl font-bold text-yellow-400">VS</div>
            </div>

            {/* Defender */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <img
                  src={defender.image || "/placeholder.svg"}
                  alt={defender.name}
                  className="w-16 h-16 object-contain border-2 border-red-400 rounded bg-red-900/50 hue-rotate-180"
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
                      <span className="text-orange-400">Atk:</span>
                      <span className="text-white">{defenderStats.attack}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-400">Crit:</span>
                      <span className="text-white">{defenderStats.crit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-400">Hit:</span>
                      <span className="text-white">{defenderHitRate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-yellow-400">Avo:</span>
                      <span className="text-white">{defenderStats.avoid}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* HP Display */}
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <div className="text-sm text-gray-400">HP</div>
              <div className="text-2xl font-bold text-blue-400">
                {attacker.stats.hp}/{attacker.stats.maxHp}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-400">HP</div>
              <div className="text-2xl font-bold text-red-400">
                {defender.stats.hp}/{defender.stats.maxHp}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4 pt-4 border-t border-gray-600">
            <div className="text-sm text-gray-400 text-center">A: Confirm Attack • S: Cancel</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

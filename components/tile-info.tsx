"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mountain, Trees, GrapeIcon as Grass } from "lucide-react"
import { getTerrainData } from "@/utils/terrain-data"

interface Tile {
  id: string
  type: string
  image: string
  movementCost: number
  unit?: any
}

interface TileInfoProps {
  tile: Tile
  position: { x: number; y: number }
}

export default function TileInfo({ tile, position }: TileInfoProps) {
  const terrainData = getTerrainData(tile.type)

  const getTileIcon = (type: string) => {
    switch (type) {
      case "forest":
        return <Trees className="w-6 h-6 text-green-400" />
      case "mountain":
        return <Mountain className="w-6 h-6 text-gray-400" />
      case "mountainPeak":
        return <Mountain className="w-6 h-6 text-gray-300" />
      case "water":
        return <div className="w-6 h-6 text-blue-400">🌊</div>
      case "beach":
        return <div className="w-6 h-6 text-yellow-400">🏖️</div>
      case "wall":
        return <div className="w-6 h-6 text-gray-600">🧱</div>
      case "grass":
      default:
        return <Grass className="w-6 h-6 text-green-500" />
    }
  }

  return (
    <Card className="w-80 bg-gradient-to-b from-slate-800 to-slate-700 border-gray-600">
      <CardHeader className="pb-2">
        <div className="text-center">
          <div className="text-gray-400 font-bold text-sm border-b border-gray-600 pb-1">Terrain Info</div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Tile Visual & Basic Info */}
        <div className="flex space-x-4">
          <div className="relative">
            <div
              className="w-20 h-20 border-2 border-gray-600 rounded bg-slate-800/50 flex items-center justify-center"
              style={{
                backgroundImage: `url(${tile.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {getTileIcon(tile.type)}
            </div>
          </div>
          <div className="flex-1 text-white">
            <h3 className={`font-bold text-lg ${terrainData.color}`}>{terrainData.name}</h3>
            <p className="text-sm text-gray-300">{terrainData.description}</p>
            <div className="text-xs space-y-1 mt-2">
              <div>
                <span className="text-blue-400">Position:</span> ({position.x}, {position.y})
              </div>
              <div>
                <span className="text-orange-400">Move Cost:</span> {terrainData.movementCost}
                {terrainData.impassable && <span className="text-red-400 ml-2">(Impassable)</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Terrain Effects */}
        <div className="space-y-3">
          <div className="text-sm font-semibold text-center border-b border-gray-600 pb-2 text-gray-300">
            Terrain Effects
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-800/50 rounded">
              <span className="text-sm text-gray-300">Defense Bonus:</span>
              <Badge
                variant="outline"
                className={`${
                  terrainData.defenseBonus > 0
                    ? "border-green-400 text-green-400 bg-green-900/20"
                    : "border-gray-500 text-gray-500"
                }`}
              >
                {terrainData.defenseBonus > 0 ? `+${terrainData.defenseBonus}` : "0"}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-2 bg-gray-800/50 rounded">
              <span className="text-sm text-gray-300">Avoid Bonus:</span>
              <Badge
                variant="outline"
                className={`${
                  terrainData.avoidBonus > 0
                    ? "border-blue-400 text-blue-400 bg-blue-900/20"
                    : "border-gray-500 text-gray-500"
                }`}
              >
                {terrainData.avoidBonus > 0 ? `+${terrainData.avoidBonus}` : "0"}
              </Badge>
            </div>

            {terrainData.healingBonus > 0 && (
              <div className="flex items-center justify-between p-2 bg-gray-800/50 rounded">
                <span className="text-sm text-gray-300">Healing:</span>
                <Badge variant="outline" className="border-red-400 text-red-400 bg-red-900/20">
                  +{terrainData.healingBonus} HP/turn
                </Badge>
              </div>
            )}
          </div>

          {/* Movement Info */}
          <div className="border-t border-gray-600 pt-3">
            <div className="text-xs text-gray-400 space-y-1">
              {!terrainData.impassable ? (
                <>
                  <div>
                    • Infantry units require {terrainData.movementCost} movement point
                    {terrainData.movementCost > 1 ? "s" : ""}
                  </div>
                  {tile.type === "forest" && <div>• Provides cover from ranged attacks</div>}
                  {tile.type === "mountain" && <div>• Difficult terrain, high defensive value</div>}
                  {tile.type === "mountainPeak" && <div>• Difficult terrain, high defensive value</div>}
                  {tile.type === "grass" && <div>• Open terrain, no movement penalties</div>}
                </>
              ) : (
                <div className="text-red-400">• Impassable to ground units (flying units only)</div>
              )}
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="text-center">
          <Badge variant="outline" className="border-gray-500 text-gray-400">
            {tile.unit ? "Occupied" : "Empty"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

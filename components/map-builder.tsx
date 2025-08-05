"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Save, Upload, RotateCcw, Grid, Eye, EyeOff } from "lucide-react"

interface Unit {
  id: string
  name: string
  class: string
  image: string
  team: "player" | "enemy"
  level: number
  stats: {
    hp: number
    maxHp: number
    str: number
    skill: number
    spd: number
    def: number
    move: number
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
}

interface MapTile {
  id: string
  type: string
  image: string
  unit?: Unit
}

interface MapData {
  name: string
  width: number
  height: number
  tiles: MapTile[][]
  objective: string
  description: string
}

const TILE_TYPES = [
  { type: "grass", name: "Plains", image: "/tiles/grass.png", color: "bg-green-500" },
  { type: "forest", name: "Forest", image: "/tiles/tree.png", color: "bg-green-600" },
  { type: "mountain", name: "Mountain", image: "/tiles/mountain.png", color: "bg-gray-500" },
  { type: "mountainPeak", name: "Peak", image: "/tiles/mountain-peak.png", color: "bg-gray-400" },
  { type: "water", name: "Water", image: "/tiles/water.png", color: "bg-blue-500" },
  { type: "beach", name: "Beach", image: "/tiles/beach.png", color: "bg-yellow-500" },
  { type: "wall", name: "Wall", image: "/tiles/wall.png", color: "bg-gray-700" },
]

const SAMPLE_UNITS = [
  {
    id: "eliwood",
    name: "Eliwood",
    class: "Lord",
    image: "/characters/eliwood.png",
    team: "player" as const,
    level: 1,
    stats: { hp: 18, maxHp: 18, str: 5, skill: 5, spd: 7, def: 5, move: 3 },
    inventory: [
      {
        id: "rapier",
        name: "Rapier",
        type: "sword",
        might: 7,
        hit: 95,
        crit: 10,
        range: "1",
        uses: 40,
        maxUses: 40,
        equipped: true,
      },
    ],
  },
  {
    id: "dorcas",
    name: "Dorcas",
    class: "Fighter",
    image: "/characters/dorcas.png",
    team: "player" as const,
    level: 2,
    stats: { hp: 28, maxHp: 28, str: 8, skill: 6, spd: 5, def: 3, move: 3 },
    inventory: [
      {
        id: "iron-axe",
        name: "Iron Axe",
        type: "axe",
        might: 8,
        hit: 75,
        crit: 0,
        range: "1",
        uses: 45,
        maxUses: 45,
        equipped: true,
      },
    ],
  },
  {
    id: "enemy-archer",
    name: "Archer",
    class: "Archer",
    image: "/characters/enemy-archer.png",
    team: "enemy" as const,
    level: 1,
    stats: { hp: 20, maxHp: 20, str: 4, skill: 4, spd: 4, def: 3, move: 3 },
    inventory: [
      {
        id: "iron-bow",
        name: "Iron Bow",
        type: "bow",
        might: 6,
        hit: 85,
        crit: 0,
        range: "2",
        uses: 45,
        maxUses: 45,
        equipped: true,
      },
    ],
  },
  {
    id: "black-knight",
    name: "Black Knight",
    class: "General",
    image: "/characters/black-knight.png",
    team: "enemy" as const,
    level: 3,
    stats: { hp: 35, maxHp: 35, str: 12, skill: 8, spd: 3, def: 15, move: 2 },
    inventory: [
      {
        id: "steel-lance",
        name: "Steel Lance",
        type: "lance",
        might: 11,
        hit: 85,
        crit: 0,
        range: "1",
        uses: 30,
        maxUses: 30,
        equipped: true,
      },
    ],
  },
]

export default function MapBuilder() {
  const [mapDimensions, setMapDimensions] = useState({ width: 15, height: 10 })
  const [mapData, setMapData] = useState<MapData>({
    name: "New Chapter",
    width: 15,
    height: 10,
    tiles: [],
    objective: "Defeat All Enemies",
    description: "Eliminate all enemy forces to complete the chapter",
  })

  const [selectedTile, setSelectedTile] = useState({ x: 0, y: 0 })
  const [currentTool, setCurrentTool] = useState<"terrain" | "unit" | "erase">("terrain")
  const [selectedTerrain, setSelectedTerrain] = useState(TILE_TYPES[0])
  const [selectedUnit, setSelectedUnit] = useState(SAMPLE_UNITS[0])
  const [showGrid, setShowGrid] = useState(true)
  const [showUnits, setShowUnits] = useState(true)

  // Replace the useEffect that initializes the map with this:
  useEffect(() => {
    const resizeMap = () => {
      const newTiles: MapTile[][] = Array(mapDimensions.height)
        .fill(null)
        .map((_, y) =>
          Array(mapDimensions.width)
            .fill(null)
            .map((_, x) => {
              // Preserve existing tile if it exists
              if (mapData.tiles[y] && mapData.tiles[y][x]) {
                return mapData.tiles[y][x]
              }
              // Create new grass tile
              return {
                id: `${x}-${y}`,
                type: "grass",
                image: "/tiles/grass.png",
              }
            }),
        )

      setMapData((prev) => ({
        ...prev,
        width: mapDimensions.width,
        height: mapDimensions.height,
        tiles: newTiles,
      }))
    }

    resizeMap()
  }, [mapDimensions.width, mapDimensions.height])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "arrowup":
          setSelectedTile((prev) => ({ x: prev.x, y: Math.max(0, prev.y - 1) }))
          break
        case "arrowdown":
          setSelectedTile((prev) => ({ x: prev.x, y: Math.min(mapDimensions.height - 1, prev.y + 1) }))
          break
        case "arrowleft":
          setSelectedTile((prev) => ({ x: Math.max(0, prev.x - 1), y: prev.y }))
          break
        case "arrowright":
          setSelectedTile((prev) => ({ x: Math.min(mapDimensions.width - 1, prev.x + 1), y: prev.y }))
          break
        case "a":
          handlePlaceTile()
          break
        case "s":
          handleEraseTile()
          break
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
          const tileIndex = Number.parseInt(key) - 1
          if (tileIndex < TILE_TYPES.length) {
            setSelectedTerrain(TILE_TYPES[tileIndex])
            setCurrentTool("terrain")
          }
          break
        case "q":
          setCurrentTool("terrain")
          break
        case "w":
          setCurrentTool("unit")
          break
        case "e":
          setCurrentTool("erase")
          break
        case "g":
          setShowGrid(!showGrid)
          break
        case "u":
          setShowUnits(!showUnits)
          break
        case "+":
        case "=":
          if (event.shiftKey) {
            // Increase height
            setMapDimensions((prev) => ({ ...prev, height: Math.min(20, prev.height + 1) }))
          } else {
            // Increase width
            setMapDimensions((prev) => ({ ...prev, width: Math.min(25, prev.width + 1) }))
          }
          break
        case "-":
        case "_":
          if (event.shiftKey) {
            // Decrease height
            setMapDimensions((prev) => ({ ...prev, height: Math.max(10, prev.height - 1) }))
          } else {
            // Decrease width
            setMapDimensions((prev) => ({ ...prev, width: Math.max(10, prev.width - 1) }))
          }
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [selectedTile, mapData, currentTool, selectedTerrain, selectedUnit, showGrid, showUnits, mapDimensions])

  const handlePlaceTile = () => {
    if (!mapData.tiles[selectedTile.y]) return

    setMapData((prev) => {
      const newTiles = prev.tiles.map((row) => [...row])

      if (currentTool === "terrain") {
        newTiles[selectedTile.y][selectedTile.x] = {
          ...newTiles[selectedTile.y][selectedTile.x],
          type: selectedTerrain.type,
          image: selectedTerrain.image,
        }
      } else if (currentTool === "unit") {
        // Create a copy of the selected unit with unique ID
        const unitCopy = {
          ...selectedUnit,
          id: `${selectedUnit.id}-${selectedTile.x}-${selectedTile.y}`,
        }
        newTiles[selectedTile.y][selectedTile.x] = {
          ...newTiles[selectedTile.y][selectedTile.x],
          unit: unitCopy,
        }
      }

      return { ...prev, tiles: newTiles }
    })
  }

  const handleEraseTile = () => {
    if (!mapData.tiles[selectedTile.y]) return

    setMapData((prev) => {
      const newTiles = prev.tiles.map((row) => [...row])

      if (currentTool === "erase") {
        // Remove unit but keep terrain
        newTiles[selectedTile.y][selectedTile.x] = {
          ...newTiles[selectedTile.y][selectedTile.x],
          unit: undefined,
        }
      }

      return { ...prev, tiles: newTiles }
    })
  }

  const handleSaveMap = () => {
    const mapJson = JSON.stringify(mapData, null, 2)
    localStorage.setItem("fire-emblem-custom-map", mapJson)

    // Also trigger download
    const blob = new Blob([mapJson], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${mapData.name.replace(/\s+/g, "-").toLowerCase()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    alert("Map saved to localStorage and downloaded!")
  }

  const handleLoadMap = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const loadedMap = JSON.parse(e.target?.result as string)
        setMapData(loadedMap)
        alert("Map loaded successfully!")
      } catch (error) {
        alert("Error loading map file!")
      }
    }
    reader.readAsText(file)
  }

  const handleClearMap = () => {
    if (confirm("Are you sure you want to clear the entire map?")) {
      const tiles: MapTile[][] = Array(mapData.height)
        .fill(null)
        .map((_, y) =>
          Array(mapData.width)
            .fill(null)
            .map((_, x) => ({
              id: `${x}-${y}`,
              type: "grass",
              image: "/tiles/grass.png",
            })),
        )

      setMapData((prev) => ({ ...prev, tiles }))
    }
  }

  const renderTile = (tile: MapTile, x: number, y: number) => {
    const isSelected = selectedTile.x === x && selectedTile.y === y

    return (
      <div
        key={`${x}-${y}`}
        className={`relative w-12 h-12 cursor-pointer ${
          isSelected ? "border-2 border-yellow-400 bg-yellow-400/20" : showGrid ? "border border-gray-500" : ""
        }`}
        style={{
          backgroundImage: `url(${tile.image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
        onClick={() => setSelectedTile({ x, y })}
      >
        {showUnits && tile.unit && (
          <div className="absolute inset-0 flex items-center justify-center">
            <img
              src={tile.unit.image || "/placeholder.svg"}
              alt={tile.unit.name}
              className="w-8 h-8 object-contain filter drop-shadow-md"
            />
            {/* Team indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-1">
              <div
                className={`h-full ${tile.unit.team === "player" ? "bg-green-400" : "bg-red-400"}`}
                style={{ width: "100%" }}
              />
            </div>
          </div>
        )}

        {/* Coordinate display */}
        {isSelected && (
          <div className="absolute -top-6 left-0 text-xs text-yellow-400 font-bold bg-black/50 px-1 rounded">
            {x},{y}
          </div>
        )}
      </div>
    )
  }

  const handleDimensionChange = (newWidth: number, newHeight: number) => {
    const currentTileCount = mapData.tiles.flat().filter((tile) => tile.unit).length
    if (currentTileCount > 0 && (newWidth < mapDimensions.width || newHeight < mapDimensions.height)) {
      if (!confirm("Resizing may remove units outside the new boundaries. Continue?")) {
        return
      }
    }
    setMapDimensions({ width: newWidth, height: newHeight })
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-3xl font-bold text-yellow-400 mb-2">Fire Emblem Map Builder</h1>
          <div className="flex items-center space-x-4 flex-wrap gap-2">
            <input
              type="text"
              value={mapData.name}
              onChange={(e) => setMapData((prev) => ({ ...prev, name: e.target.value }))}
              className="bg-slate-800 border border-gray-600 rounded px-3 py-1 text-white"
              placeholder="Chapter Name"
            />

            {/* Map Dimensions Controls */}
            <div className="flex items-center space-x-2 bg-slate-800 border border-gray-600 rounded px-3 py-1">
              <span className="text-gray-400 text-sm">Size:</span>
              <input
                type="number"
                min="10"
                max="25"
                value={mapDimensions.width}
                onChange={(e) =>
                  setMapDimensions((prev) => ({
                    ...prev,
                    width: Math.max(10, Math.min(25, Number.parseInt(e.target.value) || 10)),
                  }))
                }
                className="bg-slate-700 border border-gray-500 rounded px-2 py-1 text-white w-16 text-center text-sm"
              />
              <span className="text-gray-400">×</span>
              <input
                type="number"
                min="10"
                max="20"
                value={mapDimensions.height}
                onChange={(e) =>
                  setMapDimensions((prev) => ({
                    ...prev,
                    height: Math.max(10, Math.min(20, Number.parseInt(e.target.value) || 10)),
                  }))
                }
                className="bg-slate-700 border border-gray-500 rounded px-2 py-1 text-white w-16 text-center text-sm"
              />
            </div>

            <Badge variant="outline" className="text-blue-400 border-blue-400">
              {mapDimensions.width} × {mapDimensions.height} = {mapDimensions.width * mapDimensions.height} tiles
            </Badge>
          </div>
        </div>

        <div className="flex gap-4">
          {/* Map Canvas */}
          <div className="flex-1">
            <Card className="bg-slate-800 border-gray-600">
              <CardContent className="p-4">
                <div
                  className="grid gap-0 w-fit mx-auto"
                  style={{ gridTemplateColumns: `repeat(${mapDimensions.width}, 1fr)` }}
                >
                  {mapData.tiles.map((row, y) => row.map((tile, x) => renderTile(tile, x, y)))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tools Panel */}
          <div className="w-80 space-y-4">
            {/* Tool Selection */}
            <Card className="bg-slate-800 border-gray-600">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-bold text-yellow-400">Tools</h3>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant={currentTool === "terrain" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentTool("terrain")}
                    className={currentTool === "terrain" ? "bg-green-600" : ""}
                  >
                    Terrain (Q)
                  </Button>
                  <Button
                    variant={currentTool === "unit" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentTool("unit")}
                    className={currentTool === "unit" ? "bg-blue-600" : ""}
                  >
                    Unit (W)
                  </Button>
                  <Button
                    variant={currentTool === "erase" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentTool("erase")}
                    className={currentTool === "erase" ? "bg-red-600" : ""}
                  >
                    Erase (E)
                  </Button>
                </div>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowGrid(!showGrid)}
                    className="flex items-center space-x-1"
                  >
                    <Grid className="w-4 h-4" />
                    <span>Grid (G)</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowUnits(!showUnits)}
                    className="flex items-center space-x-1"
                  >
                    {showUnits ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    <span>Units (U)</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Terrain Palette */}
            {currentTool === "terrain" && (
              <Card className="bg-slate-800 border-gray-600">
                <CardHeader className="pb-2">
                  <h3 className="text-lg font-bold text-yellow-400">Terrain Types</h3>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2">
                    {TILE_TYPES.map((tileType, index) => (
                      <Button
                        key={tileType.type}
                        variant={selectedTerrain.type === tileType.type ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedTerrain(tileType)}
                        className={`flex items-center space-x-2 ${
                          selectedTerrain.type === tileType.type ? tileType.color : ""
                        }`}
                      >
                        <span className="text-xs">{index + 1}</span>
                        <span className="text-xs">{tileType.name}</span>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Unit Palette */}
            {currentTool === "unit" && (
              <Card className="bg-slate-800 border-gray-600">
                <CardHeader className="pb-2">
                  <h3 className="text-lg font-bold text-yellow-400">Units</h3>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {SAMPLE_UNITS.map((unit) => (
                      <Button
                        key={unit.id}
                        variant={selectedUnit.id === unit.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedUnit(unit)}
                        className={`w-full flex items-center space-x-2 ${
                          selectedUnit.id === unit.id ? (unit.team === "player" ? "bg-green-600" : "bg-red-600") : ""
                        }`}
                      >
                        <img
                          src={unit.image || "/placeholder.svg"}
                          alt={unit.name}
                          className="w-6 h-6 object-contain"
                        />
                        <span className="text-sm">{unit.name}</span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            unit.team === "player" ? "border-green-400 text-green-400" : "border-red-400 text-red-400"
                          }`}
                        >
                          {unit.team}
                        </Badge>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card className="bg-slate-800 border-gray-600">
              <CardHeader className="pb-2">
                <h3 className="text-lg font-bold text-yellow-400">Actions</h3>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button onClick={handleSaveMap} className="w-full bg-green-600 hover:bg-green-700">
                  <Save className="w-4 h-4 mr-2" />
                  Save Map
                </Button>

                <div className="grid grid-cols-2 gap-2">
                  <label className="cursor-pointer">
                    <Button variant="outline" size="sm" className="w-full bg-transparent" asChild>
                      <span>
                        <Upload className="w-4 h-4 mr-1" />
                        Load
                      </span>
                    </Button>
                    <input type="file" accept=".json" onChange={handleLoadMap} className="hidden" />
                  </label>

                  <Button variant="outline" size="sm" onClick={handleClearMap}>
                    <RotateCcw className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Controls Help */}
            <Card className="bg-slate-800 border-gray-600">
              <CardHeader className="pb-2">
                <h3 className="text-sm font-bold text-gray-400">Controls</h3>
              </CardHeader>
              <CardContent className="text-xs text-gray-400 space-y-1">
                <div>Arrow Keys: Move cursor</div>
                <div>A: Place selected item</div>
                <div>S: Erase unit</div>
                <div>1-7: Select terrain type</div>
                <div>Q/W/E: Switch tools</div>
                <div>G: Toggle grid</div>
                <div>U: Toggle units</div>
                <div>+/-: Resize width</div>
                <div>Shift +/-: Resize height</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Status Bar */}
        <div className="mt-4 text-xs text-gray-400 flex justify-between">
          <span>
            Cursor: ({selectedTile.x}, {selectedTile.y}) | Tool: {currentTool} | Selected:{" "}
            {currentTool === "terrain" ? selectedTerrain.name : currentTool === "unit" ? selectedUnit.name : "Eraser"}
          </span>
          <span>
            Units: {mapData.tiles.flat().filter((tile) => tile.unit).length} | Players:{" "}
            {mapData.tiles.flat().filter((tile) => tile.unit?.team === "player").length} | Enemies:{" "}
            {mapData.tiles.flat().filter((tile) => tile.unit?.team === "enemy").length}
          </span>
        </div>
      </div>
    </div>
  )
}

// Realistic terrain generation for Fire Emblem game

export interface TerrainTile {
  type: string
  image: string
}

export function generateRealisticTerrain(width: number, height: number): TerrainTile[][] {
  // Initialize with grass
  const terrain: TerrainTile[][] = Array(height)
    .fill(null)
    .map(() =>
      Array(width)
        .fill(null)
        .map(() => ({
          type: "grass",
          image: "/tiles/grass.png",
        })),
    )

  // Generate water bodies first (lakes, rivers, coastlines)
  generateWaterBodies(terrain, width, height)

  // Generate mountains and mountain peaks
  generateMountains(terrain, width, height)

  // Generate forests
  generateForests(terrain, width, height)

  // Generate walls (fortifications)
  generateWalls(terrain, width, height)

  return terrain
}

function generateWaterBodies(terrain: TerrainTile[][], width: number, height: number) {
  // Generate 1-2 water bodies per map
  const numWaterBodies = Math.random() < 0.7 ? 1 : 2

  for (let i = 0; i < numWaterBodies; i++) {
    if (Math.random() < 0.6) {
      // Generate a lake
      generateLake(terrain, width, height)
    } else {
      // Generate a river or coastline
      generateRiver(terrain, width, height)
    }
  }
}

function generateLake(terrain: TerrainTile[][], width: number, height: number) {
  // Pick a random center point
  const centerX = Math.floor(Math.random() * (width - 4)) + 2
  const centerY = Math.floor(Math.random() * (height - 4)) + 2
  const radius = Math.floor(Math.random() * 2) + 2 // 2-3 tile radius

  // Create irregular lake shape
  for (let y = Math.max(0, centerY - radius); y <= Math.min(height - 1, centerY + radius); y++) {
    for (let x = Math.max(0, centerX - radius); x <= Math.min(width - 1, centerX + radius); x++) {
      const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
      const randomFactor = Math.random() * 0.8 + 0.2 // 0.2 to 1.0

      if (distance <= radius * randomFactor) {
        terrain[y][x] = {
          type: "water",
          image: "/tiles/water.png",
        }
      }
    }
  }

  // Add beach transitions around water
  addBeachTransitions(terrain, width, height)
}

function generateRiver(terrain: TerrainTile[][], width: number, height: number) {
  // Generate either horizontal or vertical river
  if (Math.random() < 0.5) {
    // Horizontal river
    const riverY = Math.floor(Math.random() * (height - 2)) + 1
    const riverWidth = Math.random() < 0.7 ? 1 : 2

    for (let x = 0; x < width; x++) {
      for (let w = 0; w < riverWidth; w++) {
        if (riverY + w < height) {
          terrain[riverY + w][x] = {
            type: "water",
            image: "/tiles/water.png",
          }
        }
      }
    }
  } else {
    // Vertical river
    const riverX = Math.floor(Math.random() * (width - 2)) + 1
    const riverWidth = Math.random() < 0.7 ? 1 : 2

    for (let y = 0; y < height; y++) {
      for (let w = 0; w < riverWidth; w++) {
        if (riverX + w < width) {
          terrain[y][riverX + w] = {
            type: "water",
            image: "/tiles/water.png",
          }
        }
      }
    }
  }

  // Add beach transitions
  addBeachTransitions(terrain, width, height)
}

function addBeachTransitions(terrain: TerrainTile[][], width: number, height: number) {
  const beachPositions: { x: number; y: number }[] = []

  // Find all water-to-land transitions
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (terrain[y][x].type === "water") {
        // Check adjacent tiles for land
        const directions = [
          { dx: 0, dy: -1 },
          { dx: 0, dy: 1 },
          { dx: -1, dy: 0 },
          { dx: 1, dy: 0 },
        ]

        for (const dir of directions) {
          const newX = x + dir.dx
          const newY = y + dir.dy

          if (newX >= 0 && newX < width && newY >= 0 && newY < height && terrain[newY][newX].type === "grass") {
            beachPositions.push({ x: newX, y: newY })
          }
        }
      }
    }
  }

  // Convert some grass tiles adjacent to water into beach
  for (const pos of beachPositions) {
    if (Math.random() < 0.8) {
      // 80% chance to create beach
      terrain[pos.y][pos.x] = {
        type: "beach",
        image: "/tiles/beach.png",
      }
    }
  }
}

function generateMountains(terrain: TerrainTile[][], width: number, height: number) {
  // Generate 1-3 mountain clusters
  const numClusters = Math.floor(Math.random() * 3) + 1

  for (let i = 0; i < numClusters; i++) {
    const centerX = Math.floor(Math.random() * width)
    const centerY = Math.floor(Math.random() * height)
    const clusterSize = Math.floor(Math.random() * 3) + 2

    for (let j = 0; j < clusterSize; j++) {
      const offsetX = Math.floor(Math.random() * 5) - 2 // -2 to 2
      const offsetY = Math.floor(Math.random() * 5) - 2
      const x = Math.max(0, Math.min(width - 1, centerX + offsetX))
      const y = Math.max(0, Math.min(height - 1, centerY + offsetY))

      // Don't place mountains on water or beach
      if (terrain[y][x].type === "grass") {
        const mountainType = Math.random() < 0.8 ? "mountain" : "mountainPeak"
        terrain[y][x] = {
          type: mountainType,
          image: mountainType === "mountain" ? "/tiles/mountain.png" : "/tiles/mountain-peak.png",
        }
      }
    }
  }
}

function generateForests(terrain: TerrainTile[][], width: number, height: number) {
  // Generate 2-4 forest patches
  const numPatches = Math.floor(Math.random() * 3) + 2

  for (let i = 0; i < numPatches; i++) {
    const centerX = Math.floor(Math.random() * width)
    const centerY = Math.floor(Math.random() * height)
    const patchSize = Math.floor(Math.random() * 4) + 3

    for (let j = 0; j < patchSize; j++) {
      const offsetX = Math.floor(Math.random() * 4) - 2
      const offsetY = Math.floor(Math.random() * 4) - 2
      const x = Math.max(0, Math.min(width - 1, centerX + offsetX))
      const y = Math.max(0, Math.min(height - 1, centerY + offsetY))

      // Only place forests on grass
      if (terrain[y][x].type === "grass") {
        terrain[y][x] = {
          type: "forest",
          image: "/tiles/tree.png",
        }
      }
    }
  }
}

function generateWalls(terrain: TerrainTile[][], width: number, height: number) {
  // Occasionally generate wall structures (10% chance)
  if (Math.random() < 0.1) {
    const wallLength = Math.floor(Math.random() * 4) + 3
    const isHorizontal = Math.random() < 0.5

    if (isHorizontal) {
      const startX = Math.floor(Math.random() * (width - wallLength))
      const y = Math.floor(Math.random() * height)

      for (let i = 0; i < wallLength; i++) {
        const x = startX + i
        if (terrain[y][x].type === "grass") {
          terrain[y][x] = {
            type: "wall",
            image: "/tiles/wall.png",
          }
        }
      }
    } else {
      const startY = Math.floor(Math.random() * (height - wallLength))
      const x = Math.floor(Math.random() * width)

      for (let i = 0; i < wallLength; i++) {
        const y = startY + i
        if (terrain[y][x].type === "grass") {
          terrain[y][x] = {
            type: "wall",
            image: "/tiles/wall.png",
          }
        }
      }
    }
  }
}

// Dialog Manager for handling dialog scenes and state

import type { DialogScene } from "./dialog-types"

export class DialogManager {
  private scenes: Map<string, DialogScene> = new Map()
  private currentScene: DialogScene | null = null
  private onSceneComplete: (() => void) | null = null

  // Register a dialog scene
  registerScene(scene: DialogScene): void {
    this.scenes.set(scene.id, scene)
  }

  // Start a dialog scene
  startScene(sceneId: string, onComplete?: () => void): DialogScene | null {
    const scene = this.scenes.get(sceneId)
    if (!scene) {
      console.error(`Dialog scene '${sceneId}' not found`)
      return null
    }

    this.currentScene = scene
    this.onSceneComplete = onComplete || scene.onComplete || null
    return scene
  }

  // Complete the current scene
  completeScene(): void {
    if (this.onSceneComplete) {
      this.onSceneComplete()
    }
    this.currentScene = null
    this.onSceneComplete = null
  }

  // Get current scene
  getCurrentScene(): DialogScene | null {
    return this.currentScene
  }

  // Check if a scene is active
  isSceneActive(): boolean {
    return this.currentScene !== null
  }

  // Clear all scenes
  clear(): void {
    this.scenes.clear()
    this.currentScene = null
    this.onSceneComplete = null
  }
}

// Global dialog manager instance
export const dialogManager = new DialogManager()

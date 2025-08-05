// Dialog system types for Fire Emblem game

export interface DialogCharacter {
  id: string
  name: string
  image: string
  position?: "left" | "right" | "center"
}

export interface DialogLine {
  characterId: string
  text: string
  emotion?: "normal" | "happy" | "angry" | "sad" | "surprised" | "determined"
  speed?: "slow" | "normal" | "fast"
  autoAdvance?: boolean
  delay?: number // milliseconds before auto-advance
}

export interface DialogScene {
  id: string
  type: "cutscene" | "mid-map" | "battle-quote"
  title?: string
  backgroundImage?: string
  characters: DialogCharacter[]
  lines: DialogLine[]
  music?: string
  onComplete?: () => void
  skippable?: boolean
}

export interface DialogState {
  currentScene: DialogScene | null
  currentLineIndex: number
  currentCharIndex: number
  isTyping: boolean
  isComplete: boolean
  canAdvance: boolean
  showSkipPrompt: boolean
}

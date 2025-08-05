// Sample dialog scenes for testing and reference

import type { DialogScene } from "./dialog-types"

export const SAMPLE_CUTSCENE: DialogScene = {
  id: "chapter-1-intro",
  type: "cutscene",
  title: "Chapter 1: The Journey Begins",
  backgroundImage: "/backgrounds/castle-courtyard.png",
  characters: [
    {
      id: "eliwood",
      name: "Eliwood",
      image: "/characters/eliwood.png",
      position: "left",
    },
    {
      id: "marcus",
      name: "Marcus",
      image: "/characters/dorcas.png", // Using Dorcas as placeholder
      position: "right",
    },
  ],
  lines: [
    {
      characterId: "marcus",
      text: "Lord Eliwood, the enemy forces have been spotted approaching from the east.",
      emotion: "normal",
    },
    {
      characterId: "eliwood",
      text: "I see... Marcus, we must protect the villagers at all costs.",
      emotion: "determined",
    },
    {
      characterId: "marcus",
      text: "Of course, my lord. I shall rally the troops immediately.",
      emotion: "normal",
    },
    {
      characterId: "eliwood",
      text: "This is our first real battle. We cannot afford to lose anyone.",
      emotion: "determined",
    },
  ],
  skippable: true,
}

export const SAMPLE_MID_MAP_DIALOG: DialogScene = {
  id: "tutorial-hint",
  type: "mid-map",
  characters: [
    {
      id: "narrator",
      name: "Tactician",
      image: "/characters/eliwood.png", // Placeholder
    },
  ],
  lines: [
    {
      characterId: "narrator",
      text: "Remember, you can view enemy attack ranges by selecting them with the A button.",
      emotion: "normal",
    },
    {
      characterId: "narrator",
      text: "Use this information to position your units safely and plan your attacks.",
      emotion: "normal",
    },
  ],
  skippable: true,
}

export const SAMPLE_BATTLE_QUOTE: DialogScene = {
  id: "eliwood-vs-black-knight",
  type: "battle-quote",
  characters: [
    {
      id: "eliwood",
      name: "Eliwood",
      image: "/characters/eliwood.png",
      position: "left",
    },
    {
      id: "black-knight",
      name: "Black Knight",
      image: "/characters/black-knight.png",
      position: "right",
    },
  ],
  lines: [
    {
      characterId: "black-knight",
      text: "So, you dare to challenge me, young lord?",
      emotion: "angry",
      speed: "slow",
    },
    {
      characterId: "eliwood",
      text: "I won't let you harm innocent people!",
      emotion: "determined",
    },
    {
      characterId: "black-knight",
      text: "Hah! Your noble ideals will be your downfall!",
      emotion: "angry",
    },
    {
      characterId: "eliwood",
      text: "We'll see about that!",
      emotion: "determined",
    },
  ],
  skippable: false,
}

// Boss battle quotes based on unit matchups
export const BATTLE_QUOTES: Record<string, DialogScene> = {
  "eliwood-vs-black-knight": SAMPLE_BATTLE_QUOTE,
  // Add more battle quotes here
}

// Tutorial and hint dialogs
export const TUTORIAL_DIALOGS: Record<string, DialogScene> = {
  "movement-tutorial": SAMPLE_MID_MAP_DIALOG,
  // Add more tutorial dialogs here
}

// Story cutscenes
export const STORY_CUTSCENES: Record<string, DialogScene> = {
  "chapter-1-intro": SAMPLE_CUTSCENE,
  // Add more cutscenes here
}

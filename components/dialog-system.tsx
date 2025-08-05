"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import type { DialogScene } from "@/lib/dialog-types"

interface DialogSystemProps {
  scene: DialogScene
  onComplete: () => void
  onSkip?: () => void
}

export default function DialogSystem({ scene, onComplete, onSkip }: DialogSystemProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(0)
  const [currentCharIndex, setCurrentCharIndex] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [showSkipPrompt, setShowSkipPrompt] = useState(false)
  const [displayedText, setDisplayedText] = useState("")

  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const autoAdvanceTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const currentLine = scene.lines[currentLineIndex]
  const currentCharacter = scene.characters.find((c) => c.id === currentLine?.characterId)
  const isLastLine = currentLineIndex >= scene.lines.length - 1

  // Text typing effect
  useEffect(() => {
    if (!currentLine) return

    setIsTyping(true)
    setDisplayedText("")
    setCurrentCharIndex(0)

    const speed = currentLine.speed === "slow" ? 80 : currentLine.speed === "fast" ? 30 : 50

    typingIntervalRef.current = setInterval(() => {
      setCurrentCharIndex((prev) => {
        const nextIndex = prev + 1
        const fullText = currentLine.text

        setDisplayedText(fullText.slice(0, nextIndex))

        if (nextIndex >= fullText.length) {
          setIsTyping(false)

          // Auto-advance if specified
          if (currentLine.autoAdvance) {
            const delay = currentLine.delay || 2000
            autoAdvanceTimeoutRef.current = setTimeout(() => {
              handleAdvance()
            }, delay)
          }

          if (typingIntervalRef.current) {
            clearInterval(typingIntervalRef.current)
          }
          return nextIndex
        }

        return nextIndex
      })
    }, speed)

    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current)
      }
      if (autoAdvanceTimeoutRef.current) {
        clearTimeout(autoAdvanceTimeoutRef.current)
      }
    }
  }, [currentLineIndex])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const { key } = event

      switch (key.toLowerCase()) {
        case "a":
        case " ":
          event.preventDefault()
          if (isTyping) {
            // Skip typing animation
            setIsTyping(false)
            setDisplayedText(currentLine.text)
            setCurrentCharIndex(currentLine.text.length)
            if (typingIntervalRef.current) {
              clearInterval(typingIntervalRef.current)
            }
            if (autoAdvanceTimeoutRef.current) {
              clearTimeout(autoAdvanceTimeoutRef.current)
            }
          } else {
            handleAdvance()
          }
          break
        case "enter":
          if (scene.skippable !== false) {
            event.preventDefault()
            if (showSkipPrompt) {
              handleSkip()
            } else {
              setShowSkipPrompt(true)
              setTimeout(() => setShowSkipPrompt(false), 3000)
            }
          }
          break
        case "escape":
          setShowSkipPrompt(false)
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [isTyping, currentLine, showSkipPrompt, scene.skippable])

  const handleAdvance = () => {
    if (isLastLine) {
      onComplete()
    } else {
      setCurrentLineIndex((prev) => prev + 1)
    }
  }

  const handleSkip = () => {
    if (onSkip) {
      onSkip()
    } else {
      onComplete()
    }
  }

  const getCharacterEmotion = (emotion?: string) => {
    switch (emotion) {
      case "happy":
        return "brightness-110 saturate-110"
      case "angry":
        return "hue-rotate-15 saturate-150 contrast-110"
      case "sad":
        return "brightness-75 saturate-75"
      case "surprised":
        return "brightness-125 contrast-110"
      case "determined":
        return "contrast-125 saturate-125"
      default:
        return ""
    }
  }

  const renderCutsceneLayout = () => (
    <div className="fixed inset-0 z-50">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: scene.backgroundImage
            ? `url(${scene.backgroundImage})`
            : "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
        }}
      >
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Characters - positioned in the middle-lower area, above dialog box */}
      <div className="absolute inset-0 flex items-end justify-between px-16 pb-48">
        {scene.characters.map((character, index) => {
          const isActive = character.id === currentLine?.characterId
          const position = character.position || (index === 0 ? "left" : "right")

          return (
            <div
              key={character.id}
              className={`relative transition-all duration-500 ${
                position === "left" ? "" : position === "right" ? "ml-auto" : "mx-auto"
              } ${isActive ? "scale-110 brightness-110 z-10" : "scale-95 brightness-75"}`}
            >
              <img
                src={character.image || "/placeholder.svg"}
                alt={character.name}
                className={`w-80 h-80 object-contain filter drop-shadow-2xl transition-all duration-300 ${
                  position === "right" ? "scale-x-[-1]" : ""
                } ${getCharacterEmotion(currentLine?.emotion)}`}
              />

              {isActive && (
                <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
                  <div className="bg-yellow-400 text-black px-4 py-2 rounded-full text-lg font-bold border-2 border-white shadow-lg">
                    {character.name}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Dialog Box - positioned at bottom with proper spacing */}
      <div className="absolute bottom-0 left-0 right-0 p-8">
        <Card className="bg-gradient-to-r from-blue-900/95 to-blue-800/95 border-2 border-yellow-400 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="min-h-[120px] flex flex-col justify-center">
              <p className="text-white text-lg leading-relaxed">
                {displayedText}
                {isTyping && <span className="animate-pulse">|</span>}
              </p>
            </div>

            <div className="flex justify-between items-center mt-4 text-sm text-blue-200">
              <div>{!isTyping && <span>Press A to {isLastLine ? "finish" : "continue"}</span>}</div>

              <div className="flex items-center space-x-4">
                {scene.skippable !== false && <span>Hold Enter to skip</span>}
                <span>
                  {currentLineIndex + 1} / {scene.lines.length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Skip Prompt */}
      {showSkipPrompt && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <Card className="bg-red-600 border-2 border-yellow-400">
            <CardContent className="p-4 text-center">
              <p className="text-white font-bold">Press Enter again to skip dialog</p>
              <p className="text-red-200 text-sm mt-1">Press Escape to cancel</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )

  const renderMidMapLayout = () => (
    <div className="fixed inset-0 z-40">
      {/* Semi-transparent overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Dialog Box */}
      <div className="absolute bottom-0 left-0 right-0 p-8">
        <Card className="bg-gradient-to-r from-slate-900/95 to-slate-800/95 border-2 border-blue-400 backdrop-blur-sm">
          <CardContent className="p-6">
            {currentCharacter && (
              <div className="flex items-center space-x-4 mb-4">
                <img
                  src={currentCharacter.image || "/placeholder.svg"}
                  alt={currentCharacter.name}
                  className="w-16 h-16 object-contain border-2 border-blue-400 rounded bg-slate-800/50"
                />
                <div>
                  <h3 className="text-lg font-bold text-blue-400">{currentCharacter.name}</h3>
                </div>
              </div>
            )}

            <div className="min-h-[80px] flex flex-col justify-center">
              <p className="text-white text-lg leading-relaxed">
                {displayedText}
                {isTyping && <span className="animate-pulse">|</span>}
              </p>
            </div>

            <div className="flex justify-between items-center mt-4 text-sm text-slate-300">
              <div>{!isTyping && <span>Press A to {isLastLine ? "finish" : "continue"}</span>}</div>

              <div className="flex items-center space-x-4">
                {scene.skippable !== false && <span>Hold Enter to skip</span>}
                <span>
                  {currentLineIndex + 1} / {scene.lines.length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Skip Prompt */}
      {showSkipPrompt && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <Card className="bg-red-600 border-2 border-yellow-400">
            <CardContent className="p-4 text-center">
              <p className="text-white font-bold">Press Enter again to skip dialog</p>
              <p className="text-red-200 text-sm mt-1">Press Escape to cancel</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )

  const renderBattleQuoteLayout = () => (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-red-900/80 via-orange-900/80 to-red-900/80">
      {/* Battle atmosphere background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/40" />

      {/* Characters facing each other */}
      <div className="absolute inset-0 flex items-center justify-between px-16">
        {scene.characters.map((character, index) => {
          const isActive = character.id === currentLine?.characterId
          const isLeft = index === 0

          return (
            <div
              key={character.id}
              className={`relative transition-all duration-500 ${
                isActive ? "scale-110 brightness-110" : "scale-90 brightness-60"
              }`}
            >
              <img
                src={character.image || "/placeholder.svg"}
                alt={character.name}
                className={`w-72 h-72 object-contain filter drop-shadow-2xl transition-all duration-300 ${
                  !isLeft ? "scale-x-[-1]" : ""
                } ${getCharacterEmotion(currentLine?.emotion)}`}
              />

              {isActive && (
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                  <div className="bg-red-500 text-white px-4 py-2 rounded-full text-lg font-bold border-2 border-yellow-400">
                    {character.name}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Battle Dialog Box */}
      <div className="absolute bottom-0 left-0 right-0 p-8">
        <Card className="bg-gradient-to-r from-red-900/95 to-orange-900/95 border-2 border-yellow-400 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="min-h-[100px] flex flex-col justify-center">
              <p className="text-white text-xl leading-relaxed font-semibold">
                {displayedText}
                {isTyping && <span className="animate-pulse">|</span>}
              </p>
            </div>

            <div className="flex justify-between items-center mt-4 text-sm text-orange-200">
              <div>{!isTyping && <span>Press A to {isLastLine ? "begin battle" : "continue"}</span>}</div>

              <div className="flex items-center space-x-4">
                <span>
                  {currentLineIndex + 1} / {scene.lines.length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  // Render based on scene type
  switch (scene.type) {
    case "cutscene":
      return renderCutsceneLayout()
    case "mid-map":
      return renderMidMapLayout()
    case "battle-quote":
      return renderBattleQuoteLayout()
    default:
      return null
  }
}

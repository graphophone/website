import { useRef, useState } from "react"

const minimumSwipeDistance = 50
const swipeAnimationMs = 200
const blockedSwipeResistance = 4

type SwipePhase = "idle" | "dragging" | "returning" | "leaving" | "waiting"

interface SwipeOptions {
  canSwipeLeft: boolean
  canSwipeRight: boolean
  onSwipeLeft: () => Promise<void>
  onSwipeRight: () => Promise<void>
}

export function useHorizontalSwipe({ canSwipeLeft, canSwipeRight, onSwipeLeft, onSwipeRight }: SwipeOptions) {
  const swipeStartX = useRef<number | null>(null)
  const [offset, setOffset] = useState(0)
  const [phase, setPhase] = useState<SwipePhase>("idle")

  const getOffset = (distance: number) => {
    const canSwipe = distance < 0 ? canSwipeLeft : canSwipeRight
    return canSwipe ? distance : distance / blockedSwipeResistance
  }

  const returnToCenter = () => {
    setPhase("returning")
    setOffset(0)
    setTimeout(() => setPhase("idle"), swipeAnimationMs)
  }

  const leave = (targetOffset: number, onSwipe: () => Promise<void>) => {
    setPhase("leaving")
    setOffset(targetOffset)
    setTimeout(async () => {
      setPhase("waiting")
      await onSwipe()
      setOffset(0)
      setPhase("idle")
    }, swipeAnimationMs)
  }

  const onTouchStart = (event: React.TouchEvent) => {
    if (phase !== "idle" || event.target instanceof HTMLInputElement) {
      swipeStartX.current = null
      return
    }
    swipeStartX.current = event.touches[0].clientX
    setPhase("dragging")
  }

  const onTouchMove = (event: React.TouchEvent) => {
    if (swipeStartX.current === null) {
      return
    }
    setOffset(getOffset(event.touches[0].clientX - swipeStartX.current))
  }

  const onTouchEnd = (event: React.TouchEvent) => {
    if (swipeStartX.current === null) {
      return
    }

    const swipeDistance = event.changedTouches[0].clientX - swipeStartX.current
    const width = event.currentTarget.clientWidth
    swipeStartX.current = null

    if (swipeDistance <= -minimumSwipeDistance && canSwipeLeft) {
      leave(-width, onSwipeLeft)
    } else if (swipeDistance >= minimumSwipeDistance && canSwipeRight) {
      leave(width, onSwipeRight)
    } else {
      returnToCenter()
    }
  }

  const onTouchCancel = () => {
    if (swipeStartX.current === null) {
      return
    }
    swipeStartX.current = null
    returnToCenter()
  }

  return {
    offset,
    phase,
    isAnimating: phase === "returning" || phase === "leaving",
    handlers: { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel },
  }
}

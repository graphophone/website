"use client"

import GuestRoute from "@/components/guestRoute"
import { PlayerContext } from "@/context/playerContext"
import React, { useContext, useEffectEvent, useLayoutEffect } from "react"

function AuthLayout({ children }: { children: React.ReactNode }) {
  const { stopPlayer } = useContext(PlayerContext);
  const onEnter = useEffectEvent(() => stopPlayer());

  useLayoutEffect(() => {
    onEnter();
  }, []);

  return (
    <div className="w-full grow flex items-center justify-center">
      <GuestRoute>
        { children }
      </GuestRoute>
    </div>
  )
}

export default AuthLayout

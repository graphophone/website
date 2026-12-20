"use client"

import { UserContext } from "@/context/userContext"
import { useRouter } from "next/navigation"
import React, { useContext, useEffect } from "react"
import { Spinner } from "./ui/spinner"

function GuestRoute({ children }: { children: React.ReactNode }) {
  const userContext = useContext(UserContext);
  const router = useRouter();

  useEffect(() => {
    if (!userContext.isLoading && userContext.user !== null) {
      router.replace("/");
    }
  }, [userContext.isLoading, userContext.user, router]);

  if (userContext.isLoading) {
    return <Spinner className="size-8" />;
  }

  if (userContext.user !== null) {
    return <></>;
  }

  return <>{children}</>;
}

export default GuestRoute

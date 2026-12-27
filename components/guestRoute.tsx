"use client"

import { UserContext } from "@/context/userContext"
import { useRouter } from "next/navigation"
import React, { useContext, useEffect } from "react"
import { Spinner } from "./ui/spinner"

function GuestRoute({ children }: { children: React.ReactNode }) {
  const userContext = useContext(UserContext);
  const router = useRouter();
  const isLoggedIn = userContext.user !== null || userContext.admin !== null;

  useEffect(() => {
    if (!userContext.isLoading && isLoggedIn) {
      router.replace("/");
    }
  }, [userContext.isLoading, isLoggedIn, router]);

  if (userContext.isLoading) {
    return <Spinner className="size-8" />;
  }

  if (isLoggedIn) {
    return <></>;
  }

  return <>{children}</>;
}

export default GuestRoute

"use client"

import { UserContext } from "@/context/userContext"
import React, { useContext, useEffect } from "react"
import { useRouter } from "next/navigation";
import { Spinner } from "./ui/spinner";

interface Props {
  children: React.ReactNode;
  isAdminAllowed?: boolean;
}

function ProtectedRoute({ children, isAdminAllowed = false }: Props) {
  const userContext = useContext(UserContext);
  const router = useRouter();
  const hasAccess = userContext.user !== null || (isAdminAllowed && userContext.admin !== null);

  useEffect(() => {
    if (!userContext.isLoading && !hasAccess) {
      router.push("/auth/login");
    }
  }, [userContext.isLoading, hasAccess]);

  if (userContext.isLoading) {
    return (
      <div className="flex w-full items-center justify-center">
        <Spinner className="size-16" />
      </div>
    )
  }

  if (!hasAccess) {
    return <></>;
  }

  return (
    <>{children}</>
  )
}

export default ProtectedRoute
"use client"

import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowLeft } from "phosphor-react"
import { Button } from "@/components/ui/button"

function MobileBackButton() {
    const router = useRouter()
    const pathname = usePathname()
    const [initialPathname] = useState(pathname)

    if (pathname === "/" || pathname === "/notifications" || pathname.startsWith("/search")) {
        return null
    }

    const handleBack = () => {
        if (pathname === initialPathname) {
            router.push("/")
        } else {
            router.back()
        }
    }

    return (
        <div className="w-full flex md:hidden px-2 pt-2">
            <Button
                variant="ghost"
                size="icon"
                className="size-9 cursor-pointer"
                aria-label="Back"
                onClick={handleBack}
            >
                <ArrowLeft size={20} color="var(--foreground)" />
            </Button>
        </div>
    )
}

export default MobileBackButton

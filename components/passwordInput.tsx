"use client";

import { cn } from "@/lib/utils";
import { Eye, EyeSlash } from "phosphor-react";
import React, { useState } from "react";
import { InputGroup, InputGroupButton, InputGroupInput } from "./ui/input-group";

function PasswordInput({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <InputGroup>
      <InputGroupInput
        {...props}
        type={isVisible ? "text" : "password"}
        className={cn("placeholder:text-foreground/50", className)}
      />
      <InputGroupButton
        variant="link"
        className="h-full cursor-pointer p-2"
        aria-label={isVisible ? "Hide password" : "Show password"}
        onClick={() => setIsVisible(visible => !visible)}
      >
        {isVisible ?
          <EyeSlash color="var(--foreground)" /> :
          <Eye color="var(--foreground)" />
        }
      </InputGroupButton>
    </InputGroup>
  );
}

export default PasswordInput;

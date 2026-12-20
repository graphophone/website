import React from "react";
import { Button } from "../ui/button";

interface ProfileSectionProps {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

function ProfileSection({ title, actions, children }: ProfileSectionProps) {
  return (
    <div className="flex w-full grow flex-col gap-4">
      <div className="flex min-h-8 w-full items-center justify-between gap-2">
        <h2 className="truncate text-lg font-bold">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
      {children}
    </div>
  );
}

type ProfileSectionButtonProps = {
  icon: React.ReactNode;
  label: string;
} & React.ComponentProps<typeof Button>;

export function ProfileSectionButton({ icon, label, ...props }: ProfileSectionButtonProps) {
  return (
    <Button
      variant="outline"
      size="lg"
      aria-label={label}
      className="w-8 cursor-pointer px-0 text-foreground md:w-auto md:px-2.5"
      {...props}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </Button>
  );
}

export default ProfileSection;

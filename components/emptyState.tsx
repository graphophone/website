import { Tray } from "phosphor-react";

interface Props {
  label: string;
}

function EmptyState({ label }: Props) {
  return (
    <div className="flex w-full grow flex-col items-center justify-center gap-3 py-12 text-center">
      <Tray size={40} className="text-foreground/50" />
      <p className="text-sm text-foreground/70">{label}</p>
    </div>
  );
}

export default EmptyState;

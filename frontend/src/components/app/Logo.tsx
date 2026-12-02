import { Box } from "lucide-react";
export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30"><Box className="size-5" /></div>
      <span className="text-xl font-extrabold tracking-tight">smartstock<span className="text-primary">.</span></span>
    </div>
  );
}

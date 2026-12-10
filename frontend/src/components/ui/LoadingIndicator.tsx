import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// データや画面が届くまで表示する、共通の「読み込み中」表示です。
export function LoadingIndicator({ label = "読み込み中...", className }: { label?: string; className?: string }) {
  return (
    <div
      className={cn("flex min-h-60 flex-col items-center justify-center gap-3 text-sm text-slate-200", className)}
      role="status"
    >
      <LoaderCircle aria-hidden className="h-8 w-8 animate-spin text-violet-200" />
      <p>{label}</p>
    </div>
  );
}

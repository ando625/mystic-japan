import { LoaderCircle } from "lucide-react";

// 画像が届くまで、画像の枠の中央に出す読み込み中の印です。
export function ImageLoading() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
      <LoaderCircle className="h-6 w-6 animate-spin text-violet-200/80" />
    </div>
  );
}

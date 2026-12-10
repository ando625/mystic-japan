import { LoadingIndicator } from "@/components/ui/LoadingIndicator";

// 画面を移動した時、次の画面がサーバーから届くまで表示します。
export default function Loading() {
  return (
    <main>
      <LoadingIndicator className="min-h-screen" />
    </main>
  );
}

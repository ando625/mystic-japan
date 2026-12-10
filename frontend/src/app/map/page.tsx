"use client";

import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { Compass } from "lucide-react";
import { getSpots } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { useSeason } from "@/hooks/useSeason";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { PageHeader } from "@/components/ui/PageHeader";
import { SpotCard } from "@/components/spot/SpotCard";

const MapView = dynamic(() => import("@/components/map/MysticMap").then((mod) => mod.MysticMap), {
  ssr: false,
  loading: () => <LoadingIndicator className="min-h-[620px]" label="地図を読み込み中..." />,
});

// 日本地図画面: APIからスポットを取得し、地図ピンと右側のスポットカードに反映します。
export default function MapPage() {
  const { token } = useAuthStore();
  // 桜モードの時だけ桜限定スポットも取得するため、表示モードをクエリに含めます。
  const season = useSeason();
  // ログイン中はユーザーごとの解放状態も含めて取得します。
  const { data: spots = [], isPending } = useQuery({
    queryKey: ["spots", token, season],
    queryFn: () => getSpots(token, season),
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <PageHeader
        title="日本の絶景MAP"
        subtitle="紫の光を帯びたピンから神域を選び、スポット詳細へ進みます。"
        action={
          <div className="inline-flex items-center gap-2 rounded-[8px] border border-cyan-200/20 bg-slate-950/45 px-4 py-3 text-sm text-cyan-100">
            <Compass className="h-4 w-4" />
            {isPending ? "-" : spots.length} spots
          </div>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <GlassPanel glow className="overflow-hidden">
          <MapView isLoadingSpots={isPending} spots={spots} />
        </GlassPanel>
        <div className="grid max-h-[680px] gap-4 overflow-y-auto pr-1">
          {isPending ? <LoadingIndicator label="スポットを読み込み中..." /> : null}
          {spots.slice(0, 5).map((spot) => (
            <SpotCard key={spot.id} compact spot={spot} />
          ))}
        </div>
      </div>
    </main>
  );
}

"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { LockKeyhole, ScrollText } from "lucide-react";
import Link from "next/link";
import { getStamps } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { useSeason } from "@/hooks/useSeason";
import { useProgressStore } from "@/stores/progress-store";
import { StampSeal } from "@/components/stamp/StampSeal";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { PageHeader } from "@/components/ui/PageHeader";
import { RarityStars } from "@/components/ui/RarityStars";

// 御朱印帳画面: DBのuser_stampsをもとに、獲得済み/未獲得の御朱印を一覧表示します。
export default function StampsPage() {
  const { token } = useAuthStore();
  // 桜モードの時だけ桜限定スポットも取得するため、表示モードをクエリに含めます。
  const season = useSeason();
  const syncFromStamps = useProgressStore((state) => state.syncFromStamps);
  // ログイン中はユーザーごとの獲得状態、未ログイン時は未獲得状態の一覧を取得します。
  const { data: stamps = [], isPending } = useQuery({
    queryKey: ["stamps", token, season],
    queryFn: () => getStamps(token, season),
  });

  useEffect(() => {
    syncFromStamps(stamps);
  }, [stamps, syncFromStamps]);

  const obtainedCount = stamps.filter((stamp) => stamp.is_obtained).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <PageHeader
        title="御朱印帳"
        subtitle="神域を訪問し、神話クイズに正解して、旅の証を集めます。"
        action={
          <div className="inline-flex items-center gap-2 rounded-[8px] border border-violet-300/25 bg-slate-950/55 px-4 py-3 text-sm text-violet-100">
            <ScrollText className="h-4 w-4" />
            {isPending ? "-" : `${obtainedCount} / ${stamps.length}`}
          </div>
        }
      />
      {!token ? (
        <GlassPanel className="mb-6 p-5">
          <p className="text-sm leading-6 text-slate-300">ログインすると御朱印の獲得状況が保存されます。</p>
          <Link className="mt-4 inline-flex text-sm font-semibold text-violet-100" href="/login">
            旅人としてログイン
          </Link>
        </GlassPanel>
      ) : null}
      {isPending ? <LoadingIndicator label="御朱印を読み込み中..." /> : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stamps.map((stamp) => (
          <GlassPanel key={stamp.id} glow={stamp.is_obtained} className="overflow-hidden p-3">
            <StampSeal stamp={stamp} locked={!stamp.is_obtained} />
            <div className="p-2">
              <div className="mt-2 flex items-center justify-between gap-3">
                <h2 className="truncate text-base font-semibold text-white">{stamp.name}</h2>
                {!stamp.is_obtained ? <LockKeyhole className="h-4 w-4 shrink-0 text-violet-100" /> : null}
              </div>
              <p className="mt-1 text-xs text-cyan-100/75">{stamp.region}</p>
              <div className="mt-2">
                <RarityStars value={stamp.rarity} />
              </div>
              <p className="mt-3 min-h-12 text-xs leading-5 text-slate-300">{stamp.description}</p>
              <p className="mt-3 text-xs text-violet-100/80">
                {stamp.is_obtained && stamp.obtained_at ? `獲得日時: ${new Date(stamp.obtained_at).toLocaleString("ja-JP")}` : "未獲得"}
              </p>
            </div>
          </GlassPanel>
        ))}
      </div>
    </main>
  );
}

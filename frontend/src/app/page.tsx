"use client";

import { BookOpen, Flower2, Map } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { seasonBackgrounds } from "@/data/season-backgrounds";
import { useSeason } from "@/hooks/useSeason";
import { useSeasonStore } from "@/stores/season-store";

// ホーム画面: home.pngを全面に見せ、旅の入口として地図と図鑑へ誘導します。
export default function Home() {
  const reduceMotion = useReducedMotion();
  const season = useSeason();
  const setSeason = useSeasonStore((state) => state.setSeason);
  const isSakura = season === "sakura";
  const homeHeroImage = seasonBackgrounds[season].hero;

  return (
    <main className="relative isolate -mb-24 h-screen min-h-screen w-full overflow-hidden bg-[#03030b]">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,#160b2e_0%,#070512_45%,#020208_100%)]" />

      <div className="absolute inset-y-0 left-[10px] right-[10px] z-0 overflow-hidden">
        {/* 背景画像だけが静止して見えないように、低負荷なズームと揺れを入れます。 */}
        <motion.div
          animate={reduceMotion ? {} : { scale: [1.02, 1.075], x: [0, -8, 6, 0], y: [0, -6, 4, 0] }}
          className="absolute inset-0"
          transition={{
            duration: 24,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "reverse",
          }}
        >
          <Image
            alt="日本神秘紀行の幻想的な絶景"
            className="object-cover"
            fill
            key={homeHeroImage}
            priority
            sizes="100vw"
            src={homeHeroImage}
            unoptimized
          />
        </motion.div>
      </div>
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(90deg,rgba(2,2,8,0.62),rgba(2,2,8,0.16)_32%,rgba(2,2,8,0.08)_68%,rgba(2,2,8,0.74)),linear-gradient(180deg,rgba(2,2,8,0.16),transparent_48%,rgba(2,2,8,0.64))]" />

      <motion.section
        animate={{ opacity: 0.84, x: 0 }}
        className="relative z-10 flex h-screen w-full items-start justify-start px-5 pb-28 pt-12 text-left md:px-8 md:pt-16 lg:px-10"
        initial={{ opacity: 0, x: -15 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="max-w-[18rem] md:max-w-[22rem]">
          <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-cyan-100/65 md:text-xs">
            Mystic Japan
          </p>
          <h1 className="text-3xl font-semibold leading-tight text-white/88 drop-shadow-[0_0_12px_rgba(255,255,255,0.22)] md:text-4xl lg:text-5xl">
            日本神秘紀行
          </h1>
          <p className="mt-3 text-sm text-violet-50/76 md:text-base">
            神々の記憶を巡る旅
          </p>
          <div className="mt-6 flex flex-wrap justify-start gap-2">
            <Link
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] border border-white/10 bg-black/20 px-3 text-sm font-medium text-white/75 opacity-80 backdrop-blur-sm transition hover:border-white/25 hover:bg-white/12 hover:text-white hover:opacity-100"
              href="/map"
            >
              <Map className="h-3.5 w-3.5" />
              旅を始める
            </Link>
            <Link
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] border border-white/10 bg-black/20 px-3 text-sm font-medium text-white/75 opacity-80 backdrop-blur-sm transition hover:border-white/25 hover:bg-white/12 hover:text-white hover:opacity-100"
              href="/spots"
            >
              <BookOpen className="h-3.5 w-3.5" />
              図鑑を見る
            </Link>
          </div>
          {/* 通常モードと桜モードを切り替えます。選んだモードはブラウザに保存されます。 */}
          <button
            aria-pressed={isSakura}
            className={
              isSakura
                ? "mt-3 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] border border-pink-200/40 bg-pink-400/20 px-3 text-sm font-medium text-pink-50 backdrop-blur-sm transition hover:bg-pink-400/30"
                : "mt-3 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] border border-white/10 bg-black/20 px-3 text-sm font-medium text-white/75 opacity-80 backdrop-blur-sm transition hover:border-pink-200/30 hover:bg-white/12 hover:text-white hover:opacity-100"
            }
            onClick={() => setSeason(isSakura ? "normal" : "sakura")}
            type="button"
          >
            <Flower2 className="h-3.5 w-3.5" />
            桜モード：{isSakura ? "ON" : "OFF"}
          </button>
        </div>
      </motion.section>
    </main>
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ImageLoading } from "@/components/spot/ImageLoading";
import { defaultImage } from "@/data/fallback-spots";
import { cn } from "@/lib/utils";

// スポット詳細の大きな画像に、ゆっくりしたズームや光の揺れを重ねるコンポーネントです。
export function AnimatedSpotImage({
  src,
  alt,
  className,
  priority = false,
  sizes = "(min-width: 1024px) 58vw, 100vw",
  objectPosition = "center center",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  objectPosition?: string;
}) {
  // OS設定で「視差効果を減らす」が有効なら、動きを止めてアクセシビリティに配慮します。
  const reduceMotion = useReducedMotion();

  // 画像読み込みに失敗した場合はdefaultImageへ差し替えるため、表示中srcをstateで持ちます。
  const [currentSrc, setCurrentSrc] = useState(src || defaultImage);
  // 読み込みが終わった画像のsrcです。表示中のsrcと違う間は、読み込み中の印を出します。
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    // サムネイル切り替えなどでsrcが変わったら、メイン画像も更新します。
    setCurrentSrc(src || defaultImage);
  }, [src]);

  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-slate-950", className)}>
      {/* 画像自体を少し拡大・移動させ、動画のように見える演出を作ります。 */}
      <motion.div
        animate={
          reduceMotion
            ? {}
            : {
                scale: [1.04, 1.1, 1.06, 1.04],
                x: ["0%", "-1.4%", "1%", "0%"],
                y: ["0%", "-1%", "0.8%", "0%"],
              }
        }
        className="absolute inset-0"
        transition={{ duration: 28, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
      >
        <Image
          alt={alt}
          className="object-cover"
          fill
          onError={() => {
            setCurrentSrc(defaultImage);
            // 代わりの画像も失敗した時に、印が回り続けないようにします。
            setLoadedSrc(defaultImage);
          }}
          onLoad={() => setLoadedSrc(currentSrc)}
          priority={priority}
          sizes={sizes}
          src={currentSrc}
          style={{ objectPosition }}
          unoptimized
        />
      </motion.div>
      {/* 光の帯をゆっくり動かして、月明かりや水面の揺らぎのような雰囲気を足します。 */}
      <motion.div
        animate={reduceMotion ? {} : { opacity: [0.18, 0.38, 0.2], x: ["-9%", "8%", "-9%"] }}
        className="pointer-events-none absolute left-[-25%] top-[28%] h-32 w-[150%] rotate-[-10deg] bg-[linear-gradient(90deg,transparent,rgba(56,189,248,0.26),rgba(168,85,247,0.28),transparent)] blur-3xl"
        transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
      />
      <div className="spot-drift-layer pointer-events-none absolute inset-0" />
      <div className="spot-rain-layer pointer-events-none absolute inset-0 opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_34%,rgba(5,8,22,0.22)_72%),linear-gradient(180deg,rgba(5,8,22,0.04),rgba(5,8,22,0.62))]" />
      {loadedSrc !== currentSrc ? <ImageLoading /> : null}
    </div>
  );
}

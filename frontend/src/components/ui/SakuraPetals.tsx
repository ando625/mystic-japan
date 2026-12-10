"use client";

import { useSeason } from "@/hooks/useSeason";

// 花びら18枚分の位置・大きさ・速さです。
// 描画のたびに乱数を使うと位置が毎回変わってしまうため、固定の計算式で決めています。
const petals = Array.from({ length: 18 }, (_, index) => ({
  left: (index * 37) % 100,
  size: 8 + ((index * 5) % 9),
  duration: 11 + ((index * 7) % 9),
  delay: -((index * 13) % 18),
}));

// 桜モードの時だけ、画面全体に花びらを舞わせる演出です。
// pointer-events-none なので、下にあるボタンやリンクの操作は邪魔しません。
export function SakuraPetals() {
  if (useSeason() !== "sakura") {
    return null;
  }

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {petals.map((petal, index) => (
        <span
          className="sakura-petal"
          key={index}
          style={{
            left: `${petal.left}%`,
            width: petal.size,
            height: petal.size * 0.75,
            animationDuration: `${petal.duration}s`,
            animationDelay: `${petal.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

import type { Season } from "@/types/domain";

// ホーム画面のメイン画像と、全画面共通の背景スライド画像を表示モードごとにまとめています。
export const seasonBackgrounds: Record<Season, { hero: string; slides: string[] }> = {
  normal: {
    hero: "/images/home/home.png",
    slides: [
      "/images/home/home.png",
      "/images/home/home3.png",
      "/images/home/home4.png",
      "/images/home/home5.png",
      "/images/home/home6.png",
    ],
  },
  sakura: {
    hero: "/images/spots/sakura/Hirosaki2.webp",
    slides: [
      "/images/spots/sakura/Hirosaki2.webp",
      "/images/spots/sakura/Takizakura.webp",
      "/images/spots/sakura/FushimiInariSakura2.webp",
      "/images/spots/sakura/TogakushiSakura.webp",
      "/images/spots/sakura/Yoshino2.webp",
    ],
  },
};

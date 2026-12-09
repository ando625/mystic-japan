import type { Season, Spot } from "@/types/domain";

// 表示モードに合わせて、スポットで使う画像の一覧を返します。
// 桜モードで桜画像があればそれを使い、無ければ通常画像に戻します。
export function spotImagesFor(spot: Spot, season: Season): string[] {
  if (season === "sakura" && spot.sakura_images?.length) {
    return spot.sakura_images;
  }

  return Array.from(new Set([...(spot.images ?? []), spot.image_url].filter(Boolean) as string[]));
}

// 一覧カードやBGMパネルで使う、代表画像1枚を返します。
export function spotCoverImageFor(spot: Spot, season: Season): string | null {
  if (season === "sakura" && spot.sakura_images?.length) {
    return spot.sakura_images[0];
  }

  return spot.image_url ?? null;
}

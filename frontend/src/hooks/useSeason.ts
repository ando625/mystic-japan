"use client";

import { useSyncExternalStore } from "react";
import { useSeasonStore } from "@/stores/season-store";
import type { Season } from "@/types/domain";

const noopSubscribe = () => () => {};

// 画面で使う表示モードを返します。
// サーバー描画とブラウザ初回描画ではlocalStorageを読めないため、両者がずれないよう
// 初回は必ず "normal" を返し、ブラウザでの描画が始まってから保存済みのモードに切り替えます。
export function useSeason(): Season {
  const storedSeason = useSeasonStore((state) => state.season);
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  return isClient ? storedSeason : "normal";
}

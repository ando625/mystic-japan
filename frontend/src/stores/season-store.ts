"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Season } from "@/types/domain";

// 通常モード／桜モードの選択を全画面で共有するZustand storeです。
// persistでlocalStorageに保存し、リロードしても選んだモードを保ちます。
type SeasonState = {
  season: Season;
  setSeason: (season: Season) => void;
};

export const useSeasonStore = create<SeasonState>()(
  persist(
    (set) => ({
      season: "normal",
      setSeason: (season) => set({ season }),
    }),
    {
      name: "mystic-japan-season",
    },
  ),
);

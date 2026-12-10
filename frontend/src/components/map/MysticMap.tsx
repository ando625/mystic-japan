"use client";

import { useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import Link from "next/link";
import type { Spot } from "@/types/domain";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { RarityStars } from "@/components/ui/RarityStars";

const japanBounds: L.LatLngBoundsExpression = [
  [24, 122],
  [46.5, 146.5],
];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

function createPinIcon(spot: Spot) {
  return L.divIcon({
    className: "",
    html: `
      <span class="mystic-pin-wrap ${spot.is_unlocked ? "is-unlocked" : "is-locked"}">
        <span class="mystic-pin"></span>
        <span class="mystic-pin-label">${escapeHtml(spot.name)}</span>
      </span>
    `,
    iconSize: [132, 42],
    iconAnchor: [17, 17],
    popupAnchor: [42, 28],
  });
}

function positionedSpots(spots: Spot[]) {
  const groups = new Map<string, Spot[]>();

  spots.forEach((spot) => {
    const key = spot.prefecture;
    groups.set(key, [...(groups.get(key) ?? []), spot]);
  });

  return spots.map((spot) => {
    const group = groups.get(spot.prefecture) ?? [spot];
    const index = group.findIndex((item) => item.id === spot.id);

    if (group.length <= 1 || index < 0) {
      return { spot, position: [spot.latitude, spot.longitude] as [number, number] };
    }

    const angle = (Math.PI * 2 * index) / group.length - Math.PI / 2;
    const radius = Math.min(0.22, 0.1 + group.length * 0.035);

    return {
      spot,
      position: [
        spot.latitude + Math.sin(angle) * radius,
        spot.longitude + Math.cos(angle) * radius,
      ] as [number, number],
    };
  });
}

// CARTOの地図タイルはAPIキーが必要です（無いと「API KEY REQUIRED」の画像になります）。
// キーはブラウザから見える前提のものなので、CARTOの管理画面で使えるドメインを制限して使います。
const cartoApiKey = process.env.NEXT_PUBLIC_CARTO_API_KEY;
const cartoTileUrl = `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png${cartoApiKey ? `?key=${encodeURIComponent(cartoApiKey)}` : ""}`;

export function MysticMap({ spots, isLoadingSpots }: { spots: Spot[]; isLoadingSpots: boolean }) {
  // 最初の地図画像がそろうまで「読み込み中」を出します。拡大・移動のたびには出しません。
  const [isMapReady, setIsMapReady] = useState(false);
  const markers = positionedSpots(spots);

  return (
    <div className="relative isolate h-full">
      <MapContainer
        center={[37.8, 137.8]}
        className="h-full min-h-[620px] w-full"
        maxBounds={japanBounds}
        maxBoundsViscosity={0.95}
        minZoom={5}
        scrollWheelZoom
        worldCopyJump={false}
        zoom={5}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          bounds={japanBounds}
          eventHandlers={{ load: () => setIsMapReady(true) }}
          noWrap
          url={cartoTileUrl}
        />
        {markers.map(({ spot, position }) => (
          <Marker key={spot.id} icon={createPinIcon(spot)} position={position}>
            <Popup
              autoPan
              autoPanPadding={[72, 120]}
              className="mystic-popup"
              closeButton={false}
              keepInView
              maxWidth={260}
              minWidth={210}
            >
              <div className="min-w-52 space-y-2 bg-slate-950 text-slate-100">
                <p className="text-xs text-cyan-200">{spot.region}</p>
                <h3 className="text-base font-semibold">{spot.name}</h3>
                <RarityStars value={spot.rarity} />
                <p className="text-xs leading-5 text-slate-300">{spot.prefecture}</p>
                {!spot.is_unlocked ? <p className="text-xs text-violet-200">未解放: 詳細で条件を確認</p> : null}
                <Link className="text-sm font-medium text-violet-200" href={`/spots/${spot.id}`}>
                  詳細へ
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {!isMapReady || isLoadingSpots ? (
        // 読み込み中でも地図を操作できるよう、クリックは下の地図へ通します。
        <LoadingIndicator
          className="pointer-events-none absolute inset-0 z-[1000] bg-slate-950/50"
          label={isMapReady ? "スポットを読み込み中..." : "地図を読み込み中..."}
        />
      ) : null}
    </div>
  );
}

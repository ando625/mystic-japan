import type { NextConfig } from "next";

// すべてのページに付ける、ブラウザ向けの安全設定（セキュリティヘッダー）です。
// 地図タイルや API など外部への読み込みは止めないよう、壊れにくい項目だけにしています。
const securityHeaders = [
  // 他のサイトの中に枠（iframe）で埋め込まれないようにします（なりすまし画面への悪用を防ぐ）。
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  // ファイルの種類をブラウザが勝手に推測しないようにします。
  { key: "X-Content-Type-Options", value: "nosniff" },
  // 他のサイトへ移動するとき、送るURLの情報をドメインだけにします。
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // 使わないカメラ・マイクの利用を禁止します（位置情報は地図で使う可能性があるので自分のサイトだけ許可）。
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

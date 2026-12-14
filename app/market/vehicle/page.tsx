import type { Metadata } from "next";
import { MarketHub, MARKET_META } from "@/components/markets/market-hub";

export const metadata: Metadata = {
  title: "Vehicle Market",
  description: "ShopNekt Vehicle market — products from real, approved shops.",
};

export default function Page() {
  return <MarketHub meta={MARKET_META.find((m) => m.slug === "vehicle")!} />;
}

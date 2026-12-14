import type { Metadata } from "next";
import { MarketHub, MARKET_META } from "@/components/markets/market-hub";

export const metadata: Metadata = {
  title: "Home Living Market",
  description: "ShopNekt Home Living market — products from real, approved shops.",
};

export default function Page() {
  return <MarketHub meta={MARKET_META.find((m) => m.slug === "home-living")!} />;
}

import type { Metadata } from "next";
import { MarketHub, MARKET_META } from "@/components/markets/market-hub";

export const metadata: Metadata = {
  title: "Electronics Market",
  description: "ShopNekt Electronics market — products from real, approved shops.",
};

export default function Page() {
  return <MarketHub meta={MARKET_META.find((m) => m.slug === "electronics")!} />;
}

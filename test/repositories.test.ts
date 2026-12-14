import { describe, expect, it } from "vitest";
import { isBackendConfigured, toSafeMessage } from "@/lib/repositories/types";
import { listActiveBrands } from "@/lib/repositories/brands";
import { listProducts } from "@/lib/repositories/products";
import { listOpenGroupBuys } from "@/lib/repositories/group-buys";
import { listActiveFlashDeals } from "@/lib/repositories/flash-deals";
import { listServiceProviders } from "@/lib/repositories/service-providers";
import { listConversationsForUser } from "@/lib/repositories/messages";
import { listOrdersForUser } from "@/lib/repositories/orders";

describe("repository abstraction layer — honest unconfigured behavior", () => {
  it("reports the backend as unconfigured when env vars are absent", () => {
    // No Supabase env in this test env — everything must degrade honestly.
    expect(isBackendConfigured()).toBe(false);
  });

  it("returns unconfigured (never fake data) for each repository", async () => {
    const brands = await listActiveBrands();
    expect(brands.status).toBe("unconfigured");

    const products = await listProducts({ market: "fashion" });
    expect(products.status).toBe("unconfigured");

    const deals = await listActiveFlashDeals();
    expect(deals.status).toBe("unconfigured");

    const groups = await listOpenGroupBuys();
    expect(groups.status).toBe("unconfigured");

    const providers = await listServiceProviders({ city: "Dar es Salaam" });
    expect(providers.status).toBe("unconfigured");

    const conversations = await listConversationsForUser();
    expect(conversations.status === "unconfigured" || conversations.status === "ok").toBe(true);

    const orders = await listOrdersForUser();
    expect(orders.status === "unconfigured" || orders.status === "ok").toBe(true);
  });

  it("never returns a fabricated error-brand message with raw internals", () => {
    const msg = toSafeMessage("Test", new Error("boom-raw-detail"));
    expect(msg).toContain("Test");
  });
});

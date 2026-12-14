/**
 * ShopNekt — blueprint-derived database contract (Phase 1).
 *
 * IMPORTANT: These are NOT generated from the live database (the
 * authoritative project is not yet accessible to this environment).
 * They mirror the approved V1 blueprint — see docs/SHOPNEKT_DATABASE_DESIGN.md
 * — as a contract the application can build against. Regenerate with
 * `supabase gen types` once the authoritative project is accessible.
 *
 * Financial amounts: integer TZS whole units. Never floats.
 */

export type TZSAmount = number; // integer whole shillings — see lib/utils.ts formatTZS

export type ProfileRole = "buyer" | "seller_product" | "seller_service" | "admin" | "moderator";

export type ShopStatus = "pending" | "approved" | "active" | "rejected" | "suspended" | "hidden";
export type ServiceProviderStatus = ShopStatus;

export interface Profile {
  id: string; // auth.users id (1—1)
  full_name: string;
  avatar_url: string | null;
  role: ProfileRole;
  seller_type: "products" | "services" | null;
  primary_locale: string;
  created_at: string;
  updated_at: string;
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  description: string | null;
  status: ShopStatus;
  lat: number | null;
  lng: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  market: "fashion" | "electronics" | "vehicle" | "home_living";
  parent_id: string | null;
}

export interface Product {
  id: string;
  shop_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price_tzs: TZSAmount;
  stock: number;
  image_url: string | null;
  status: "draft" | "active" | "sold_out" | "hidden";
  created_at: string;
  updated_at: string;
}

export interface ServiceProvider {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  category_id: string;
  description: string | null;
  status: ServiceProviderStatus;
  lat: number | null;
  lng: number | null;
  created_at: string;
  updated_at: string;
}

export interface GroupBuy {
  id: string;
  shop_id: string;
  product_id: string;
  group_price_tzs: TZSAmount;
  target_people: number;
  payment_instructions: string | null;
}

/** Allow-listed fields exposed via restricted public views. NEVER expand. */
export interface PublicShopView {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  description: string | null;
  category_ids: string[];
  location_country: string | null; // coarse only — never exact address/geo
}

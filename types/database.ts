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

/* ─── Roles & identity (PRIVATE) ─────────────────────────────────────────── */

export type ProfileRole = "buyer" | "seller_product" | "seller_service" | "admin" | "moderator";
export type SellerType = "none" | "product" | "service";

export interface Profile {
  id: string; // auth.users id (1—1)
  display_name: string;
  avatar_url: string | null;
  email: string | null; // private — NEVER exposed via public queries
  phone: string | null; // private
  language: string;
  location_preference: { country?: string; region?: string; city?: string } | null; // private
  role: ProfileRole;
  seller_type: SellerType;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export type MarketSlug = "fashion" | "electronics" | "vehicle" | "home-living"; // URL/market slug

/* ─── Business profiles (PUBLIC — restricted views) ───────────────────────── */

export type ShopStatus = "pending" | "approved" | "active" | "rejected" | "suspended" | "hidden" | "draft";
export type ServiceProviderStatus = ShopStatus;

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  template_id: string | null;
  status: ShopStatus;
  rejection_reason: string | null;
  subscription_id: string | null;
  payment_details_id: string | null;
  address: string | null; // exact — never exposed via public views
  address_city: string | null; // coarse — OK for display
  lat: number | null; // never exposed via public views
  lng: number | null; // never exposed via public views
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShopCategory {
  id: string;
  shop_id: string;
  category_id: string;
}

export interface ProductCategory {
  id: string;
  shop_id: string;
  name: string;
  slug: string;
  market: MarketSlug;
  parent_id: string | null;
}

export interface Product {
  id: string;
  shop_id: string;
  category_id: string;
  market: MarketSlug; // denormalized for query speed
  name: string;
  description: string | null;
  price_tzs: TZSAmount;
  currency: "TZS";
  stock: number;
  status: "active" | "inactive" | "sold_out";
  images: string[];
  created_at: string;
  updated_at: string;
}


export interface ServiceProvider {
  id: string;
  owner_id: string;
  category_id: string;
  business_name: string;
  slug: string;
  description: string | null;
  address_city: string | null; // coarse
  lat: number | null; // never exposed via public views
  lng: number | null; // never exposed via public views
  address: string | null; // exact — never exposed via public views
  phone: string | null;
  alt_phone: string | null;
  email: string | null;
  whatsapp: string | null;
  working_days: string[];
  open_time: string | null;
  close_time: string | null;
  photos: string[];
  facilities: string[];
  pricing_notes: string | null;
  status: ServiceProviderStatus;
  subscription_id: string | null;
  payment_details_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
}

export interface StoreTemplate {
  id: string;
  name: string;
  category_tags: string[];
  theme_ref: string | null;
  layout_config: Record<string, unknown> | null;
}

/* ─── Seller payment details (direct buyer-to-seller) ─────────────────────── */

export type PaymentMethod = "lipa_namba" | "mtn_momo" | "tigo_pesa" | "bank_transfer" | "other";

export interface SellerPaymentDetails {
  id: string;
  entity_type: "shop" | "service_provider";
  entity_id: string;
  method: PaymentMethod;
  payment_number: string;
  payment_instructions: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

/* ─── Commerce (external buyer-to-seller payments — V1) ───────────────────── */

export type OrderStatus = "pending_payment" | "confirmed" | "shipped" | "completed" | "cancelled" | "refunded";
export type PaymentConfirmationStatus = "unverified" | "buyer_submitted" | "verified_by_seller" | "rejected";

export interface Order {
  id: string;
  buyer_id: string;
  shop_id: string;
  status: OrderStatus;
  payment_confirmation_status: PaymentConfirmationStatus;
  payment_reference: string | null;
  payment_submitted_at: string | null;
  total_amount: TZSAmount;
  currency: "TZS";
  idempotency_client_key: string | null;
  created_at: string;
  updated_at: string;
  delivered_at: string | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  qty: number;
  unit_price: TZSAmount; // price snapshot at time of order
}

/* ─── Subscription lifecycle (2-month free trial) ─────────────────────────── */

export type SubscriptionPlan = "starter" | "growth" | "business" | "unlimited_plus";
export type SubscriptionStatus = "pending" | "active" | "expired" | "canceled";
export type TrialStatus = "in_trial" | "trial_expired" | "billing_active" | "canceled";
export type BillingStatus = "trial_active" | "billing_active" | "billing_due" | "canceled";

export interface Subscription {
  id: string;
  owner_id: string;
  entity_type: "shop" | "service_provider" | "brand";
  entity_id: string;
  plan: SubscriptionPlan;
  product_limit: number | null; // 15 | 30 | 50 | null (unlimited)
  amount: TZSAmount; // integer TZS — PROPOSED, pending owner confirmation
  status: SubscriptionStatus;
  trial_status: TrialStatus;
  trial_start: string | null;
  trial_end: string | null;
  trial_days: number; // default 60 (2 months)
  billing_status: BillingStatus;
  payment_verified: boolean;
  started_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

/* ─── Promotion ───────────────────────────────────────────────────────────── */

export interface BrandShowcase {
  id: string;
  owner_id: string;
  name: string;
  logo_url: string | null;
  industry: string | null;
  location: string | null;
  contacts: Record<string, unknown> | null;
  social_links: Record<string, unknown> | null;
  website: string | null;
  store_link: string | null;
  description: string | null;
  created_at: string;
}

export type BrandPlacementPlan = "day" | "week" | "month";

export interface BrandShowcasePlacement {
  id: string;
  brand_id: string;
  plan: BrandPlacementPlan;
  price: TZSAmount; // 5000 | 20000 | 50000 (integer TZS)
  start_ts: string;
  end_ts: string;
  payment_id: string | null;
}

export interface FlashDeal {
  id: string;
  product_id: string;
  discount_percent: number; // 1–99
  start_ts: string;
  end_ts: string;
  cap: number;
  claimed: number;
}

export type GroupBuyStatus = "open" | "filled" | "completed";

export interface GroupBuy {
  id: string;
  product_id: string;
  seller_id: string;
  group_price: TZSAmount;
  target_people: number;
  payment_instructions: string | null;
  status: GroupBuyStatus;
  created_at: string;
}

export interface GroupBuyParticipant {
  id: string;
  group_buy_id: string;
  buyer_id: string;
  paid: boolean;
  verified: boolean;
  verified_by: string | null;
  joined_at: string;
  verified_at: string | null;
}

/* ─── Social (Vybe — no comments, no follows) ─────────────────────────────── */

export interface VybePost {
  id: string;
  author_id: string;
  body: string;
  media: string[];
  linked_type: "product" | "store" | null;
  linked_id: string | null;
  created_at: string;
  deleted_at: string | null;
}

export type VybeInteractionType = "like" | "share" | "save";

export interface VybeInteraction {
  id: string;
  post_id: string;
  user_id: string;
  type: VybeInteractionType;
  created_at: string;
}

/* ─── Communication & notifications ───────────────────────────────────────── */

export interface Conversation {
  id: string;
  participant_a: string;
  participant_b: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  media: string[];
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: "order" | "payment" | "approval" | "trial_expiry" | "deal" | "group_buy" | "message" | "system";
  payload: Record<string, unknown>;
  read: boolean;
  created_at: string;
}

export interface PreferredShop {
  id: string;
  buyer_id: string;
  shop_id: string;
  created_at: string;
}

/* ─── Restricted public views (field allow-list — NEVER expand) ───────────── */

export interface PublicShopView {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  description: string | null;
  category_ids: string[];
  address_city: string | null; // coarse only — never exact address/geo
}

export interface PublicServiceProviderView {
  id: string;
  business_name: string;
  slug: string;
  description: string | null;
  category_id: string;
  address_city: string | null; // coarse only
}

export interface PublicBrandView {
  id: string;
  name: string;
  logo_url: string | null;
  description: string | null;
}


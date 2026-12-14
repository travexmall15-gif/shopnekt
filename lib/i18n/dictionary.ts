/**
 * Typed translation dictionary. Every key maps to an English string; other
 * locales fall back to English until owner-verified translations land.
 *
 * Keys are stable, namespaced UI labels — never copy logic. Keep the key
 * list aligned with the copy actually rendered in the UI.
 */
export const dictionary = {
  // App chrome
  "app.name": "shopnekt",
  "nav.home": "Home",
  "nav.vybe": "Vybe",
  "nav.market": "Market",
  "nav.flashDeals": "Flash Deals",
  "nav.groupBuy": "Group Buy",
  "nav.messages": "Messages",

  // Homepage
  "home.featuredBrands": "Featured Brands",
  "home.startSelling": "Start Selling",
  "home.startSelling.title": "Start Selling on ShopNekt",
  "home.startSelling.blurb": "ShopNekt — The Global Marketplace",
  "home.ai.title": "Chat with 360 AI",
  "home.ai.blurb": "Tell me what you want — AI will find you the right store",
  "home.services.title": "Find Services Near You",
  "home.services.blurb": "Discover services and professionals around you",
  "home.markets.title": "Explore the Markets",

  // Markets
  "market.fashion": "Fashion",
  "market.electronics": "Electronics",
  "market.vehicle": "Vehicle",
  "market.homeLiving": "Home Living",

  // States & actions
  "state.loading": "Loading…",
  "state.empty": "Nothing here yet",
  "state.error": "Something went wrong",
  "state.notFound": "Page not found",
  "state.unauthenticated": "Sign in to continue",
  "state.unconfigured": "This section needs the Supabase backend to be connected",
  "actions.back": "Back",
  "actions.browseMarkets": "Browse the markets",
  "actions.signIn": "Sign in",
  "actions.createAccount": "Create an account",
  "actions.retry": "Try again",
} as const;

export type DictionaryKey = keyof typeof dictionary;
export type Dictionary = typeof dictionary;

import * as React from "react";
import {
  Home,
  Sparkles,
  Store,
  Zap,
  Users,
  MessageCircle,
  Shirt,
  Cpu,
  Car,
  Sofa,
  Search,
  Bell,
  Menu,
  X,
  Plus,
  Package,
  Store as StoreIcon,
  Brain,
  MapPin,
  Check,
  ShieldCheck,
  Heart,
  Share2,
  Bookmark,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Loader2,
  User,
  Settings,
  Pencil,
  UserCircle,
  ShoppingBag,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * ShopNekt line-icon registry — lucide-react (no emoji anywhere).
 * Icon names map to components so layouts never duplicate icon imports.
 */
export const ICONS = {
  home: Home,
  vybe: Sparkles,
  market: Store,
  flash: Zap,
  group: Users,
  chat: MessageCircle,
  shirt: Shirt,
  cpu: Cpu,
  car: Car,
  sofa: Sofa,
  search: Search,
  bell: Bell,
  menu: Menu,
  close: X,
  plus: Plus,
  package: Package,
  store: StoreIcon,
  ai: Brain,
  location: MapPin,
  check: Check,
  shield: ShieldCheck,
  heart: Heart,
  share: Share2,
  save: Bookmark,
  back: ArrowLeft,
  forward: ArrowRight,
  chevronRight: ChevronRight,
  chevronDown: ChevronDown,
  loader: Loader2,
  user: User,
  settings: Settings,
  edit: Pencil,
  profile: UserCircle,
  shop: ShoppingBag,
  chevronUpRight: ArrowUpRight,
} as const;

export type IconName = keyof typeof ICONS;

export interface IconProps extends React.SVGAttributes<SVGSVGElement> {
  name: IconName;
  size?: number | string;
  className?: string;
}

/** Renders a named Lucide icon — no emoji, no emoji-fallbacks. */
export function Icon({ name, size = 20, className, ...props }: IconProps) {
  const Glyph: LucideIcon = ICONS[name];
  return <Glyph size={size} className={cn("shrink-0", className)} aria-hidden="true" {...props} />;
}

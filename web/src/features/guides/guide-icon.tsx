import { HeartHandshake, IndianRupee, Landmark, MessageCircle, ShoppingCart } from "lucide-react";
import type { Guide } from "@/content/guides";

const ICONS = { rupee: IndianRupee, bank: Landmark, whatsapp: MessageCircle, cart: ShoppingCart, heart: HeartHandshake };

export function GuideIcon({ icon, className }: { icon: Guide["icon"]; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon aria-hidden="true" className={className} strokeWidth={1.75} />;
}

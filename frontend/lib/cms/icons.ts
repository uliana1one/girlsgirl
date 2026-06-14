import type { LucideIcon } from 'lucide-react'
import {
  Wrench, Zap, Hammer, Package2, Sparkles, Truck,
  Paintbrush, Monitor, ShoppingBag,
} from 'lucide-react'

export const LANDING_ICON_MAP: Record<string, LucideIcon> = {
  wrench: Wrench,
  zap: Zap,
  hammer: Hammer,
  package: Package2,
  sparkles: Sparkles,
  truck: Truck,
  paintbrush: Paintbrush,
  monitor: Monitor,
  'shopping-bag': ShoppingBag,
}

export function landingIcon(key: string): LucideIcon {
  return LANDING_ICON_MAP[key] ?? Sparkles
}

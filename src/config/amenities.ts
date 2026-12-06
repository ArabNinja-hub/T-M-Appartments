import type { LucideIcon } from "lucide-react";
import {
  AirVent,
  Bath,
  Car,
  ChefHat,
  Coffee,
  Droplets,
  KeyRound,
  Laptop,
  LockKeyhole,
  Refrigerator,
  ShieldCheck,
  Shirt,
  Sparkles,
  Tv,
  Wifi,
  Zap,
} from "lucide-react";

export interface AmenityDefinition {
  key: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

/**
 * Amenity catalog. Each apartment opts into specific amenities so the public
 * site never claims a facility that has not been assigned to that apartment.
 */
export const AMENITY_CATALOG: AmenityDefinition[] = [
  {
    key: "wifi",
    label: "High-speed Wi-Fi",
    description: "Reliable connectivity for remote work and streaming.",
    icon: Wifi,
  },
  {
    key: "full-kitchen",
    label: "Equipped kitchen",
    description: "Cook and dine on your own schedule.",
    icon: ChefHat,
  },
  {
    key: "air-conditioning",
    label: "Air conditioning",
    description: "Climate control for comfortable nights.",
    icon: AirVent,
  },
  {
    key: "secure-parking",
    label: "On-site parking",
    description: "Convenient parking within the property grounds.",
    icon: Car,
  },
  {
    key: "secure-access",
    label: "Controlled access",
    description: "Gated property access for peace of mind.",
    icon: ShieldCheck,
  },
  {
    key: "smart-tv",
    label: "Flat-screen TV",
    description: "Relax in the lounge after a busy day.",
    icon: Tv,
  },
  {
    key: "workspace",
    label: "Dedicated workspace",
    description: "A practical desk setup for business travellers.",
    icon: Laptop,
  },
  {
    key: "housekeeping",
    label: "Housekeeping available",
    description: "Cleaning schedule arranged for your stay length.",
    icon: Sparkles,
  },
  {
    key: "laundry",
    label: "Laundry facilities",
    description: "Convenient washing options for longer stays.",
    icon: Shirt,
  },
  {
    key: "hot-shower",
    label: "Hot rain shower",
    description: "Fresh towels and a refreshing walk-in shower.",
    icon: Droplets,
  },
  {
    key: "backup-power",
    label: "Backup power provisions",
    description: "Confirm current backup arrangements when enquiring.",
    icon: Zap,
  },
  {
    key: "tea-coffee",
    label: "Tea & coffee station",
    description: "Kettle and essentials for an easy morning start.",
    icon: Coffee,
  },
  {
    key: "refrigerator",
    label: "Full-size refrigerator",
    description: "Keep groceries and drinks chilled throughout your stay.",
    icon: Refrigerator,
  },
  {
    key: "ensuite",
    label: "Private bathroom",
    description: "Private bathroom facilities within your apartment.",
    icon: Bath,
  },
  {
    key: "self-checkin",
    label: "Smooth arrival coordination",
    description: "Arrival instructions shared once your stay is confirmed.",
    icon: KeyRound,
  },
  {
    key: "private-entrance",
    label: "Private apartment entrance",
    description: "Enjoy your own self-contained space.",
    icon: LockKeyhole,
  },
];

export const AMENITY_MAP = new Map(AMENITY_CATALOG.map((a) => [a.key, a]));

export function getAmenity(key: string): AmenityDefinition | undefined {
  return AMENITY_MAP.get(key);
}

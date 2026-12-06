export interface NavItem {
  href: string;
  label: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/accommodation", label: "Accommodation" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export const FOOTER_EXPLORE_NAV: NavItem[] = [
  ...PRIMARY_NAV,
  { href: "/enquire", label: "Booking Enquiry" },
  { href: "/privacy", label: "Privacy & Enquiries" },
];

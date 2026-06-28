export type NavItem = { href: string; label: string; tag: string };

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", tag: "00" },
  { href: "/market", label: "The Market", tag: "01" },
  { href: "/plan", label: "Your Plan", tag: "02" },
  { href: "/salary", label: "Salary", tag: "03" },
  { href: "/library", label: "Library", tag: "04" },
  { href: "/jobs", label: "Jobs Today", tag: "05" },
];

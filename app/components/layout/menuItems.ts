export interface MenuItem {
  href: string;
  label: string;
}

export const menuItems: MenuItem[] = [
  { href: "/components", label: "Components" },
  { href: "/blocks", label: "Blocks" },
  { href: "/pages", label: "Pages" },
  { href: "/templates", label: "Templates" },
];

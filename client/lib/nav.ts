import {
  LayoutDashboard,
  Code2,
  FolderTree,
  Star,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Snippets', href: '/snippets', icon: Code2 },
  { label: 'Categories', href: '/categories', icon: FolderTree },
  { label: 'Favorites', href: '/favorites', icon: Star },
  { label: 'Settings', href: '/settings', icon: Settings },
];

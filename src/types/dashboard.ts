export type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
  createdAt: string;
  twoFactorEnabled: boolean;
  image?: string | null;
}

export interface SidebarItem {
  name: string;
  href: string;
  icon: string; // Lucide icon name
  description?: string;
}

export interface DashboardState {
  sidebarOpen: boolean;
  theme: 'dark' | 'light';
  notificationsCount: number;
}

export interface SystemStatus {
  dbConnected: boolean;
  socketConnected: boolean;
  lastLogin?: string;
}

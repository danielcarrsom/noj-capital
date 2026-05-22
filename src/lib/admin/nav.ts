import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  Bot,
  ClipboardList,
  FileText,
  Globe2,
  HeartPulse,
  LayoutDashboard,
  MessageSquare,
  Package,
  ScrollText,
  Shield,
  Store,
  TrendingUp,
  User,
  Users,
  Wallet
} from "lucide-react";

export type AdminNavItem = {
  href: string;
  labelEn: string;
  labelEs: string;
  icon: LucideIcon;
  /** Opens floating assistant instead of navigating */
  assistant?: boolean;
};

export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/dashboard/admin", labelEn: "Overview", labelEs: "Resumen", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", labelEn: "User Management", labelEs: "Usuarios", icon: Users },
  { href: "/dashboard/admin/documents", labelEn: "Document Review", labelEs: "Documentos", icon: FileText },
  { href: "/dashboard/admin/scores", labelEn: "NOJ Score Management", labelEs: "NOJ Score", icon: TrendingUp },
  { href: "/dashboard/admin/financial", labelEn: "Financial Dashboard", labelEs: "Finanzas", icon: Wallet },
  { href: "/dashboard/admin/marketplace", labelEn: "Marketplace Oversight", labelEs: "Marketplace", icon: Store },
  { href: "/dashboard/admin/intelligence", labelEn: "Market Intelligence", labelEs: "Inteligencia", icon: Globe2 },
  { href: "/dashboard/admin/analytics", labelEn: "Platform Analytics", labelEs: "Analítica", icon: BarChart3 },
  { href: "/dashboard/admin/content", labelEn: "Content Management", labelEs: "Contenido", icon: Package },
  { href: "/dashboard/admin/audit", labelEn: "Audit Log", labelEs: "Auditoría", icon: ScrollText },
  { href: "/dashboard/admin/health", labelEn: "System Health", labelEs: "Salud", icon: HeartPulse },
  { href: "/dashboard/admin/messages", labelEn: "Messages", labelEs: "Mensajes", icon: MessageSquare },
  { href: "/dashboard/admin/profile", labelEn: "My Profile", labelEs: "Mi perfil", icon: User },
  {
    href: "#assistant",
    labelEn: "NOJ AI Assistant",
    labelEs: "Asistente NOJ AI",
    icon: Bot,
    assistant: true
  }
];

export const ADMIN_THEME = {
  canvas: "#060608",
  card: "#0f0f11",
  sidebar: "#0a0a0a",
  sidebarWidth: 240
} as const;

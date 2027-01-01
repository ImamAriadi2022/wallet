import {
  LayoutDashboard, Wallet, ArrowLeftRight, BarChart3, Settings,
  ListTodo, Target, FileText, CheckSquare, Users, Building2, Activity,
  Shield, Key, FileLock, Plane, MapPin, Gift, FolderHeart, Clock,
  Calendar, Bell, Search, Sparkles, User, Palette, MessageSquareText,
  Home, FolderKanban, CreditCard, TrendingUp, HeartHandshake, PieChart,
  type LucideIcon,
} from "lucide-react"

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard, Wallet, ArrowLeftRight, BarChart3, Settings,
  ListTodo, Target, FileText, CheckSquare, Users, Building2, Activity,
  Shield, Key, FileLock, Plane, MapPin, Gift, FolderHeart, Clock,
  Calendar, Bell, Search, Sparkles, User, Palette, MessageSquareText,
  Home, FolderKanban, CreditCard, TrendingUp, HeartHandshake, PieChart,
}

export function getIcon(name: string): LucideIcon {
  return iconMap[name] || LayoutDashboard
}

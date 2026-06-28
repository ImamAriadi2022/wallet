import {
  LayoutDashboard, Wallet, ArrowLeftRight, BarChart3, Settings,
  ListTodo, Target, FileText, CheckSquare, Users, Building2, Activity,
  Shield, Key, FileLock, Plane, MapPin, Gift, FolderHeart, Clock,
  Calendar, Timeline, Bell, Search, Sparkles,
  type LucideIcon,
} from "lucide-react"

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard, Wallet, ArrowLeftRight, BarChart3, Settings,
  ListTodo, Target, FileText, CheckSquare, Users, Building2, Activity,
  Shield, Key, FileLock, Plane, MapPin, Gift, FolderHeart, Clock,
  Calendar, Timeline, Bell, Search, Sparkles,
}

export function getIcon(name: string): LucideIcon {
  return iconMap[name] || LayoutDashboard
}

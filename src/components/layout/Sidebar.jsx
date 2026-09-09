import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  AlertTriangle,
  Eye,
  Bell,
  BarChart3,
  Bug,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/tasks', icon: ClipboardList, label: 'Tasks' },
  { to: '/users', icon: Users, label: 'Users' },
  { to: '/issues', icon: AlertTriangle, label: 'Issues' },
  { to: '/visitors', icon: Eye, label: 'Visitors' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/summary', icon: BarChart3, label: 'Summary' },
  { to: '/error-logs', icon: Bug, label: 'Error Logs' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-sidebar-bg border-r border-sidebar-border flex flex-col z-30">
      <div className="h-16 flex items-center gap-2 px-6 border-b border-sidebar-border">
        <img src="/onward-logo.png" alt="Onwards" className="h-8 w-8 object-contain" />
        <span className="text-lg font-bold tracking-tight">Onwards</span>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

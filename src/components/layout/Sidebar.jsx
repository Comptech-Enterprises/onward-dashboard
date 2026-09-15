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
  GitBranch,
  X,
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
  { to: '/team', icon: GitBranch, label: 'Team Tree' },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-60 bg-sidebar-bg border-r border-sidebar-border flex flex-col z-50
          transition-transform duration-200 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0`}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <img src="/onward-logo.png" alt="Onwards" className="h-8 w-8 object-contain" />
            <span className="text-lg font-bold tracking-tight">Onwards</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded-md hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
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
    </>
  );
}

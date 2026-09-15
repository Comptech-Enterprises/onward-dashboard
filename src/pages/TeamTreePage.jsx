import { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Crown, User } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

function TreeSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="flex flex-col items-center gap-4">
        <Skeleton className="h-14 w-48 rounded-xl" />
        <Skeleton className="w-px h-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-44 rounded-xl" style={{ opacity: 1 - i * 0.15 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TeamTreePage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const load = useCallback(async () => {
    try {
      const data = await api.get('/users/employees');
      setEmployees(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load team data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const locationGroups = useMemo(() => {
    const groups = {};
    employees.forEach((emp) => {
      const loc = emp.location || 'Unassigned';
      if (!groups[loc]) groups[loc] = [];
      groups[loc].push(emp);
    });
    return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
  }, [employees]);

  if (loading) return <TreeSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Team Hierarchy</h1>
        <Badge variant="outline" className="text-sm">{employees.length} members</Badge>
      </div>

      <div className="flex flex-col items-center">
        {/* Manager root node */}
        <div className="flex items-center gap-2.5 px-5 py-3 rounded-xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-700 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center">
            <Crown className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.name || 'Manager'}</p>
            <p className="text-[11px] text-muted-foreground">Admin</p>
          </div>
        </div>

        {/* Vertical line from manager */}
        <div className="w-px h-6 bg-border" />

        {/* Horizontal connector bar */}
        {locationGroups.length > 1 && (
          <div className="relative w-full max-w-4xl">
            <div className="absolute left-1/2 -translate-x-1/2 h-px bg-border"
              style={{ width: `${Math.min(90, (locationGroups.length - 1) * 25)}%` }}
            />
          </div>
        )}

        {/* Location cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full mt-2">
          {locationGroups.map(([location, emps]) => (
            <div key={location} className="flex flex-col items-center">
              {/* Vertical line into location */}
              <div className="w-px h-4 bg-border" />

              {/* Location card with employees inside */}
              <div className="w-full rounded-xl border border-border overflow-hidden">
                {/* Location header */}
                <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-950/30 border-b border-border">
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                    <MapPin className="h-3 w-3 text-white" />
                  </div>
                  <span className="font-medium text-xs">{location}</span>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-auto">{emps.length}</Badge>
                </div>

                {/* Employees list */}
                <div className="divide-y divide-border">
                  {emps.map((emp) => (
                    <div key={emp.id} className="flex items-center gap-2 px-3 py-1.5">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                        <User className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-xs font-medium truncate">{emp.name}</span>
                      {emp.employeeCode && (
                        <span className="text-[10px] text-muted-foreground font-mono ml-auto shrink-0">{emp.employeeCode}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function TableSkeleton({ title = true, cols = 5, rows = 8, actions = false, tabs = false }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        {title && <Skeleton className="h-8 w-40" />}
        <Skeleton className="h-9 w-28" />
      </div>

      {tabs && (
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-20 rounded-md" />
          ))}
        </div>
      )}

      <div className="rounded-md border">
        <div className="border-b px-4 py-3 flex gap-4">
          {Array.from({ length: cols }).map((_, i) => (
            <Skeleton key={i} className="h-4 flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="px-4 py-3 flex items-center gap-4 border-b last:border-0"
            style={{ opacity: 1 - i * 0.08 }}
          >
            {Array.from({ length: cols }).map((_, j) => (
              <Skeleton key={j} className="h-4 flex-1" />
            ))}
            {actions && (
              <div className="flex gap-1">
                <Skeleton className="h-8 w-8 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

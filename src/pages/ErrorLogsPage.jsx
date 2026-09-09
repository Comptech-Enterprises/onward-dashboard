import { useState, useEffect, useCallback, Fragment } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2, ChevronDown, ChevronRight, AlertCircle, AlertTriangle, Info, ServerCrash, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';
import api from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

const LEVEL_CONFIG = {
  error: { color: 'bg-red-500', badge: 'destructive', icon: AlertCircle, text: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/20', border: 'border-l-red-500' },
  warn: { color: 'bg-amber-500', badge: 'outline', icon: AlertTriangle, text: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/20', border: 'border-l-amber-500' },
  info: { color: 'bg-blue-500', badge: 'secondary', icon: Info, text: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/20', border: 'border-l-blue-500' },
};

function LogSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-9 w-32 rounded-md" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-l-4 p-4 space-y-2" style={{ opacity: 1 - i * 0.12 }}>
            <div className="flex items-center gap-3">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-4 w-16 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex items-center gap-3 pl-8">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ErrorLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState('all');
  const [expanded, setExpanded] = useState(new Set());

  const load = useCallback(async () => {
    try {
      const query = levelFilter !== 'all' ? `?level=${levelFilter}` : '';
      const data = await api.get(`/error-logs${query}`);
      setLogs(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load error logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [levelFilter]);

  useEffect(() => { load(); }, [load]);

  function toggleExpand(id) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/error-logs/${id}`);
      setLogs((prev) => prev.filter((l) => l.id !== id));
      toast.success('Log entry removed');
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <LogSkeleton />;

  const counts = { error: 0, warn: 0, info: 0 };
  logs.forEach((l) => { if (counts[l.level] !== undefined) counts[l.level]++; });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Error Logs</h1>
        <div className="flex items-center gap-2">
          <Select value={levelFilter} onValueChange={(v) => { setLevelFilter(v); setLoading(true); }}>
            <SelectTrigger className="w-40">
              {{ all: 'All Levels', error: 'Errors only', warn: 'Warnings only', info: 'Info only' }[levelFilter]}
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="error">Errors only</SelectItem>
              <SelectItem value="warn">Warnings only</SelectItem>
              <SelectItem value="info">Info only</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={() => { setLoading(true); load(); }}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { key: 'error', label: 'Errors', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
          { key: 'warn', label: 'Warnings', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
          { key: 'info', label: 'Info', icon: Info, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
        ].map((s) => (
          <Card key={s.key} className={`${s.bg} border-none`}>
            <CardContent className="pt-4 pb-3 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">{s.label}</p>
                  <p className={`text-2xl font-bold mt-0.5 ${s.color}`}>{counts[s.key]}</p>
                </div>
                <s.icon className={`h-6 w-6 ${s.color} opacity-60`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ServerCrash className="h-12 w-12 text-muted-foreground/40 mb-3" />
          <p className="text-lg font-medium text-muted-foreground">No logs found</p>
          <p className="text-sm text-muted-foreground/60 mt-1">
            {levelFilter !== 'all' ? `No ${levelFilter} level logs recorded` : 'System running clean'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => {
            const config = LEVEL_CONFIG[log.level] || LEVEL_CONFIG.info;
            const Icon = config.icon;
            const isExpanded = expanded.has(log.id);
            const timeAgo = log.created_at ? formatDistanceToNow(new Date(log.created_at), { addSuffix: true }) : '';
            const timeExact = log.created_at ? format(new Date(log.created_at), 'dd MMM yyyy, HH:mm:ss') : '-';

            return (
              <div
                key={log.id}
                className={`rounded-lg border border-l-4 ${config.border} transition-colors hover:bg-muted/30`}
              >
                <div
                  className="flex items-start gap-3 p-3 cursor-pointer"
                  onClick={() => log.stack && toggleExpand(log.id)}
                >
                  <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${config.text}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={config.badge} className="text-[10px] px-1.5 py-0 uppercase">{log.level}</Badge>
                      {log.method && <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-mono">{log.method}</Badge>}
                      {log.endpoint && <span className="text-xs font-mono text-muted-foreground truncate">{log.endpoint}</span>}
                    </div>
                    <p className="text-sm mt-1 leading-snug">{log.message}</p>
                    <p className="text-xs text-muted-foreground mt-1" title={timeExact}>{timeAgo || timeExact}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {log.stack && (
                      isExpanded
                        ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        : <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => { e.stopPropagation(); handleDelete(log.id); }}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>
                {isExpanded && log.stack && (
                  <div className="border-t mx-3 mb-3">
                    <pre className="text-xs font-mono whitespace-pre-wrap p-3 bg-muted/40 rounded-b-md max-h-48 overflow-auto mt-2">
                      {log.stack}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import api from '@/lib/api';

const LEVEL_COLORS = {
  error: 'destructive',
  warn: 'outline',
  info: 'secondary',
};

export default function ErrorLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState('all');
  const [expanded, setExpanded] = useState(new Set());

  const load = useCallback(async () => {
    try {
      const query = levelFilter !== 'all' ? `?level=${levelFilter}` : '';
      const data = await api.get(`/error-logs${query}`);
      setLogs(data);
    } catch {
      toast.error('Failed to load error logs');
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

  if (loading) return <div className="text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Error Logs</h1>
        <div className="flex items-center gap-2">
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="warn">Warning</SelectItem>
              <SelectItem value="info">Info</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8" />
            <TableHead>Timestamp</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Message</TableHead>
            <TableHead>Endpoint</TableHead>
            <TableHead>Method</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                No error logs
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <>
                <TableRow key={log.id} className="cursor-pointer" onClick={() => toggleExpand(log.id)}>
                  <TableCell>
                    {log.stack ? (
                      expanded.has(log.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )
                    ) : null}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {log.created_at ? format(new Date(log.created_at), 'dd MMM HH:mm:ss') : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={LEVEL_COLORS[log.level] || 'secondary'}>{log.level}</Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{log.message}</TableCell>
                  <TableCell className="font-mono text-sm">{log.endpoint || '-'}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{log.method || '-'}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(log.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
                {expanded.has(log.id) && log.stack && (
                  <TableRow key={`${log.id}-stack`}>
                    <TableCell colSpan={7} className="bg-muted/50">
                      <pre className="text-xs font-mono whitespace-pre-wrap p-3 max-h-48 overflow-auto">
                        {log.stack}
                      </pre>
                    </TableCell>
                  </TableRow>
                )}
              </>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

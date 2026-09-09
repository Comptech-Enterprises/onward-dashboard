import { useState, useEffect, useCallback } from 'react';
import TableSkeleton from '@/components/skeletons/TableSkeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Bell, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import api from '@/lib/api';

const TYPE_COLORS = {
  info: 'secondary',
  warning: 'outline',
  error: 'destructive',
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', type: 'info', userId: '' });

  const load = useCallback(async () => {
    try {
      const [alertData, empData] = await Promise.all([
        api.get('/alerts'),
        api.get('/users/employees'),
      ]);
      setAlerts(alertData);
      setEmployees(empData);
    } catch {
      toast.error('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate() {
    if (!form.title.trim()) {
      toast.error('Title required');
      return;
    }
    try {
      await api.post('/alerts', {
        title: form.title,
        body: form.body || undefined,
        type: form.type,
        userId: form.userId || undefined,
      });
      toast.success('Alert created');
      setCreateOpen(false);
      setForm({ title: '', body: '', type: 'info', userId: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function markAllRead() {
    try {
      await api.post('/alerts/read-all');
      toast.success('All marked read');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <TableSkeleton cols={4} rows={6} actions />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Alerts</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4 mr-2" />
            Mark All Read
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Alert
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">No alerts</p>
        ) : (
          alerts.map((alert) => (
            <Card key={alert.id} className={alert.read ? 'opacity-60' : ''}>
              <CardContent className="py-4 flex items-start gap-4">
                <Bell className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={TYPE_COLORS[alert.type]}>{alert.type}</Badge>
                    <span className="font-medium text-sm">{alert.title}</span>
                    {!alert.userId && (
                      <Badge variant="outline" className="text-xs">Broadcast</Badge>
                    )}
                  </div>
                  {alert.body && (
                    <p className="text-sm text-muted-foreground">{alert.body}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {alert.createdAt ? format(new Date(alert.createdAt), 'dd MMM yyyy, HH:mm') : ''}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Alert</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Body (optional)</Label>
              <Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Target</Label>
              <Select value={form.userId} onValueChange={(v) => setForm({ ...form, userId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Broadcast (all employees)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Broadcast</SelectItem>
                  {employees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import TableSkeleton from '@/components/skeletons/TableSkeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { format } from 'date-fns';
import api from '@/lib/api';

const STATUS_COLORS = {
  Unattended: 'destructive',
  'In progress': 'outline',
  Resolved: 'secondary',
};

const STATUSES = ['Unattended', 'In progress', 'Resolved'];
const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:4000';

export default function IssuesPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photoUrl, setPhotoUrl] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await api.get('/issues');
      setIssues(data);
    } catch {
      toast.error('Failed to load issues');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(issueId, status) {
    try {
      await api.put(`/issues/${issueId}/status`, { status });
      setIssues((prev) => prev.map((i) => (i.id === issueId ? { ...i, status } : i)));
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <TableSkeleton cols={5} rows={6} actions />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Issues</h1>

      <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Photo</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {issues.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                No issues reported
              </TableCell>
            </TableRow>
          ) : (
            issues.map((issue) => (
              <TableRow key={issue.id}>
                <TableCell className="font-medium">{issue.employeeName}</TableCell>
                <TableCell>{issue.location}</TableCell>
                <TableCell>
                  <Badge variant="outline">{issue.category}</Badge>
                </TableCell>
                <TableCell className="max-w-xs truncate">{issue.notes || '-'}</TableCell>
                <TableCell>
                  {issue.photo ? (
                    <button
                      onClick={() => setPhotoUrl(`${API_URL}${issue.photo}`)}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      View
                    </button>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell>
                  <Select value={issue.status} onValueChange={(v) => updateStatus(issue.id, v)}>
                    <SelectTrigger className="w-32">
                      <Badge variant={STATUS_COLORS[issue.status]}>{issue.status}</Badge>
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {issue.createdAt ? format(new Date(issue.createdAt), 'dd MMM, HH:mm') : '-'}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      </div>

      <Dialog open={!!photoUrl} onOpenChange={() => setPhotoUrl(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Issue Photo</DialogTitle>
          </DialogHeader>
          {photoUrl && (
            <img src={photoUrl} alt="Issue" className="w-full rounded-md" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

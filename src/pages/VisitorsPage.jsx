import { useState, useEffect, useCallback } from 'react';
import TableSkeleton from '@/components/skeletons/TableSkeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await api.get('/visitors');
      setVisitors(data);
    } catch {
      toast.error('Failed to load visitors');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <TableSkeleton cols={4} rows={6} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Visitors & VAS</h1>

      <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Employee</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Facility</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Aggregator</TableHead>
            <TableHead>Guest</TableHead>
            <TableHead>Arrival</TableHead>
            <TableHead>Punch Out</TableHead>
            <TableHead>Seats</TableHead>
            <TableHead>Amount (excl. GST)</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>TM Invoice</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visitors.length === 0 ? (
            <TableRow>
              <TableCell colSpan={13} className="text-center text-muted-foreground">
                No visitor entries
              </TableCell>
            </TableRow>
          ) : (
            visitors.map((v) => {
              const amount = v.amountReceived != null ? v.amountReceived : (v.paymentAmount || 0);
              const isTechMonk = v.invoiceTechMonk === 'Yes';
              return (
                <TableRow key={v.id}>
                  <TableCell>{v.date || '-'}</TableCell>
                  <TableCell className="font-medium">{v.employeeName}</TableCell>
                  <TableCell>{v.location}</TableCell>
                  <TableCell>{v.facilityType || '-'}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-primary/10 text-primary">
                      {v.source || 'Direct'}
                    </span>
                  </TableCell>
                  <TableCell>{v.aggregator && v.aggregator !== 'NA' ? v.aggregator : '-'}</TableCell>
                  <TableCell>{v.guestName || '-'}</TableCell>
                  <TableCell>{v.arrivalTime || '-'}</TableCell>
                  <TableCell>{v.punchOutTime || '-'}</TableCell>
                  <TableCell>{v.seats || 1}</TableCell>
                  <TableCell className="font-semibold text-emerald-600">
                    ₹{Number(amount).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell>{v.payment || '-'}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                      isTechMonk ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {v.invoiceTechMonk || 'No'}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}

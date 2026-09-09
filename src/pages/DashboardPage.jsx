import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, ClipboardList, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import DashboardSkeleton from '@/components/skeletons/DashboardSkeleton';

export default function DashboardPage() {
  const [stats, setStats] = useState({ employees: 0, tasks: 0, openIssues: 0, completionPct: 0 });
  const [summaryRows, setSummaryRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [users, tasks, issues, summary] = await Promise.all([
          api.get('/users'),
          api.get('/tasks'),
          api.get('/issues'),
          api.get('/summary'),
        ]);

        const employees = users.filter((u) => u.role === 'employee');
        const openIssues = issues.filter((i) => i.status !== 'Resolved');

        const rows = summary.rows || [];
        const totalDone = rows.reduce((s, r) => s + r.done, 0);
        const totalAll = rows.reduce((s, r) => s + r.total, 0);
        const pct = totalAll ? Math.round((totalDone / totalAll) * 100) : 0;

        setStats({
          employees: employees.length,
          tasks: tasks.length,
          openIssues: openIssues.length,
          completionPct: pct,
        });
        setSummaryRows(rows.sort((a, b) => b.pct - a.pct).slice(0, 8));
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const cards = [
    { title: 'Employees', value: stats.employees, icon: Users, color: 'text-blue-600' },
    { title: 'Total Tasks', value: stats.tasks, icon: ClipboardList, color: 'text-violet-600' },
    { title: 'Open Issues', value: stats.openIssues, icon: AlertTriangle, color: 'text-amber-600' },
    { title: "Today's Completion", value: `${stats.completionPct}%`, icon: CheckCircle, color: 'text-green-600' },
  ];

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Card key={c.title}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{c.title}</p>
                  <p className="text-3xl font-bold mt-1">{c.value}</p>
                </div>
                <c.icon className={`h-8 w-8 ${c.color} opacity-80`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Today's Summary</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Done</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summaryRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No data for today
                  </TableCell>
                </TableRow>
              ) : (
                summaryRows.map((r) => (
                  <TableRow key={r.name}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{r.location}</TableCell>
                    <TableCell className="text-right">{r.done}</TableCell>
                    <TableCell className="text-right">{r.total}</TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          r.pct >= 80
                            ? 'text-green-600'
                            : r.pct >= 50
                              ? 'text-amber-600'
                              : 'text-red-600'
                        }
                      >
                        {r.pct}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

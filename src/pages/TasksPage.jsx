import { useState, useEffect, useCallback, useMemo, Fragment } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { Plus, Pencil, Trash2, UserPlus, ChevronDown, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import TableSkeleton from '@/components/skeletons/TableSkeleton';

const FREQUENCIES = ['daily', 'weekly', 'monthly'];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const [completions, setCompletions] = useState({});
  const [completionDate, setCompletionDate] = useState(todayStr());
  const [expandedTaskId, setExpandedTaskId] = useState(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', frequency: 'daily', weekday: '', monthDay: '' });
  const [newCategory, setNewCategory] = useState('');
  const [useNewCategory, setUseNewCategory] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignTaskId, setAssignTaskId] = useState(null);
  const [assignedUserIds, setAssignedUserIds] = useState([]);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState(null);

  const empMap = useMemo(() => {
    const m = {};
    employees.forEach((e) => { m[e.id] = e; });
    return m;
  }, [employees]);

  const load = useCallback(async () => {
    try {
      const [taskData, empData] = await Promise.all([
        api.get('/tasks'),
        api.get('/users/employees'),
      ]);
      setTasks(taskData);
      setEmployees(empData);
      const cats = [...new Set(taskData.map((t) => t.category))].sort();
      setCategories(cats);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCompletions = useCallback(async () => {
    try {
      const data = await api.get(`/completions/all?date=${completionDate}`);
      setCompletions(data);
    } catch {
      // completions fetch is secondary, don't block
    }
  }, [completionDate]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadCompletions(); }, [loadCompletions]);

  const filtered = activeCategory === 'All' ? tasks : tasks.filter((t) => t.category === activeCategory);

  // Build per-task completion info: { taskId: [{ userId, name, location, completed_at }] }
  const taskCompletions = useMemo(() => {
    const result = {};
    for (const [userId, taskMap] of Object.entries(completions)) {
      for (const [taskId, completed_at] of Object.entries(taskMap)) {
        if (!result[taskId]) result[taskId] = [];
        const emp = empMap[userId];
        result[taskId].push({
          userId,
          name: emp?.name || userId,
          location: emp?.location || '',
          completed_at,
        });
      }
    }
    // Sort each task's completions by time
    for (const list of Object.values(result)) {
      list.sort((a, b) => (a.completed_at || '').localeCompare(b.completed_at || ''));
    }
    return result;
  }, [completions, empMap]);

  function openCreate() {
    setEditing(null);
    setForm({ name: '', category: categories[0] || '', frequency: 'daily', weekday: '', monthDay: '' });
    setUseNewCategory(false);
    setNewCategory('');
    setDialogOpen(true);
  }

  function openEdit(task) {
    setEditing(task);
    setForm({
      name: task.name,
      category: task.category,
      frequency: task.frequency || 'daily',
      weekday: task.weekday || '',
      monthDay: task.month_day || '',
    });
    setUseNewCategory(false);
    setDialogOpen(true);
  }

  async function handleSave() {
    const category = useNewCategory ? newCategory.trim() : form.category;
    if (!form.name.trim() || !category) {
      toast.error('Name and category required');
      return;
    }

    try {
      if (editing) {
        await api.put(`/tasks/${editing.id}`, { ...form, category });
        toast.success('Task updated');
      } else {
        await api.post('/tasks', {
          name: form.name,
          category,
          frequency: form.frequency,
          weekday: form.weekday || undefined,
          monthDay: form.monthDay || undefined,
          assignTo: 'all',
        });
        toast.success('Task created');
      }
      setDialogOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleDelete() {
    try {
      await api.delete(`/tasks/${deleteTaskId}`);
      toast.success('Task deleted');
      setDeleteOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  function openAssign(task) {
    setAssignTaskId(task.id);
    const empWithTask = employees.filter((e) => e.taskIds?.includes(task.id));
    setAssignedUserIds(empWithTask.map((e) => e.id));
    setAssignOpen(true);
  }

  async function handleAssignToggle(userId) {
    const isAssigned = assignedUserIds.includes(userId);
    try {
      if (isAssigned) {
        await api.delete(`/tasks/${assignTaskId}/assign/${userId}`);
        setAssignedUserIds((prev) => prev.filter((id) => id !== userId));
      } else {
        await api.post(`/tasks/${assignTaskId}/assign`, { userIds: [userId] });
        setAssignedUserIds((prev) => [...prev, userId]);
      }
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <TableSkeleton cols={5} rows={8} tabs actions />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="comp-date" className="text-sm text-muted-foreground whitespace-nowrap hidden sm:inline">Completions for</Label>
            <Input
              id="comp-date"
              type="date"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              className="w-40"
            />
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="All">All ({tasks.length})</TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {cat} ({tasks.filter((t) => t.category === cat).length})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8"></TableHead>
            <TableHead>Task</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Frequency</TableHead>
            <TableHead>Completed By</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No tasks
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((task) => {
              const comps = taskCompletions[task.id] || [];
              const isExpanded = expandedTaskId === task.id;
              const hasCompletions = comps.length > 0;

              return (
                <Fragment key={task.id}>
                  <TableRow className={hasCompletions ? 'cursor-pointer' : ''} onClick={() => hasCompletions && setExpandedTaskId(isExpanded ? null : task.id)}>
                    <TableCell className="w-8 pr-0">
                      {hasCompletions ? (
                        isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      ) : null}
                    </TableCell>
                    <TableCell className="font-medium max-w-md">{task.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{task.category}</Badge>
                    </TableCell>
                    <TableCell className="capitalize">{task.frequency}</TableCell>
                    <TableCell>
                      {hasCompletions ? (
                        <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          {comps.length} {comps.length === 1 ? 'person' : 'people'}
                        </Badge>
                      ) : (
                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Circle className="h-3 w-3" />
                          Not done
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(task)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openAssign(task)}>
                        <UserPlus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeleteTaskId(task.id);
                          setDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  {isExpanded && comps.map((c, i) => (
                    <TableRow key={`${task.id}-comp-${i}`} className="bg-muted/40">
                      <TableCell></TableCell>
                      <TableCell colSpan={2} className="text-sm pl-8">
                        <span className="font-medium">{c.name}</span>
                        {c.location && <span className="text-muted-foreground ml-2">({c.location})</span>}
                      </TableCell>
                      <TableCell colSpan={2} className="text-sm text-muted-foreground">
                        Completed at {formatTime(c.completed_at)}
                      </TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  ))}
                </Fragment>
              );
            })
          )}
        </TableBody>
      </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Task' : 'Add Task'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Task Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter task name"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              {!useNewCategory ? (
                <div className="flex gap-2">
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm" onClick={() => setUseNewCategory(true)}>
                    New
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="New category name"
                    className="flex-1"
                  />
                  <Button variant="outline" size="sm" onClick={() => setUseNewCategory(false)}>
                    Existing
                  </Button>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Frequency</Label>
              <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCIES.map((f) => (
                    <SelectItem key={f} value={f} className="capitalize">{f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Task?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will remove the task and unassign it from all employees. This cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Dialog */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Employees</DialogTitle>
          </DialogHeader>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {employees.map((emp) => (
              <label key={emp.id} className="flex items-center gap-3 p-2 rounded hover:bg-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={assignedUserIds.includes(emp.id)}
                  onChange={() => handleAssignToggle(emp.id)}
                  className="rounded"
                />
                <span className="text-sm">{emp.name}</span>
                <span className="text-xs text-muted-foreground ml-auto">{emp.location}</span>
              </label>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => { setAssignOpen(false); load(); }}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

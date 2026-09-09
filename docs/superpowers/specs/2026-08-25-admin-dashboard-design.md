# Onwards Admin Dashboard — Design Spec

**Date:** 2026-08-25
**Status:** Approved
**Stack:** Vite + React 18 + React Router v6 + Tailwind CSS v4 + shadcn/ui

## Overview

Manager-facing admin dashboard for the Onwards facility management platform. Connects to the existing Express + DynamoDB backend at `/api/*`. Managers use this to manage tasks, users, issues, visitors, alerts, daily summaries, and system error logs.

## Scope

### Pages

1. **Login** — username/password form, JWT auth, no sidebar
2. **Dashboard** — overview: stat cards (total tasks, employees, open issues, today's completion %), quick glance
3. **Tasks** — list tasks grouped by category, CRUD tasks, create new categories, assign/unassign employees per task
4. **Users** — list employees, create/delete users, view assigned task count
5. **Issues** — employee-reported issues with photo preview, status management (Unattended/In progress/Resolved)
6. **Visitors** — visitor log table with date filter
7. **Alerts** — view alerts, create broadcast or per-user alerts
8. **Summary** — daily completion summary table per employee, date picker, "Send Email" button
9. **Error Logs** — system error log viewer with severity filter, expandable stack traces (new feature)

### Out of Scope (v1)

- Employee-facing web views (employees use mobile app)
- Real-time WebSocket updates
- Dark mode toggle (can add later)
- Photo upload from dashboard
- Review checks management

## Architecture

### Frontend

```
dashboard/
  src/
    components/
      layout/
        AppLayout.jsx    — sidebar + top bar shell, <Outlet/>
        Sidebar.jsx      — nav links with active state
        TopBar.jsx       — alerts bell (unread count), user dropdown
      ui/                — shadcn/ui components
    pages/
      LoginPage.jsx
      DashboardPage.jsx
      TasksPage.jsx
      UsersPage.jsx
      IssuesPage.jsx
      VisitorsPage.jsx
      AlertsPage.jsx
      SummaryPage.jsx
      ErrorLogsPage.jsx
    context/
      AuthContext.jsx    — JWT + user state, login/logout methods
    lib/
      api.js             — fetch wrapper, auto Bearer header, base URL from env
      utils.js           — date formatters, helpers
    hooks/
      useAuth.js         — convenience hook for AuthContext
    App.jsx              — React Router setup
    main.jsx             — entry point
```

### State Management

No global state library. Each page fetches data on mount via `useEffect` + local `useState`. Auth state lives in `AuthContext` (token + user object in localStorage).

### API Communication

Thin `api.js` wrapper around `fetch`:
- Reads `VITE_API_URL` from environment
- Auto-attaches `Authorization: Bearer <token>` header
- Returns parsed JSON
- On 401 response, clears auth and redirects to login

### Routing

React Router v6 with layout routes:

```
/login              — LoginPage (public)
/                   — AppLayout (protected, requires auth)
  /                 — DashboardPage (index)
  /tasks            — TasksPage
  /users            — UsersPage
  /issues           — IssuesPage
  /visitors         — VisitorsPage
  /alerts           — AlertsPage
  /summary          — SummaryPage
  /error-logs       — ErrorLogsPage
```

### Layout

- **Sidebar** (fixed left, ~240px): app logo/name at top, nav links with icons, active link highlighted
- **Top bar** (fixed top, right of sidebar): alerts bell with unread count badge, user name + role, logout dropdown
- **Content area**: scrollable, padded, renders current page

## Page Details

### Login

- Username + password fields, submit button
- Calls `POST /api/auth/login`, stores JWT + user in AuthContext/localStorage
- Redirects to `/` on success
- Shows error toast on failure

### Dashboard

- 4 stat cards in a grid:
  - Total employees (from `GET /api/users`)
  - Total tasks (from `GET /api/tasks`)
  - Open issues count (from `GET /api/issues`, filtered by status != Resolved)
  - Today's completion % (from `GET /api/summary?date=today`)
- Completion summary table (top 5 employees by completion %)

### Tasks

- Category filter tabs (Washroom, Pantry, Common Areas, Infra & Safety, Soft Services + any new)
- Table: task name, frequency, assigned employee count, actions (edit, delete)
- "Add Task" button opens dialog: name, category (select or type new), frequency, assign to (all / specific employees)
- Edit dialog: same fields pre-filled
- Delete: confirmation dialog, cascades assignment cleanup (backend handles)
- Assign/unassign: dialog showing employee checkboxes

### Users

- Table: name, username, employee code, location, phone, assigned task count, actions
- "Add Employee" button: dialog with name, username, password, employee code, location, phone
- Delete: confirmation dialog (cannot delete self, must keep 1 manager)

### Issues

- Table: employee name, location, category, description, status badge, photo thumbnail, created date
- Status dropdown per row: Unattended (red) / In progress (yellow) / Resolved (green)
- Click photo thumbnail to view full size in dialog
- Sorted by newest first

### Visitors

- Table: date, employee name, location, facility type, aggregator, guest name, arrival/punch-out time, seats, payment
- Date picker filter (defaults to today)
- Sorted by newest first

### Alerts

- List of alerts: type badge (info/warning/error), title, body, created date, read status
- "Create Alert" button: dialog with title, body, type select, target (broadcast or select employee)
- "Mark All Read" button

### Summary

- Date picker (defaults to today)
- Table: employee name, location, done count, total count, progress %, on-time status
- "Send Summary Email" button: sends current table data via `POST /api/summary/email`
- Success/failure toast

### Error Logs

- Table: timestamp, level badge (error/warn/info), message, endpoint, method
- Click row to expand and show full stack trace
- Severity filter dropdown
- Sorted by newest first
- Delete button per entry (clear resolved errors)

## Backend Changes — Error Logs

### New DynamoDB Table

```
Table: onwards_error_logs
  PK: id (S)
  Attributes: level (S), message (S), stack (S), endpoint (S), method (S), status_code (N), created_at (S)
  GSI: level-index (PK: level, SK: created_at) — filter by severity
```

### New Files

- `src/controllers/errorLogController.js` — list, delete
- `src/routes/errorLogs.js` — `GET /api/error-logs`, `DELETE /api/error-logs/:id`

### Modified Files

- `src/config/db.js` — add `ERROR_LOGS` to Tables
- `src/config/initDb.js` — add table definition
- `src/server.js` — register route, enhance error middleware to write errors to DynamoDB

### Error Capture

Enhanced global error middleware in `server.js`:
- Catches unhandled errors
- Writes `{ id, level: "error", message, stack, endpoint: req.path, method: req.method, status_code: 500, created_at }` to error_logs table
- Still returns 500 JSON response to client

### API

- `GET /api/error-logs?level=error&limit=50` — list, optional filters, manager-only
- `DELETE /api/error-logs/:id` — remove single entry, manager-only

## shadcn/ui Components Needed

Button, Input, Label, Select, Dialog, Table, Badge, Card, Tabs, DropdownMenu, Toast (Sonner), Alert, Avatar, Separator

## Environment Variables

```
VITE_API_URL=http://localhost:4000/api
```

## Dependencies

```
react, react-dom, react-router-dom
tailwindcss, @tailwindcss/vite
shadcn/ui (via CLI init)
lucide-react (icons)
sonner (toast notifications)
date-fns (date formatting)
```

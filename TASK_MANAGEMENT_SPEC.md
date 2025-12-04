# Simple & Minimal Enterprise Task Management System – Specification

## 1. System Architecture
- **Frontend**: React (Vite) + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (via Knex.js)
- **Authentication**: JWT (Existing)

## 2. Database Structure

### A. Existing Tables (Refined Usage)
**`tasks`**
- `id` (UUID)
- `title` (String) - *Required*
- `status` (Enum: 'pending', 'in_progress', 'completed') - *Mapped to To Do, Doing, Done*
- `due_date` (Timestamp) - *Required*
- `priority` (Enum) - *Hidden under "More Options"*
- `description` (Text) - *Hidden under "More Options"*
- `created_by` (UUID)
- `company_id` (UUID)

**`task_assignments`**
- `task_id` (UUID)
- `assignee_user_id` (UUID)

### B. New Tables
**`leave_requests`**
- `id` (UUID, PK)
- `user_id` (UUID, FK -> users.id)
- `company_id` (UUID, FK -> companies.id)
- `type` (Enum: 'sick', 'vacation', 'family', 'one_day')
- `start_date` (Date)
- `end_date` (Date)
- `reason` (Text)
- `status` (Enum: 'pending', 'approved', 'rejected')
- `manager_comment` (Text, Optional)
- `created_at` (Timestamp)

## 3. API Endpoints

### A. Tasks Module
- `GET /api/tasks` - Get tasks (supports filters: status, date).
- `POST /api/tasks` - Create a new task (Minimal fields: title, deadline, assignee).
- `PATCH /api/tasks/:id/status` - Update status (Drag & Drop action).
- `PUT /api/tasks/:id` - Update full details.
- `DELETE /api/tasks/:id` - Delete task.

### B. Leave Requests Module
- `GET /api/leaves` - Get my leaves (Employee) or Department leaves (Manager).
- `POST /api/leaves` - Submit a request.
- `PATCH /api/leaves/:id/status` - Approve/Reject (Manager only).

## 4. UI/UX Design & Screens

### A. Main Dashboard
- **Layout**: Sidebar (Minimal) + Main Content Area.
- **Widgets**:
  - "My Active Tasks" (List view, top 3).
  - "Quick Actions": [New Task], [Request Leave].
  - "Leave Status": Small card showing pending requests.

### B. Task Board (Kanban)
- **Columns**:
  1. **To Do** (Status: `pending`)
  2. **Doing** (Status: `in_progress`)
  3. **Done** (Status: `completed`)
- **Card Design**:
  - Title
  - Assignee Avatar
  - Deadline (Red if < 24h)
  - Priority Dot (if high)
- **Interactions**: Drag and drop to move between columns.

### C. Leave Request Modal
- **Fields**:
  - Reason (Dropdown)
  - Date Range (Date Picker)
  - Comment (Textarea, Optional)
- **Action**: "Submit Request" (One click).

## 5. Component Structure (React)
```
src/
  components/
    Kanban/
      Board.jsx
      Column.jsx
      TaskCard.jsx
    Leaves/
      LeaveRequestModal.jsx
      LeaveStatusCard.jsx
  pages/
    Tasks.jsx (The Kanban Board)
    Dashboard.jsx (Overview)
```

## 6. User Flows

### Task Flow
1. User clicks "+ New Task".
2. Modal opens: Title, Deadline, Assignee.
3. User clicks "Save".
4. Task appears in "To Do" column.
5. User drags task to "Doing" when starting.
6. User drags task to "Done" when finished.

### Leave Request Flow
1. User clicks "Request Leave".
2. Modal opens: Select Type, Dates.
3. User clicks "Submit".
4. Manager receives notification (or sees in Dashboard).
5. Manager clicks "Approve" or "Reject".
6. User sees status update.

## 7. Implementation Plan
1. **Database**: Create migration for `leave_requests`.
2. **Backend**: Implement `leaves.js` routes and update `tasks.js` for Kanban optimization.
3. **Frontend**:
   - Install `react-beautiful-dnd` or `@hello-pangea/dnd` (Already installed).
   - Build `TaskBoard` component.
   - Build `LeaveRequest` modal.
   - Integrate API.

# BI TASK - Corporate Task Management Platform (MVP)

## Project Overview

**BI TASK** is a web-based corporate internal task management system designed to streamline workflow, task assignment, problem reporting, and resolution tracking across organizational hierarchies.

### Vision
A clean, simple, and intuitive platform that enables companies to manage their internal operations efficiently through a role-based task management system.

### MVP Scope
- **Platform**: Web-only (NO mobile apps, NO Telegram integration)
- **Deployment**: Production-ready MVP
- **Target Users**: Corporate teams with hierarchical structure

---

## Core Features (MVP)

### ✅ Included in MVP

1. **Authentication & Authorization**
   - Email/phone + password login
   - JWT-based authentication (access + refresh tokens)
   - Role-based access control (RBAC)

2. **Superadmin Panel**
   - CRUD operations for companies
   - Company activation/deactivation
   - Company admin assignment
   - Default company settings configuration

3. **Company Admin Panel**
   - User management (CRUD)
   - Department management (CRUD)
   - Role assignment (manager, dept_head, employee)
   - Company-wide dashboard

4. **Task Management** (Core Feature)
   - Create tasks with title, description, attachments, priority, deadline
   - Assign to individuals or departments (single/multiple)
   - Task statuses: PENDING, ACCEPTED, REJECTED, IN_PROGRESS, COMPLETED, OVERDUE
   - Task list with filters and search
   - Task detail page with comments and attachments
   - Subtask creation (resolutions)

5. **Employee Actions**
   - View assigned tasks
   - Accept/Reject tasks with reason
   - Complete tasks with file uploads
   - Task history view

6. **Problem Reporting Flow**
   - Employee reports issues from active tasks
   - Department Head confirmation/rejection
   - Manager creates resolutions (tasks/subtasks)

7. **Dashboards**
   - Manager: Overview cards, task status pie chart, department workload chart
   - Role-specific views

8. **Audit Logging**
   - Track all create/update/delete operations

9. **File Management**
   - Upload/download via S3 or local storage
   - Support for images, documents, videos

10. **Search & Filters**
    - Task filtering by status, priority, assignee, department
    - User search and filtering

### ❌ NOT Included in MVP

- Telegram bot integration
- Attendance tracking (GPS/Face ID)
- Broadcast messaging
- Multi-branch support
- Email/Telegram notifications
- Advanced analytics and reporting
- Calendar view
- Gantt charts

---

## User Roles

### 1. Superadmin
**Scope**: Platform-level administration
- Manage all companies in the system
- Create/edit/deactivate companies
- Assign Company Admins
- Cannot access internal company data/tasks

### 2. Company Admin
**Scope**: Company-level administration
- Manage company users (CRUD)
- Manage departments (CRUD)
- Assign roles to users
- View company-wide statistics
- Configure company settings

### 3. Manager (Rahbar)
**Scope**: Task coordination and problem resolution
- Create, edit, delete tasks
- Assign tasks to employees/departments
- View all company tasks
- Review confirmed problems
- Create resolutions and subtasks
- Access manager dashboard

### 4. Department Head (Dept Head)
**Scope**: Department oversight and problem management
- Review problems reported by department employees
- Confirm or reject problem reports
- Create subtasks for problem resolution
- Oversee department task progress

### 5. Employee
**Scope**: Task execution
- View assigned tasks
- Accept/Reject tasks with reasons
- Mark tasks as complete with uploads
- Report problems with attachments
- View personal task history

---

## Tech Stack Recommendations

### Backend
- **Framework**: Node.js (Express/NestJS) or Django/FastAPI
- **Language**: TypeScript (Node.js) or Python
- **Database**: PostgreSQL 14+
- **ORM**: Prisma (Node.js) or SQLAlchemy (Python)
- **Authentication**: JWT (jsonwebtoken/passport-jwt)
- **File Storage**: AWS S3 or MinIO (self-hosted)
- **Validation**: Zod/Joi (Node.js) or Pydantic (Python)

### Frontend
- **Framework**: React 18+ with TypeScript
- **State Management**: Zustand or Redux Toolkit
- **UI Library**: Ant Design or MUI
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Charts**: Recharts or Chart.js
- **Build Tool**: Vite

### Infrastructure
- **Web Server**: Nginx
- **Process Manager**: PM2 (Node.js) or Gunicorn (Python)
- **Containerization**: Docker + Docker Compose
- **CI/CD**: GitHub Actions or GitLab CI
- **Monitoring**: Sentry (errors) + basic logging

### Development Tools
- **API Documentation**: Swagger/OpenAPI
- **Version Control**: Git
- **Code Quality**: ESLint, Prettier (Node.js) or Black, Pylint (Python)
- **Testing**: Jest/Vitest (frontend), Jest/Pytest (backend)

---

## Project Structure

```
bi-task/
├── docs/                          # This documentation
│   ├── 01-TECHNICAL-SPEC.md      # Technical specifications
│   ├── 02-DATABASE-SCHEMA.md     # Database design
│   ├── 03-API-SPECIFICATION.md   # REST API docs
│   ├── 04-RBAC-PERMISSIONS.md    # Role-based access control
│   ├── 05-ARCHITECTURE.md        # System architecture
│   ├── 06-STATE-MACHINES.md      # Status workflows
│   ├── 07-UX-FLOWS.md            # User experience flows
│   ├── 08-USER-STORIES.md        # Development user stories
│   └── 09-SPRINT-BACKLOG.md      # Sprint planning
├── backend/                       # Backend application
├── frontend/                      # Frontend application
├── docker-compose.yml            # Local development setup
└── README.md                     # This file
```

---

## Key Principles

### Security
- All passwords hashed with bcrypt/argon2
- JWT tokens with short expiry + refresh mechanism
- Role-based access control at API level
- Company-level data isolation
- File type validation and size limits
- SQL injection prevention via ORM

### Performance
- Indexed database queries
- Pagination for large lists
- Lazy loading for task lists
- Optimized file uploads
- Caching for static data

### Scalability
- Stateless backend (horizontal scaling)
- Modular architecture
- Database connection pooling
- Async task processing ready

### User Experience
- Clean, intuitive interface
- Responsive design (desktop-first)
- Fast page loads
- Clear error messages
- Consistent UI patterns

---

## Getting Started

### Prerequisites
- Node.js 18+ or Python 3.10+
- PostgreSQL 14+
- Docker & Docker Compose (optional)
- Git

### Quick Start
```bash
# Clone repository
git clone <repository-url>
cd bi-task

# Start with Docker Compose
docker-compose up -d

# Or manual setup - see docs/01-TECHNICAL-SPEC.md
```

---

## Documentation Index

1. **[Technical Specification](docs/01-TECHNICAL-SPEC.md)** - Detailed requirements and features
2. **[Database Schema](docs/02-DATABASE-SCHEMA.md)** - PostgreSQL schema and ER diagram
3. **[API Specification](docs/03-API-SPECIFICATION.md)** - REST API endpoints
4. **[RBAC & Permissions](docs/04-RBAC-PERMISSIONS.md)** - Role-based access matrix
5. **[System Architecture](docs/05-ARCHITECTURE.md)** - Architecture diagrams and components
6. **[State Machines](docs/06-STATE-MACHINES.md)** - Status workflows and transitions
7. **[UX Flows](docs/07-UX-FLOWS.md)** - User flows and wireframes
8. **[User Stories](docs/08-USER-STORIES.md)** - Development stories with acceptance criteria
9. **[Sprint Backlog](docs/09-SPRINT-BACKLOG.md)** - 5-sprint development plan

---

## Development Timeline

### Sprint 1 (Weeks 1-2): Foundation
- Authentication & RBAC
- Superadmin company management

### Sprint 2 (Weeks 3-4): User Management
- User CRUD
- Department CRUD
- Role assignment

### Sprint 3 (Weeks 5-6): Core Tasks
- Task creation and assignment
- Task status management
- Task list and detail pages

### Sprint 4 (Weeks 7-8): Problem Flow
- Problem reporting
- Department Head queue
- Resolution builder

### Sprint 5 (Weeks 9-10): Polish & Launch
- Dashboards and charts
- Audit logs
- Final QA and deployment

---

## License

[Specify License]

## Contact

[Specify Contact Information]

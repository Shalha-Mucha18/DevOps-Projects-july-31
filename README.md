# TeamFlow - Project & Task Management System

TeamFlow is a realistic full-stack internal application for small teams to manage projects and tasks.

This repository is intentionally designed for a DevOps technical interview. It runs locally and is feature-complete at the application layer, while leaving production infrastructure work for the candidate.

## Tech Stack

- Backend: FastAPI, SQLAlchemy, Alembic, PostgreSQL, JWT auth
- Frontend: React, Vite, TypeScript
- Storage: Local filesystem for task attachments

## Monorepo Structure

- `backend/` - FastAPI service and migrations
- `frontend/` - React web app

## Features

### Authentication

- User registration
- User login
- Refresh token endpoint
- Current user profile endpoint

### Project Management

- Create, update, delete, archive projects
- View project details
- List projects
- Search projects by name

### Task Management

- Create, update, delete tasks
- Mark complete and reopen
- Priority, due date, notes support
- Search tasks by title
- Filter tasks by status and priority

### Dashboard

- Total projects
- Active projects
- Completed projects
- Total tasks
- Completed tasks
- Overdue tasks

### File Upload

- Upload attachments to tasks
- Download attachments
- Stored locally in `backend/uploads`

### Health

- `GET /health`

## Backend Setup

1. Create and activate a Python virtual environment.
2. Install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

3. Copy environment file:

```bash
copy .env.example .env
```

4. Ensure PostgreSQL is running and create a database (example: `teamflow`).
5. Run migrations:

```bash
alembic upgrade head
```

6. Seed data:

```bash
python -m scripts.seed_data
```

7. Start the API:

```bash
uvicorn app.main:app --reload --port 8000
```

API docs:

- Swagger UI: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/api/v1/openapi.json`

Seeded users:

- `user1@example.com` ... `user5@example.com`
- Password for all: `Password123!`

## Frontend Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Copy environment file:

```bash
copy .env.example .env
```

3. Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

## API Overview

Base URL: `http://localhost:8000/api/v1`

Main routes:

- `/auth/register`
- `/auth/login`
- `/auth/refresh`
- `/auth/me`
- `/projects`
- `/projects/{project_id}`
- `/projects/{project_id}/archive`
- `/projects/{project_id}/tasks`
- `/projects/{project_id}/tasks/{task_id}`
- `/projects/{project_id}/tasks/{task_id}/complete`
- `/projects/{project_id}/tasks/{task_id}/reopen`
- `/projects/{project_id}/tasks/{task_id}/attachments`
- `/projects/{project_id}/tasks/attachments/{stored_filename}`
- `/dashboard/stats`
- `/health`

## Logging and Error Handling

Backend includes:

- Request logging middleware for incoming requests
- Failed authentication logging
- Database exception handling and logging
- Unexpected exception handling and logging
- Structured HTTP errors and validation responses

Frontend includes:

- Loading states for all key pages
- Error banners for failed requests
- Unauthorized handling with automatic logout

## Intentionally Missing Production Infrastructure

The following are intentionally excluded for the DevOps interview:

- Containerization (Docker, docker-compose)
- CI/CD pipelines (GitHub Actions, GitLab CI, Jenkins)
- IaC (Terraform, CloudFormation, CDK)
- Kubernetes, Helm, reverse proxies
- SSL/TLS and edge configuration
- Monitoring/metrics/tracing stacks
- Cloud deployment scripts and environment provisioning
- Centralized secrets/config management
- Caching, rate limiting, and advanced hardening

## Notes for Interview Use

This codebase is suitable for:

- Containerization and runtime optimization exercises
- CI/CD pipeline implementation
- Environment promotion and deployment strategy design
- Cloud architecture and managed service integration
- Operational observability and reliability improvements

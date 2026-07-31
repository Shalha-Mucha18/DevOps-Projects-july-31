from datetime import datetime, timezone

from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session, joinedload

from app.models.enums import TaskPriority, TaskStatus
from app.models.task import Task


class TaskRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get(self, task_id: int, project_id: int) -> Task | None:
        stmt = (
            select(Task)
            .options(joinedload(Task.attachments))
            .where(Task.id == task_id, Task.project_id == project_id)
        )
        return self.db.scalar(stmt)

    def list(
        self,
        project_id: int,
        title_query: str | None = None,
        status: TaskStatus | None = None,
        priority: TaskPriority | None = None,
    ) -> tuple[list[Task], int]:
        filters = [Task.project_id == project_id]

        if title_query:
            filters.append(Task.title.ilike(f"%{title_query}%"))
        if status:
            filters.append(Task.status == status)
        if priority:
            filters.append(Task.priority == priority)

        stmt = select(Task).options(joinedload(Task.attachments)).where(and_(*filters)).order_by(Task.updated_at.desc())
        count_stmt = select(func.count(Task.id)).where(and_(*filters))
        return list(self.db.scalars(stmt)), self.db.scalar(count_stmt) or 0

    def create(
        self,
        *,
        project_id: int,
        title: str,
        description: str | None,
        status: TaskStatus,
        priority: TaskPriority,
        due_date: datetime | None,
        notes: str | None,
    ) -> Task:
        task = Task(
            project_id=project_id,
            title=title,
            description=description,
            status=status,
            priority=priority,
            due_date=due_date,
            notes=notes,
        )
        self.db.add(task)
        self.db.flush()
        self.db.refresh(task)
        return task

    def delete(self, task: Task) -> None:
        self.db.delete(task)

    def get_overdue_count(self, owner_id: int) -> int:
        stmt = (
            select(func.count(Task.id))
            .join(Task.project)
            .where(
                Task.status != TaskStatus.COMPLETED,
                Task.due_date.is_not(None),
                Task.due_date < datetime.now(timezone.utc),
                Task.project.has(owner_id=owner_id),
            )
        )
        return self.db.scalar(stmt) or 0

    def count_by_owner(self, owner_id: int) -> int:
        stmt = select(func.count(Task.id)).join(Task.project).where(Task.project.has(owner_id=owner_id))
        return self.db.scalar(stmt) or 0

    def count_completed_by_owner(self, owner_id: int) -> int:
        stmt = (
            select(func.count(Task.id))
            .join(Task.project)
            .where(Task.project.has(owner_id=owner_id), Task.status == TaskStatus.COMPLETED)
        )
        return self.db.scalar(stmt) or 0

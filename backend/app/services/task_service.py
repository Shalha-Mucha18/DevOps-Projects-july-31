from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.enums import TaskStatus
from app.models.task import Task
from app.models.user import User
from app.repositories.project_repository import ProjectRepository
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate, TaskListResponse, TaskRead, TaskUpdate


class TaskService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.projects = ProjectRepository(db)
        self.tasks = TaskRepository(db)

    def _assert_project_access(self, project_id: int, user_id: int) -> None:
        project = self.projects.get(project_id, user_id)
        if not project:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    def create_task(self, current_user: User, project_id: int, payload: TaskCreate) -> TaskRead:
        self._assert_project_access(project_id, current_user.id)
        task = self.tasks.create(
            project_id=project_id,
            title=payload.title,
            description=payload.description,
            status=payload.status,
            priority=payload.priority,
            due_date=payload.due_date,
            notes=payload.notes,
        )
        self.db.commit()
        task = self.tasks.get(task.id, project_id)
        return TaskRead.model_validate(task)

    def list_tasks(
        self,
        current_user: User,
        project_id: int,
        title_query: str | None,
        status_filter,
        priority_filter,
    ) -> TaskListResponse:
        self._assert_project_access(project_id, current_user.id)
        items, total = self.tasks.list(
            project_id=project_id,
            title_query=title_query,
            status=status_filter,
            priority=priority_filter,
        )
        return TaskListResponse(items=[TaskRead.model_validate(item) for item in items], total=total)

    def get_task(self, current_user: User, project_id: int, task_id: int) -> Task:
        self._assert_project_access(project_id, current_user.id)
        task = self.tasks.get(task_id, project_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
        return task

    def update_task(self, current_user: User, project_id: int, task_id: int, payload: TaskUpdate) -> TaskRead:
        task = self.get_task(current_user, project_id, task_id)
        data = payload.model_dump(exclude_unset=True)
        for field, value in data.items():
            setattr(task, field, value)
        self.db.commit()
        self.db.refresh(task)
        return TaskRead.model_validate(task)

    def mark_complete(self, current_user: User, project_id: int, task_id: int) -> TaskRead:
        task = self.get_task(current_user, project_id, task_id)
        task.status = TaskStatus.COMPLETED
        self.db.commit()
        self.db.refresh(task)
        return TaskRead.model_validate(task)

    def reopen(self, current_user: User, project_id: int, task_id: int) -> TaskRead:
        task = self.get_task(current_user, project_id, task_id)
        task.status = TaskStatus.IN_PROGRESS
        self.db.commit()
        self.db.refresh(task)
        return TaskRead.model_validate(task)

    def delete_task(self, current_user: User, project_id: int, task_id: int) -> None:
        task = self.get_task(current_user, project_id, task_id)
        self.tasks.delete(task)
        self.db.commit()

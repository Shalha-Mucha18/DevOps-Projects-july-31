from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.enums import TaskPriority, TaskStatus
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate, TaskListResponse
from app.services.file_service import FileService
from app.services.task_service import TaskService

router = APIRouter(prefix="/projects/{project_id}/tasks", tags=["Tasks"])


@router.get("", response_model=TaskListResponse)
def list_tasks(
    project_id: int,
    query: str | None = Query(default=None, description="Search tasks by title"),
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    priority_filter: TaskPriority | None = Query(default=None, alias="priority"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskListResponse:
    return TaskService(db).list_tasks(current_user, project_id, query, status_filter, priority_filter)


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(
    project_id: int,
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    return TaskService(db).create_task(current_user, project_id, payload)


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    project_id: int,
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    task = TaskService(db).get_task(current_user, project_id, task_id)
    return TaskRead.model_validate(task)


@router.put("/{task_id}", response_model=TaskRead)
def update_task(
    project_id: int,
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    return TaskService(db).update_task(current_user, project_id, task_id, payload)


@router.patch("/{task_id}/complete", response_model=TaskRead)
def mark_complete(
    project_id: int,
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    return TaskService(db).mark_complete(current_user, project_id, task_id)


@router.patch("/{task_id}/reopen", response_model=TaskRead)
def reopen_task(
    project_id: int,
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    return TaskService(db).reopen(current_user, project_id, task_id)


@router.delete("/{task_id}", response_model=MessageResponse)
def delete_task(
    project_id: int,
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    TaskService(db).delete_task(current_user, project_id, task_id)
    return MessageResponse(message="Task deleted")


@router.post("/{task_id}/attachments", response_model=TaskRead)
def upload_attachment(
    project_id: int,
    task_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    FileService(db).upload_task_attachment(current_user=current_user, project_id=project_id, task_id=task_id, file=file)
    task = TaskService(db).get_task(current_user, project_id, task_id)
    return TaskRead.model_validate(task)


@router.get("/attachments/{stored_filename}")
def download_attachment(
    project_id: int,
    stored_filename: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FileResponse:
    file_path = FileService(db).get_file_path_for_owner(
        current_user=current_user,
        project_id=project_id,
        stored_filename=stored_filename,
    )
    return FileResponse(path=file_path)

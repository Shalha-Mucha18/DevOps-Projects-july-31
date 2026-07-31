from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.attachment import TaskAttachment
from app.models.project import Project
from app.models.task import Task


class AttachmentRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(
        self,
        *,
        task_id: int,
        original_filename: str,
        stored_filename: str,
        content_type: str | None,
    ) -> TaskAttachment:
        attachment = TaskAttachment(
            task_id=task_id,
            original_filename=original_filename,
            stored_filename=stored_filename,
            content_type=content_type,
        )
        self.db.add(attachment)
        self.db.flush()
        self.db.refresh(attachment)
        return attachment

    def get_by_stored_name(self, stored_filename: str) -> TaskAttachment | None:
        stmt = select(TaskAttachment).where(TaskAttachment.stored_filename == stored_filename)
        return self.db.scalar(stmt)

    def get_for_owner(
        self,
        *,
        stored_filename: str,
        project_id: int,
        owner_id: int,
    ) -> TaskAttachment | None:
        stmt = (
            select(TaskAttachment)
            .join(Task, Task.id == TaskAttachment.task_id)
            .join(Project, Project.id == Task.project_id)
            .where(
                TaskAttachment.stored_filename == stored_filename,
                Task.project_id == project_id,
                Project.owner_id == owner_id,
            )
        )
        return self.db.scalar(stmt)

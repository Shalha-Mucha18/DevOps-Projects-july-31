import shutil
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.user import User
from app.repositories.attachment_repository import AttachmentRepository
from app.services.task_service import TaskService


class FileService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.settings = get_settings()
        self.attachments = AttachmentRepository(db)
        self.tasks = TaskService(db)

    def upload_task_attachment(
        self,
        *,
        current_user: User,
        project_id: int,
        task_id: int,
        file: UploadFile,
    ):
        task = self.tasks.get_task(current_user, project_id, task_id)

        suffix = Path(file.filename or "").suffix
        stored_name = f"{uuid.uuid4().hex}{suffix}"
        upload_dir = Path(self.settings.upload_dir)
        upload_dir.mkdir(parents=True, exist_ok=True)
        destination = upload_dir / stored_name

        with destination.open("wb") as output_buffer:
            shutil.copyfileobj(file.file, output_buffer)

        attachment = self.attachments.create(
            task_id=task.id,
            original_filename=file.filename or "attachment",
            stored_filename=stored_name,
            content_type=file.content_type,
        )
        self.db.commit()
        self.db.refresh(attachment)
        return attachment

    def get_file_path(self, stored_filename: str) -> Path:
        attachment = self.attachments.get_by_stored_name(stored_filename)
        if not attachment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

        file_path = Path(self.settings.upload_dir) / attachment.stored_filename
        if not file_path.exists():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found on disk")
        return file_path

    def get_file_path_for_owner(self, *, current_user: User, project_id: int, stored_filename: str) -> Path:
        attachment = self.attachments.get_for_owner(
            stored_filename=stored_filename,
            project_id=project_id,
            owner_id=current_user.id,
        )
        if not attachment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

        file_path = Path(self.settings.upload_dir) / attachment.stored_filename
        if not file_path.exists():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found on disk")
        return file_path

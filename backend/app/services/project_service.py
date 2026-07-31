from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.enums import ProjectStatus
from app.models.project import Project
from app.models.user import User
from app.repositories.project_repository import ProjectRepository
from app.schemas.project import ProjectCreate, ProjectListResponse, ProjectRead, ProjectUpdate


class ProjectService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.projects = ProjectRepository(db)

    def list_projects(self, current_user: User, query: str | None = None) -> ProjectListResponse:
        items, total = self.projects.list(owner_id=current_user.id, name_query=query)
        return ProjectListResponse(items=[ProjectRead.model_validate(item) for item in items], total=total)

    def create_project(self, current_user: User, payload: ProjectCreate) -> ProjectRead:
        project = self.projects.create(
            owner_id=current_user.id,
            name=payload.name,
            description=payload.description,
            status=payload.status,
        )
        self.db.commit()
        project = self.projects.get(project.id, current_user.id)
        return ProjectRead.model_validate(project)

    def get_project(self, current_user: User, project_id: int) -> Project:
        project = self.projects.get(project_id, current_user.id)
        if not project:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
        return project

    def get_project_read(self, current_user: User, project_id: int) -> ProjectRead:
        return ProjectRead.model_validate(self.get_project(current_user, project_id))

    def update_project(self, current_user: User, project_id: int, payload: ProjectUpdate) -> ProjectRead:
        project = self.get_project(current_user, project_id)
        data = payload.model_dump(exclude_unset=True)
        for field, value in data.items():
            setattr(project, field, value)
        self.db.commit()
        self.db.refresh(project)
        return ProjectRead.model_validate(project)

    def archive_project(self, current_user: User, project_id: int) -> ProjectRead:
        project = self.get_project(current_user, project_id)
        project.status = ProjectStatus.ARCHIVED
        self.db.commit()
        self.db.refresh(project)
        return ProjectRead.model_validate(project)

    def delete_project(self, current_user: User, project_id: int) -> None:
        project = self.get_project(current_user, project_id)
        self.projects.delete(project)
        self.db.commit()

    def count_total(self, current_user: User) -> int:
        stmt = select(func.count(Project.id)).where(Project.owner_id == current_user.id)
        return self.db.scalar(stmt) or 0

    def count_active(self, current_user: User) -> int:
        stmt = select(func.count(Project.id)).where(Project.owner_id == current_user.id, Project.status == ProjectStatus.ACTIVE)
        return self.db.scalar(stmt) or 0

    def count_completed(self, current_user: User) -> int:
        stmt = select(func.count(Project.id)).where(
            Project.owner_id == current_user.id,
            Project.status == ProjectStatus.COMPLETED,
        )
        return self.db.scalar(stmt) or 0

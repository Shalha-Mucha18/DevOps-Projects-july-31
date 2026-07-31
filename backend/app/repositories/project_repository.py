from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.enums import ProjectStatus
from app.models.project import Project


class ProjectRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get(self, project_id: int, owner_id: int) -> Project | None:
        stmt = (
            select(Project)
            .options(joinedload(Project.owner))
            .where(Project.id == project_id, Project.owner_id == owner_id)
        )
        return self.db.scalar(stmt)

    def list(self, owner_id: int, name_query: str | None = None) -> tuple[list[Project], int]:
        stmt = select(Project).options(joinedload(Project.owner)).where(Project.owner_id == owner_id)
        count_stmt = select(func.count(Project.id)).where(Project.owner_id == owner_id)

        if name_query:
            pattern = f"%{name_query}%"
            stmt = stmt.where(Project.name.ilike(pattern))
            count_stmt = count_stmt.where(Project.name.ilike(pattern))

        stmt = stmt.order_by(Project.updated_at.desc())
        return list(self.db.scalars(stmt)), self.db.scalar(count_stmt) or 0

    def create(self, *, owner_id: int, name: str, description: str | None, status: ProjectStatus) -> Project:
        project = Project(owner_id=owner_id, name=name, description=description, status=status)
        self.db.add(project)
        self.db.flush()
        self.db.refresh(project)
        return project

    def delete(self, project: Project) -> None:
        self.db.delete(project)

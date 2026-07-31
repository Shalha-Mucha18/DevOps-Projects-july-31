from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.task_repository import TaskRepository
from app.schemas.dashboard import DashboardStats
from app.services.project_service import ProjectService


class DashboardService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.project_service = ProjectService(db)
        self.task_repo = TaskRepository(db)

    def get_stats(self, current_user: User) -> DashboardStats:
        return DashboardStats(
            total_projects=self.project_service.count_total(current_user),
            active_projects=self.project_service.count_active(current_user),
            completed_projects=self.project_service.count_completed(current_user),
            total_tasks=self.task_repo.count_by_owner(current_user.id),
            completed_tasks=self.task_repo.count_completed_by_owner(current_user.id),
            overdue_tasks=self.task_repo.get_overdue_count(current_user.id),
        )

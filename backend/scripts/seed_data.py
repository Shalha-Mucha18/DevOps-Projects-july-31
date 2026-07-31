from datetime import datetime, timedelta, timezone
import random

from faker import Faker

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.enums import ProjectStatus, TaskPriority, TaskStatus
from app.models.project import Project
from app.models.task import Task
from app.models.user import User

fake = Faker()


def seed() -> None:
    db = SessionLocal()
    try:
        existing_users = db.query(User).count()
        if existing_users > 0:
            print("Seed skipped: users already exist")
            return

        users: list[User] = []
        for idx in range(5):
            user = User(
                email=f"user{idx + 1}@example.com",
                full_name=fake.name(),
                hashed_password=hash_password("Password123!"),
                is_active=True,
            )
            db.add(user)
            users.append(user)
        db.flush()

        projects: list[Project] = []
        for idx in range(10):
            owner = random.choice(users)
            project = Project(
                name=f"Project {idx + 1}: {fake.bs().title()}",
                description=fake.text(max_nb_chars=300),
                status=random.choice([ProjectStatus.ACTIVE, ProjectStatus.COMPLETED]),
                owner_id=owner.id,
            )
            db.add(project)
            projects.append(project)
        db.flush()

        for idx in range(100):
            project = random.choice(projects)
            status = random.choice([TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED])
            due_date = datetime.now(timezone.utc) + timedelta(days=random.randint(-10, 30))
            task = Task(
                title=f"Task {idx + 1}: {fake.sentence(nb_words=6)}",
                description=fake.text(max_nb_chars=350),
                status=status,
                priority=random.choice(list(TaskPriority)),
                due_date=due_date,
                notes=fake.sentence(nb_words=12),
                project_id=project.id,
            )
            db.add(task)

        db.commit()
        print("Seed complete: 5 users, 10 projects, 100 tasks")
    except Exception as exc:
        db.rollback()
        print(f"Seed failed: {exc}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()

import logging

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import TokenType, create_token, decode_token, hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import AuthResponse, TokenResponse, UserLoginRequest, UserRegisterRequest
from app.schemas.user import UserRead

logger = logging.getLogger(__name__)


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.settings = get_settings()
        self.users = UserRepository(db)

    def register(self, payload: UserRegisterRequest) -> AuthResponse:
        existing_user = self.users.get_by_email(payload.email)
        if existing_user:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already in use")

        user = self.users.create(
            email=payload.email,
            full_name=payload.full_name,
            hashed_password=hash_password(payload.password),
        )
        self.db.commit()
        self.db.refresh(user)
        return AuthResponse(user=UserRead.model_validate(user), tokens=self._build_tokens(user))

    def login(self, payload: UserLoginRequest) -> AuthResponse:
        user = self.users.get_by_email(payload.email)
        if not user or not verify_password(payload.password, user.hashed_password):
            logger.warning("Failed authentication attempt for email=%s", payload.email)
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

        return AuthResponse(user=UserRead.model_validate(user), tokens=self._build_tokens(user))

    def refresh(self, refresh_token: str) -> TokenResponse:
        token_payload = decode_token(refresh_token, TokenType.REFRESH)
        user_id = int(token_payload["sub"])
        user = self.users.get_by_id(user_id)

        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

        return self._build_tokens(user)

    def _build_tokens(self, user: User) -> TokenResponse:
        access_token = create_token(
            subject=str(user.id),
            token_type=TokenType.ACCESS,
            expires_minutes=self.settings.access_token_expire_minutes,
        )
        refresh_token = create_token(
            subject=str(user.id),
            token_type=TokenType.REFRESH,
            expires_minutes=self.settings.refresh_token_expire_minutes,
        )
        return TokenResponse(access_token=access_token, refresh_token=refresh_token)

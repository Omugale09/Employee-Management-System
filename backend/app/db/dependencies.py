from app.db.session import SessionLocal


def get_db():
    """
    Provides a database session to each API request.

    Always closes the session after the request.
    """

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
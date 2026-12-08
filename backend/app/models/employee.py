
from datetime import date

from sqlalchemy import (
    String,
    Integer,
    ForeignKey,
    Date,
    Float,
    JSON,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    # Basic employee information
    employee_code: Mapped[str | None] = mapped_column(
        String(30),
        unique=True,
        index=True,
        nullable=True
    )

    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    phone: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True
    )

    # Personal information
    date_of_birth: Mapped[date | None] = mapped_column(
        Date,
        nullable=True
    )

    gender: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    address: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    # Employment information
    job_title: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    employment_status: Mapped[str] = mapped_column(
        String(20),
        default="active",
        nullable=False
    )

    employment_type: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    hire_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True
    )

    work_location: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    reporting_manager: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    department_id: Mapped[int | None] = mapped_column(
        ForeignKey("departments.id"),
        nullable=True,
        index=True
    )

    department = relationship(
        "Department",
        back_populates="employees"
    )

    # Emergency contact
    emergency_contact_name: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    emergency_contact_relationship: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    emergency_contact_phone: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True
    )

    emergency_contact_address: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    # Education and experience
    highest_qualification: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    institution: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True
    )

    previous_company: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True
    )

    years_experience: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    skills: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True,
        default=list
    )

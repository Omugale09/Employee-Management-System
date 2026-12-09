
from datetime import date

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
)


class EmployeeBase(BaseModel):
    first_name: str = Field(min_length=2, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    email: EmailStr

    phone: str | None = Field(default=None, max_length=20)

    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=30)
    address: str | None = Field(default=None, max_length=500)

    job_title: str | None = Field(default=None, max_length=100)

    employment_status: str = Field(
        default="active",
        pattern="^(active|inactive)$"
    )

    employment_type: str | None = Field(
        default=None,
        pattern="^(full-time|part-time|contract|intern)$"
    )

    hire_date: date | None = None

    work_location: str | None = Field(default=None, max_length=150)
    reporting_manager: str | None = Field(default=None, max_length=150)

    department_id: int | None = Field(default=None, gt=0)

    emergency_contact_name: str | None = Field(
        default=None,
        max_length=150
    )

    emergency_contact_relationship: str | None = Field(
        default=None,
        max_length=50
    )

    emergency_contact_phone: str | None = Field(
        default=None,
        max_length=20
    )

    emergency_contact_address: str | None = Field(
        default=None,
        max_length=500
    )

    highest_qualification: str | None = Field(
        default=None,
        max_length=150
    )

    institution: str | None = Field(default=None, max_length=200)
    previous_company: str | None = Field(default=None, max_length=200)

    years_experience: float | None = Field(
        default=None,
        ge=0,
        le=60
    )

    skills: list[str] = Field(default_factory=list, max_length=30)


class EmployeeCreate(EmployeeBase):
    employee_code: str | None = Field(
        default=None,
        min_length=2,
        max_length=30
    )


class EmployeeUpdate(BaseModel):
    first_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    last_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )

    email: EmailStr | None = None
    employee_code: str | None = Field(default=None, max_length=30)

    phone: str | None = Field(default=None, max_length=20)

    date_of_birth: date | None = None
    gender: str | None = Field(default=None, max_length=30)
    address: str | None = Field(default=None, max_length=500)

    job_title: str | None = Field(default=None, max_length=100)

    employment_status: str | None = Field(
        default=None,
        pattern="^(active|inactive)$"
    )

    employment_type: str | None = Field(
        default=None,
        pattern="^(full-time|part-time|contract|intern)$"
    )

    hire_date: date | None = None
    work_location: str | None = Field(default=None, max_length=150)
    reporting_manager: str | None = Field(default=None, max_length=150)

    department_id: int | None = Field(default=None, gt=0)

    emergency_contact_name: str | None = Field(
        default=None,
        max_length=150
    )

    emergency_contact_relationship: str | None = Field(
        default=None,
        max_length=50
    )

    emergency_contact_phone: str | None = Field(
        default=None,
        max_length=20
    )

    emergency_contact_address: str | None = Field(
        default=None,
        max_length=500
    )

    highest_qualification: str | None = Field(
        default=None,
        max_length=150
    )

    institution: str | None = Field(default=None, max_length=200)
    previous_company: str | None = Field(default=None, max_length=200)

    years_experience: float | None = Field(
        default=None,
        ge=0,
        le=60
    )

    skills: list[str] | None = Field(default=None, max_length=30)


class DepartmentSummary(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


class EmployeeRead(BaseModel):
    id: int
    employee_code: str | None

    first_name: str
    last_name: str
    email: EmailStr
    phone: str | None

    date_of_birth: date | None
    gender: str | None
    address: str | None

    job_title: str | None
    employment_status: str
    employment_type: str | None
    hire_date: date | None
    work_location: str | None
    reporting_manager: str | None

    department_id: int | None
    department: DepartmentSummary | None

    emergency_contact_name: str | None
    emergency_contact_relationship: str | None
    emergency_contact_phone: str | None
    emergency_contact_address: str | None

    highest_qualification: str | None
    institution: str | None
    previous_company: str | None
    years_experience: float | None
    skills: list[str] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class EmployeePage(BaseModel):
    total: int
    page: int
    page_size: int
    items: list[EmployeeRead]
